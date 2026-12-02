import { useEffect, useState } from "react";
import apiClient from "../services/api";
import baseline from "../data/defaultContent.json";
import { SiteContentContext } from "./siteContentState";

export function SiteContentProvider({ children, preview = false }) {
  const [content, setContent] = useState(baseline);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let pending = false;
    let queued = false;
    const load = (force = false) => {
      if (pending) { if (force) queued = true; return; }
      pending = true;
      return apiClient.get(preview ? "/api/site/preview" : "/api/site", { headers: { "Cache-Control": "no-cache" } })
      .then((response) => {
        if (!active) return;
        if (!response.data?.success || !response.data?.data?.content) throw new Error("The content API returned an invalid response.");
        setContent(response.data.data.content);
        setError("");
      })
      .catch((failure) => {
        if (!active) return;
        setError(preview ? "Draft preview is unavailable. Sign in and try again." : "The latest published content could not be loaded.");
        if (preview) setContent(null);
        else if (import.meta.env.DEV) setContent(baseline);
        else setContent(null);
        if (import.meta.env.DEV) console.warn("Portfolio content request failed:", failure.message);
      })
      .finally(() => { pending = false; if (active) setLoading(false); if (active && queued) { queued = false; load(); } });
    };
    load();
    const onPublished = (event) => { if (!preview && event.key === "portfolio:published") load(true); };
    const onFocus = () => { if (!preview && document.visibilityState === "visible") load(); };
    window.addEventListener("storage", onPublished);
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.removeEventListener("storage", onPublished); window.removeEventListener("focus", onFocus); };
  }, [preview]);

  return <SiteContentContext.Provider value={{ content, loading, error, preview }}>{children}</SiteContentContext.Provider>;
}

