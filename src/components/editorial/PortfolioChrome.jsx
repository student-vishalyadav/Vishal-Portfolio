import { useState } from "react";
import { Link } from "react-router-dom";
import { useSiteContent } from "../../context/useSiteContent";
import { assetUrl } from "../../utils/assetUrl";

export function SiteHeader({ isHome = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { content, preview } = useSiteContent();
  if (!content) return null;
  const enabledSections = new Set(content.sections.map((section) => section.id));
  const links = content.navigation.filter((link) => !link.href.startsWith("#") || enabledSections.has(link.href.slice(1)));

  return (
    <header className="site-header">
      <div className="site-header__inner page-width">
        <Link className="site-brand" to={preview ? "/admin/preview" : "/"} aria-label={`${content.brand.name}, home`} onClick={() => setMenuOpen(false)}>
          <span className="site-brand__monogram" aria-hidden="true">{content.brand.logoUrl ? <img src={assetUrl(content.brand.logoUrl, preview)} alt="" /> : content.brand.logoText}</span>
          <span className="site-brand__name">{content.brand.name}</span>
        </Link>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className="menu-toggle__lines" aria-hidden="true"><i /><i /></span>
        </button>
        <nav id="primary-navigation" className={`site-nav ${menuOpen ? "site-nav--open" : ""}`} aria-label="Primary navigation">
          {links.map(({ id, label, href }) => (
            <a key={id} href={href.startsWith("#") && !isHome ? `/${href}` : href} onClick={() => setMenuOpen(false)} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noreferrer" : undefined}>{label}</a>
          ))}
          {content.brand.headerCtaHref && content.brand.headerCtaLabel && <a className="site-nav__header-cta" href={content.brand.headerCtaHref}>{content.brand.headerCtaLabel}</a>}
          {content.resume.visible && content.resume.url && <a className="site-nav__resume" href={assetUrl(content.resume.url, preview)} download>Résumé</a>}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { content } = useSiteContent();
  if (!content) return null;
  return (
    <footer className="site-footer">
      <div className="page-width site-footer__inner">
        {content.footer.logoText && <span className="site-footer__brand" aria-hidden="true">{content.footer.logoText}</span>}
        <p>© {new Date().getFullYear()} {content.footer.copyrightText}</p>
        {content.footer.description && <p className="site-footer__description">{content.footer.description}</p>}
        <div className="site-footer__links">
          {content.footer.links.map((link) => <a key={link.id} href={link.href} target={link.href.startsWith("https://") ? "_blank" : undefined} rel={link.href.startsWith("https://") ? "noreferrer" : undefined}>{link.label}</a>)}
        </div>
        {content.footer.ctaHref && content.footer.ctaLabel && <a className="site-footer__cta" href={content.footer.ctaHref}>{content.footer.ctaLabel}</a>}
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
