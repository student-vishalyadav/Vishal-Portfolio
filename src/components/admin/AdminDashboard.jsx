import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../services/api";
import baseline from "../../data/defaultContent.json";
import { assetUrl } from "../../utils/assetUrl";
import MediaField from "./MediaField";
import { uploadMediaFile } from "./mediaUpload";
import { cmsModules, getAtPath, newCollectionItem, setAtPath } from "./cmsModules";
import "../../admin.css";

const groups = ["Workspace", "Content", "Structure", "Settings"];
const sorted = (items) => [...items].sort((a, b) => a.order - b.order);
const messageOf = (error) => error.response?.data?.errors?.map((item) => `${item.path}: ${item.message}`).join("; ") || error.response?.data?.message || error.message || "Request failed.";

function FieldControl({ field, value, onChange, content, media, refreshMedia }) {
  const id = `cms-${field.path.replace(/\./g, "-")}`;
  const common = { id, className: "admin-input", value: value ?? "", onChange: (event) => onChange(event.target.value) };

  if (field.type === "checkbox") return <label className="admin-check"><input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} /><span>{field.label}</span></label>;
  if (field.type === "screenshots") return <div className="admin-field"><span className="admin-field__label">{field.label}</span><div className="admin-screenshots">{(value || []).map((shot, index) => <div className="admin-screenshot" key={index}><MediaField label={`Screenshot ${index + 1}`} value={shot.url} onChange={(url) => onChange(value.map((item, at) => at === index ? { ...item, url } : item))} media={media} refreshMedia={refreshMedia} /><input aria-label={`Screenshot ${index + 1} alternative text`} className="admin-input" placeholder="Alternative text" value={shot.alt} onChange={(event) => onChange(value.map((item, at) => at === index ? { ...item, alt: event.target.value } : item))} /><input aria-label={`Screenshot ${index + 1} caption`} className="admin-input" placeholder="Caption" value={shot.caption} onChange={(event) => onChange(value.map((item, at) => at === index ? { ...item, caption: event.target.value } : item))} /><button type="button" className="admin-text-button" onClick={() => onChange(value.filter((_, at) => at !== index))}>Remove screenshot</button></div>)}</div><button type="button" className="admin-secondary" onClick={() => onChange([...(value || []), { url: "", alt: "", caption: "" }])}>Add screenshot</button></div>;
  if (field.type === "list") return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><textarea {...common} rows="5" value={(value || []).join("\n")} onChange={(event) => onChange(event.target.value.split("\n"))} /><span className="admin-field__hint">One item per line.</span></label>;
  if (field.type === "textarea") return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><textarea {...common} rows="5" /></label>;
  if (field.type === "select" || field.type === "category") {
    const options = field.type === "category" ? content.skillCategories.map((item) => ({ value: item.id, label: item.title })) : field.options.map((item) => ({ value: item, label: item }));
    return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><select {...common}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
  }
  if (field.type === "media") return <MediaField label={field.label} value={value} onChange={onChange} media={media} refreshMedia={refreshMedia} allowPdf={field.path === "mediaUrl" || field.path === "url"} fallbackUrl={field.path === "profileImageUrl" ? content.hero.portraitUrl : ""} fallbackLabel="Hero portrait" />;
  if (field.type === "color") return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><span className="admin-color-field"><input {...common} type="color" /><code>{value}</code></span></label>;
  if (field.type === "number" || field.type === "nullableNumber") return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><input {...common} type="number" min={field.type === "nullableNumber" ? 1 : 0} max={field.type === "nullableNumber" ? 5 : 10000} value={value ?? ""} onChange={(event) => onChange(field.type === "nullableNumber" && event.target.value === "" ? null : Number(event.target.value))} /></label>;
  return <label className="admin-field" htmlFor={id}><span className="admin-field__label">{field.label}</span><input {...common} type={field.type === "email" ? "email" : "text"} /></label>;
}

