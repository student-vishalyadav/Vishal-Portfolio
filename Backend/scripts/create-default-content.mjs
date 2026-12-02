import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import {
  personalInfo,
  projectsData,
  additionalProjects,
  servicesData,
  experienceData,
  skillCategories,
  educationData,
  certificationsData,
} from "../../frontend/src/data/portfolioData.js";

// Run only when intentionally updating the baseline for a fresh installation.
// It never connects to MongoDB or changes an existing site document.
const content = {
  brand: { name: personalInfo.name, logoText: "VY.", logoUrl: "", faviconUrl: "/favicon.svg", siteName: "Vishal.dev", headerCtaLabel: "", headerCtaHref: "" },
  navigation: [
    { id: "work", label: "Work", href: "#work", enabled: true, order: 1 },
    { id: "services", label: "Services", href: "#services", enabled: true, order: 2 },
    { id: "about", label: "About", href: "#about", enabled: true, order: 3 },
    { id: "experience", label: "Experience", href: "#experience", enabled: true, order: 4 },
    { id: "contact", label: "Contact", href: "#contact", enabled: true, order: 5 },
  ],
  sections: [
    { id: "work", enabled: true, order: 1, label: "Selected work", heading: "Selected|projects.", description: "Client work, professional experience, and products I built independently. Each project shows the problem and my contribution." },
    { id: "services", enabled: true, order: 2, label: "How I can help", heading: "What I can|build with you.", description: "Tell me what your business needs. I can help shape the scope, then build the parts that matter." },
    { id: "about", enabled: true, order: 3, label: "About", heading: "React interfaces.|Node APIs.", description: "" },
    { id: "experience", enabled: true, order: 4, label: "Experience", heading: "Professional experience.", description: "" },
    { id: "skills", enabled: true, order: 5, label: "Tools and technologies", heading: "Tools I use.", description: "" },
    { id: "education", enabled: true, order: 6, label: "Background", heading: "Education &|training.", description: "I completed my BCA in 2025 and continue practicing data structures and algorithms in Java." },
    { id: "testimonials", enabled: false, order: 7, label: "Testimonials", heading: "Client words.", description: "" },
    { id: "contact", enabled: true, order: 8, label: "Contact", heading: "Let's discuss|your project.", description: "Tell me what you're building, who it's for, and when you'd like to start. You can email me directly or use the form." },
  ],
  hero: {
    eyebrow: "Full-stack developer · Noida, India",
    firstName: "Vishal",
    lastName: "Yadav.",
    statement: "I build useful websites and web applications for businesses.",
    description: "My work spans training platforms, recipe tools, and e-commerce workflows, from the interface through the API and database.",
    portraitUrl: "/portrait.jpg",
    backgroundImageUrl: "",
    portraitAlt: "Vishal Yadav wearing a dark blazer",
    portraitCaption: "Noida, Uttar Pradesh",
    primaryCta: { label: "Discuss a project", href: "#contact" },
    secondaryCta: { label: "Explore my work", href: "#work" },
    availability: personalInfo.availability.label,
  },
  work: { moreLabel: "More on GitHub", moreHeading: "Additional projects." },
  projects: projectsData.map((project) => ({
    id: project.id, slug: project.slug, title: project.title, subtitle: project.subtitle,
    contextLabel: project.contextLabel, role: project.role, category: project.category,
    description: project.description, summary: project.summary,
    problemStatement: project.problemStatement, responsibilities: project.responsibilities,
    features: project.features, technicalDetails: project.technicalDetails,
    techStack: project.techStack, repositoryUrl: project.repositoryUrl || "",
    liveDemoUrl: project.liveDemoUrl || "", thumbnailUrl: "", screenshots: [],
    result: "", challenges: "", solution: "", clientName: "", duration: "",
    seoTitle: "", seoDescription: "", featured: project.featured,
    status: "published", visibility: "public", order: project.order,
  })),
  additionalProjects: additionalProjects.map((project, index) => ({
    id: `additional-${index + 1}`, title: project.title, description: project.description,
    stack: project.stack, repositoryUrl: project.repositoryUrl,
    liveDemoUrl: project.liveDemoUrl || "", visible: true, order: index + 1,
  })),
  services: servicesData.map((service, index) => ({
    id: service.id, title: service.title, description: service.description,
    features: service.deliverables, icon: "", ctaLabel: "", ctaHref: "",
    pricing: "", visible: true, order: index + 1,
  })),
  about: {
    paragraphs: [
      "I'm a developer based in Noida. My work spans React and Next.js interfaces, Node.js and Express APIs, and SQL and NoSQL databases.",
      "My freelance work includes Balaji Computer, a training-institute platform, and a recipe application. At Isynbus, I worked on product configuration, custom pricing, checkout, and order management.",
      "I'm available for freelance projects and open to Junior MERN Stack or Node.js developer roles.",
    ],
    location: personalInfo.location, careerObjective: personalInfo.shortBio,
    highlights: [], showProfileImage: false, profileImageUrl: "",
  },
  experience: experienceData.map((entry, index) => ({
    id: `experience-${index + 1}`, role: entry.role, company: entry.company,
    period: entry.period, startDate: "2026-05", endDate: "2026-10",
    current: false, location: entry.location, employmentType: entry.type,
    description: entry.description, responsibilities: entry.responsibilities,
    achievements: [], technologies: entry.technologies, companyUrl: "", logoUrl: "",
    visible: true, order: index + 1,
  })),
  skillCategories: skillCategories.map((category, index) => ({
    id: category.id, title: category.title, description: category.description,
    visible: true, order: index + 1,
  })),
  skills: skillCategories.flatMap((category) => category.skills.map((skill) => ({
    id: skill.id, name: skill.name, category: category.id,
    description: "", iconUrl: "", proficiency: "", featured: false,
    visible: true, order: skill.order,
  }))),
  education: educationData.map((entry, index) => ({
    id: `education-${index + 1}`, degree: entry.degree, institution: entry.institution,
    university: "", period: entry.period, startDate: "2022", endDate: "2025",
    specialization: "", grade: "", description: "", logoUrl: "", achievements: [],
    visible: true, order: index + 1,
  })),
  certifications: certificationsData.map((entry, index) => ({
    id: `certification-${index + 1}`, title: entry.name, issuer: entry.issuer,
    issueDate: entry.date, expiryDate: "", credentialId: "", verificationUrl: "",
    mediaUrl: "", visible: true, order: index + 1,
  })),
  testimonials: [],
  contact: {
    email: personalInfo.email, phone: personalInfo.phone, location: personalInfo.location,
    whatsappUrl: "", availability: personalInfo.availability.label,
    formHint: "Share the idea, the main features you need, and your preferred timeline.",
    socialLinks: personalInfo.socialLinks,
  },
  footer: {
    copyrightText: "Vishal Yadav", description: "", logoText: "VY.",
    ctaLabel: "", ctaHref: "", links: [
      { id: "github", label: "GitHub", href: personalInfo.socialLinks.github, enabled: true, order: 1 },
      { id: "linkedin", label: "LinkedIn", href: personalInfo.socialLinks.linkedin, enabled: true, order: 2 },
      { id: "email", label: "Email", href: `mailto:${personalInfo.email}`, enabled: true, order: 3 },
    ],
  },
  resume: { url: personalInfo.resumeUrl, visible: true, updatedAt: "" },
  appearance: {
    paper: "#f6f5f0", surface: "#fffefa", ink: "#20221f",
    muted: "#565951", line: "#d0d1c9", accent: "#a6412b", dark: "#20221f",
    headingFont: "Helvetica Neue", bodyFont: "Helvetica Neue", motion: "subtle",
  },
  seo: {
    title: "Vishal Yadav | Full-Stack Developer for Websites and Web Apps",
    description: "Vishal Yadav is a full-stack developer in Noida building business websites, web applications, and APIs. Explore freelance projects and get in touch.",
    keywords: "Vishal Yadav, freelance full-stack developer, web developer Noida, business websites, web applications, MERN, React, Node.js",
    canonicalUrl: "", ogTitle: "Vishal Yadav | Full-Stack Developer",
    ogDescription: "Business websites, web applications, and APIs by Vishal Yadav. Explore client and independent projects.",
    ogImageUrl: "/portrait.jpg", robots: "index,follow",
  },
  settings: { status: "active", maintenanceMessage: "The portfolio is temporarily unavailable.", timezone: "Asia/Kolkata", analyticsEnabled: false },
};

const target = resolve(dirname(fileURLToPath(import.meta.url)), "../../shared/defaultContent.json");
await mkdir(dirname(target), { recursive: true });
await writeFile(target, `${JSON.stringify(content, null, 2)}\n`, "utf8");
const frontendTarget = resolve(dirname(fileURLToPath(import.meta.url)), "../../frontend/src/data/defaultContent.json");
await writeFile(frontendTarget, `${JSON.stringify(content, null, 2)}\n`, "utf8");
console.log(`Wrote baseline content to ${target}`);
