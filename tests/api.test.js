import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

let child, storage, id;
const base = "http://127.0.0.1:3191";
const token = "test-only-contributor-token";
async function start(extra = {}) {
  const env = {
    ...process.env,
    NODE_ENV: "production",
    PORT: "3191",
    SITE_URL: "https://padhai.test",
    FRONTEND_ORIGIN: "https://student.example",
    STORAGE_DIR: storage,
    UPLOAD_TOKEN: token,
    ...extra,
  };
  for (const key of Object.keys(env))
    if (key.startsWith("B2_")) delete env[key];
  child = spawn(process.execPath, ["server.js"], {
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Error("Test server did not start")),
      15000,
    );
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(Error(`Server exited: ${code}`));
    });
    child.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("Padhai running")) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.stderr.on("data", (chunk) => process.stderr.write(chunk));
  });
}
async function stop() {
  if (child && child.exitCode === null) {
    const closed = new Promise((resolve) => child.once("exit", resolve));
    child.kill();
    await closed;
  }
}
function body({
  content = "%PDF-1.4\n%%EOF",
  rights = "true",
  title = "Test Original Physics Notes",
  subject = "Physics",
  level = "Class 11",
} = {}) {
  const form = new FormData();
  Object.entries({
    title,
    subject,
    level,
    rights,
    author: "Test contributor",
  }).forEach(([k, v]) => form.set(k, v));
  form.set(
    "file",
    new Blob([content], { type: "application/pdf" }),
    "notes.pdf",
  );
  return form;
}
const upload = (form = body(), auth = token) =>
  fetch(`${base}/api/documents`, {
    method: "POST",
    headers: auth ? { Authorization: `Bearer ${auth}` } : {},
    body: form,
  });
before(async () => {
  storage = await mkdtemp(path.join(tmpdir(), "padhai-api-"));
  await start();
});
after(async () => {
  await stop();
  await rm(storage, { recursive: true, force: true });
});

test("serves original resources without leaking storage keys", async () => {
  const res = await fetch(`${base}/api/documents`);
  assert.equal(res.status, 200);
  const docs = await res.json();
  assert.equal(docs.length, 8);
  assert.ok(docs.every((d) => d.sections.length >= 3 && !("objectKey" in d)));
  const config = await (await fetch(`${base}/api/config`)).json();
  assert.deepEqual(config, {
    storage: "Local storage",
    tokenRequired: true,
    uploadEnabled: true,
    maxFileMB: 20,
  });
});
test("SSR document metadata, structured data and accessible fallback content", async () => {
  const html = await (
    await fetch(`${base}/document/periodic-properties`)
  ).text();
  assert.match(html, /<title>Periodic Table &amp; Periodic Properties/);
  assert.match(html, /https:\/\/padhai.test\/document\/periodic-properties/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /<noscript>.*Effective nuclear charge/s);
  assert.equal((await fetch(`${base}/document/not-a-document`)).status, 404);
});
test("sitemap and robots have the configured public origin", async () => {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sitemap, /https:\/\/padhai.test\/document\/cell-biology/);
  assert.match(
    await (await fetch(`${base}/robots.txt`)).text(),
    /Sitemap: https:\/\/padhai.test\/sitemap.xml/,
  );
});
test("preserves original presentation and reports missing APIs/files", async () => {
  assert.match(
    await (await fetch(`${base}/periodic-table.html`)).text(),
    /Periodic Table Masterclass/,
  );
  assert.equal((await fetch(`${base}/api/missing`)).status, 404);
  assert.equal((await fetch(`${base}/api/documents/missing/file`)).status, 404);
});
test("rejects missing or invalid contributor authorization", async () => {
  assert.equal((await upload(body(), "")).status, 401);
  assert.equal((await upload(body(), "wrong")).status, 401);
});
test("validates PDF header, rights, class, subject and title", async () => {
  for (const options of [
    { content: "Not a PDF" },
    { rights: "false" },
    { subject: "Unknown" },
    { title: "x" },
    { level: "Invalid" },
  ]) {
    const res = await upload(body(options));
    assert.equal(res.status, 400, JSON.stringify(options));
    assert.ok((await res.json()).error);
  }
});
test("rejects files over 20 MB", async () => {
  const res = await upload(
    body({ content: `%PDF-${"a".repeat(20 * 1024 * 1024)}` }),
  );
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /smaller than 20 MB/);
});
test("publishes, persists and serves an authorized PDF upload", async () => {
  const res = await upload();
  assert.equal(res.status, 201);
  const doc = await res.json();
  id = doc.id;
  assert.equal(doc.title, "Test Original Physics Notes");
  assert.equal(doc.format, "PDF");
  assert.ok(!("objectKey" in doc));
  const file = await fetch(`${base}/api/documents/${id}/file`);
  assert.equal(file.headers.get("content-type"), "application/pdf");
  assert.equal(file.headers.get("x-content-type-options"), "nosniff");
  assert.match(await file.text(), /^%PDF-/);
  assert.equal(
    JSON.parse(await readFile(path.join(storage, "documents.json"), "utf8"))[0]
      .id,
    id,
  );
  assert.equal((await (await fetch(`${base}/api/documents`)).json()).length, 9);
});
test("escapes contributor text in SEO HTML and JSON-LD", async () => {
  const res = await upload(
    body({ title: "Safe </script><script>alert(1)</script>" }),
  );
  const doc = await res.json();
  const html = await (await fetch(`${base}/document/${doc.id}`)).text();
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.match(html, /&lt;\/script&gt;/);
  assert.match(html, /\\u003c\/script>/);
});
test("reloads durable metadata and disables production upload without a token", async () => {
  await stop();
  await start({ UPLOAD_TOKEN: "" });
  const doc = await (await fetch(`${base}/api/documents/${id}`)).json();
  assert.equal(doc.id, id);
  const config = await (await fetch(`${base}/api/config`)).json();
  assert.equal(config.uploadEnabled, false);
  assert.equal((await upload(body(), "")).status, 503);
});