function ObjectEditor({ module, content, setContent, media, refreshMedia }) {
  const object = getAtPath(content, module.path);
  return <div className="admin-form-grid">{module.fields.map((field) => <FieldControl key={field.path} field={field} value={getAtPath(object, field.path)} onChange={(value) => setContent((current) => setAtPath(current, `${module.path}.${field.path}`, value))} content={content} media={media} refreshMedia={refreshMedia} />)}</div>;
}

function CollectionEditor({ module, content, setContent, media, refreshMedia, selectedId, setSelectedId }) {
  const items = getAtPath(content, module.path) || [];
  const active = items.find((item) => item.id === selectedId) || sorted(items)[0];
  const updateItems = (next) => setContent((current) => setAtPath(current, module.path, next));
  const updateItem = (path, value) => updateItems(items.map((item) => item.id === active.id ? setAtPath(item, path, value) : item));
  const add = () => {
    const item = newCollectionItem(module, items);
    if (module.id === "skills") item.category = content.skillCategories[0]?.id || "frontend";
    updateItems([...items, item]);
    setSelectedId(item.id);
  };
  const remove = () => {
    if (!active || !window.confirm(`Delete ${active.title || active.name || active.label || active.id} from the draft?`)) return;
    updateItems(items.filter((item) => item.id !== active.id));
    setSelectedId(null);
  };
  const reorder = (fromId, toId) => {
    if (fromId === toId) return;
    const next = sorted(items);
    const from = next.findIndex((item) => item.id === fromId);
    const to = next.findIndex((item) => item.id === toId);
    if (from < 0 || to < 0) return;
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    updateItems(next.map((item, index) => ({ ...item, order: index + 1 })));
  };
  const moveBy = (direction) => {
    if (!active) return;
    const next = sorted(items);
    const index = next.findIndex((item) => item.id === active.id);
    const target = next[index + direction];
    if (target) reorder(active.id, target.id);
  };

  return <div className="admin-collection"><div className="admin-collection__list"><div className="admin-collection__list-head"><span>{items.length} entries</span>{!module.locked && <button type="button" className="admin-secondary" onClick={add}>Add new</button>}</div>{items.length === 0 && <p className="admin-empty">No entries yet. Add one to begin.</p>}{sorted(items).map((item) => <button type="button" draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", item.id)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); reorder(event.dataTransfer.getData("text/plain"), item.id); }} className={`admin-collection__row ${active?.id === item.id ? "is-active" : ""}`} key={item.id} onClick={() => setSelectedId(item.id)}><span>{item.title || item.name || item.label || item.role || item.degree || item.id}</span><small>{item.status || (item.visible === false || item.enabled === false ? "Hidden" : "Visible")}</small></button>)}</div>{active && <div className="admin-collection__editor"><div className="admin-collection__editor-head"><div><p className="admin-kicker">Editing</p><h3>{active.title || active.name || active.label || active.role || active.degree || active.id}</h3></div><div className="admin-inline-actions"><button type="button" className="admin-icon-button" onClick={() => moveBy(-1)} aria-label="Move up">↑</button><button type="button" className="admin-icon-button" onClick={() => moveBy(1)} aria-label="Move down">↓</button>{!module.locked && <button type="button" className="admin-text-button admin-text-button--danger" onClick={remove}>Delete</button>}</div></div><div className="admin-form-grid">{module.fields.map((field) => <FieldControl key={`${active.id}-${field.path}`} field={field} value={getAtPath(active, field.path)} onChange={(value) => updateItem(field.path, value)} content={content} media={media} refreshMedia={refreshMedia} />)}</div></div>}</div>;
}

function Overview({ content, metadata, messageTotal, unreadTotal, database, onOpen }) {
  const publishedProjects = metadata.published.projects.filter((item) => item.status === "published" && item.visibility === "public").length;
  const draftProjects = content.projects.filter((item) => item.status === "draft").length;
  const counts = [
    ["Projects", content.projects.length, `${publishedProjects} public · ${draftProjects} drafts`],
    ["Skills", content.skills.length, `${content.skillCategories.length} categories`],
    ["Experience", content.experience.length, "entries"],
    ["Inquiries", messageTotal, `${unreadTotal} unread`],
  ];
  return <div className="admin-overview"><div className="admin-metrics">{counts.map(([label, value, detail]) => <div className="admin-metric" key={label}><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>)}</div><div className="admin-overview__columns"><section><h3>Continue editing</h3><div className="admin-quick-list">{["projects", "hero", "services", "inbox", "seo"].map((id) => <button type="button" key={id} onClick={() => onOpen(id)}>{cmsModules.find((item) => item.id === id)?.label}<span>Open</span></button>)}</div></section><section><h3>Publishing status</h3><dl className="admin-status-list"><div><dt>Published revision</dt><dd>{metadata.publishedRevision}</dd></div><div><dt>Draft revision</dt><dd>{metadata.draftRevision}</dd></div><div><dt>Website</dt><dd>{content.settings.status}</dd></div><div><dt>Database</dt><dd>{database}</dd></div></dl><h3>Recent activity</h3>{metadata.activity?.length ? <ul className="admin-activity">{metadata.activity.slice(0, 5).map((item, index) => <li key={`${item.at}-${index}`}><span>{item.action}</span><small>{new Date(item.at).toLocaleString()}</small></li>)}</ul> : <p className="admin-empty">No administrative changes yet.</p>}<p className="admin-muted">Visitor analytics are not configured. No traffic estimates are shown.</p></section></div></div>;
}

function Inbox({ messages, search, setSearch, filter, setFilter, page, setPage, pages, total, timezone, refresh, notice }) {
  const filtered = messages;
  const update = async (id, path, body) => { try { await apiClient.patch(path.replace(":id", id), body); await refresh(); notice("Inquiry updated."); } catch (error) { notice(messageOf(error), true); } };
  const remove = async (id) => { if (!window.confirm("Permanently delete this inquiry?")) return; try { await apiClient.delete(`/api/admin/messages/${id}`); await refresh(); notice("Inquiry deleted."); } catch (error) { notice(messageOf(error), true); } };
  const exportCsv = async () => {
    try {
      const response = await apiClient.get("/api/admin/messages/export", { params: { filter, search }, responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a"); link.href = url; link.download = "portfolio-inquiries.csv"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { notice(messageOf(error), true); }
  };
  return <div><div className="admin-toolbar"><input className="admin-input" aria-label="Search inquiries" placeholder="Search sender, email, subject or message" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><select className="admin-input" aria-label="Filter inquiries" value={filter} onChange={(event) => { setFilter(event.target.value); setPage(1); }}>{["all", "unread", "read", "archived", "spam"].map((option) => <option key={option}>{option}</option>)}</select><button type="button" className="admin-secondary" onClick={exportCsv} disabled={total === 0}>Export CSV</button></div>{filtered.length === 0 && <p className="admin-empty">No inquiries match this view.</p>}<div className="admin-inbox-list">{filtered.map((item) => <article className="admin-inquiry" key={item._id}><div className="admin-inquiry__head"><div><strong>{item.name}</strong><a href={`mailto:${item.email}`}>{item.email}</a></div><span>{new Date(item.createdAt).toLocaleString(undefined, { timeZone: timezone })}</span></div><h3>{item.subject}</h3><p>{item.message}</p><div className="admin-inquiry__actions"><button type="button" onClick={() => update(item._id, "/api/admin/messages/:id/read", { read: !item.read })}>{item.read ? "Mark unread" : "Mark read"}</button>{item.status === "archived" || item.status === "spam" ? <button type="button" onClick={() => update(item._id, "/api/admin/messages/:id/status", { status: "active" })}>Restore</button> : <><button type="button" onClick={() => update(item._id, "/api/admin/messages/:id/status", { status: "archived" })}>Archive</button><button type="button" onClick={() => update(item._id, "/api/admin/messages/:id/status", { status: "spam" })}>Spam</button></>}<a href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}>Reply</a><button type="button" onClick={() => remove(item._id)}>Delete</button></div></article>)}</div><div className="admin-pagination"><span>{total} matching inquiries · Page {page} of {pages}</span><div><button type="button" className="admin-secondary" onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1}>Previous</button><button type="button" className="admin-secondary" onClick={() => setPage(Math.min(pages, page + 1))} disabled={page >= pages}>Next</button></div></div></div>;
}

function MediaLibrary({ media, refresh, notice }) {
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState("");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const visibleMedia = media.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) && (type === "all" || (type === "images" ? item.mimeType.startsWith("image/") : item.mimeType === "application/pdf")));
  const upload = async (event) => {
    event.preventDefault();
    if (!file) return;
    setBusy(true); setProgress(0);
    try {
      await uploadMediaFile(file, { alt, allowPdf: true, onProgress: setProgress });
      setFile(null); if (fileInput.current) fileInput.current.value = "";
      setAlt(""); setProgress(0); await refresh(); notice("File uploaded. Select it in a content field, save the draft, then publish.");
    } catch (error) { notice(messageOf(error), true); } finally { setBusy(false); }
  };
  const remove = async (item) => { if (!window.confirm(`Delete ${item.name}? Referenced files cannot be deleted.`)) return; try { await apiClient.delete(`/api/media/admin/${item._id}`); await refresh(); notice("File deleted."); } catch (error) { notice(messageOf(error), true); } };
  return <div className="admin-media"><form className="admin-upload" onSubmit={upload}><label className="admin-field"><span className="admin-field__label">Image or PDF</span><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} required /></label><label className="admin-field"><span className="admin-field__label">Alternative text for images</span><input className="admin-input" value={alt} onChange={(event) => setAlt(event.target.value)} maxLength="200" /></label><p className="admin-muted">JPEG, PNG, WebP, or PDF. Maximum 5 MB. Large images are reduced before upload.</p><button className="admin-primary" type="submit" disabled={busy}>{busy ? `Uploading ${progress}%` : "Upload file"}</button></form><div className="admin-toolbar"><input className="admin-input" aria-label="Search media" placeholder="Search files" value={search} onChange={(event) => setSearch(event.target.value)} /><select className="admin-input" aria-label="Filter media type" value={type} onChange={(event) => setType(event.target.value)}><option value="all">All files</option><option value="images">Images</option><option value="pdf">PDFs</option></select></div><div className="admin-media__list">{visibleMedia.length === 0 && <p className="admin-empty">No uploaded media match this view.</p>}{visibleMedia.map((item) => <article className="admin-media__item" key={item._id}><div>{item.mimeType.startsWith("image/") ? <img src={assetUrl(item.previewUrl)} alt={item.alt || ""} loading="lazy" /> : <span className="admin-pdf">PDF</span>}</div><div><strong>{item.name}</strong><p>{item.alt || "No alternative text"}</p><small>{Math.ceil(item.size / 1024)} KB · {new Date(item.createdAt).toLocaleDateString()}</small><div className="admin-inline-actions"><button type="button" onClick={() => navigator.clipboard.writeText(item.url).then(() => notice("Media URL copied."))}>Copy URL</button><a href={assetUrl(item.previewUrl)} target="_blank" rel="noreferrer">Preview</a><button type="button" onClick={() => remove(item)}>Delete</button></div></div></article>)}</div></div>;
}

