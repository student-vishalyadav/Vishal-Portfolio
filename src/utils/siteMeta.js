import { assetUrl } from "./assetUrl";

const setMeta = (selector, attribute, value) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    if (selector.includes("property=")) element.setAttribute("property", selector.match(/property="([^"]+)"/)?.[1] || "");
    else element.setAttribute("name", selector.match(/name="([^"]+)"/)?.[1] || "");
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value || "");
};

export function applySiteMeta(content, project = null, preview = false) {
  const seo = content.seo;
  const title = project?.seoTitle || (project ? `${project.title} | ${content.brand.name}` : seo.title);
  const description = project?.seoDescription || (project ? project.summary || project.description : seo.description);
  document.title = title;
  setMeta('meta[name="description"]', "content", description);
  setMeta('meta[name="keywords"]', "content", seo.keywords);
  setMeta('meta[name="robots"]', "content", preview ? "noindex,nofollow" : seo.robots);
  setMeta('meta[property="og:title"]', "content", project ? title : seo.ogTitle || title);
  setMeta('meta[property="og:description"]', "content", project ? description : seo.ogDescription || description);
  setMeta('meta[property="og:site_name"]', "content", content.brand.siteName);
  const image = assetUrl(project?.thumbnailUrl || seo.ogImageUrl, preview);
  const absoluteImage = image ? new URL(image, seo.canonicalUrl || window.location.origin).href : "";
  setMeta('meta[property="og:image"]', "content", absoluteImage);
  setMeta('meta[property="twitter:title"]', "content", title);
  setMeta('meta[property="twitter:description"]', "content", description);
  setMeta('meta[property="twitter:image"]', "content", absoluteImage);
  const favicon = document.head.querySelector('link[rel="icon"]');
  if (favicon && content.brand.faviconUrl) favicon.href = assetUrl(content.brand.faviconUrl, preview);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (seo.canonicalUrl) {
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const base = seo.canonicalUrl.replace(/\/$/, "");
    canonical.href = project ? `${base}/projects/${encodeURIComponent(project.slug)}` : base;
  } else canonical?.remove();
  const structured = document.head.querySelector('script[type="application/ld+json"]');
  if (structured) structured.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: content.brand.name,
    jobTitle: content.hero.eyebrow.split("·")[0].trim(),
    address: { "@type": "PostalAddress", addressLocality: content.about.location },
    sameAs: [content.contact.socialLinks.github, content.contact.socialLinks.linkedin].filter(Boolean),
  });
}
