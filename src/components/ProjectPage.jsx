import { useCallback, useEffect, useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { COPY } from '../data/extras.js';
import { useClickEffects, useToast } from '../lib/hooks.js';
import { projectHref } from '../lib/routes.js';
import { usePageTransitions } from '../lib/transitions.js';
import BackToTop from './BackToTop.jsx';
import CommandPalette from './CommandPalette.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import Icon from './Icon.jsx';
import MobileDock from './MobileDock.jsx';
import ScrollProgress from './ScrollProgress.jsx';
import WhatsAppFloat from './WhatsAppFloat.jsx';

const brandVars = (p) => (p.color ? { '--brand': p.color, '--brand-accent': p.accent } : undefined);

/** Full page for one project at /projects/<slug>. Text comes from projects.json and projects.ta.json. */
export default function ProjectPage({ slug }) {
  const { t, lang, content } = useLanguage();
  const [toast, showToast] = useToast();
  const [copied, setCopied] = useState(false);
  useClickEffects();
  usePageTransitions(content);

  const projects = content.PROJECTS;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  const others = [1, 2, 3].map((n) => projects[(index + n) % projects.length]);
  const labels = COPY[lang].case;
  const steps = ['problem', 'solution', 'result'].filter((k) => project.caseStudy?.[k]);
  const domain = project.liveUrl.replace(/^https?:\/\/(www\.)?/, '');
  const similarHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('projects.similarMsg', { title: project.title }))}`;

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const copyLink = useCallback(async () => {
    const url = window.location.origin + projectHref(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(t('projects.copy'), url);
    }
  }, [slug, t]);

  return (
    <>
      <ScrollProgress />
      <a className="skip-link" href="#case-main">{t('a11y.skip')}</a>
      <Header />

      <main className="cs-page" id="case-main" style={brandVars(project)}>
        <div className="cs-hero">
          <div className="container cs-hero-grid">
            <div>
              <a className="cs-back" href="/#work"><Icon name="arrow" size={16} /> {t('projects.all')}</a>
              <p className="cs-category">{project.category}</p>
              <h1 className="cs-title">{project.title}</h1>
              <p className="cs-tagline">{project.tagline}</p>
              <div className="cs-actions">
                <a className="btn btn-primary" href={similarHref} target="_blank" rel="noopener noreferrer">
                  <Icon name="chat" size={18} /> <span>{t('projects.similar')}</span>
                </a>
                {project.liveUrl && (
                  <a className="btn cs-btn-ghost" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    <span>{t('projects.live')}</span> <Icon name="external" size={16} />
                  </a>
                )}
              </div>
            </div>
            <img className="cs-shot" src={project.imageUrl} srcSet={project.imageSmall && `${project.imageSmall} 640w, ${project.imageUrl} 1280w`} sizes="(max-width: 960px) 92vw, 600px" alt={project.imageAlt || project.title} width="1280" height="714" />
          </div>
        </div>

        <div className="container cs-body">
          <div>
            <h2 className="cs-heading">{t('projects.overview')}</h2>
            <p className="cs-lead">{project.summary}</p>

            {steps.length > 0 && (
              <div className="case-grid">
                {steps.map((k) => (
                  <div className={`case-step case-step--${k}`} key={k}>
                    <span className="case-label">{labels[k]}</span>
                    <p>{project.caseStudy[k]}</p>
                  </div>
                ))}
              </div>
            )}

            <h2 className="cs-heading">{t('projects.built')}</h2>
            <ul className="cs-list">
              {project.highlights.map((h) => <li key={h}><Icon name="check" size={16} strokeWidth={3} /><span>{h}</span></li>)}
            </ul>

            {project.caseStudy?.screenshots?.length > 0 && (
              <>
                <h2 className="cs-heading">{labels.shots}</h2>
                <div className="case-shots">
                  {project.caseStudy.screenshots.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
                </div>
              </>
            )}
          </div>

          <aside className="cs-facts">
            {project.liveUrl && (
              <>
                <h2>{t('projects.live')}</h2>
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">{domain}</a>
              </>
            )}
            <h2>{t('projects.builtWith')}</h2>
            <div className="work-tech-chips">
              {project.tech.map((tag) => <span className="tech-tag-sm" key={tag}>{tag}</span>)}
            </div>
            <h2>{t('projects.role')}</h2>
            <p>{project.role}</p>
            <button type="button" className="modal-copy-btn" onClick={copyLink} aria-live="polite">
              <Icon name="copy" size={14} /> {copied ? t('projects.copied') : t('projects.copy')}
            </button>
          </aside>
        </div>

        <div className="container cs-more">
          <h2 className="cs-heading">{t('projects.more')}</h2>
          <div className="cs-more-grid">
            {others.map((p) => (
              <a className="cs-card" href={projectHref(p.slug)} key={p.slug}>
                <img src={p.imageSmall || p.imageUrl} alt="" width="1280" height="714" loading="lazy" />
                <span>{p.title}</span>
              </a>
            ))}
          </div>
        </div>
      </main>

      <Footer />
      <MobileDock />
      <WhatsAppFloat />
      <BackToTop />
      <CommandPalette onToast={showToast} />
      <div className={`toast-notice${toast.visible ? ' show' : ''}`} role="status" aria-live="polite">{toast.text}</div>
    </>
  );
}
