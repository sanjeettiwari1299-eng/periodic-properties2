# Padhai — an open student library

A free-to-read, MIT-licensed student library with a separate owner upload panel. Built with React, Vite, Express and Backblaze B2's S3-compatible API. An original design, not a copy of Scribd branding or content.

## What works

- Public library: search, subject/exam/class/type filters, sorting, reader, PDF viewing and downloads.
- Eight original starter resources, downloadable text notes, local-device bookmarks and reading history.
- **`/admin` owner panel**: access-key entry, drag-and-drop PDF upload (20 MB/file), title, subject, class, exam, author, description and rights confirmation.
- Publishing creates a title-based URL such as `/document/chemistry-notes-atomic-structure-<unique-suffix>`. The exact title appears on the public card. A resource classified as Chemistry appears on **`/chemistry-notes`**, in chemistry filters and in the selected exam tab.
- Admin panel shows live uploaded resources, storage usage, download reservations, safety setup guidance and permanent removal. Removal deletes actual B2 object versions, not just a delete marker. It does **not** refund previously reserved download traffic.
- Private B2 storage with a **budgeted server-side PDF gateway**; no public bucket or reusable signed read URLs.
- Safety limits: up to 9 decimal GB storage, serialised admission checks, persistent monthly read reservations, fail-closed B2 setup and configurable download budget.
- SEO: document and subject-page metadata, canonical links, structured data, readable no-JavaScript fallback, sitemap and robots.txt. `/admin` is noindex and excluded from the sitemap.
- Self-hosted fonts, no analytics; original chemistry presentation preserved at `/periodic-table.html`.

## Run locally

Requires Node.js 22+.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` and **`http://localhost:3000/admin`**. Development without `UPLOAD_TOKEN` permits empty-key access and clearly warns that the panel is unprotected. Do not expose that configuration publicly. Set a random token even in development if sharing the server.

```sh
npm run build
npm start
```

Production disables admin access and uploads unless `UPLOAD_TOKEN` is configured. Enter that token in `/admin`; it is sent as a Bearer key, kept only in React memory, and cleared on lock/refresh. The app does not put it in localStorage/sessionStorage. Wrong-key attempts are rate-limited. Never use a B2 key as the admin key, never put secrets in `VITE_` variables, and serve production over HTTPS. This is one owner key, not a multi-user account/role system.

Set `SITE_URL` to your actual public HTTPS origin so canonical/sitemap URLs are correct. Files, metadata and the traffic ledger are in gitignored `storage/` by default.

## GitHub Pages frontend

Public project address: **https://sanjeettiwari1299-eng.github.io/periodic-properties2/**.
The Pages deployment workflow publishes **only `dist/`**, never source credentials,
server storage, `.env` or the Node backend. The `github-pages` environment currently
allows `main`; a working-branch deployment requires an explicit environment branch
policy or merging the reviewed PR into `main`. A URL alone is not proof that this
version has been deployed—check the Actions deployment status.

```sh
npm run build:pages
npm run test:pages
```

The Pages build handles the repository subpath, packages the original public
catalog, prerenders homepage/document/subject/admin routes, generates sitemap and
404 navigation support, and includes a `.nojekyll` marker. Deep-link reloads work
for the built catalog. New backend-published resources use the Pages 404 redirect
until the next build prerenders their routes; rerun the workflow to update static
SEO and sitemap entries.

**Static-only mode:** free reading, notes downloads, search, bookmarks and subject
pages work. `/admin` clearly explains the missing backend and does not collect an
access key or pretend that PDF publishing works on static hosting. Browser-local
PDF uploads would not make documents available to other students, so there is no
fake upload workaround or public B2-key storage.

**Connect the existing secure admin/B2 backend:**

1. Deploy `server.js` on a Node host with persistent storage using the settings
   documented below. GitHub Pages cannot run it; operating costs/quotas are separate.
2. Set backend `FRONTEND_ORIGIN=https://sanjeettiwari1299-eng.github.io` (origin only,
   no repository path or trailing slash). CORS allows only this explicit origin;
   admin APIs still require the Bearer owner key and all B2 safety guards remain.
3. In GitHub **Settings → Secrets and variables → Actions → Variables**, add the
   **public repository variable** `VITE_API_BASE_URL=https://YOUR-BACKEND-HOST`.
   Use an HTTPS origin with no path. This variable is public, not a secret.
