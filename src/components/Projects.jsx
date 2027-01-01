import { useEffect, useRef, useState } from 'react';
import { projectHref } from '../lib/routes.js';
import { playProjectSound, setSoundsEnabled, soundsEnabled } from '../lib/projectSounds.js';
import { playProjectFx } from '../lib/projectFx.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

const HOVER_MS = 110; // a pointer only passing over a panel does not open it

/**
 * All projects in one screen: a row of tall panels in each client's colour. One panel is open and shows the
 * screenshot and details, the others are slim spines with the project's name. Phones stack the panels instead.
 */
export default function Projects() {
  const { t, content } = useLanguage();
  const projects = content.PROJECTS;
  const [openSlug, setOpenSlug] = useState(projects[0].slug);
  const [soundOn, setSoundOn] = useState(soundsEnabled);
  const hoverTimer = useRef(0);
  const hovered = useRef('');
  const active = projects.find((p) => p.slug === openSlug);

  // Links shared before case studies had their own pages (#project/slug)
  useEffect(() => {
    const slug = window.location.hash.match(/^#project\/([\w-]+)$/)?.[1];
    if (projects.some((p) => p.slug === slug)) window.location.replace(projectHref(slug));
    return () => clearTimeout(hoverTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hover = (slug) => (e) => {
    // Only real movement counts: panels sliding under a resting pointer must not open themselves
    if (e.pointerType !== 'mouse' || hovered.current === slug || !(e.movementX || e.movementY)) return;
    hovered.current = slug;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenSlug(slug), HOVER_MS);
  };

  const pick = (slug) => (e) => {
    clearTimeout(hoverTimer.current);
    setOpenSlug(slug);
    // On phones the panel above closes at the same time, which can pull this one under the header
    const panel = e.currentTarget.parentElement;
    setTimeout(() => {
      if (panel.getBoundingClientRect().top < 80) panel.scrollIntoView({ behavior: 'smooth' });
    }, 420);
  };

  const toggleSound = () => {
    setSoundOn(!soundOn);
    setSoundsEnabled(!soundOn);
  };
  // Every project answers a click with its own sound and a matching burst on screen.
  const celebrate = (p) => (e) => {
    playProjectSound(p.sound);
    playProjectFx(p.sound, e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
  };

  return (
    <section className="work-section" id="work" aria-labelledby="work-title" style={{ '--spot': active.accent }}>
      <div className="work-stage" aria-hidden="true">
        <span className="work-stage-spot" />
      </div>
      <div className="container">
        <div className="section-header">
          <h2 className="section-title" id="work-title">{t('projects.title')}</h2>
          <p className="section-desc">{t('projects.desc')}</p>
        </div>

        <ul className="reel" style={{ '--n': projects.length }} onPointerLeave={() => { clearTimeout(hoverTimer.current); hovered.current = ''; }}>
          {projects.map((p, i) => {
            const open = p.slug === openSlug;
            return (
              <li
                key={p.slug}
                className={`slat${open ? ' is-open' : ''}`}
                style={{ '--brand': p.color, '--brand-accent': p.accent }}
                onPointerMove={hover(p.slug)}
                onClickCapture={celebrate(p)}
              >
                <button
                  type="button"
                  className="slat-tab"
                  aria-expanded={open}
                  aria-controls={`slat-${p.slug}`}
                  onClick={open ? undefined : pick(p.slug)}
                >
                  <span className="slat-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="slat-name">{p.shortTitle || p.title}</span>
                </button>

                <div className="slat-panel" id={`slat-${p.slug}`} inert={open ? undefined : ''}>
                  <div className="slat-inner">
                    <a className="slat-shot" href={projectHref(p.slug)} tabIndex={-1} aria-hidden="true">
                      <img
                        src={p.imageUrl}
                        srcSet={p.imageSmall && `${p.imageSmall} 640w, ${p.imageUrl} 1280w`}
                        sizes="(max-width: 860px) 92vw, 720px"
                        alt=""
                        width="1280"
                        height="714"
                        loading="lazy"
                      />
                    </a>
                    <div className="slat-info">
                      <span className="slat-badge">{p.badge || p.filterGroup}</span>
                      <h3 className="slat-title"><a href={projectHref(p.slug)}>{p.title}</a></h3>
                      <p className="slat-text">{p.tagline}</p>
                      <div className="slat-actions">
                        <a className="slat-btn" href={projectHref(p.slug)}>
                          {t('projects.view')} <Icon name="arrow" size={16} strokeWidth={2.5} />
                        </a>
                        {p.liveUrl && (
                          <a className="slat-btn slat-btn--live" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                            {t('projects.live')} <Icon name="external" size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="work-sound-row">
          <span className="work-sound-hint"><Icon name="sparkle" size={14} /> {t('projects.soundHint')}</span>
          <button type="button" className={`work-sound-toggle${soundOn ? ' is-on' : ''}`} aria-pressed={soundOn} onClick={toggleSound}>
            <span className="work-sound-bars" aria-hidden="true"><i /><i /><i /><i /></span>
            {soundOn ? t('projects.soundOn') : t('projects.soundOff')}
          </button>
        </div>
      </div>
    </section>
  );
}
