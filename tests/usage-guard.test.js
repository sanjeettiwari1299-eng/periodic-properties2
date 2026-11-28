import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import { UsageGuard, byteLimit } from "../lib/usage-guard.js";
import { bucketBytes } from "../lib/b2-inventory.js";

test("B2 storage inventory counts all retained versions and follows pagination", async () => {
  const calls = [];
  const s3 = {
    send: async (command) => {
      calls.push(command.input);
      return calls.length === 1
        ? {
            Versions: [
              { Key: "one", Size: 12 },
              { Key: "one", Size: 10 },
            ],
            DeleteMarkers: [{ Key: "gone" }],
            IsTruncated: true,
            NextKeyMarker: "one",
            NextVersionIdMarker: "v2",
          }
        : { Versions: [{ Key: "two", Size: 8 }], IsTruncated: false };
    },
  };
  assert.equal(await bucketBytes(s3, "test-bucket"), 30);
  assert.equal(calls[1].KeyMarker, "one");
  assert.equal(calls[1].VersionIdMarker, "v2");
});
test("incomplete/inaccessible B2 inventory fails closed instead of reporting zero", async () => {
  await assert.rejects(
    bucketBytes({ send: async () => ({ IsTruncated: true }) }, "bucket"),
    /inventory/,
  );
  await assert.rejects(
    bucketBytes(
      {
        send: async () => {
          throw Error("Access denied");
        },
      },
      "bucket",
    ),
    /Access denied/,
  );
});
test("invalid and over-ceiling configuration is rejected", () => {
  for (const value of ["-1", "NaN", "1.5", "9000000001"])
    assert.throws(() => byteLimit(value, 9e9, 9e9));
  assert.equal(byteLimit("", 9e9, 9e9), 9e9);
  assert.equal(byteLimit("0", 9e9, 9e9), 0);
});
test("B2 requires owner confirmation and a positive read budget; reservations persist, serialize and reset by UTC month", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "padhai-budget-"));
  try {
    let date = new Date("2026-11-28T12:00:00Z");
    const options = {
      directory,
      inventory: async () => 0,
      storageLimit: 90,
      downloadLimit: 20,
      b2: true,
      now: () => date,
    };
    const paused = new UsageGuard(options);
    await assert.rejects(paused.admitUpload(1), /Caps & Alerts/);
    await assert.rejects(paused.reserveDownload(1), /Caps & Alerts/);
    const zero = new UsageGuard({
      ...options,
      capsConfirmed: true,
      downloadLimit: 0,
    });
    await assert.rejects(zero.reserveDownload(1), /download budget/);
    const guard = new UsageGuard({ ...options, capsConfirmed: true });
    const results = await Promise.allSettled([
      guard.reserveDownload(15),
      guard.reserveDownload(15),
    ]);
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    const restarted = new UsageGuard({ ...options, capsConfirmed: true });
    assert.equal((await restarted.status()).downloadReservedBytes, 15);
    date = new Date("2026-12-01T00:00:00Z");
    assert.equal((await restarted.status()).downloadReservedBytes, 0);
    await restarted.reserveDownload(20);
    assert.equal((await restarted.status()).downloadReservedBytes, 20);
    await writeFile(path.join(directory, "download-usage.json"), "not-json");
    await assert.rejects(restarted.reserveDownload(1));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
