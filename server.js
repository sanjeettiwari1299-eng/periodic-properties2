import "dotenv/config";
import express from "express";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { pipeline } from "node:stream/promises";
import { UsageGuard, GuardError, byteLimit } from "./lib/usage-guard.js";
import { bucketBytes, bucketVersions } from "./lib/b2-inventory.js";
import { mkdir, readFile, writeFile, rename, unlink } from "node:fs/promises";
import { randomUUID, timingSafeEqual } from "node:crypto";
import path from "node:path";
import { documents } from "./data/documents.js";
import { subjectRoutes } from "./data/subjects.js";

const app = express();
const production = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 3000);
const storage = path.resolve(process.env.STORAGE_DIR || "storage");
await mkdir(path.join(storage, "files"), { recursive: true });
const metadataPath = path.join(storage, "documents.json");
let uploaded;
try {
  uploaded = JSON.parse(await readFile(metadataPath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  uploaded = [];
}
const b2Keys = [
  "B2_ENDPOINT",
  "B2_REGION",
  "B2_BUCKET",
  "B2_KEY_ID",
  "B2_APPLICATION_KEY",
];
const b2Configured = b2Keys.every((k) => process.env[k]);
if (b2Keys.some((k) => process.env[k]) && !b2Configured) {
  throw new Error(
    `Incomplete B2 configuration. Missing: ${b2Keys.filter((k) => !process.env[k]).join(", ")}`,
  );
}
const s3 = b2Configured
  ? new S3Client({
      endpoint: process.env.B2_ENDPOINT,
      maxAttempts: 1,
      region: process.env.B2_REGION,
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
      credentials: {
        accessKeyId: process.env.B2_KEY_ID,
        secretAccessKey: process.env.B2_APPLICATION_KEY,
      },
    })
  : null;
const allDocs = () => [...documents, ...uploaded];
const escape = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const publicDoc = ({ objectKey, etag, versionId, ...doc }) => doc;
const usage = new UsageGuard({
  directory: storage,
  inventory: () =>
    s3
      ? bucketBytes(s3, process.env.B2_BUCKET)
      : Promise.resolve(
          uploaded.reduce(
            (sum, d) => sum + (d.storage === "local" ? d.size || 0 : 0),
            0,
          ),
        ),
  storageLimit: byteLimit(
    process.env.MAX_STORAGE_BYTES,
    9_000_000_000,
    9_000_000_000,
  ),
  downloadLimit: byteLimit(
    process.env.MONTHLY_DOWNLOAD_LIMIT_BYTES,
    s3 ? 0 : 1_000_000_000,
  ),
  b2: Boolean(s3),
  capsConfirmed: process.env.B2_CAPS_CONFIRMED === "true",
});
let saving = Promise.resolve();
function enqueue(task) {
  const result = saving.then(task);
  saving = result.catch(() => {});
  return result;
}
async function persistDocuments(next) {
  await writeFile(`${metadataPath}.tmp`, JSON.stringify(next, null, 2));
  await rename(`${metadataPath}.tmp`, metadataPath);
  uploaded = next;
}
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
// Cross-origin access is opt-in for the GitHub Pages frontend. Never use '*'
// or cookies for owner authorization; the existing Bearer key is still required.
const frontendOrigin = process.env.FRONTEND_ORIGIN || "";
if (
  frontendOrigin &&
  (new URL(frontendOrigin).origin !== frontendOrigin ||
    (production && new URL(frontendOrigin).protocol !== "https:"))
)
  throw Error(
    "FRONTEND_ORIGIN must be an HTTPS origin without a path or trailing slash.",
  );
app.use("/api", (req, res, next) => {
  if (frontendOrigin) {
    res.vary("Origin");
    if (req.headers.origin === frontendOrigin) {
      res.set("Access-Control-Allow-Origin", frontendOrigin);
      res.set(
        "Access-Control-Allow-Methods",
        "GET, HEAD, POST, DELETE, OPTIONS",
      );
      res.set(
        "Access-Control-Allow-Headers",
        "Authorization, Content-Type, Range",
      );
      res.set("Access-Control-Max-Age", "600");
    }
  }
  if (req.method === "OPTIONS")
    return res
      .status(
        frontendOrigin && req.headers.origin === frontendOrigin ? 204 : 403,
      )
      .end();
  next();
});
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
const adminAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  validate: { xForwardedForHeader: false },
  message: {
    error: "Too many incorrect access keys. Please try again in 15 minutes.",
  },
});
app.use("/api/admin", adminAttempts);
app.get("/api/config", (req, res) =>
  res.json({
    storage: s3 ? "Backblaze B2" : "Local storage",
    uploadEnabled:
      (!production || Boolean(process.env.UPLOAD_TOKEN)) &&
      (!s3 || usage.capsConfirmed),
    tokenRequired: Boolean(process.env.UPLOAD_TOKEN),
    maxFileMB: 20,
  }),
);
app.get("/api/documents", (req, res) => res.json(allDocs().map(publicDoc)));
app.get("/api/documents/:id", (req, res) => {
  const doc = allDocs().find((d) => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: "Document not found." });
  res.json(publicDoc(doc));
});
app.get("/api/documents/:id/file", async (req, res, next) => {
  try {
    const doc = uploaded.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: "File not found." });
    res
      .type("application/pdf")
      .set("Content-Disposition", `inline; filename="${doc.id}.pdf"`);
    res.set("Cache-Control", "public, max-age=3600");
    if (req.method === "HEAD")
      return res.set("Content-Length", String(doc.size)).end();
    if (req.headers.range) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      const start = range?.[1] ? Number(range[1]) : null;
      const end = range?.[2] ? Number(range[2]) : null;
      if (
        !range ||
        (start === null && end === null) ||
        (start !== null &&
          (!Number.isSafeInteger(start) || start >= doc.size)) ||
        (end !== null &&
          (!Number.isSafeInteger(end) ||
            (start !== null ? end < start : end <= 0)))
      ) {
        return res
          .status(416)
          .set("Cache-Control", "no-store")
          .set("Content-Range", `bytes */${doc.size}`)
          .end();
      }
    }
    await usage.reserveDownload(doc.size);
    if (doc.storage === "b2") {
      if (!s3) throw new GuardError("B2 storage is not configured.", 503);
      const controller = new AbortController();
      res.on("close", () => controller.abort());
      const object = await s3.send(
        new GetObjectCommand({
          Bucket: process.env.B2_BUCKET,
          Key: doc.objectKey,
          Range: req.headers.range,
          IfMatch: doc.etag,
        }),
        { abortSignal: controller.signal },
      );
      if (!object.Body) throw Error("B2 returned an empty response.");
      if (object.ContentLength > doc.size) {
        object.Body.destroy();
        throw new GuardError(
          "The stored PDF has changed. Ask the administrator to re-upload it.",
          503,
        );
      }
      res.set("Accept-Ranges", "bytes");
      if (object.ContentLength !== undefined)
        res.set("Content-Length", String(object.ContentLength));
      if (object.ContentRange)
        res.status(206).set("Content-Range", object.ContentRange);
      await pipeline(object.Body, res);
      return;
    }
    res.sendFile(path.join(storage, "files", doc.objectKey), (error) => {
      if (error) next(error);
    });
  } catch (error) {
    // A paused download must never be cached as a PDF or leak a signed URL.
    if (!res.headersSent) {
      res.removeHeader("Content-Disposition");
      res.type("json").set("Cache-Control", "no-store");
    }
    next(error);
  }
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 10 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype === "application/pdf"),
});
function authorize(req, res, next) {
  if (production && !process.env.UPLOAD_TOKEN)
    return res.status(503).json({
      error:
        "Uploads are disabled. The administrator must configure UPLOAD_TOKEN.",
    });
  if (process.env.UPLOAD_TOKEN) {
    const given = Buffer.from(req.headers.authorization || "");
    const expected = Buffer.from(`Bearer ${process.env.UPLOAD_TOKEN}`);
    if (given.length !== expected.length || !timingSafeEqual(given, expected))
      return res
        .status(401)
        .json({ error: "A valid contributor token is required." });
  }
  next();
}
app.post(
  "/api/documents",
  adminAttempts,
  authorize,
  upload.single("file"),
  async (req, res, next) => {
    try {
      if (
        !req.file ||
        !req.file.buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))
      )
        return res
          .status(400)
          .json({ error: "Please select a valid PDF file (up to 20 MB)." });
      const title = String(req.body.title || "").trim();
      const subject = String(req.body.subject || "");
      const level = String(req.body.level || "");
      const author = String(req.body.author || "").trim();
      if (
        title.length < 3 ||
        title.length > 120 ||
        !author ||
        author.length > 80
      )
        return res.status(400).json({
          error:
            "Add a title (3–120 characters) and your name (up to 80 characters).",
        });
      if (
        ![
          "Chemistry",
          "Physics",
          "Mathematics",
          "Biology",
          "Study skills",
        ].includes(subject) ||
        !["Class 10", "Class 11", "Class 12", "All levels"].includes(level)
      )
        return res
          .status(400)
          .json({ error: "Choose a valid subject and class." });
      if (req.body.rights !== "true")
        return res.status(400).json({
          error: "You must confirm that you have permission to share this PDF.",
        });
      const doc = await enqueue(async () => {
        await usage.admitUpload(req.file.size);
        const titleSlug =
          title
            .normalize("NFKD")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 60)
            .replace(/-$/, "") || "resource";
        const id = `${titleSlug}-${randomUUID().slice(0, 12)}`;
        const objectKey = `${id}.pdf`;
        let stored;
        if (s3)
          stored = await s3.send(
            new PutObjectCommand({
              Bucket: process.env.B2_BUCKET,
              Key: objectKey,
              Body: req.file.buffer,
              ContentType: "application/pdf",
            }),
          );
        else
          await writeFile(
            path.join(storage, "files", objectKey),
            req.file.buffer,
          );
        const doc = {
          id,
          title,
          subject,
          level,
          author,
          exam: ["JEE", "NEET", "CBSE"].includes(req.body.exam)
            ? req.body.exam
            : "Community",
          type: "Community PDF",
          color: ["sage", "peach", "lavender", "sand"][uploaded.length % 4],
          symbol: "study",
          label: "FROM THE COMMUNITY",
          subtitle: "Knowledge is better shared.",
          description:
            String(req.body.description || "")
              .trim()
              .slice(0, 500) || `${subject} resource shared by ${author}.`,
          createdAt: new Date().toISOString(),
          license: "Shared with permission",
          format: "PDF",
          size: req.file.size,
          storage: s3 ? "b2" : "local",
          objectKey,
          etag: stored?.ETag,
          versionId: stored?.VersionId,
        };
        await persistDocuments([...uploaded, doc]);
        return doc;
      });
      res.status(201).json(publicDoc(doc));
    } catch (e) {
      next(e);
    }
  },
);
app.use("/api/admin", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.get("/api/admin/status", authorize, async (req, res, next) => {
  try {
    res.json({
      storage: s3 ? "Backblaze B2" : "Local storage",
      developmentMode: !production && !process.env.UPLOAD_TOKEN,
      usage: await usage.status(),
      documents: uploaded.map(publicDoc).reverse(),
    });
  } catch (error) {
    next(error);
  }
});
app.delete("/api/admin/documents/:id", authorize, async (req, res, next) => {
  try {
    await enqueue(async () => {
      const doc = uploaded.find((d) => d.id === req.params.id);
      if (!doc) throw new GuardError("Published PDF not found.", 404);
      if (doc.storage === "b2") {
        if (!s3) throw new GuardError("B2 is not configured.", 503);
        // Delete actual object versions, not merely a marker that retains billed data.
        const versions = (
          await bucketVersions(s3, process.env.B2_BUCKET)
        ).filter((v) => v.Key === doc.objectKey);
        for (const version of versions)
          await s3.send(
            new DeleteObjectCommand({
              Bucket: process.env.B2_BUCKET,
              Key: doc.objectKey,
              VersionId: version.VersionId,
            }),
          );
      } else {
        try {
          await unlink(path.join(storage, "files", doc.objectKey));
        } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
      }
      await persistDocuments(uploaded.filter((d) => d.id !== doc.id));
    });
    res.json({ deleted: true });
  } catch (error) {
    next(error);
  }
});
const siteUrl = (process.env.SITE_URL || `http://localhost:${port}`).replace(
  /\/$/,
  "",
);
app.get("/robots.txt", (req, res) =>
  res
    .type("text/plain")
    .send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nSitemap: ${siteUrl}/sitemap.xml\n`,
    ),
);
app.get("/sitemap.xml", (req, res) =>
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escape(siteUrl)}/</loc></url>${allDocs()
      .map(
        (d) =>
          `<url><loc>${escape(siteUrl)}/document/${encodeURIComponent(d.id)}</loc><lastmod>${escape(d.createdAt.slice(0, 10))}</lastmod></url>`,
      )
      .join("")}${Object.keys(subjectRoutes)
      .map((route) => `<url><loc>${escape(siteUrl)}${route}</loc></url>`)
      .join("")}</urlset>`,
  ),
);
app.use("/api", (req, res) =>
  res.status(404).json({ error: "API endpoint not found." }),
);
let vite;
if (!production) {
  const { createServer } = await import("vite");
  vite = await createServer({
    server: {
      middlewareMode: true,
      allowedHosts: true,
      fs: {
        deny: [
          ".env",
          ".env.*",
          "**/.git/**",
          "**/storage/**",
          `${storage}/**`,
        ],
      },
    },
    appType: "custom",
  });
  app.use(vite.middlewares);
} else app.use(express.static("dist", { index: false }));
app.get("/{*path}", async (req, res, next) => {
  try {
    if (req.path.includes(".") && !req.path.startsWith("/document/"))
      return res.status(404).send("Not found");
    let html = await readFile(
      production ? "dist/index.html" : "index.html",
      "utf8",
    );
    const subjectPage = subjectRoutes[req.path];
    const subjectDocs = subjectPage
      ? allDocs().filter((d) => d.subject === subjectPage.subject)
      : allDocs();
    const adminPage = req.path === "/admin" || req.path.startsWith("/admin/");
    if (adminPage)
      res
        .set("X-Robots-Tag", "noindex, nofollow")
        .set("Cache-Control", "no-store");
    const match = req.path.match(/^\/document\/([^/]+)$/);
    const doc = match && allDocs().find((d) => d.id === match[1]);
    if (match && !doc) return res.status(404).send("Document not found");
    const title = adminPage
      ? "Admin panel | Padhai"
      : doc
        ? `${doc.title} — Free ${doc.subject} Notes | Padhai`
        : subjectPage
          ? `${subjectPage.subject} Notes — Free PDFs | Padhai`
          : "Padhai — A little curiosity. A world of knowledge.";
    const description =
      doc?.description ||
      subjectPage?.description ||
      "Free, open learning resources for every student. Explore study notes, revision guides and practice sets for CBSE, JEE and NEET. No paywalls. Just possibilities.";
    const canonical = `${siteUrl}${adminPage ? "/admin" : doc ? `/document/${doc.id}` : subjectPage ? req.path : "/"}`;
    html = html.replace(
      "<!--SEO-->",
      `<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${escape(canonical)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${doc ? "article" : "website"}"><meta property="og:url" content="${escape(canonical)}"><meta name="twitter:card" content="summary">${doc ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "LearningResource", name: doc.title, description: doc.description, educationalLevel: doc.level, isAccessibleForFree: true, author: { "@type": "Person", name: doc.author }, url: canonical }).replace(/</g, "\\u003c")}</script>` : ""}`,
    );
    if (adminPage)
      html = html
        .replace("<!--CRAWLER-->", "")
        .replace(
          "</head>",
          '<meta name="robots" content="noindex,nofollow"></head>',
        );
    html = html.replace(
      "<!--CRAWLER-->",
      `<noscript><main><h1>${escape(doc?.title || (subjectPage ? `${subjectPage.subject} Notes` : "Padhai — Free student library"))}</h1><p>${escape(description)}</p>${
        doc
          ? (doc.sections || [])
              .map(([h, p]) => `<h2>${escape(h)}</h2><p>${escape(p)}</p>`)
              .join("")
          : subjectDocs
              .map(
                (d) =>
                  `<article><a href="/document/${escape(d.id)}">${escape(d.title)}</a><p>${escape(d.description)}</p></article>`,
              )
              .join("")
      }</main></noscript>`,
    );
    if (vite) html = await vite.transformIndexHtml(req.originalUrl, html);
    res.type("html").send(html);
  } catch (e) {
    next(e);
  }
});
app.use((err, req, res, next) => {
  console.error(err.message);
  if (res.headersSent) return res.destroy();
  res.removeHeader("Content-Disposition");
  res.removeHeader("Content-Length");
  res.type("json").set("Cache-Control", "no-store");
  if (
    err instanceof GuardError &&
    req.path.endsWith("/file") &&
    req.headers.accept?.includes("text/html")
  ) {
    return res
      .status(err.status)
      .type("html")
      .send(
        `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PDF temporarily paused | Padhai</title><body style="font:16px/1.8 system-ui;background:#f8f9f3;color:#60734e;padding:35px;max-width:600px;margin:30px auto"><h1>Taking a little pause.</h1><p>${escape(err.message)}</p><p>The rest of the library is still free to explore.</p><a style="color:#b35c37" href="/" target="_top">Back to Padhai</a></body></html>`,
      );
  }
  res
    .status(
      err instanceof GuardError
        ? err.status
        : err instanceof multer.MulterError
          ? 400
          : Number.isInteger(err.status) &&
              err.status >= 400 &&
              err.status < 600
            ? err.status
            : 500,
    )
    .json({
      error:
        err instanceof GuardError
          ? err.message
          : err.code === "LIMIT_FILE_SIZE"
            ? "The PDF must be smaller than 20 MB."
            : "Unable to complete this request. Please try again.",
    });
});
app.listen(port, "0.0.0.0", () =>
  console.log(
    `Padhai running on port ${port} · ${s3 ? "Backblaze B2" : "local storage"} · ${production ? "production" : "development"}`,
  ),
);
