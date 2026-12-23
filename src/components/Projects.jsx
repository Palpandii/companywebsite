import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePinnedScroll } from '../lib/premium.js';
import { playProjectSound, setSoundsEnabled, soundsEnabled } from '../lib/projectSounds.js';
import { playProjectFx } from '../lib/projectFx.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';
import ProjectModal from './ProjectModal.jsx';

const ALL = '__all__';

export default function Projects() {
  const { t, content } = useLanguage();
  const projects = content.PROJECTS;
  const [filter, setFilter] = useState(ALL); // holds the English group key, so it survives a language switch
  const [selectedSlug, setSelectedSlug] = useState(null);

  // [{ key: 'Client Work', label: 'Client Work' | 'கிளையன்ட் பணிகள்' }, ...] in first-seen order
  const filters = useMemo(() => {
    const seen = new Map();
    projects.forEach((p) => { if (!seen.has(p.groupKey)) seen.set(p.groupKey, p.filterGroup); });
    return [{ key: ALL, label: t('projects.all') }, ...[...seen].map(([key, label]) => ({ key, label }))];
  }, [projects, t]);

  const visible = filter === ALL ? projects : projects.filter((p) => p.groupKey === filter);
  const selected = selectedSlug ? projects.find((p) => p.slug === selectedSlug) : null;
  const selectedIndex = selected ? visible.findIndex((p) => p.slug === selected.slug) : -1;
  const step = useCallback((dir) => {
    if (selectedIndex < 0 || visible.length < 2) return;
    setSelectedSlug(visible[(selectedIndex + dir + visible.length) % visible.length].slug);
  }, [selectedIndex, visible]);
  const closeModal = useCallback(() => setSelectedSlug(null), []);

  // Every project has its own link (#project/slug) that opens it straight away, so a card can be shared with a client.
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#project\/([\w-]+)$/);
      if (m && projects.some((p) => p.slug === m[1])) {
        setFilter(ALL);
        setSelectedSlug(m[1]);
        document.getElementById('work')?.scrollIntoView();
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const url = window.location.pathname + window.location.search;
    if (selectedSlug) window.history.replaceState(null, '', `${url}#project/${selectedSlug}`);
    else if (window.location.hash.startsWith('#project/')) window.history.replaceState(null, '', `${url}#work`);
  }, [selectedSlug]);

  // The search palette can open a project directly
  useEffect(() => {
    const onOpen = (e) => {
      setFilter(ALL);
      document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => setSelectedSlug(e.detail), 450);
    };
    window.addEventListener('open-project', onOpen);
    return () => window.removeEventListener('open-project', onOpen);
  }, []);
  const [soundOn, setSoundOn] = useState(soundsEnabled);
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundsEnabled(next);
  };
  // Every project answers a click with its own sound and a matching burst on screen.
  const celebrate = (p) => (e) => {
    if (e.target.closest?.('.modal-backdrop')) return;
    playProjectSound(p.sound);
    playProjectFx(p.sound, e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
  };
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const pinned = usePinnedScroll(pinRef, trackRef, [filter, visible.length]);

  return (
    <section className="work-section" id="work" aria-labelledby="work-title">
      <div className="work-stage" aria-hidden="true">
        <span className="work-stage-spot" />
        <span className="work-stage-floor" />
      </div>
      <div className="container">
        <div className="section-header">
          <h2 className="section-title" id="work-title">{t('projects.title')}</h2>
          <p className="section-desc">{t('projects.desc')}</p>
        </div>

        <div className="work-filter-bar" role="group" aria-label={t('projects.filter')}>
          {filters.map((f) => (
            <button
              type="button"
              key={f.key}
              className={`filter-btn${filter === f.key ? ' active' : ''}`}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="work-sound-row">
          <span className="work-sound-hint"><Icon name="sparkle" size={14} /> {t('projects.soundHint')}</span>
          <button type="button" className={`work-sound-toggle${soundOn ? ' is-on' : ''}`} aria-pressed={soundOn} onClick={toggleSound}>
            <span className="work-sound-bars" aria-hidden="true"><i /><i /><i /><i /></span>
            {soundOn ? t('projects.soundOn') : t('projects.soundOff')}
          </button>
        </div>

        <div className={`work-pin${pinned ? ' is-pinned' : ''}`} ref={pinRef}>
        <div className="work-pin-sticky">
        <div className="work-stage-word" aria-hidden="true">Work</div>
        <div className={`work-grid${pinned ? ' is-hscroll' : ''}`} ref={trackRef}>
          {visible.map((p, i) => (
            <article
              className={`work-card work-card--${p.sound || 'plain'}${p.color ? ' has-brand' : ''}`}
              key={`${filter}-${p.slug}`}
              style={p.color ? { '--brand': p.color, '--brand-accent': p.accent } : undefined}
              onClickCapture={celebrate(p)}
            >
              {p.liveUrl ? (
                <a className="work-media-wrap is-live" href={p.liveUrl} target="_blank" rel="noopener noreferrer"
                  aria-label={`${t('projects.live')}: ${p.title}`}>
                  <img src={p.imageUrl} alt={p.imageAlt || p.title} width="1280" height="714" loading="lazy" />
                  <span className="work-category-badge">{p.badge || p.filterGroup}</span>
                  <span className="work-live-pill"><i aria-hidden="true" />{p.liveUrl.replace(/^https?:\/\/(www\.)?/, '')}</span>
                  <span className="work-live-overlay" aria-hidden="true">
                    <span>{t('projects.live')} <Icon name="external" size={16} /></span>
                  </span>
                </a>
              ) : (
                <div className="work-media-wrap">
                  <img src={p.imageUrl} alt={p.imageAlt || p.title} width="1280" height="714" loading="lazy" />
                  <span className="work-category-badge">{p.badge || p.filterGroup}</span>
                </div>
              )}
              <div className="work-info-body">
                <span className="work-card-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}<em>/{String(visible.length).padStart(2, '0')}</em>
                </span>
                <h3 className="work-card-title">{p.title}</h3>
                <p className="work-card-desc">{p.cardText}</p>
                <div className="work-tech-chips">
                  {p.tech.map((tag) => <span className="tech-tag-sm" key={tag}>{tag}</span>)}
                </div>
                <div className="work-actions-row">
                  <button type="button" className="work-view-btn" onClick={() => setSelectedSlug(p.slug)}>
                    <span>{t('projects.view')}</span>
                    <Icon name="arrow" size={14} strokeWidth={2.5} />
                  </button>
                  {p.liveUrl && (
                    <a className="work-live-btn is-primary" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                      {t('projects.live')} <Icon name="external" size={14} />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {pinned && (
          <div className="work-pin-hud" aria-hidden="true">
            <span className="work-pin-count">{String(visible.length).padStart(2, '0')} · {t('projects.title')}</span>
            <span className="work-pin-bar"><i /></span>
            <span className="work-pin-hint">Scroll <Icon name="arrow" size={14} /></span>
          </div>
        )}
        </div>
        </div>
      </div>

      {/* Rendered on <body> so the section's transforms can't trap it under the header */}
      {selected && createPortal(
        <ProjectModal
          project={selected}
          onClose={closeModal}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          position={{ n: selectedIndex + 1, total: visible.length }}
        />,
        document.body
      )}
    </section>
  );
}