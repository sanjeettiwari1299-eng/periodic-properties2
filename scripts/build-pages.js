import { build } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { documents as starterDocuments } from "../data/documents.js";
import { subjectRoutes } from "../data/subjects.js";

const base = process.env.PAGES_BASE_PATH || "/periodic-properties2/";
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base))
  throw Error("PAGES_BASE_PATH must be a slash-delimited project path.");
const site = (
  process.env.PAGES_SITE_URL || `https://sanjeettiwari1299-eng.github.io${base}`
).replace(/\/$/, "");
const api = (process.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
let documents = starterDocuments;
if (api) {
  const origin = new URL(api);
  if (
    origin.protocol !== "https:" ||
    origin.pathname !== "/" ||
    origin.username ||
    origin.password
  )
    throw Error(
      "VITE_API_BASE_URL must be a public HTTPS origin, without credentials or a path.",
    );
  const response = await fetch(`${api}/api/documents`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw Error(
      `Could not load the public backend catalog: HTTP ${response.status}`,
    );
  documents = await response.json();
  if (
    !Array.isArray(documents) ||
    documents.some(
      (d) =>
        !/^[a-zA-Z0-9_-]+$/.test(d.id) ||
        typeof d.title !== "string" ||
        typeof d.description !== "string",
    )
  )
    throw Error("Invalid public backend catalog.");
}
process.env.VITE_STATIC_MODE = "true";
await build({ base, mode: "pages" });
const template = await readFile("dist/index.html", "utf8");
const escape = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const url = (route) => `${site}${route === "/" ? "/" : `${route}/`}`;
const routes = [
  {
    route: "/",
    title: "Padhai — Free notes. Open possibilities.",
    description:
      "Explore free notes and learning resources for CBSE, JEE and NEET. A student library, open to everyone.",
    docs: documents,
  },
  ...Object.entries(subjectRoutes).map(([route, info]) => ({
    route,
    title: `${info.subject} Notes — Free PDFs | Padhai`,
    description: info.description,
    docs: documents.filter((d) => d.subject === info.subject),
  })),
  ...documents.map((doc) => ({
    route: `/document/${doc.id}`,
    title: `${doc.title} — Free ${doc.subject} Notes | Padhai`,
    description: doc.description,
    doc,
  })),
  {
    route: "/admin",
    title: "Owner workspace | Padhai",
    description: "Owner publishing setup for the Padhai library.",
    admin: true,
  },
];
for (const page of routes) {
  const canonical = url(page.route);
  const schema = page.doc
    ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "LearningResource", name: page.doc.title, description: page.description, educationalLevel: page.doc.level, isAccessibleForFree: true, url: canonical, author: { "@type": "Person", name: page.doc.author } }).replace(/</g, "\\u003c")}</script>`
    : "";
  const seo = `<title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}"><link rel="canonical" href="${escape(canonical)}"><meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:type" content="${page.doc ? "article" : "website"}"><meta name="twitter:card" content="summary">${page.admin ? '<meta name="robots" content="noindex,nofollow">' : ""}${schema}`;
  const content = page.admin
    ? ""
    : `<noscript><main><h1>${escape(page.doc?.title || page.title)}</h1><p>${escape(page.description)}</p>${
        page.doc
          ? (page.doc.sections || [])
              .map(([h, p]) => `<h2>${escape(h)}</h2><p>${escape(p)}</p>`)
              .join("")
          : `<nav>${Object.entries(subjectRoutes)
              .map(
                ([route, info]) =>
                  `<a href="${base}${route.slice(1)}/">${escape(info.subject)} notes</a> `,
              )
              .join("")}</nav>` +
            page.docs
              .map(
                (d) =>
                  `<article><a href="${base}document/${d.id}/">${escape(d.title)}</a><p>${escape(d.description)}</p></article>`,
              )
              .join("")
      }</main></noscript>`;
  const dir =
    page.route === "/" ? "dist" : path.join("dist", page.route.slice(1));
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, "index.html"),
    template.replace("<!--SEO-->", seo).replace("<!--CRAWLER-->", content),
  );
}
await mkdir("dist/library", { recursive: true });
await writeFile("dist/library/documents.json", JSON.stringify(documents));
await writeFile("dist/.nojekyll", "");
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes
    .filter((p) => !p.admin)
    .map((p) => `<url><loc>${escape(url(p.route))}</loc></url>`)
    .join("")}</urlset>`,
);
await writeFile(
  "dist/robots.txt",
  `User-agent: *\nAllow: ${base}\nDisallow: ${base}admin\nSitemap: ${site}/sitemap.xml\n`,
);
// Pages cannot rewrite unknown backend-published document URLs. Redirect through
// the real project index (HTTP 200), then restore only a same-origin project URL.
await writeFile(
  "dist/404.html",
  `<!doctype html><html lang="en"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Opening Padhai…</title><script>location.replace(${JSON.stringify(base)}+'?__padhai_route='+encodeURIComponent(location.pathname+location.search+location.hash));</script><p>Opening the library… <a href="${base}">Continue to Padhai</a></p></html>`,
);
console.log(
  `Pages build ready: ${routes.length} prerendered routes at ${site}/ · ${api ? "secure external backend connected" : "static library; admin uploads require a backend"}`,
);
