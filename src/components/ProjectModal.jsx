import { useEffect, useRef, useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { COPY } from '../data/extras.js';
import { projectHref } from '../lib/routes.js';
import Icon from './Icon.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ProjectModal({ project, onClose, onPrev, onNext, position }) {
  const { t, lang } = useLanguage();
  const cs = project.caseStudy;
  const labels = COPY[lang].case;
  const windowRef = useRef(null);
  const closeRef = useRef(null);
  const [copied, setCopied] = useState(false);
  // Arrow keys switch projects; refs keep the key handler stable while the project changes.
  const nav = useRef({ onPrev, onNext });
  nav.current = { onPrev, onNext };
  const canStep = Boolean(onPrev && onNext && position?.total > 1);

  // Start each project at the top when stepping through them
  useEffect(() => {
    windowRef.current?.scrollTo?.({ top: 0 });
    setCopied(false);
  }, [project.slug]);

  const copyLink = async () => {
    const url = window.location.origin + projectHref(project.slug);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t('projects.copy'), url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const similarHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(t('projects.similarMsg', { title: project.title }))}`;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft' && nav.current.onPrev) {
        nav.current.onPrev();
        return;
      }
      if (e.key === 'ArrowRight' && nav.current.onNext) {
        nav.current.onNext();
        return;
      }
      if (e.key !== 'Tab' || !windowRef.current) return;
      const nodes = windowRef.current.querySelectorAll(FOCUSABLE);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop open"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={windowRef}
        style={project.color ? { '--brand': project.color, '--brand-accent': project.accent } : undefined}
        data-brand={project.color ? '' : undefined}
      >
        <span className="modal-brand-bar" aria-hidden="true" />
        <button type="button" className="modal-close-btn" aria-label={t('projects.close')} onClick={onClose} ref={closeRef}>
          <Icon name="x" size={18} />
        </button>

        {project.imageUrl && <img className="modal-hero" src={project.imageUrl} alt={project.imageAlt || project.title} width="1280" height="714" />}
        <div className="modal-meta-row">
          <p className="modal-category">{project.category}</p>
          {canStep && <span className="modal-count">{t('projects.of', { n: position.n, total: position.total })}</span>}
        </div>
        <h3 className="modal-title" id="modal-title">{project.title}</h3>
        <p className="modal-tagline">{project.tagline}</p>

        <h4 className="modal-heading">{t('projects.overview')}</h4>
        <p className="modal-text">{project.summary}</p>

        {cs && (
          <div className="case-grid">
            {['problem', 'solution', 'result'].filter((k) => cs[k]).map((k) => (
              <div className={`case-step case-step--${k}`} key={k}>
                <span className="case-label">{labels[k]}</span>
                <p>{cs[k]}</p>
              </div>
            ))}
          </div>
        )}
        {cs?.screenshots?.length > 0 && (
          <>
            <h4 className="modal-heading">{labels.shots}</h4>
            <div className="case-shots">
              {cs.screenshots.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
            </div>
          </>
        )}

        <h4 className="modal-heading">{t('projects.builtWith')}</h4>
        <div className="work-tech-chips">
          {project.tech.map((tag) => <span className="tech-tag-sm" key={tag}>{tag}</span>)}
        </div>

        <h4 className="modal-heading">{t('projects.built')}</h4>
        <ul className="modal-list">
          {project.highlights.map((h) => (
            <li key={h}><span aria-hidden="true">&#9657;</span><span>{h}</span></li>
          ))}
        </ul>

        <div className="modal-footer">
          <span className="modal-role">{project.role}</span>
          <div className="modal-links">
            <a className="modal-similar-btn" href={similarHref} target="_blank" rel="noopener noreferrer">
              <Icon name="chat" size={14} /> {t('projects.similar')}
            </a>
            <a className="modal-copy-btn" href={projectHref(project.slug)}>{t('projects.fullPage')}</a>
            <button type="button" className="modal-copy-btn" onClick={copyLink} aria-live="polite">
              {copied ? t('projects.copied') : t('projects.copy')}
            </button>
            {project.liveUrl && (
              <a className="work-live-btn" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                {t('projects.live')} <Icon name="external" size={14} />
              </a>
            )}
            {project.repoUrl && (
              <a className="btn btn-secondary btn-sm" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                {t('projects.source')} <Icon name="external" size={14} />
              </a>
            )}
          </div>
        </div>

        {canStep && (
          <div className="modal-nav">
            <button type="button" className="modal-nav-btn" onClick={onPrev} aria-label={t('projects.prev')}>
              <Icon name="arrow" size={16} strokeWidth={2.5} /> <span>{t('projects.prev')}</span>
            </button>
            <span className="modal-nav-hint">{t('projects.keys')}</span>
            <button type="button" className="modal-nav-btn is-next" onClick={onNext} aria-label={t('projects.next')}>
              <span>{t('projects.next')}</span> <Icon name="arrow" size={16} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}