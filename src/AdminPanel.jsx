import React, { useEffect, useState } from "react";
import {
  BookOpen,
  ArrowUpRight,
  ArrowLeft,
  ShieldCheck,
  HardDrive,
  Download,
  FileText,
  LogOut,
  LockKeyhole,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import UploadForm from "./UploadForm.jsx";
import "./admin.css";
import { appUrl, STATIC_ONLY, libraryRequest } from "./platform.js";

const bytes = (n) =>
  n >= 1e9
    ? `${(n / 1e9).toFixed(2)} GB`
    : n >= 1e6
      ? `${(n / 1e6).toFixed(1)} MB`
      : `${(n / 1e3).toFixed(1)} KB`;
function Meter({ used, limit }) {
  return (
    <div
      className="usage-meter"
      role="meter"
      aria-label="Budget used"
      aria-valuenow={Math.min(used, limit)}
      aria-valuemin={0}
      aria-valuemax={limit || 1}
    >
      <span
        style={{ width: `${limit ? Math.min(100, (used / limit) * 100) : 0}%` }}
      />
    </div>
  );
}
export default function AdminPanel() {
  const [token, setToken] = useState(null),
    [password, setPassword] = useState(""),
    [status, setStatus] = useState(null),
    [config, setConfig] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [notice, setNotice] = useState(null),
    [confirm, setConfirm] = useState(null),
    [formKey, setFormKey] = useState(0);
  useEffect(() => {
    document.title = "Admin panel | Padhai";
  }, []);
  const headers = (t) => (t ? { Authorization: `Bearer ${t}` } : {});
  async function refresh(t = token) {
    const [response, publicResponse] = await Promise.all([
      libraryRequest("/api/admin/status", {
        headers: headers(t),
        cache: "no-store",
      }),
      libraryRequest("/api/config", { cache: "no-store" }),
    ]);
    const data = await response.json();
    if (!response.ok)
      throw Error(data.error || "Unable to load the admin panel.");
    setStatus(data);
    setConfig(await publicResponse.json());
  }
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await refresh(password);
      setToken(password);
      setPassword("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function reload() {
    setBusy(true);
    setError("");
    try {
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(id) {
    setBusy(true);
    setError("");
    try {
      const res = await libraryRequest(`/api/admin/documents/${id}`, {
        method: "DELETE",
        headers: headers(token),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error || "Could not remove the resource.");
      setConfirm(null);
      setNotice({ message: "PDF removed from the library and storage." });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const logout = () => {
    setToken(null);
    setStatus(null);
    setConfig(null);
    setNotice(null);
    setError("");
  };
  const docs =
    status?.documents.filter((d) =>
      `${d.title} ${d.subject} ${d.level}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    ) || [];
  if (STATIC_ONLY)
    return (
      <div className="admin-shell">
        <header className="admin-topbar">
          <a className="brand" href={appUrl("/")}>
            <span className="brand-icon">
              <BookOpen size={23} />
            </span>
            <span>
              padhai<span className="brand-dot">.</span>
            </span>
          </a>
          <span className="admin-label">GITHUB PAGES EDITION</span>
        </header>
        <main className="admin-login">
          <div className="admin-login-art">
            <BookOpen strokeWidth={1} />
            <span>
              Your library.
              <br />
              Ready to explore.
            </span>
            <p>
              Hosted on GitHub Pages.
              <br />
              Open to every curious mind.
            </p>
            <span className="admin-login-flower">✳</span>
          </div>
          <section className="admin-login-form">
            <span className="modal-symbol">
              <ShieldCheck />
            </span>
            <div className="section-eyebrow">ONE MORE CONNECTION</div>
            <h1>
              The library is live.
              <br />
              Publishing needs a backend.
            </h1>
            <p>
              GitHub Pages serves the website, but cannot run the secure admin
              server. The public library and starter notes work here. PDF
              uploads, B2 storage and download-budget checks need the separate
              Node backend.
            </p>
            <div className="admin-warning">
              <AlertTriangle size={17} />
              <span>
                Never put B2 keys or your admin access key in GitHub Pages
                settings, browser code or public files.
              </span>
            </div>
            <ol className="pages-setup-list">
              <li>
                Deploy the included Node server on a host with persistent
                storage.
              </li>
              <li>
                Configure B2, the owner key and billing safeguards on that
                server.
              </li>
              <li>Set its FRONTEND_ORIGIN to this site's origin.</li>
              <li>
                Set the repository variable VITE_API_BASE_URL to the HTTPS
                backend origin and rerun the Pages workflow.
              </li>
            </ol>
            <a
              className="primary-button"
              href="https://github.com/sanjeettiwari1299-eng/periodic-properties2/blob/arena/3e838c95-periodic-properties2/README.md"
              target="_blank"
              rel="noreferrer"
            >
              Open setup guide <ExternalLink size={15} />
            </a>
            <a
              className="back-link"
              href={appUrl("/")}
              style={{ marginTop: 20 }}
            >
              <ArrowLeft size={14} />
              Back to the free library
            </a>
          </section>
        </main>
      </div>
    );
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <a className="brand" href={appUrl("/")}>
          <span className="brand-icon">
            <BookOpen size={23} />
          </span>
          <span>
            padhai<span className="brand-dot">.</span>
          </span>
        </a>
        <span className="admin-label">
          <LockKeyhole size={13} />
          OWNER WORKSPACE
        </span>
        <div>
          <a href={appUrl("/")} target="_blank" rel="noreferrer">
            View website <ArrowUpRight size={15} />
          </a>
          {token !== null && (
            <button onClick={logout}>
              <LogOut size={15} />
              Lock panel
            </button>
          )}
        </div>
      </header>
      {token === null ? (
        <main className="admin-login">
          <div className="admin-login-art">
            <BookOpen strokeWidth={1} />
            <span>
              Good notes.
              <br />
              Great beginnings.
            </span>
            <p>
              A quieter corner for the person
              <br />
              behind the open library.
            </p>
            <span className="admin-login-flower">✳</span>
          </div>
          <section className="admin-login-form">
            <span className="modal-symbol">
              <LockKeyhole />
            </span>
            <div className="section-eyebrow">YOUR LIBRARY STARTS HERE</div>
            <h1>
              A little space.
              <br />
              All yours to manage.
            </h1>
            <p>
              Upload your PDFs, choose a title and subject, and publish them
              straight to the student library.
            </p>
            <form onSubmit={login}>
              <label className="form-label">
                Admin access key
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Your server’s UPLOAD_TOKEN"
                  disabled={busy}
                />
              </label>
              <p className="admin-login-hint">
                Set <code>UPLOAD_TOKEN</code> in your server environment. Never
                use a B2 application key here. Local development without a token
                can continue with this field empty.
              </p>
              {error && (
                <div role="alert" className="form-error">
                  {error}
                </div>
              )}
              <button className="primary-button" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    Opening workspace…
                  </>
                ) : (
                  <>
                    Open admin panel <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </form>
            <span className="admin-privacy">
              <ShieldCheck size={14} />
              Access key stays in memory, not browser storage. Refresh locks the
              panel.
            </span>
            <a className="back-link" href={appUrl("/")}>
              <ArrowLeft size={13} />
              Back to the student library
            </a>
          </section>
        </main>
      ) : (
        <main className="admin-main">
          <section className="admin-heading">
            <div>
              <div className="section-eyebrow">
                A LITTLE CARE. A BETTER LIBRARY.
              </div>
              <h1>
                Your library, in your hands<span>.</span>
              </h1>
              <p>Publish something helpful. Give someone a head start.</p>
            </div>
            <button className="filter-button" onClick={reload} disabled={busy}>
              <RefreshCw size={14} className={busy ? "spin" : ""} />
              Refresh usage
            </button>
          </section>
          {status.developmentMode && (
            <div className="admin-warning">
              <AlertTriangle size={17} />
              <span>
                <strong>Local development — not password-protected.</strong> Set
                UPLOAD_TOKEN before exposing this panel publicly.
              </span>
            </div>
          )}
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="admin-success">
              <CheckCircle2 size={18} />
              <span>
                {notice.message}{" "}
                {notice.id && (
                  <a
                    href={appUrl(`/document/${notice.id}`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View published resource <ArrowUpRight size={13} />
                  </a>
                )}
              </span>
              <button
                aria-label="Dismiss notification"
                onClick={() => setNotice(null)}
              >
                ×
              </button>
            </div>
          )}
          <section className="admin-stats" aria-label="Library usage">
            <article>
              <span className="admin-stat-icon">
                <HardDrive size={19} />
              </span>
              <div className="admin-stat-label">{status.storage} storage</div>
              <strong>
                {bytes(status.usage.storageBytes)}{" "}
                <small>/ {bytes(status.usage.storageLimitBytes)}</small>
              </strong>
              <Meter
                used={status.usage.storageBytes}
                limit={status.usage.storageLimitBytes}
              />
              <p>Uploads stop at the safety ceiling.</p>
            </article>
            <article>
              <span className="admin-stat-icon">
                <Download size={19} />
              </span>
              <div className="admin-stat-label">
                Download budget · {status.usage.month} UTC
              </div>
              <strong>
                {bytes(status.usage.downloadReservedBytes)}{" "}
                <small>
                  /{" "}
                  {status.usage.downloadLimitBytes
                    ? bytes(status.usage.downloadLimitBytes)
                    : "not set"}
                </small>
              </strong>
              <Meter
                used={status.usage.downloadReservedBytes}
                limit={status.usage.downloadLimitBytes}
              />
              <p>
                {status.usage.downloadsPaused
                  ? "PDF reads paused — review safety setup."
                  : "Conservative app reservations, not a B2 bill."}
              </p>
            </article>
            <article>
              <span className="admin-stat-icon">
                <FileText size={19} />
              </span>
              <div className="admin-stat-label">Your published PDFs</div>
              <strong>
                {status.documents.length} <small>resources</small>
              </strong>
              <div className="admin-published-status">
                <span className="status-dot" />
                Visible in the student library
              </div>
              <p>Listed by the title and subject you choose.</p>
            </article>
          </section>
          <section className="admin-budget-note">
            <ShieldCheck size={21} />
            <div>
              <h2>Free-tier safeguards, not a zero-bill promise.</h2>
              <p>
                {status.usage.scope} The app ceiling is at most 9 GB. B2
                currently includes the first 10 GB; free standard downloads are
                3× average monthly storage, not a fixed 30 GB allowance.
                Provider caps and your entire account’s usage remain
                authoritative.
              </p>
              <div className="admin-checks">
                <span
                  className={status.usage.b2Paused ? "needs-setup" : "is-ready"}
                >
                  {status.storage === "Local storage"
                    ? "Local demo mode"
                    : status.usage.capsConfirmed
                      ? "Provider caps: owner-confirmed, not verified"
                      : "Provider caps: confirmation required"}
                </span>
                <span
                  className={
                    status.usage.downloadsPaused ? "needs-setup" : "is-ready"
                  }
                >
                  {status.usage.downloadsPaused
                    ? "Download gateway paused"
                    : "Download gateway budget active"}
                </span>
              </div>
              <details>
                <summary>Backblaze free-tier setup checklist</summary>
                <ol>
                  <li>
                    Use a dedicated B2 bucket/account. Storage elsewhere, old
                    versions and unfinished uploads may still cost money.
                  </li>
                  <li>
                    In Backblaze → Caps & Alerts, set the lowest spend caps the
                    console permits, ideally $0 for storage/downloads. Enable
                    alerts and allow settings time to apply. Disable paid
                    optional features such as Event Notifications.
                  </li>
                  <li>
                    Set <code>B2_CAPS_CONFIRMED=true</code> only after
                    configuring provider caps. This is your confirmation, not
                    automatic verification.
                  </li>
                  <li>
                    Set <code>MONTHLY_DOWNLOAD_LIMIT_BYTES</code> to a
                    conservative budget based on your actual billing-month
                    allowance. It defaults to 0 for B2, so downloads stay paused
                    until configured. Uploads stop at{" "}
                    <code>MAX_STORAGE_BYTES</code> (9 GB maximum).
                  </li>
                  <li>
                    Use one server instance and persistent storage. Back up both
                    metadata and the usage ledger; do not delete/reset them to
                    bypass limits.
                  </li>
                </ol>
                <p>
                  Every PDF request reserves its full size, including
                  retries/ranges. Browser caching may avoid requests.
                  Reservations are not refunded on failed/aborted requests.
                  Hosting bandwidth may have separate costs.
                </p>
                <a
                  href="https://www.backblaze.com/cloud-storage/pricing"
                  target="_blank"
                  rel="noreferrer"
                >
                  Official pricing <ExternalLink size={12} />
                </a>
                <a
                  href="https://www.backblaze.com/docs/cloud-storage-create-and-manage-caps-and-alerts"
                  target="_blank"
                  rel="noreferrer"
                >
                  Caps & Alerts guide <ExternalLink size={12} />
                </a>
              </details>
            </div>
          </section>
          <div className="admin-workspace">
            <section
              className="admin-upload-card"
              aria-label="Publish a resource"
            >
              <UploadForm
                key={formKey}
                config={config}
                adminToken={token}
                onSuccess={async (doc) => {
                  setNotice({
                    message: `“${doc.title}” is now live.`,
                    id: doc.id,
                  });
                  setFormKey((k) => k + 1);
                  try {
                    await refresh();
                  } catch (e) {
                    setError(
                      `Published successfully, but usage refresh failed: ${e.message}`,
                    );
                  }
                }}
              />
            </section>
            <section className="admin-documents">
              <div className="admin-documents-heading">
                <div className="section-eyebrow">
                  FROM YOUR DESK TO THEIR SCREEN
                </div>
                <h2>
                  Published resources <span>{status.documents.length}</span>
                </h2>
                <p>
                  These PDFs are live on your website. Starter notes are
                  separate.
                </p>
              </div>
              <label className="admin-search">
                <Search size={16} />
                <input
                  aria-label="Search published PDFs"
                  placeholder="Search title, subject or class…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
              <div className="admin-document-list">
                {docs.length === 0 ? (
                  <div className="admin-empty">
                    <BookOpen size={35} strokeWidth={1} />
                    <h3>
                      {query
                        ? "No matching PDFs."
                        : "Your next great resource goes here."}
                    </h3>
                    <p>
                      {query
                        ? "Try a different title or subject."
                        : "Upload a PDF, give it a clear title, and it will appear here and in the student library."}
                    </p>
                  </div>
                ) : (
                  docs.map((doc) => (
                    <article key={doc.id} className="admin-document">
                      <div className={`admin-file-icon ${doc.color}`}>
                        <FileText size={22} />
                        <small>PDF</small>
                      </div>
                      <div>
                        <span className="admin-doc-subject">
                          {doc.subject} · {doc.level} ·{" "}
                          {doc.exam === "Community"
                            ? "General notes"
                            : doc.exam}
                        </span>
                        <h3>
                          <a
                            href={appUrl(`/document/${doc.id}`)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {doc.title} <ArrowUpRight size={13} />
                          </a>
                        </h3>
                        <p>
                          {bytes(doc.size)} ·{" "}
                          {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            timeZone: "UTC",
                          })}
                        </p>
                        {confirm === doc.id ? (
                          <div className="admin-delete-confirm">
                            <p>
                              Remove this PDF from the website and permanently
                              delete its stored versions? Download reservations
                              are not refunded.
                            </p>
                            <button
                              disabled={busy}
                              onClick={() => remove(doc.id)}
                            >
                              Yes, permanently remove
                            </button>
                            <button
                              disabled={busy}
                              onClick={() => setConfirm(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="admin-doc-actions">
                            <a
                              href={appUrl(`/document/${doc.id}`)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View resource <ArrowUpRight size={12} />
                            </a>
                            <button
                              disabled={busy}
                              aria-label={`Remove ${doc.title}`}
                              onClick={() => setConfirm(doc.id)}
                            >
                              <Trash2 size={12} />
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>
          <div className="admin-bottom-note">
            <BookOpen size={15} />A little knowledge shared. A little
            possibility opened.
          </div>
        </main>
      )}
      <footer className="admin-footer">
        <span>Padhai · Owner workspace</span>
        <span>No public sign-ups. No keys in the browser bundle.</span>
        <a href={appUrl("/")}>
          Student library <ArrowUpRight size={12} />
        </a>
      </footer>
    </div>
  );
}
