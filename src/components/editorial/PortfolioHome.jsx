import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { sendContactMessage } from "../../services/api";
import { useSiteContent } from "../../context/useSiteContent";
import { applySiteMeta } from "../../utils/siteMeta";
import { assetUrl } from "../../utils/assetUrl";
import { resolveAboutImageUrl } from "../../utils/portrait";
import { SiteHeader, SiteFooter } from "./PortfolioChrome";

const initialMessage = { name: "", email: "", subject: "", message: "", hp_token: "" };
const ordered = (items) => [...items].sort((a, b) => a.order - b.order);

function SectionLabel({ children }) { return <p className="section-label">{children}</p>; }

function EditorialHeading({ text }) {
  const [first, second] = text.split("|");
  return second ? <>{first}<br /><em>{second}</em></> : text;
}

function ProjectEntry({ project, reverse, preview }) {
  return (
    <article className={`project-entry ${reverse ? "project-entry--reverse" : ""}`}>
      <div className="project-entry__lead">
        <p className="project-entry__type">{project.contextLabel}{preview && project.status === "draft" ? " · Draft" : ""}</p>
        <h3>{project.title}</h3>
        <p className="project-entry__subtitle">{project.subtitle}</p>
        <p className="project-entry__stack">{project.techStack.join(" / ")}</p>
      </div>
      <div className="project-entry__content">
        {project.thumbnailUrl && <img className="project-entry__image" src={assetUrl(project.thumbnailUrl, preview)} alt={`${project.title} preview`} loading="lazy" />}
        <p className="project-entry__summary">{project.description}</p>
        {project.summary && <p className="project-entry__detail">{project.summary}</p>}
        {project.responsibilities.length > 0 && <ul className="project-entry__contributions">
          {project.responsibilities.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
        </ul>}
        <div className="text-links">
          <Link to={`${preview ? "/admin/preview" : ""}/projects/${project.slug}`}>Read case study</Link>
          {project.liveDemoUrl && <a href={project.liveDemoUrl} target="_blank" rel="noreferrer">Visit live site</a>}
          {project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer">View source</a>}
        </div>
      </div>
    </article>
  );
}

function ContactForm({ content, preview }) {
  const [form, setForm] = useState(initialMessage);
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const emailDraft = `mailto:${content.contact.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`)}`;

  const submit = async (event) => {
    event.preventDefault();
    if (preview || form.hp_token) return;
    setStatus("sending");
    setFeedback("");
    const result = await sendContactMessage({
      name: form.name.trim(), email: form.email.trim(),
      subject: form.subject.trim(), message: form.message.trim(),
    });
    if (result.success) {
      setForm(initialMessage);
      setStatus("success");
      setFeedback("Message sent. Thank you for getting in touch.");
    } else {
      setStatus("error");
      setFeedback(result.error);
    }
  };

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  return (
    <form className="contact-form" onSubmit={submit}>
      <p className="contact-form__hint">{content.contact.formHint}</p>
      <div className="contact-form__row">
        <label>Name<input name="name" value={form.name} onChange={update} required minLength="2" maxLength="100" autoComplete="name" /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /></label>
      </div>
      <label>Subject<input name="subject" value={form.subject} onChange={update} required minLength="3" maxLength="150" /></label>
      <label>Message<textarea name="message" value={form.message} onChange={update} required minLength="10" maxLength="3000" rows="4" /></label>
      <div className="visually-hidden" aria-hidden="true"><label>Leave this blank<input name="hp_token" value={form.hp_token} onChange={update} tabIndex="-1" autoComplete="off" /></label></div>
      <div className="contact-form__action">
        <button className="button button--light" type="submit" disabled={preview || status === "sending"}>{preview ? "Preview only" : status === "sending" ? "Sending…" : "Send message"}</button>
        <p role="status" aria-live="polite" className={status === "error" ? "form-feedback form-feedback--error" : "form-feedback"}>{feedback}</p>
        {status === "error" && <a className="contact-form__fallback" href={emailDraft}>Open email draft</a>}
      </div>
    </form>
  );
}

export default function PortfolioHome() {
  const { content, loading, error, preview } = useSiteContent();

  useEffect(() => {
    if (!content) return;
    applySiteMeta(content, null, preview);
    if (window.location.hash) requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
  }, [content, preview]);

  if (loading) return <div className="portfolio page-loading" role="status">Loading portfolio…</div>;
  if (!content) return <div className="portfolio page-loading" role="alert">{error || "Portfolio content is unavailable."}</div>;

  const appearance = content.appearance;
  const theme = {
    "--paper": appearance.paper, "--surface": appearance.surface,
    "--ink": appearance.ink, "--muted": appearance.muted,
    "--line": appearance.line, "--accent": appearance.accent,
    "--dark": appearance.dark,
    "--heading-font": appearance.headingFont === "Georgia" ? "Georgia, serif" : '"Helvetica Neue", Helvetica, Arial, sans-serif',
    fontFamily: appearance.bodyFont === "Georgia" ? "Georgia, serif" : '"Helvetica Neue", Helvetica, Arial, sans-serif',
  };
  if (content.settings.status === "maintenance" && !preview) {
    return <div className="portfolio page-loading" style={theme}><h1>Portfolio unavailable</h1><p>{content.settings.maintenanceMessage}</p></div>;
  }

  const featuredProjects = content.projects.filter((project) => project.featured);
  const otherProjects = content.projects.filter((project) => !project.featured);
  const aboutImageUrl = resolveAboutImageUrl(content);
  const sections = {
    work: (section) => <section className="work-section section-spacing" id="work" aria-labelledby="work-title" key="work"><div className="page-width">
      <div className="section-intro"><SectionLabel>{section.label}</SectionLabel><div><h2 id="work-title"><EditorialHeading text={section.heading} /></h2><p>{section.description}</p></div></div>
      <div className="project-list">{ordered(featuredProjects).map((project, index) => <ProjectEntry key={project.id} project={project} reverse={index % 2 === 1} preview={preview} />)}</div>
      {content.projects.length === 0 && <p className="public-empty">Projects will appear here soon.</p>}
      {(content.additionalProjects.length > 0 || otherProjects.length > 0) && <div className="more-work" aria-labelledby="more-work-title"><div className="more-work__intro"><SectionLabel>{content.work.moreLabel}</SectionLabel><h3 id="more-work-title">{content.work.moreHeading}</h3></div><div className="more-work__list">{ordered(otherProjects).map((project) => <article className="more-work__item" key={project.id}><div><h4>{project.title}</h4><p>{project.description}</p></div><div className="more-work__meta"><span>{project.techStack.join(" / ")}</span><Link to={`${preview ? "/admin/preview" : ""}/projects/${project.slug}`}>Case study</Link></div></article>)}{ordered(content.additionalProjects).map((project) => <article className="more-work__item" key={project.id}><div><h4>{project.title}</h4><p>{project.description}</p></div><div className="more-work__meta"><span>{project.stack}</span>{project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer">Source code</a>}{project.liveDemoUrl && <a href={project.liveDemoUrl} target="_blank" rel="noreferrer">Live site</a>}</div></article>)}</div></div>}
    </div></section>,
    services: (section) => <section className="services-section section-spacing" id="services" aria-labelledby="services-title" key="services"><div className="page-width"><div className="section-intro section-intro--compact"><SectionLabel>{section.label}</SectionLabel><div><h2 id="services-title"><EditorialHeading text={section.heading} /></h2><p>{section.description}</p></div></div><div className="services-list">{ordered(content.services).map((service, index) => <article className="service-row" key={service.id}><span className="service-row__number">{String(index + 1).padStart(2, "0")}</span><h3>{service.icon && <img className="service-row__icon" src={assetUrl(service.icon, preview)} alt="" />}{service.title}</h3><div><p>{service.description}</p><span>{service.features.join(" / ")}</span>{service.pricing && <p className="service-row__pricing">{service.pricing}</p>}{service.ctaHref && service.ctaLabel && <a className="inline-link" href={service.ctaHref}>{service.ctaLabel}</a>}</div></article>)}</div><a className="inline-link services-section__cta" href="#contact">Have a project in mind? Get in touch</a></div></section>,
    about: (section) => <section className="about-section section-spacing" id="about" aria-labelledby="about-title" key="about"><div className="page-width about-grid"><SectionLabel>{section.label}</SectionLabel><div className="about-grid__content"><h2 id="about-title"><EditorialHeading text={section.heading} /></h2>{aboutImageUrl && <img className="about-grid__photo" src={assetUrl(aboutImageUrl, preview)} alt={`${content.brand.name} portrait`} loading="lazy" />}{content.about.paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>)}{content.about.careerObjective && <p className="about-grid__objective">{content.about.careerObjective}</p>}{content.about.highlights.length > 0 && <ul className="about-grid__highlights">{content.about.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}</div></div></section>,
    experience: (section) => <section className="experience-section section-spacing" id="experience" aria-labelledby="experience-title" key="experience"><div className="page-width"><div className="section-intro section-intro--compact"><SectionLabel>{section.label}</SectionLabel><h2 id="experience-title"><EditorialHeading text={section.heading} /></h2></div>{ordered(content.experience).map((entry) => <div className="experience-record" key={entry.id}><div><p className="record-meta">{entry.period || [entry.startDate, entry.endDate || (entry.current ? "Present" : "")].filter(Boolean).join(" – ")}</p><p className="record-meta">{entry.location}</p>{entry.logoUrl && <img className="experience-record__logo" src={assetUrl(entry.logoUrl, preview)} alt={`${entry.company} logo`} loading="lazy" />}</div><div><h3>{entry.role}</h3><p className="record-company">{entry.company}{entry.employmentType && ` · ${entry.employmentType}`}</p>{entry.companyUrl && <a className="inline-link" href={entry.companyUrl} target="_blank" rel="noreferrer">Company website</a>}{entry.description && <p className="experience-record__summary">{entry.description}</p>}<ul className="plain-list">{entry.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>{entry.achievements.length > 0 && <ul className="plain-list">{entry.achievements.map((item) => <li key={item}>{item}</li>)}</ul>}{entry.technologies.length > 0 && <p className="experience-record__stack">{entry.technologies.join(" / ")}</p>}</div></div>)}</div></section>,
    skills: (section) => <section className="skills-section section-spacing" id="skills" aria-labelledby="skills-title" key="skills"><div className="page-width"><div className="section-intro section-intro--compact"><SectionLabel>{section.label}</SectionLabel><h2 id="skills-title"><EditorialHeading text={section.heading} /></h2></div><div className="skills-index">{ordered(content.skillCategories).map((category) => <div className="skills-index__row" key={category.id}><h3>{category.title}{category.description && <small>{category.description}</small>}</h3><p>{ordered(content.skills.filter((skill) => skill.category === category.id)).map((skill, index) => <span className={skill.featured ? "skill-token skill-token--featured" : "skill-token"} key={skill.id}>{index > 0 && <span aria-hidden="true"> · </span>}{skill.iconUrl && <img src={assetUrl(skill.iconUrl, preview)} alt="" />}{skill.name}{skill.proficiency && <small> ({skill.proficiency})</small>}{skill.description && <span className="visually-hidden">: {skill.description}</span>}</span>)}</p></div>)}</div></div></section>,
    education: (section) => <section className="education-section section-spacing" id="education" aria-labelledby="education-title" key="education"><div className="page-width education-grid"><div><SectionLabel>{section.label}</SectionLabel><h2 id="education-title"><EditorialHeading text={section.heading} /></h2><p>{section.description}</p></div><div className="education-records"><h3>Education</h3>{ordered(content.education).map((entry) => <div className="education-record" key={entry.id}><p>{entry.degree}</p><span>{entry.period}</span><small>{entry.institution}{entry.university && ` · ${entry.university}`}{entry.specialization && ` · ${entry.specialization}`}{entry.grade && ` · ${entry.grade}`}</small>{entry.description && <small>{entry.description}</small>}{entry.achievements.map((item) => <small key={item}>{item}</small>)}{entry.logoUrl && <img src={assetUrl(entry.logoUrl, preview)} alt={`${entry.institution} logo`} loading="lazy" />}</div>)}<h3>Training</h3>{ordered(content.certifications).map((entry) => <div className="education-record" key={entry.id}><p>{entry.title}</p><span>{entry.issueDate}</span><small>{entry.issuer}{entry.credentialId && ` · ${entry.credentialId}`}</small>{entry.verificationUrl && <a href={entry.verificationUrl} target="_blank" rel="noreferrer">Verify credential</a>}{entry.mediaUrl && <a href={assetUrl(entry.mediaUrl, preview)} target="_blank" rel="noreferrer">View certificate</a>}</div>)}</div></div></section>,
    testimonials: (section) => content.testimonials.length > 0 ? <section className="testimonials-section section-spacing" id="testimonials" aria-labelledby="testimonials-title" key="testimonials"><div className="page-width"><div className="section-intro section-intro--compact"><SectionLabel>{section.label}</SectionLabel><h2 id="testimonials-title">{section.heading}</h2></div><div className="testimonial-list">{ordered(content.testimonials).map((item) => <blockquote key={item.id}><p>“{item.quote}”</p><footer>{item.imageUrl && <img src={assetUrl(item.imageUrl, preview)} alt="" loading="lazy" />}{item.name}{item.designation && ` · ${item.designation}`}{item.company && `, ${item.company}`}{item.rating && <span> · {item.rating}/5</span>}</footer></blockquote>)}</div></div></section> : null,
    contact: (section) => <section className="contact-section section-spacing" id="contact" aria-labelledby="contact-title" key="contact"><div className="page-width contact-grid"><div><SectionLabel>{section.label}</SectionLabel><h2 id="contact-title"><EditorialHeading text={section.heading} /></h2><p>{section.description}</p>{content.contact.availability && <p className="contact-availability">{content.contact.availability}</p>}<div className="contact-details">{content.contact.location && <span>{content.contact.location}</span>}<a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>{content.contact.phone && <a href={`tel:${content.contact.phone.replace(/\s/g, "")}`}>{content.contact.phone}</a>}{content.contact.whatsappUrl && <a href={content.contact.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>}{content.contact.socialLinks.linkedin && <a href={content.contact.socialLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}{content.contact.socialLinks.github && <a href={content.contact.socialLinks.github} target="_blank" rel="noreferrer">GitHub</a>}</div></div><ContactForm content={content} preview={preview} /></div></section>,
  };

  return (
    <div className="portfolio" id="top" style={theme} data-motion={appearance.motion}>
      {preview && <div className="preview-banner">Draft preview · <Link to="/admin/dashboard">Back to editor</Link></div>}
      <SiteHeader isHome />
      <main id="main-content">
        <section className={`hero page-width ${content.hero.backgroundImageUrl ? "hero--with-background" : ""}`} aria-labelledby="hero-title">{content.hero.backgroundImageUrl && <img className="hero__background" src={assetUrl(content.hero.backgroundImageUrl, preview)} alt="" aria-hidden="true" />}<div className="hero__copy"><p className="hero__eyebrow">{content.hero.eyebrow}</p><h1 id="hero-title">{content.hero.firstName}<br /><em>{content.hero.lastName}</em></h1><p className="hero__statement">{content.hero.statement}</p><p className="hero__description">{content.hero.description}</p>{content.hero.availability && <p className="hero__availability">{content.hero.availability}</p>}<div className="hero__actions"><a className="button button--accent" href={content.hero.primaryCta.href}>{content.hero.primaryCta.label}</a><a className="inline-link" href={content.hero.secondaryCta.href}>{content.hero.secondaryCta.label}</a></div></div>{content.hero.portraitUrl && <figure className="hero__portrait"><img src={assetUrl(content.hero.portraitUrl, preview)} alt={content.hero.portraitAlt} width="579" height="869" fetchPriority="high" /><figcaption><span>{content.brand.name}</span><span>{content.hero.portraitCaption}</span></figcaption></figure>}</section>
        {ordered(content.sections.filter((section) => section.enabled)).map((section) => sections[section.id]?.(section))}
      </main>
      <SiteFooter />
      {error && <p className="content-error" role="status">{error}</p>}
    </div>
  );
}
