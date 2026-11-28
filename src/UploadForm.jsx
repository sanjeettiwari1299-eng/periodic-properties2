import { libraryRequest } from "./platform.js";
import React, { useState, useRef } from "react";
import {
  Upload,
  FileText,
  ArrowUpRight,
  Loader2,
  ShieldCheck,
} from "lucide-react";
const subjects = [
  "Chemistry",
  "Physics",
  "Mathematics",
  "Biology",
  "Study skills",
].map((name) => ({ name }));
export default function UploadForm({ config, onSuccess, adminToken }) {
  const [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [drag, setDrag] = useState(false);
  const fileInput = useRef();
  const choose = (f) => {
    setError("");
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf"))
      return setError("Please choose a PDF file.");
    if (f.size > 20 * 1024 * 1024)
      return setError("Please choose a file smaller than 20 MB.");
    setFile(f);
  };
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!file) return setError("Please choose a PDF to share.");
    const form = new FormData(e.currentTarget);
    const token = adminToken ?? form.get("token");
    form.delete("token");
    form.set("file", file);
    form.set("rights", form.get("rights") === "on" ? "true" : "false");
    setBusy(true);
    try {
      const res = await libraryRequest("/api/documents", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      const data = await res.json();
      if (!res.ok)
        throw Error(data.error || "Upload failed. Please try again.");
      onSuccess(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <span className="modal-symbol">
        <Upload />
      </span>
      <div className="section-eyebrow">PASS A LITTLE KNOWLEDGE ON</div>
      <h2 id="modal-title">Someone needs your notes.</h2>
      <p>Share a resource. Make their next chapter a little easier.</p>
      <div className="storage-status">
        <span className="status-dot" />
        {config
          ? `${config.storage} ${config.storage === "Backblaze B2" ? "configured" : "active"}`
          : "Checking storage…"}
        <span>PDF · up to 20 MB</span>
      </div>
      {config && !config.uploadEnabled ? (
        <div className="form-error">
          Uploads are paused. Review the server configuration and the B2 safety
          checklist before publishing.
        </div>
      ) : (
        <form onSubmit={submit}>
          <input
            type="file"
            ref={fileInput}
            accept="application/pdf,.pdf"
            className="file-input"
            aria-label="Choose PDF"
            onChange={(e) => choose(e.target.files[0])}
          />
          <button
            className={`drop-zone ${drag ? "dragging" : ""} ${file ? "has-file" : ""}`}
            type="button"
            disabled={busy}
            onClick={() => fileInput.current.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              choose(e.dataTransfer.files[0]);
            }}
          >
            {file ? (
              <>
                <FileText size={27} />
                <strong>{file.name}</strong>
                <span>
                  {(file.size / 1024 / 1024).toFixed(2)} MB · Click to change
                </span>
              </>
            ) : (
              <>
                <Upload size={25} />
                <strong>
                  Drop your PDF here, or <span>browse files</span>
                </strong>
                <span>A little file. A big difference.</span>
              </>
            )}
          </button>
          <label className="form-label">
            Resource title
            <input
              required
              name="title"
              minLength={3}
              maxLength={120}
              placeholder="e.g. Chemical Bonding — My Revision Notes"
              disabled={busy}
            />
          </label>
          <div className="form-row">
            <label className="form-label">
              Subject
              <select
                name="subject"
                aria-label="Subject"
                required
                disabled={busy}
              >
                <option value="">Choose a subject</option>
                {subjects.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
              </select>
            </label>
            <label className="form-label">
              Class
              <select name="level" aria-label="Class" required disabled={busy}>
                <option value="">Choose a class</option>
                {["Class 10", "Class 11", "Class 12", "All levels"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="form-label">
            Exam / collection
            <select name="exam" aria-label="Exam / collection" disabled={busy}>
              <option value="Community">General notes</option>
              <option>JEE</option>
              <option>NEET</option>
              <option>CBSE</option>
            </select>
          </label>
          <label className="form-label">
            Your name
            <input
              required
              name="author"
              maxLength={80}
              placeholder="Give your work a name to remember"
              disabled={busy}
            />
          </label>
          <label className="form-label">
            A short description <span>(optional)</span>
            <textarea
              name="description"
              maxLength={500}
              placeholder="What will someone learn?"
              rows={2}
              disabled={busy}
            />
          </label>
          {config?.tokenRequired && adminToken === undefined && (
            <label className="form-label">
              Contributor token
              <input
                type="password"
                name="token"
                required
                autoComplete="off"
                placeholder="Provided by the library administrator"
                disabled={busy}
              />
            </label>
          )}
          <label className="rights-check">
            <input required type="checkbox" name="rights" disabled={busy} />
            <span>
              I created this resource or have permission to share it publicly.
              It contains no private information.
            </span>
          </label>
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <button
            className="primary-button upload-submit"
            disabled={busy || !config}
          >
            {busy ? (
              <>
                <Loader2 size={17} className="spin" />
                Sharing your resource…
              </>
            ) : (
              <>
                Add to the open library <ArrowUpRight size={17} />
              </>
            )}
          </button>
          <p className="upload-fineprint">
            <ShieldCheck size={13} />
            Only original, openly licensed or permission-cleared resources.
          </p>
        </form>
      )}
    </>
  );
}