4. Re-run **Deploy Padhai to GitHub Pages**. The build fetches only the public
   backend catalog for prerendering; the browser uses that backend for current
   library data, authenticated publishing and budgeted PDF reads.
5. B2 keys, `UPLOAD_TOKEN`, billing-cap confirmation and usage ledgers remain on
   the backend, **never** in GitHub Pages variables or the frontend bundle.

The static build fails if a configured backend is inaccessible rather than
silently publishing an unrelated catalog. Remove `VITE_API_BASE_URL` and rebuild
to return to the original static starter library. A CDN/custom domain must have
its own frontend origin configured if it differs from this Pages host.

## Backblaze setup and free-tier safeguards

### Important: no zero-bill guarantee

The [official B2 pricing](https://www.backblaze.com/cloud-storage/pricing), checked 28 November 2026, includes the first **10 GB** of storage. Standard free egress is **3× average monthly stored data**, **not** a fixed 30 GB for every bucket. Class A/B/C calls are currently free for pay-as-you-go; optional Class D services have separate terms. Your provider's current terms and account dashboard are authoritative.

This app cannot enforce your account-wide bill. Other buckets, externally uploaded files, old versions, unfinished multipart uploads, paid optional features, concurrent external writers and hosting/CDN bandwidth can create costs. Provider caps can take time to apply and are not a blanket guarantee for every category. **Set account-level caps and alerts, monitor usage and use a dedicated bucket/account.** See [Backblaze's caps guide](https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts) and [cap limitations](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts). Alerts alone do not stop charges; Class D cannot be capped in the same way, so do not enable paid optional services for this setup.

### Configure

1. Create a **private**, dedicated B2 bucket and record its S3-compatible endpoint and region.
2. Create a bucket-scoped application key with `readFiles`, `writeFiles`, **`listFiles`** (inventory including retained versions) and **`deleteFiles`** (admin removal). Do not use a master key. Avoid external writes to this bucket.
3. In Backblaze **Caps & Alerts**, configure the lowest spend caps the console permits, ideally $0 for storage/downloads, and enable alerts. Review paid optional features and unfinished uploads. Wait for cap changes to apply.
4. Add the following server-side environment variables, then restart:

```dotenv
B2_ENDPOINT=https://s3.YOUR-REGION.backblazeb2.com
B2_REGION=YOUR-REGION
B2_BUCKET=YOUR-BUCKET
B2_KEY_ID=YOUR-KEY-ID
B2_APPLICATION_KEY=YOUR-APPLICATION-KEY
UPLOAD_TOKEN=YOUR-LONG-RANDOM-OWNER-KEY
SITE_URL=https://YOUR-DOMAIN
STORAGE_DIR=/data
MAX_STORAGE_BYTES=9000000000
B2_CAPS_CONFIRMED=true
# Start paused; set a positive byte budget ONLY after reviewing actual allowance.
MONTHLY_DOWNLOAD_LIMIT_BYTES=0
```

`B2_CAPS_CONFIRMED=true` is **your attestation**, not an API verification of provider caps. B2 uploads and reads remain paused unless it is true. Do not confirm it without setting provider caps. Partial B2 credential configuration prevents startup instead of silently falling back to local storage.

5. Log in at `/admin`. The panel inventories the whole configured bucket, including retained versions. Upload a small permission-cleared PDF and verify publication. To read it, explicitly set a conservative positive `MONTHLY_DOWNLOAD_LIMIT_BYTES` based on the **actual available billing-month allowance**, including usage by other clients. Restart. A newly populated bucket may have much less allowance than 3× its current size because the average is time-weighted. Do not blindly set 30 GB. Keep reconciling against the provider dashboard.

**No real B2 account has been live-tested here.** Tests use local mode and mocked B2 inventory; your live bucket/key/caps must still be checked. The panel saying B2 is configured is not proof of correct credentials or free billing.

### How the guards work

- `MAX_STORAGE_BYTES` defaults to **9,000,000,000** and cannot exceed it; lower limits or zero are allowed. This leaves nominal headroom below 10 GB but is not an account-wide guarantee. Before every B2 upload, a fully paginated inventory counts **all versions in the configured bucket**, not just this app's metadata. Inventory errors block uploading. Upload admission and metadata writes are serialised in one process. Other buckets and unfinished multipart uploads are outside this inventory.
- `MONTHLY_DOWNLOAD_LIMIT_BYTES` defaults to **0 for B2** (PDF reads paused), **1,000,000,000 for local development** if unset. It is a manual app budget, not a provider-verified free allowance. It can be set to zero to stop new reads immediately after restarting.
- Each file request atomically reserves the PDF's **entire stored size** before reading B2, including range requests. Retries, failed/aborted requests and small ranges can therefore exhaust the budget earlier; reservations are deliberately **not refunded**. Metadata-only HEAD requests do not fetch/reserve file bytes. The SDK does not silently retry B2 requests (`maxAttempts: 1`). New uploads record an ETag and reads use `IfMatch` to reject external changes.
- Reservations persist to `download-usage.json`, use UTC calendar-month counters, and are shared by all requests in the **single** application process. Corrupt ledgers fail closed. Counters are not the B2 invoice, and must be reconciled with its billing period. Never reset/delete the ledger or run additional instances to bypass the budget.
- PDFs stream **through the Node server**; range responses are supported and browser caching is enabled for one hour. There is no reusable signed B2 URL that bypasses the gateway. Hosting egress, CPU, storage and request limits are **separate** from B2's free tier. Cache hits in a browser may avoid new requests but are not assumed in the quota calculation.
- Do not make the bucket public or add a separate direct CDN/file URL: that would bypass this app's read budget. This implementation does not configure a CDN partnership or claim unlimited free bandwidth.

## Hosting and persistence

Use a Node host or Docker service with a **persistent volume** mounted as `STORAGE_DIR`. Even with B2, `documents.json` and `download-usage.json` must remain durable; back up both. Use exactly one server instance. JSON files are a small-project starting point, not a multi-instance transactional database.

```sh
docker build -t padhai .
docker run --rm -p 3000:3000 --env-file .env \
  -e SITE_URL=https://YOUR-DOMAIN -e STORAGE_DIR=/data \
  -v padhai-data:/data padhai
```

GitHub Pages runs only the separate static frontend build, not this backend. The raw-repository deployment has been replaced with a Vite Pages artifact workflow plus separate build/test CI. This app is not configured for ephemeral/serverless hosting. Vercel/serverless would need a durable database and atomic usage ledger, serverless API adapter and an upload/streaming strategy compatible with platform limits first.

This is an **owner-published, trusted-contributor pilot**. Before accepting arbitrary public uploads, add contributor accounts, moderation, malware/PDF safety scanning, abuse controls and a durable transactional database. The current PDF check validates MIME/header and size, not all embedded content. Published PDFs are publicly readable within the gateway budget; do not upload private information.

## Search visibility

Subject pages: `/chemistry-notes`, `/physics-notes`, `/mathematics-notes`, `/biology-notes`, `/study-skills`. Uploads get readable title-based document URLs with unique suffixes; changing an existing title is not currently supported. Older document IDs still work. Only the title/metadata are indexed for uploaded PDFs; OCR and PDF full-text extraction are not implemented.

Submit `/sitemap.xml` in Google Search Console once the domain is connected. Useful original resources and good links matter. No software can guarantee first position in Google.

## Verify

```sh
npm test                # build + isolated API/security/SEO/quota tests
npx playwright install --with-deps chromium
npm run test:e2e        # desktop/mobile publishing + reading flows
npm run test:pages      # true project-path static hosting and deep-link tests
```

Optional `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can point to a system Chromium. Tests use isolated storage, never a real B2 account. Test coverage includes concurrent admission/reservations, restart persistence, paused reads, B2 version inventory pagination, admin auth, publishing to a subject page and deletion.

## Rights and licence

Application source: MIT (`LICENSE`). Original starter resources in `data/documents.js`: **CC BY 4.0** (`CONTENT_LICENSE.md`). The original slide presentation is preserved with its existing provenance and is not re-licensed here. Community uploads keep their own rights; upload permission is not a blanket CC licence.

Only publish work you own or can redistribute. There is no Scribd scraping, paywall bypass or third-party document import. Educational material is introductory and not officially endorsed by CBSE/JEE/NEET; verify before formal instruction. Student access is free, but B2, hosting and domain costs are separate.
