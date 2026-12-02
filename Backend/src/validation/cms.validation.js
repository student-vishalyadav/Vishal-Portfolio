import { z } from "zod";

const text = (max = 500) => z.string().trim().max(max);
const required = (max = 200) => z.string().trim().min(1).max(max);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/);
const order = z.number().int().min(0).max(10000);
const visible = z.boolean();
const list = (maxItems = 40) => z.array(text(700)).max(maxItems);
const safeLink = z.string().trim().max(500).refine((value) =>
  !value || /^(https:\/\/[^\s]+|\/(?!\/)[^\s]*|#[a-z0-9-]+|mailto:[^\s]+|tel:[+\d\s()-]+)$/i.test(value),
  "Use an HTTPS, local, anchor, mailto, or telephone URL"
);
const imageLink = z.string().trim().max(500).refine((value) =>
  !value || /^(https:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i.test(value),
  "Use an HTTPS or local image URL"
);
const link = z.object({ id, label: required(80), href: safeLink, enabled: visible, order }).strict();
const cta = z.object({ label: required(80), href: safeLink }).strict();
const sectionIds = ["work", "services", "about", "experience", "skills", "education", "testimonials", "contact"];
const section = z.object({
  id: z.enum(sectionIds), enabled: visible, order, label: required(80),
  heading: required(150), description: text(800),
}).strict();
const project = z.object({
  id, slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  title: required(150), subtitle: text(200), contextLabel: required(80),
  role: text(200), category: z.enum(["Full Stack", "Frontend", "Backend"]),
  description: required(1200), summary: text(1800), problemStatement: text(1800),
  responsibilities: list(), features: list(), technicalDetails: text(2500), techStack: list(),
  repositoryUrl: safeLink, liveDemoUrl: safeLink, thumbnailUrl: imageLink,
  screenshots: z.array(z.object({ url: imageLink.refine(Boolean, "Choose a screenshot image"), alt: text(200), caption: text(300) }).strict()).max(20),
  result: text(1200), challenges: text(1200), solution: text(1800).default(""), clientName: text(150), duration: text(100),
  seoTitle: text(150), seoDescription: text(300), featured: visible,
  status: z.enum(["draft", "published"]), visibility: z.enum(["public", "private", "confidential"]), order,
}).strict();
const additionalProject = z.object({
  id, title: required(150), description: text(800), stack: text(200),
  repositoryUrl: safeLink, liveDemoUrl: safeLink, visible, order,
}).strict();
const service = z.object({
  id, title: required(150), description: text(1200), features: list(), icon: imageLink,
  ctaLabel: text(80), ctaHref: safeLink, pricing: text(250), visible, order,
}).strict();
const experience = z.object({
  id, role: required(150), company: required(150), period: text(100),
  startDate: text(30), endDate: text(30), current: visible, location: text(150),
  employmentType: text(80), description: text(1200), responsibilities: list(),
  achievements: list(), technologies: list(), companyUrl: safeLink, logoUrl: imageLink,
  visible, order,
}).strict();
const category = z.object({ id, title: required(100), description: text(300), visible, order }).strict();
const skill = z.object({
  id, name: required(100), category: id, description: text(400), iconUrl: imageLink,
  proficiency: text(80), featured: visible, visible, order,
}).strict();
const education = z.object({
  id, degree: required(150), institution: required(200), university: text(200),
  period: text(100), startDate: text(30), endDate: text(30), specialization: text(150),
  grade: text(80), description: text(1200), logoUrl: imageLink, achievements: list(),
  visible, order,
}).strict();
const certification = z.object({
  id, title: required(150), issuer: required(150), issueDate: text(100),
  expiryDate: text(100), credentialId: text(150), verificationUrl: safeLink,
  mediaUrl: imageLink, visible, order,
}).strict();
const testimonial = z.object({
  id, name: required(150), designation: text(150), company: text(150),
  imageUrl: imageLink, quote: required(1200), rating: z.number().int().min(1).max(5).nullable(),
  approved: visible, visible, order,
}).strict();
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const timezone = z.string().trim().max(80).refine((value) => {
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
  catch { return false; }
}, "Use a valid IANA timezone such as Asia/Kolkata");
const luminance = (hex) => {
  const parts = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const linear = parts.map((part) => part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};
const contrast = (a, b) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

export const siteContentSchema = z.object({
  brand: z.object({ name: required(150), logoText: required(20), logoUrl: imageLink, faviconUrl: imageLink, siteName: required(150), headerCtaLabel: text(80), headerCtaHref: safeLink }).strict(),
  navigation: z.array(link).max(20),
  sections: z.array(section).length(sectionIds.length),
  hero: z.object({
    eyebrow: text(150), firstName: required(100), lastName: required(100),
    statement: required(400), description: text(1000), portraitUrl: imageLink,
    backgroundImageUrl: imageLink.default(""),
    portraitAlt: text(200), portraitCaption: text(200), primaryCta: cta,
    secondaryCta: cta, availability: text(150),
  }).strict(),
  work: z.object({ moreLabel: text(80), moreHeading: text(150) }).strict(),
  projects: z.array(project).max(100),
  additionalProjects: z.array(additionalProject).max(100),
  services: z.array(service).max(50),
  about: z.object({ paragraphs: list(20), location: text(150), careerObjective: text(800), highlights: list(20), showProfileImage: visible.default(false), profileImageUrl: imageLink }).strict(),
  experience: z.array(experience).max(100),
  skillCategories: z.array(category).max(30),
  skills: z.array(skill).max(300),
  education: z.array(education).max(50),
  certifications: z.array(certification).max(100),
  testimonials: z.array(testimonial).max(100),
  contact: z.object({
    email: z.string().email(), phone: text(80), location: text(150), whatsappUrl: safeLink,
    availability: text(150), formHint: text(500),
    socialLinks: z.object({ github: safeLink, linkedin: safeLink, email: safeLink }).strict(),
  }).strict(),
  footer: z.object({ copyrightText: text(150), description: text(500), logoText: text(30), ctaLabel: text(80), ctaHref: safeLink, links: z.array(link).max(20) }).strict(),
  resume: z.object({ url: imageLink, visible, updatedAt: text(100) }).strict(),
  appearance: z.object({
    paper: color, surface: color, ink: color, muted: color, line: color,
    accent: color, dark: color, headingFont: z.enum(["Helvetica Neue", "Georgia"]),
    bodyFont: z.enum(["Helvetica Neue", "Georgia"]), motion: z.enum(["none", "subtle"]),
  }).strict(),
  seo: z.object({
    title: required(150), description: required(300), keywords: text(500),
    canonicalUrl: z.string().trim().max(500).refine((value) => !value || /^https:\/\/[^\s]+$/i.test(value), "Use an HTTPS canonical URL"), ogTitle: text(150), ogDescription: text(300),
    ogImageUrl: imageLink, robots: z.enum(["index,follow", "noindex,follow", "noindex,nofollow"]),
  }).strict(),
  settings: z.object({ status: z.enum(["active", "maintenance"]), maintenanceMessage: text(500), timezone, analyticsEnabled: visible }).strict(),
}).strict().superRefine((content, ctx) => {
  const unique = (values, path, label) => {
    if (new Set(values).size !== values.length) ctx.addIssue({ code: "custom", path, message: `Duplicate ${label}` });
  };
  unique(content.sections.map((item) => item.id), ["sections"], "section ID");
  for (const key of ["navigation", "projects", "additionalProjects", "services", "experience", "skillCategories", "skills", "education", "certifications", "testimonials"]) {
    unique(content[key].map((item) => item.id), [key], `${key} ID`);
  }
  unique(content.projects.map((item) => item.slug), ["projects"], "project slug");
  unique(content.footer.links.map((item) => item.id), ["footer", "links"], "footer link ID");
  const categoryIds = new Set(content.skillCategories.map((item) => item.id));
  content.skills.forEach((item, index) => {
    if (!categoryIds.has(item.category)) ctx.addIssue({ code: "custom", path: ["skills", index, "category"], message: "Unknown skill category" });
  });
  if (contrast(content.appearance.ink, content.appearance.paper) < 4.5 || contrast(content.appearance.muted, content.appearance.paper) < 4.5) {
    ctx.addIssue({ code: "custom", path: ["appearance"], message: "Text contrast on the page background must be at least 4.5:1" });
  }
  if (contrast(content.appearance.accent, content.appearance.paper) < 4.5) {
    ctx.addIssue({ code: "custom", path: ["appearance", "accent"], message: "Accent contrast on the page background must be at least 4.5:1" });
  }
});

export const validateSiteContent = (value) => siteContentSchema.safeParse(value);
