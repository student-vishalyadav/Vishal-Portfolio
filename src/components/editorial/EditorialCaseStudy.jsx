import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useSiteContent } from "../../context/useSiteContent";
import { applySiteMeta } from "../../utils/siteMeta";
import { assetUrl } from "../../utils/assetUrl";
import { SiteHeader, SiteFooter } from "./PortfolioChrome";

export default function EditorialCaseStudy() {
  const { slug } = useParams();
  const { content, loading, error, preview } = useSiteContent();
  const projects = content?.projects || [];
  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const project = projects[projectIndex];
  const nextProject = projects.length > 1 ? projects[(projectIndex + 1) % projects.length] : null;
  const back = preview ? "/admin/preview#work" : "/#work";

  useEffect(() => {
    window.scrollTo(0, 0);
    if (content && project) applySiteMeta(content, project, preview);
    else if (!loading) document.title = `Project Not Found | ${content?.brand.name || "Portfolio"}`;
  }, [content, project, loading, preview]);

  if (loading) return <div className="portfolio page-loading" role="status">Loading project…</div>;
  if (!content) return <div className="portfolio page-loading" role="alert">{error || "Project content is unavailable."}</div>;
  const appearance = content.appearance;
  const theme = {
    "--paper": appearance.paper, "--surface": appearance.surface, "--ink": appearance.ink,
    "--muted": appearance.muted, "--line": appearance.line, "--accent": appearance.accent,
    "--dark": appearance.dark,
    "--heading-font": appearance.headingFont === "Georgia" ? "Georgia, serif" : '"Helvetica Neue", Helvetica, Arial, sans-serif',
    fontFamily: appearance.bodyFont === "Georgia" ? "Georgia, serif" : '"Helvetica Neue", Helvetica, Arial, sans-serif',
  };

  if (!project) return (
    <div className="portfolio" id="top" style={theme} data-motion={appearance.motion}>
      <SiteHeader />
      <main id="main-content" className="not-found page-width"><h1>Project not found.</h1><p>The project may be unpublished or the address may be incorrect.</p><Link className="inline-link" to={back}>See selected work</Link></main>
      <SiteFooter />
    </div>
  );

  return (
    <div className="portfolio" id="top" style={theme} data-motion={appearance.motion}>
      {preview && <div className="preview-banner">Draft preview · <Link to="/admin/dashboard">Back to editor</Link></div>}
      <SiteHeader />
      <main id="main-content">
        <header className="case-hero"><div className="page-width">
          <Link className="case-back" to={back}>Back to selected work</Link>
          <p className="case-hero__label">{project.contextLabel} / {project.category}</p>
          <h1>{project.title}</h1>
          <p className="case-hero__subtitle">{project.subtitle}</p>
          <p className="case-hero__summary">{project.summary || project.description}</p>
          <dl className="case-meta"><div><dt>Context</dt><dd>{project.contextLabel}</dd></div><div><dt>My role</dt><dd>{project.role}</dd></div><div><dt>Core stack</dt><dd>{project.techStack.join(", ")}</dd></div>{project.clientName && <div><dt>Client</dt><dd>{project.clientName}</dd></div>}{project.duration && <div><dt>Duration</dt><dd>{project.duration}</dd></div>}</dl>
        </div></header>
        <div className="page-width">
          {project.thumbnailUrl && <figure className="case-feature-image"><img src={assetUrl(project.thumbnailUrl, preview)} alt={`${project.title} preview`} /><figcaption>{project.title}</figcaption></figure>}
          {project.screenshots.length > 0 && <div className="case-gallery">{project.screenshots.map((shot) => <figure key={shot.url}><img src={assetUrl(shot.url, preview)} alt={shot.alt} loading="lazy" /><figcaption>{shot.caption}</figcaption></figure>)}</div>}
          <section className="case-section" aria-labelledby="case-context"><h2 id="case-context">The brief</h2><div className="case-section__body"><p>{project.problemStatement || project.description}</p>{project.problemStatement && <p>{project.description}</p>}<div className="case-link-row">{project.liveDemoUrl && <a href={project.liveDemoUrl} target="_blank" rel="noreferrer">Visit live site</a>}{project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer">View source</a>}</div></div></section>
          {project.responsibilities.length > 0 && <section className="case-section" aria-labelledby="case-contribution"><h2 id="case-contribution">My contribution</h2><div className="case-section__body"><ul className="case-list">{project.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul></div></section>}
          {project.features.length > 0 && <section className="case-section" aria-labelledby="case-features"><h2 id="case-features">What the product does</h2><div className="case-section__body"><ul className="case-list">{project.features.map((item) => <li key={item}>{item}</li>)}</ul></div></section>}
          {project.technicalDetails && <section className="case-section" aria-labelledby="case-technical"><h2 id="case-technical">Technical notes</h2><div className="case-section__body"><p>{project.technicalDetails}</p></div></section>}
          {project.challenges && <section className="case-section" aria-labelledby="case-challenges"><h2 id="case-challenges">Challenges</h2><div className="case-section__body"><p>{project.challenges}</p></div></section>}
          {project.solution && <section className="case-section" aria-labelledby="case-solution"><h2 id="case-solution">Solution</h2><div className="case-section__body"><p>{project.solution}</p></div></section>}
          {project.result && <section className="case-section" aria-labelledby="case-result"><h2 id="case-result">Result</h2><div className="case-section__body"><p>{project.result}</p></div></section>}
          {nextProject && nextProject.id !== project.id && <nav className="next-project" aria-label="Next project"><p>Next project</p><Link to={`${preview ? "/admin/preview" : ""}/projects/${nextProject.slug}`}>{nextProject.title}</Link></nav>}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
