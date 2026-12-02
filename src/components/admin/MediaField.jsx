import { useEffect, useRef, useState } from "react";
import { uploadMediaFile } from "./mediaUpload";
import { assetUrl } from "../../utils/assetUrl";

const errorMessage = (error) => error.response?.data?.message || error.message || "Upload failed.";

export default function MediaField({ label, value, onChange, media, refreshMedia, allowPdf = false, fallbackUrl = "", fallbackLabel = "" }) {
  const input = useRef(null);
  const libraryButton = useRef(null);
  const dialog = useRef(null);
  const searchInput = useRef(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [size, setSize] = useState(null);
  const inherited = !value && Boolean(fallbackUrl);
  const effectiveValue = value || fallbackUrl;
  const selected = media.find((item) => item.url === effectiveValue);
  const noun = allowPdf ? "file" : "image";
  const isPdf = selected?.mimeType === "application/pdf" || /\.pdf(?:[?#]|$)/i.test(effectiveValue || "");
  const filtered = media.filter((item) => (allowPdf || item.mimeType.startsWith("image/")) && item.name.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    if (!effectiveValue || selected?.size) return undefined;
    let active = true;
    fetch(assetUrl(effectiveValue, true), { method: "HEAD", credentials: "include" })
      .then((response) => { if (active && response.ok) setSize(Number(response.headers.get("content-length")) || null); })
      .catch(() => {});
    return () => { active = false; };
  }, [effectiveValue, selected?.size]);

  useEffect(() => {
    if (!libraryOpen) return undefined;
    const returnFocus = libraryButton.current;
    searchInput.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") setLibraryOpen(false);
      if (event.key !== "Tab" || !dialog.current) return;
      const focusable = [...dialog.current.querySelectorAll('button:not([disabled]), input:not([disabled])')];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); returnFocus?.focus(); };
  }, [libraryOpen]);

  const chooseFile = () => input.current?.click();
  const upload = async (file) => {
    if (!file) return;
    setError(""); setMessage(""); setProgress(0);
    try {
      const item = await uploadMediaFile(file, { allowPdf, onProgress: setProgress });
      setDimensions(""); setSize(null);
      onChange(item.url);
      try { await refreshMedia(); }
      catch { setError("File uploaded and selected, but the library list could not refresh. Reload the editor if needed."); }
      setMessage("File selected. Save the draft and publish to update the public site.");
      setLibraryOpen(false);
    } catch (failure) { setError(errorMessage(failure)); }
    finally { setProgress(null); if (input.current) input.current.value = ""; }
  };
  const select = (item) => {
    onChange(item.url);
    setDimensions(""); setSize(null);
    setLibraryOpen(false);
    setError("");
    setMessage("File selected. Save the draft and publish to update the public site.");
  };
  const remove = () => { onChange(""); setDimensions(""); setSize(null); setMessage(fallbackUrl ? `This section will use ${fallbackLabel}. Save and publish to update the public site.` : "File removed from this draft. Save and publish to update the public site."); };

  return <div className="admin-field admin-media-field">
    <span className="admin-field__label">{label}</span>
    {fallbackUrl && <span className="admin-field__hint">Leave this empty to use {fallbackLabel} automatically.</span>}
    <div className={`admin-media-field__drop ${dragging ? "is-dragging" : ""}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { event.preventDefault(); setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); upload(event.dataTransfer.files?.[0]); }}>
      {effectiveValue ? <div className="admin-media-field__selected">{isPdf ? <span className="admin-media-field__pdf">PDF</span> : <img key={effectiveValue} src={assetUrl(effectiveValue, true)} alt={`${label} preview`} onLoad={(event) => setDimensions(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}px`)} onError={() => setError("This image could not be loaded. Select another file or check its URL.")} />}
        <div><strong>{selected?.name || (effectiveValue.startsWith("/api/media/") ? "Uploaded image" : effectiveValue.split("/").at(-1))}</strong><small>{selected?.size || size ? `${Math.ceil((selected?.size || size) / 1024)} KB` : "Size unavailable"}{dimensions && !isPdf ? ` · ${dimensions}` : ""}</small><span>{inherited ? `Following ${fallbackLabel}` : "Selected for this field"}</span></div>
      </div> : <p>Drop a {noun} here, or choose one below.</p>}
    </div>
    <input ref={input} type="file" className="visually-hidden" accept={allowPdf ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp"} onChange={(event) => upload(event.target.files?.[0])} aria-label={`Upload ${label}`} />
    <div className="admin-media-field__actions"><button className="admin-secondary" type="button" onClick={chooseFile} disabled={progress !== null}>{value ? `Replace ${noun}` : `Upload new ${noun}`}</button><button ref={libraryButton} className="admin-secondary" type="button" onClick={() => { setSearch(""); setLibraryOpen(true); }} disabled={progress !== null}>Choose from media library</button>{value && <button className="admin-text-button" type="button" onClick={remove}>{fallbackUrl ? `Use ${fallbackLabel}` : `Remove ${noun}`}</button>}</div>
    {progress !== null && <div className="admin-media-field__progress" role="status"><progress max="100" value={progress} /> Uploading {progress}%</div>}
    {message && <p className="admin-media-field__message" role="status">{message}</p>}
    {error && <p className="admin-media-field__error" role="alert">{error}</p>}
    <button className="admin-media-field__advanced" type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen}>Advanced: use image URL</button>
    {advancedOpen && <label className="admin-media-field__url">Image URL<input className="admin-input" type="url" value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder="/existing-image.jpg or https://…" /></label>}
    {libraryOpen && <div className="admin-media-dialog__backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLibraryOpen(false); }}><section ref={dialog} className="admin-media-dialog" role="dialog" aria-modal="true" aria-label={`Choose ${label}`}><div className="admin-media-dialog__head"><div><p className="admin-kicker">Media library</p><h2>Choose {label.toLowerCase()}</h2></div><button type="button" onClick={() => setLibraryOpen(false)} aria-label="Close media library">×</button></div><div className="admin-media-dialog__toolbar"><input ref={searchInput} className="admin-input" placeholder="Search files" aria-label="Search media" value={search} onChange={(event) => setSearch(event.target.value)} /><button className="admin-secondary" type="button" onClick={chooseFile}>Upload new image</button></div><div className="admin-media-dialog__grid">{filtered.length ? filtered.map((item) => <button className={item.url === effectiveValue ? "is-selected" : ""} type="button" key={item._id} onClick={() => select(item)}>{item.mimeType === "application/pdf" ? <span className="admin-media-field__pdf">PDF</span> : <img src={assetUrl(item.previewUrl)} alt="" loading="lazy" />}<strong>{item.name}</strong><small>{Math.ceil(item.size / 1024)} KB</small></button>) : <p className="admin-empty">No matching files. Upload one to use it here.</p>}</div></section></div>}
  </div>;
}
