const field = (path, label, type = "text", options = undefined) => ({ path, label, type, options });

export const cmsModules = [
  { id: "overview", label: "Overview", group: "Workspace", kind: "overview" },
  { id: "hero", label: "Hero", group: "Content", kind: "object", path: "hero", fields: [
    field("eyebrow", "Eyebrow"), field("firstName", "First name"), field("lastName", "Last name"),
    field("statement", "Main statement", "textarea"), field("description", "Description", "textarea"),
    field("availability", "Availability"), field("portraitUrl", "Portrait", "media"), field("backgroundImageUrl", "Hero background image", "media"), field("portraitAlt", "Portrait alternative text"),
    field("portraitCaption", "Portrait caption"), field("primaryCta.label", "Primary button label"), field("primaryCta.href", "Primary button destination", "url"),
    field("secondaryCta.label", "Secondary link label"), field("secondaryCta.href", "Secondary link destination", "url"),
  ] },
  { id: "work", label: "Work introduction", group: "Content", kind: "object", path: "work", fields: [
    field("moreLabel", "Additional work label"), field("moreHeading", "Additional work heading"),
  ] },
  { id: "projects", label: "Projects", group: "Content", kind: "collection", path: "projects", fields: [
    field("title", "Project title"), field("slug", "Unique URL slug"), field("subtitle", "Subtitle"),
    field("contextLabel", "Project type"), field("role", "Your role"), field("category", "Category", "select", ["Full Stack", "Frontend", "Backend"]),
    field("description", "Short description", "textarea"), field("summary", "Case study summary", "textarea"),
    field("problemStatement", "The brief", "textarea"), field("responsibilities", "My contributions", "list"),
    field("features", "Product features", "list"), field("technicalDetails", "Technical notes", "textarea"),
    field("challenges", "Challenges", "textarea"), field("solution", "Solution", "textarea"), field("result", "Result", "textarea"),
    field("techStack", "Technologies", "list"), field("repositoryUrl", "Source URL", "url"),
    field("liveDemoUrl", "Live URL", "url"), field("thumbnailUrl", "Thumbnail", "media"),
    field("screenshots", "Screenshots", "screenshots"), field("clientName", "Client name, if public"),
    field("duration", "Duration"), field("seoTitle", "Project SEO title"), field("seoDescription", "Project SEO description", "textarea"),
    field("featured", "Featured", "checkbox"), field("status", "Publishing status", "select", ["draft", "published"]),
    field("visibility", "Visibility", "select", ["public", "private", "confidential"]), field("order", "Display order", "number"),
  ] },
  { id: "additionalProjects", label: "Additional work", group: "Content", kind: "collection", path: "additionalProjects", fields: [
    field("title", "Title"), field("description", "Description", "textarea"), field("stack", "Stack"),
    field("repositoryUrl", "Source URL", "url"), field("liveDemoUrl", "Live URL", "url"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "services", label: "Services", group: "Content", kind: "collection", path: "services", fields: [
    field("title", "Service title"), field("description", "Description", "textarea"),
    field("features", "Features", "list"), field("icon", "Optional icon", "media"), field("pricing", "Optional pricing"),
    field("ctaLabel", "CTA label"), field("ctaHref", "CTA destination", "url"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "about", label: "About", group: "Content", kind: "object", path: "about", fields: [
    field("paragraphs", "Biography paragraphs", "list"), field("location", "Location"),
    field("careerObjective", "Professional summary", "textarea"), field("highlights", "Highlights", "list"),
    field("showProfileImage", "Show portrait in About", "checkbox"),
    field("profileImageUrl", "About portrait override", "media"),
  ] },
  { id: "experience", label: "Experience", group: "Content", kind: "collection", path: "experience", fields: [
    field("role", "Designation"), field("company", "Company"), field("employmentType", "Employment type"),
    field("period", "Displayed period"), field("startDate", "Start date"), field("endDate", "End date"),
    field("current", "Currently working", "checkbox"), field("location", "Location"),
    field("description", "Summary", "textarea"), field("responsibilities", "Responsibilities", "list"),
    field("achievements", "Achievements", "list"), field("technologies", "Technologies", "list"),
    field("companyUrl", "Company URL", "url"), field("logoUrl", "Company logo", "media"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "skillCategories", label: "Skill categories", group: "Content", kind: "collection", path: "skillCategories", fields: [
    field("title", "Category title"), field("description", "Description", "textarea"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "skills", label: "Skills", group: "Content", kind: "collection", path: "skills", fields: [
    field("name", "Skill name"), field("category", "Category", "category"), field("description", "Description", "textarea"),
    field("iconUrl", "Icon or image", "media"), field("proficiency", "Optional proficiency"),
    field("featured", "Featured", "checkbox"), field("visible", "Visible", "checkbox"),
    field("order", "Display order", "number"),
  ] },
  { id: "education", label: "Education", group: "Content", kind: "collection", path: "education", fields: [
    field("degree", "Degree"), field("institution", "Institution"), field("university", "University"),
    field("period", "Displayed period"), field("startDate", "Start date"), field("endDate", "End date"),
    field("specialization", "Specialization"), field("grade", "Grade or percentage"),
    field("description", "Description", "textarea"), field("achievements", "Achievements", "list"),
    field("logoUrl", "Institution logo", "media"), field("visible", "Visible", "checkbox"),
    field("order", "Display order", "number"),
  ] },
  { id: "certifications", label: "Certifications", group: "Content", kind: "collection", path: "certifications", fields: [
    field("title", "Certificate title"), field("issuer", "Issuing organization"), field("issueDate", "Issue date"),
    field("expiryDate", "Expiration date"), field("credentialId", "Credential ID"),
    field("verificationUrl", "Verification URL", "url"), field("mediaUrl", "Certificate image or PDF", "media"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "testimonials", label: "Testimonials", group: "Content", kind: "collection", path: "testimonials", fields: [
    field("name", "Person name"), field("designation", "Designation"), field("company", "Company"),
    field("quote", "Testimonial", "textarea"), field("imageUrl", "Profile image", "media"),
    field("rating", "Optional rating, 1–5", "nullableNumber"), field("approved", "Approved", "checkbox"),
    field("visible", "Visible", "checkbox"), field("order", "Display order", "number"),
  ] },
  { id: "contact", label: "Contact", group: "Content", kind: "object", path: "contact", fields: [
    field("email", "Email", "email"), field("phone", "Phone"), field("location", "Location"),
    field("whatsappUrl", "WhatsApp URL", "url"), field("availability", "Availability"),
    field("formHint", "Form hint", "textarea"), field("socialLinks.github", "GitHub URL", "url"),
    field("socialLinks.linkedin", "LinkedIn URL", "url"), field("socialLinks.email", "Email link", "url"),
  ] },
  { id: "inbox", label: "Inquiries", group: "Workspace", kind: "inbox" },
  { id: "navigation", label: "Navigation", group: "Structure", kind: "collection", path: "navigation", fields: [
    field("label", "Label"), field("href", "Destination", "url"), field("enabled", "Enabled", "checkbox"),
    field("order", "Display order", "number"),
  ] },
  { id: "sections", label: "Sections", group: "Structure", kind: "collection", path: "sections", locked: true, fields: [
    field("label", "Eyebrow"), field("heading", "Heading (use | for italic second line)"),
    field("description", "Description", "textarea"), field("enabled", "Enabled", "checkbox"),
    field("order", "Display order", "number"),
  ] },
  { id: "footer", label: "Footer", group: "Structure", kind: "object", path: "footer", fields: [
    field("copyrightText", "Copyright name"), field("description", "Description", "textarea"),
    field("logoText", "Footer logo text"), field("ctaLabel", "CTA label"), field("ctaHref", "CTA destination", "url"),
  ] },
  { id: "footerLinks", label: "Footer links", group: "Structure", kind: "collection", path: "footer.links", fields: [
    field("label", "Label"), field("href", "Destination", "url"), field("enabled", "Enabled", "checkbox"),
    field("order", "Display order", "number"),
  ] },
  { id: "brand", label: "Branding", group: "Settings", kind: "object", path: "brand", fields: [
    field("name", "Name"), field("siteName", "Website name"), field("logoText", "Logo text"),
    field("logoUrl", "Optional logo image", "media"), field("faviconUrl", "Favicon", "media"),
    field("headerCtaLabel", "Header CTA label"), field("headerCtaHref", "Header CTA destination", "url"),
  ] },
  { id: "resume", label: "Résumé", group: "Settings", kind: "object", path: "resume", fields: [
    field("url", "Current PDF", "media"), field("updatedAt", "Last updated date"),
    field("visible", "Show download link", "checkbox"),
  ] },
  { id: "appearance", label: "Appearance", group: "Settings", kind: "object", path: "appearance", fields: [
    field("paper", "Page background", "color"), field("surface", "Section background", "color"),
    field("ink", "Main text", "color"), field("muted", "Secondary text", "color"),
    field("line", "Border", "color"), field("accent", "Accent", "color"), field("dark", "Dark section", "color"),
    field("headingFont", "Heading font", "select", ["Helvetica Neue", "Georgia"]),
    field("bodyFont", "Body font", "select", ["Helvetica Neue", "Georgia"]),
    field("motion", "Motion", "select", ["none", "subtle"]),
  ] },
  { id: "seo", label: "SEO", group: "Settings", kind: "object", path: "seo", fields: [
    field("title", "Website title"), field("description", "Meta description", "textarea"),
    field("keywords", "Meta keywords"), field("canonicalUrl", "Canonical URL", "url"),
    field("ogTitle", "Open Graph title"), field("ogDescription", "Open Graph description", "textarea"),
    field("ogImageUrl", "Social image", "media"),
    field("robots", "Robots", "select", ["index,follow", "noindex,follow", "noindex,nofollow"]),
  ] },
  { id: "settings", label: "Website settings", group: "Settings", kind: "object", path: "settings", fields: [
    field("status", "Website status", "select", ["active", "maintenance"]),
    field("maintenanceMessage", "Maintenance message", "textarea"),
    field("timezone", "Timezone"),
  ] },
  { id: "media", label: "Media library", group: "Settings", kind: "mediaLibrary" },
  { id: "history", label: "Version history", group: "Settings", kind: "history" },
  { id: "security", label: "Security", group: "Settings", kind: "security" },
];

export const getAtPath = (object, path) => path.split(".").reduce((value, key) => value?.[key], object);
export const setAtPath = (object, path, value) => {
  const copy = structuredClone(object);
  const keys = path.split(".");
  let target = copy;
  for (const key of keys.slice(0, -1)) target = target[key];
  target[keys.at(-1)] = value;
  return copy;
};

export const newCollectionItem = (module, existingItems) => {
  const ids = new Set(existingItems.map((item) => item.id));
  let number = existingItems.length + 1;
  let id = `${module.id.replace(/([A-Z])/g, "-$1").toLowerCase()}-${number}`;
  while (ids.has(id)) id = `${module.id.toLowerCase()}-${++number}`;
  const item = { id };
  for (const entry of module.fields) {
    if (entry.type === "checkbox") item[entry.path] = entry.path === "approved" ? false : true;
    else if (entry.type === "number") item[entry.path] = existingItems.length + 1;
    else if (entry.type === "nullableNumber") item[entry.path] = null;
    else if (entry.type === "list" || entry.type === "screenshots") item[entry.path] = [];
    else if (entry.type === "select" || entry.type === "category") item[entry.path] = entry.options?.[0] || "frontend";
    else item[entry.path] = "";
  }
  if (module.id === "projects") {
    item.slug = id;
    item.contextLabel = "Independent project";
    item.status = "draft";
    item.visibility = "public";
    item.category = "Full Stack";
  }
  if (module.id === "testimonials") item.rating = null;
  return item;
};
