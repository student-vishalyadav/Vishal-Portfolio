import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { getPublishedSite } from "./cms.service.js";

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../../../frontend/dist");
const escapeHtml = (value = "") => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const escapeXml = escapeHtml;
const metaTag = (html, kind, name, value) => {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\s+${kind}="${escapedName}"\\s+content="[^"]*"\\s*\\/?>`, "i");
  const tag = `<meta ${kind}="${escapeHtml(name)}" content="${escapeHtml(value)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
};

export function renderMetadata(html, content, project = null, requestOrigin = "") {
  const seo = content.seo;
  const title = project?.seoTitle || (project ? `${project.title} | ${content.brand.name}` : seo.title);
  const description = project?.seoDescription || (project ? project.summary || project.description : seo.description);
  const imagePath = project?.thumbnailUrl || seo.ogImageUrl;
  const image = imagePath && /^https:\/\//i.test(imagePath) ? imagePath
    : imagePath && (seo.canonicalUrl || requestOrigin) ? new URL(imagePath, `${(seo.canonicalUrl || requestOrigin).replace(/\/$/, "")}/`).href : imagePath;
  let result = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  result = metaTag(result, "name", "title", title);
  result = metaTag(result, "name", "description", description);
  result = metaTag(result, "name", "keywords", seo.keywords);
  result = metaTag(result, "name", "robots", seo.robots);
  result = metaTag(result, "property", "og:title", project ? title : seo.ogTitle || title);
  result = metaTag(result, "property", "og:description", project ? description : seo.ogDescription || description);
  result = metaTag(result, "property", "og:site_name", content.brand.siteName);
  result = metaTag(result, "property", "og:image", image);
  result = metaTag(result, "property", "twitter:title", title);
  result = metaTag(result, "property", "twitter:description", description);
  result = metaTag(result, "property", "twitter:image", image);
  const canonical = seo.canonicalUrl ? `${seo.canonicalUrl.replace(/\/$/, "")}${project ? `/projects/${encodeURIComponent(project.slug)}` : ""}` : "";
  result = result.replace(/<link rel="canonical"[^>]*>\s*/i, "");
  if (canonical) result = result.replace("</head>", `    <link rel="canonical" href="${escapeHtml(canonical)}" />\n  </head>`);
  const structured = {
    "@context": "https://schema.org", "@type": "Person", name: content.brand.name,
    jobTitle: content.hero.eyebrow.split("·")[0].trim(),
    address: { "@type": "PostalAddress", addressLocality: content.about.location },
    sameAs: [content.contact.socialLinks.github, content.contact.socialLinks.linkedin].filter(Boolean),
  };
  const json = JSON.stringify(structured).replace(/</g, "\\u003c");
  result = result.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">${json}</script>`);
  if (content.brand.faviconUrl) result = result.replace(/<link rel="icon"[^>]*>/i, `<link rel="icon" href="${escapeHtml(content.brand.faviconUrl)}" />`);
  return result;
}

export const servePortfolioPage = async (req, res, next) => {
  try {
    const html = await readFile(resolve(dist, "index.html"), "utf8");
    if (req.path.startsWith("/admin")) {
      res.set("Cache-Control", "no-store");
      res.set("X-Robots-Tag", "noindex, nofollow");
      return res.type("html").send(metaTag(html, "name", "robots", "noindex,nofollow"));
    }
    const { content } = await getPublishedSite();
    const slug = req.params.slug;
    const project = slug ? content.projects.find((item) => item.slug === slug) : null;
    const requestOrigin = `${req.protocol}://${req.get("host")}`;
    if (slug && !project) return res.status(404).type("html").send(renderMetadata(html, { ...content, seo: { ...content.seo, robots: "noindex,nofollow" } }, null, requestOrigin));
    res.set("Cache-Control", "no-store");
    return res.type("html").send(renderMetadata(html, content, project, requestOrigin));
  } catch (error) { return next(error); }
};

export const serveSitemap = async (req, res, next) => {
  try {
    const { content } = await getPublishedSite();
    const base = content.seo.canonicalUrl.replace(/\/$/, "");
    if (!base || content.seo.robots !== "index,follow") return res.status(404).send("Sitemap unavailable");
    const urls = [base, ...content.projects.map((project) => `${base}/projects/${encodeURIComponent(project.slug)}`)];
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`).join("")}</urlset>`;
    res.set("Cache-Control", "public, max-age=300");
    return res.type("application/xml").send(xml);
  } catch (error) { return next(error); }
};

export const serveRobots = async (req, res, next) => {
  try {
    const { content } = await getPublishedSite();
    const allow = content.seo.robots === "index,follow";
    const sitemap = allow && content.seo.canonicalUrl ? `\nSitemap: ${content.seo.canonicalUrl.replace(/\/$/, "")}/sitemap.xml` : "";
    return res.type("text/plain").send(`User-agent: *\n${allow ? "Allow: /\nDisallow: /admin" : "Disallow: /"}${sitemap}\n`);
  } catch (error) { return next(error); }
};

export { dist as frontendDist };