test("admin panel is not indexed and admin API requires the key", async () => {
  // Previous test intentionally disabled production uploads; restore the key.
  await stop();
  await start();
  assert.equal((await fetch(`${base}/api/admin/status`)).status, 401);
  const page = await fetch(`${base}/admin`);
  assert.equal(page.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.match(await page.text(), /name="robots" content="noindex,nofollow"/);
  const res = await fetch(`${base}/api/admin/status`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(res.headers.get("cache-control"), "no-store");
  const data = await res.json();
  assert.equal(data.usage.storageLimitBytes, 9_000_000_000);
  assert.equal(data.documents.length, 2);
  assert.ok(data.documents.every((d) => !("objectKey" in d) && !("etag" in d)));
});
test("subject pages have separate SEO, canonical URLs, sitemap entries and filtered content", async () => {
  const html = await (await fetch(`${base}/chemistry-notes`)).text();
  assert.match(html, /<title>Chemistry Notes — Free PDFs/);
  assert.match(
    html,
    /rel="canonical" href="https:\/\/padhai.test\/chemistry-notes"/,
  );
  const fallback = html.match(/<noscript>(.*?)<\/noscript>/s)[1];
  assert.match(fallback, /Periodic Table/);
  assert.ok(!fallback.includes("Laws of Motion"));
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sitemap, /https:\/\/padhai.test\/chemistry-notes/);
  assert.ok(!sitemap.includes("/admin"));
});
test("publishes a title-based slug, supports exam classification and authorized deletion", async () => {
  const form = body({
    title: "Chemistry Notes - Atomic Structure",
    subject: "Chemistry",
  });
  form.set("exam", "NEET");
  const doc = await (await upload(form)).json();
  assert.match(doc.id, /^chemistry-notes-atomic-structure-/);
  assert.equal(doc.exam, "NEET");
  assert.equal(
    (await fetch(`${base}/api/admin/documents/${doc.id}`, { method: "DELETE" }))
      .status,
    401,
  );
  const res = await fetch(`${base}/api/admin/documents/${doc.id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(res.status, 200);
  assert.equal(
    (await fetch(`${base}/api/documents/${doc.id}/file`)).status,
    404,
  );
  assert.equal((await fetch(`${base}/document/${doc.id}`)).status, 404);
});
test("concurrent uploads cannot overrun the storage ceiling; concurrent reads stop at the budget", async () => {
  await stop();
  const capped = {
    STORAGE_DIR: path.join(storage, "capped"),
    MAX_STORAGE_BYTES: "20",
    MONTHLY_DOWNLOAD_LIMIT_BYTES: "20",
  };
  await start(capped);
  const uploads = await Promise.all([upload(), upload()]);
  assert.deepEqual(uploads.map((r) => r.status).sort(), [201, 413]);
  const doc = await uploads.find((r) => r.status === 201).json();
  assert.equal(
    (await fetch(`${base}/api/documents/${doc.id}/file`, { method: "HEAD" }))
      .status,
    200,
  );
  const reads = await Promise.all([
    fetch(`${base}/api/documents/${doc.id}/file`, {
      headers: { Range: "bytes=0-4" },
    }),
    fetch(`${base}/api/documents/${doc.id}/file`),
  ]);
  assert.equal(reads.filter((r) => r.ok).length, 1);
  const paused = reads.find((r) => r.status === 429);
  assert.ok(paused);
  assert.match(paused.headers.get("content-type"), /application\/json/);
  assert.equal(paused.headers.get("cache-control"), "no-store");
  assert.match((await paused.json()).error, /download budget/);
  await stop();
  await start(capped);
  assert.equal(
    (await fetch(`${base}/api/documents/${doc.id}/file`)).status,
    429,
  );
  const framed = await fetch(`${base}/api/documents/${doc.id}/file`, {
    headers: { Accept: "text/html" },
  });
  assert.equal(framed.status, 429);
  assert.match(await framed.text(), /Taking a little pause/);
  const admin = await (
    await fetch(`${base}/api/admin/status`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  ).json();
  assert.equal(admin.usage.downloadReservedBytes, doc.size);
  await fetch(`${base}/api/admin/documents/${doc.id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal((await upload()).status, 201);
  const ledger = await (
    await fetch(`${base}/api/admin/status`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  ).json();
  assert.equal(
    ledger.usage.downloadReservedBytes,
    doc.size,
    "deletion must not refund consumed traffic",
  );
});

test("CORS allows only the explicitly configured Pages origin and retains owner authentication", async () => {
  const allowed = await fetch(`${base}/api/admin/status`, {
    method: "OPTIONS",
    headers: {
      Origin: "https://student.example",
      "Access-Control-Request-Method": "GET",
      "Access-Control-Request-Headers": "authorization",
    },
  });
  assert.equal(allowed.status, 204);
  assert.equal(
    allowed.headers.get("access-control-allow-origin"),
    "https://student.example",
  );
  const wrong = await fetch(`${base}/api/admin/status`, {
    method: "OPTIONS",
    headers: { Origin: "https://wrong.example" },
  });
  assert.equal(wrong.status, 403);
  assert.equal(wrong.headers.get("access-control-allow-origin"), null);
  const unauthorized = await fetch(`${base}/api/admin/status`, {
    headers: { Origin: "https://student.example" },
  });
  assert.equal(unauthorized.status, 401);
  assert.equal(
    unauthorized.headers.get("access-control-allow-origin"),
    "https://student.example",
  );
});
