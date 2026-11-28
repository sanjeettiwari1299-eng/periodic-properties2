import { readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";

export class GuardError extends Error {
  constructor(message, status = 429) {
    super(message);
    this.status = status;
  }
}
export function byteLimit(value, fallback, ceiling = Number.MAX_SAFE_INTEGER) {
  const n = value === undefined || value === "" ? fallback : Number(value);
  if (!Number.isSafeInteger(n) || n < 0 || n > ceiling)
    throw new Error(`Byte limit must be an integer between 0 and ${ceiling}.`);
  return n;
}
// All requests in this single-process deployment share one persistent ledger.
// Reserve a WHOLE PDF per request, including range requests and aborted reads.
// Over-counting is deliberate; a retry never gets an unmetered signed URL.
export class UsageGuard {
  constructor({
    directory,
    inventory,
    storageLimit,
    downloadLimit,
    b2 = false,
    capsConfirmed = false,
    now = () => new Date(),
  }) {
    Object.assign(this, {
      inventory,
      storageLimit,
      downloadLimit,
      b2,
      capsConfirmed,
      now,
    });
    this.file = path.join(directory, "download-usage.json");
    this.queue = Promise.resolve();
  }
  checkSetup() {
    if (this.b2 && !this.capsConfirmed)
      throw new GuardError(
        "B2 is paused. Configure Backblaze account-level Caps & Alerts, then set B2_CAPS_CONFIRMED=true on the server.",
        503,
      );
  }
  async ledger() {
    const month = this.now().toISOString().slice(0, 7);
    try {
      const ledger = JSON.parse(await readFile(this.file, "utf8"));
      if (
        !/^\d{4}-\d{2}$/.test(ledger.month) ||
        !Number.isSafeInteger(ledger.reservedBytes) ||
        ledger.reservedBytes < 0
      )
        throw Error(
          "Invalid download usage ledger. Restore it from backup before serving files.",
        );
      return ledger.month === month ? ledger : { month, reservedBytes: 0 };
    } catch (error) {
      if (error.code === "ENOENT") return { month, reservedBytes: 0 };
      throw error;
    }
  }
  async admitUpload(size) {
    this.checkSetup();
    const usage = await this.inventory(); // Inventory errors must fail closed.
    if (usage + size > this.storageLimit)
      throw new GuardError(
        "Storage safety limit reached. This PDF was not uploaded. Remove unused files/versions or use a smaller PDF.",
        413,
      );
  }
  reserveDownload(size) {
    const reservation = this.queue.then(async () => {
      this.checkSetup();
      if (!Number.isSafeInteger(size) || size <= 0)
        throw new GuardError(
          "The PDF size is unknown. Ask the administrator to re-upload it.",
          503,
        );
      const ledger = await this.ledger();
      if (ledger.reservedBytes + size > this.downloadLimit)
        throw new GuardError(
          "PDF access is paused: the library download budget is exhausted or not configured. Please try again after the administrator reviews usage.",
        );
      ledger.reservedBytes += size;
      await writeFile(`${this.file}.tmp`, JSON.stringify(ledger, null, 2));
      await rename(`${this.file}.tmp`, this.file);
      return ledger;
    });
    this.queue = reservation.catch(() => {});
    return reservation;
  }
  async status() {
    const [storageBytes, ledger] = await Promise.all([
      this.inventory(),
      this.ledger(),
    ]);
    return {
      storageBytes,
      storageLimitBytes: this.storageLimit,
      downloadReservedBytes: ledger.reservedBytes,
      downloadLimitBytes: this.downloadLimit,
      month: ledger.month,
      capsConfirmed: this.capsConfirmed,
      b2Paused: this.b2 && !this.capsConfirmed,
      downloadsPaused:
        (this.b2 && !this.capsConfirmed) ||
        ledger.reservedBytes >= this.downloadLimit,
      scope: this.b2
        ? "Entire configured bucket, including retained object versions. Other buckets/accounts and unfinished multipart uploads are not included."
        : "PDFs managed by this application in local storage.",
    };
  }
}
