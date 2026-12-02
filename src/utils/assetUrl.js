export function assetUrl(url, preview = false) {
  if (!url) return "";
  const path = preview && url.startsWith("/api/media/")
    ? url.replace("/api/media/", "/api/media/admin/").concat("/file")
    : url;
  if (path.startsWith("/api/") && import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL.replace(/\/$/, "")}${path}`;
  }
  return path;
}