function Security({ notice, navigate }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) { notice("New passwords do not match.", true); return; }
    setBusy(true);
    try {
      await apiClient.post("/api/auth/change-password", { currentPassword, newPassword });
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      navigate("/admin/login", { replace: true });
    } catch (error) { notice(messageOf(error), true); }
    finally { setBusy(false); }
  };
  return <form className="admin-security" onSubmit={submit}><p>Choose a unique password of at least 14 characters. Changing it signs out existing sessions.</p><label className="admin-field"><span className="admin-field__label">Current password</span><input className="admin-input" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label><label className="admin-field"><span className="admin-field__label">New password</span><input className="admin-input" type="password" autoComplete="new-password" minLength="14" maxLength="128" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label><label className="admin-field"><span className="admin-field__label">Confirm new password</span><input className="admin-input" type="password" autoComplete="new-password" minLength="14" maxLength="128" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label><button type="submit" className="admin-primary" disabled={busy}>{busy ? "Changing…" : "Change password"}</button></form>;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeModule, setActiveModule] = useState("overview");
  const [selectedId, setSelectedId] = useState(null);
  const [content, setContent] = useState(null);
  const [savedContent, setSavedContent] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageTotal, setMessageTotal] = useState(0);
  const [messagePages, setMessagePages] = useState(1);
  const [messagePage, setMessagePage] = useState(1);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [media, setMedia] = useState([]);
  const [database, setDatabase] = useState("checking");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [messageSearch, setMessageSearch] = useState("");
  const [messageFilter, setMessageFilter] = useState("all");
  const dirty = useMemo(() => Boolean(content && savedContent && JSON.stringify(content) !== JSON.stringify(savedContent)), [content, savedContent]);
  const module = cmsModules.find((item) => item.id === activeModule) || cmsModules[0];

  const showNotice = useCallback((text, isError = false) => { if (isError) setError(text); else { setNotice(text); setError(""); } }, []);
  const refreshMessages = useCallback(async () => {
    const [inbox, stats] = await Promise.all([
      apiClient.get("/api/admin/messages", { params: { search: messageSearch, filter: messageFilter, page: messagePage, limit: 25 } }),
      apiClient.get("/api/admin/stats"),
    ]);
    setMessages(inbox.data.data.items || []);
    setMessageTotal(inbox.data.data.total || 0);
    setMessagePages(inbox.data.data.pages || 1);
    setUnreadTotal(stats.data.data.unreadMessages || 0);
  }, [messageSearch, messageFilter, messagePage]);
  const refreshMedia = useCallback(async () => { const response = await apiClient.get("/api/media/admin"); setMedia(response.data.data || []); }, []);
  const reloadContent = useCallback(async () => { const response = await apiClient.get("/api/site/admin"); setContent(response.data.data.draft); setSavedContent(response.data.data.draft); setMetadata(response.data.data); }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const auth = await apiClient.get("/api/auth/me");
        if (!active) return;
        setUser(auth.data.data);
        const [site, inbox, library, health] = await Promise.allSettled([
          apiClient.get("/api/site/admin"), apiClient.get("/api/admin/messages"),
          apiClient.get("/api/media/admin"), apiClient.get("/api/health"),
        ]);
        if (!active) return;
        if (site.status === "fulfilled") { setContent(site.value.data.data.draft); setSavedContent(site.value.data.data.draft); setMetadata(site.value.data.data); }
        else setError(messageOf(site.reason));
        if (inbox.status === "fulfilled") {
          setMessages(inbox.value.data.data.items || []);
          setMessageTotal(inbox.value.data.data.total || 0);
          setMessagePages(inbox.value.data.data.pages || 1);
        }
        if (library.status === "fulfilled") setMedia(library.value.data.data || []);
        if (health.status === "fulfilled") setDatabase(health.value.data.database || "unknown");
      } catch { if (active) navigate("/admin/login", { replace: true }); }
      finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!dirty) return undefined;
    const beforeUnload = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [dirty]);

  useEffect(() => {
    if (!user) return undefined;
    const timer = setTimeout(() => { refreshMessages().catch((failure) => showNotice(messageOf(failure), true)); }, 250);
    return () => clearTimeout(timer);
  }, [user, refreshMessages, showNotice]);

  const saveDraft = async () => {
    if (!content || !metadata) return null;
    const snapshot = structuredClone(content);
    const response = await apiClient.put("/api/site/draft", { content: snapshot, expectedRevision: metadata.draftRevision });
    setSavedContent(snapshot);
    setMetadata((current) => ({ ...current, draftRevision: response.data.data.draftRevision, updatedAt: response.data.data.updatedAt }));
    showNotice("Draft saved. The public site is unchanged until you publish.");
    return response.data.data.draftRevision;
  };
  const runSave = async () => { setBusy(true); try { await saveDraft(); } catch (failure) { showNotice(messageOf(failure), true); } finally { setBusy(false); } };
  const publish = async () => {
    if (!window.confirm("Publish the current draft to the public portfolio?")) return;
    setBusy(true);
    try {
      const revision = dirty ? await saveDraft() : metadata.draftRevision;
      const response = await apiClient.post("/api/site/publish", { expectedRevision: revision });
      setMetadata((current) => ({ ...current, publishedRevision: response.data.data.publishedRevision, publishedAt: response.data.data.publishedAt }));
      await reloadContent();
      localStorage.setItem("portfolio:published", String(response.data.data.publishedRevision));
      showNotice("Portfolio published. Public pages will use this content on reload.");
    } catch (failure) { showNotice(messageOf(failure), true); } finally { setBusy(false); }
  };
  const preview = async () => {
    const previewWindow = window.open("about:blank", "_blank");
    if (previewWindow) previewWindow.opener = null;
    setBusy(true);
    try {
      if (dirty) await saveDraft();
      if (previewWindow) previewWindow.location.replace("/admin/preview");
      else navigate("/admin/preview");
    }
    catch (failure) { previewWindow?.close(); showNotice(messageOf(failure), true); }
    finally { setBusy(false); }
  };
  const restore = async (revision) => {
    if (!window.confirm(`Restore published version ${revision} into the draft? Current unsaved changes will be lost.`)) return;
    setBusy(true);
    try { const response = await apiClient.post(`/api/site/restore/${revision}`, { expectedRevision: metadata.draftRevision }); setContent(response.data.data.draft); setSavedContent(response.data.data.draft); await reloadContent(); showNotice(`Version ${revision} restored to draft. Publish when ready.`); }
    catch (failure) { showNotice(messageOf(failure), true); }
    finally { setBusy(false); }
  };
  const downloadBackup = async () => {
    setBusy(true);
    try {
      const response = await apiClient.get("/api/site/export", { responseType: "blob", timeout: 120000 });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showNotice("Backup downloaded. Store it securely; it includes messages and media.");
    } catch (failure) { showNotice(messageOf(failure), true); }
    finally { setBusy(false); }
  };
  const logout = async () => { if (dirty && !window.confirm("Discard unsaved changes and sign out?")) return; try { await apiClient.post("/api/auth/logout"); } finally { localStorage.removeItem("admin_token"); localStorage.removeItem("admin_user"); delete apiClient.defaults.headers.common.Authorization; navigate("/admin/login"); } };
  const openModule = (id) => { setActiveModule(id); setSelectedId(null); setSidebarOpen(false); };

  if (loading) return <div className="admin-app admin-loading" role="status"><span>Loading your workspace…</span></div>;
  if (!content || !metadata) return <div className="admin-app admin-loading" role="alert"><div><h1>Editor unavailable</h1><p>{error || "The content database could not be reached."}</p><button className="admin-secondary" onClick={() => window.location.reload()}>Retry</button></div></div>;

  return <div className="admin-app"><a className="admin-skip" href="#admin-main">Skip to editor</a><aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""} ${collapsed ? "is-collapsed" : ""}`}><div className="admin-sidebar__top"><Link to="/" className="admin-brand"><strong>VY<span>.</span></strong><span>{!collapsed && "Vishal / Studio"}</span></Link><button type="button" className="admin-collapse" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? "»" : "«"}</button></div><nav aria-label="Admin navigation">{groups.map((group) => <div className="admin-nav-group" key={group}>{!collapsed && <p>{group}</p>}{cmsModules.filter((item) => item.group === group).map((item) => <button type="button" key={item.id} className={activeModule === item.id ? "is-active" : ""} onClick={() => openModule(item.id)} title={item.label} aria-current={activeModule === item.id ? "page" : undefined}><span>{collapsed ? item.label.slice(0, 1) : item.label}</span>{!collapsed && item.id === "inbox" && messages.some((message) => !message.read) && <small>{messages.filter((message) => !message.read).length}</small>}</button>)}</div>)}</nav><div className="admin-sidebar__footer">{!collapsed && <span>{user?.email}</span>}<button type="button" onClick={logout}>Sign out</button></div></aside><div className="admin-main-shell"><header className="admin-topbar"><button type="button" className="admin-mobile-menu" onClick={() => setSidebarOpen((value) => !value)} aria-expanded={sidebarOpen} aria-label="Toggle navigation">Menu</button><div className="admin-breadcrumb">Portfolio <span>/</span> {module.group} <span>/</span> <strong>{module.label}</strong></div><div className="admin-topbar__actions"><Link to="/" target="_blank" rel="noreferrer">View site</Link><button type="button" onClick={preview} disabled={busy}>Preview draft</button><button type="button" className="admin-primary" onClick={publish} disabled={busy}>Publish</button></div></header><main id="admin-main" className="admin-main"><div className="admin-page-head"><div><p className="admin-kicker">{module.group}</p><h1>{module.label}</h1><p>{module.kind === "overview" ? "A clear view of your content and publishing state." : module.kind === "inbox" ? "Review and respond to portfolio inquiries." : module.kind === "history" ? "Restore a published snapshot into the draft." : module.kind === "mediaLibrary" ? "Upload and manage files used throughout the site." : module.kind === "security" ? "Change the administrator password and end existing sessions." : "Edit the draft, then preview and publish when ready."}</p></div><div className="admin-page-head__actions"><span className={`admin-dirty ${dirty ? "is-dirty" : ""}`}>{dirty ? "Unsaved changes" : "Draft saved"}</span>{module.kind !== "overview" && module.kind !== "inbox" && module.kind !== "mediaLibrary" && module.kind !== "history" && module.kind !== "security" && <button type="button" className="admin-primary" onClick={runSave} disabled={busy || !dirty}>{busy ? "Working…" : "Save draft"}</button>}</div></div>{error && <div role="alert" className="admin-alert admin-alert--error"><p>{error}</p><button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}{notice && <div role="status" className="admin-alert"><p>{notice}</p><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notice">×</button></div>}{module.kind === "overview" && <Overview content={content} metadata={metadata} messageTotal={messageTotal} unreadTotal={unreadTotal} database={database} onOpen={openModule} />}{module.kind === "object" && <><ObjectEditor module={module} content={content} setContent={setContent} media={media} refreshMedia={refreshMedia} />{module.id === "appearance" && <div className="admin-appearance-preview" style={{ background: content.appearance.paper, color: content.appearance.ink, borderColor: content.appearance.line }}><p>Live color preview</p><strong>Clear type. Quiet color.</strong><span style={{ color: content.appearance.accent }}>Accent sample</span><button type="button" className="admin-text-button" onClick={() => setContent((current) => setAtPath(current, "appearance", baseline.appearance))}>Reset appearance to original</button></div>}</>}{module.kind === "collection" && <CollectionEditor module={module} content={content} setContent={setContent} media={media} refreshMedia={refreshMedia} selectedId={selectedId} setSelectedId={setSelectedId} />}{module.kind === "inbox" && <Inbox messages={messages} search={messageSearch} setSearch={setMessageSearch} filter={messageFilter} setFilter={setMessageFilter} page={messagePage} setPage={setMessagePage} pages={messagePages} total={messageTotal} timezone={content.settings.timezone} refresh={refreshMessages} notice={showNotice} />}{module.kind === "mediaLibrary" && <MediaLibrary media={media} refresh={refreshMedia} notice={showNotice} />}{module.kind === "history" && <div className="admin-history"><div className="admin-history__export"><div><strong>Download a complete data backup</strong><span>Includes content snapshots, inquiries, and uploaded media.</span></div><button type="button" className="admin-secondary" onClick={downloadBackup} disabled={busy}>Download JSON</button></div>{metadata.versions?.slice().reverse().map((version) => <div key={version.revision}><div><strong>Revision {version.revision}</strong><span>{new Date(version.publishedAt).toLocaleString()} · {version.actor}</span></div><button type="button" className="admin-secondary" onClick={() => restore(version.revision)} disabled={busy}>Restore to draft</button></div>)}</div>}{module.kind === "security" && <Security notice={showNotice} navigate={navigate} />}</main></div>{sidebarOpen && <button className="admin-sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}</div>;
}
