import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePinnedScroll, scrollPageTo } from '../lib/premium.js';
import { playProjectSound, setSoundsEnabled, soundsEnabled } from '../lib/projectSounds.js';
import { playProjectFx } from '../lib/projectFx.js';
import { projectHref } from '../lib/routes.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';
import ProjectModal from './ProjectModal.jsx';

const ALL = '__all__';
// Neighbouring cards never share a layout: photo on top, full-bleed poster, or framed in a browser window.
const LAYOUTS = ['classic', 'poster', 'framed'];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const navHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 76;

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
  // Leaving the page cuts the sound off, so let it play for a moment first. New-tab clicks are left alone.
  const openPage = (e) => {
    if (!soundOn || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const { href } = e.currentTarget;
    setTimeout(() => { window.location.href = href; }, 500);
  };
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const pinned = usePinnedScroll(pinRef, trackRef, [filter, visible.length]);

  // Scroll controls under the cards: arrows step one project at a time, the bar can be dragged.
  // They work with the pinned wheel scroll on laptops and with the swipe row on phones.
  const [progress, setProgress] = useState(0);
  const [canScroll, setCanScroll] = useState(false);
  const metrics = useCallback(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return null;
    if (pinned) {
      const distance = pin.offsetHeight - track.parentElement.offsetHeight;
      return { distance, p: distance > 0 ? clamp01((navHeight() - pin.getBoundingClientRect().top) / distance) : 0 };
    }
    const distance = track.scrollWidth - track.clientWidth;
    return { distance, p: distance > 0 ? clamp01(track.scrollLeft / distance) : 0 };
  }, [pinned]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const read = () => {
      frame = 0;
      const m = metrics();
      if (!m) return;
      setCanScroll(m.distance > 4);
      setProgress(m.p);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    const settle = setTimeout(read, 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      track.removeEventListener('scroll', onScroll);
    };
  }, [metrics, filter, visible.length]);

  const scrollToProgress = (p, immediate = false) => {
    const m = metrics();
    if (!m) return;
    if (pinned) {
      const top = window.scrollY + pinRef.current.getBoundingClientRect().top - navHeight();
      scrollPageTo(top + clamp01(p) * m.distance, immediate);
    } else {
      trackRef.current.scrollTo({ left: clamp01(p) * m.distance, behavior: immediate ? 'auto' : 'smooth' });
    }
  };
  const last = Math.max(1, visible.length - 1);
  const current = Math.round(progress * last);
  const slide = (dir) => scrollToProgress(Math.min(last, Math.max(0, current + dir)) / last);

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
              className={`work-card work-card--${p.sound || 'plain'} work-layout--${LAYOUTS[i % LAYOUTS.length]}${p.color ? ' has-brand' : ''}${i === current && canScroll ? ' is-current' : ''}`}
              key={`${filter}-${p.slug}`}
              style={p.color ? { '--brand': p.color, '--brand-accent': p.accent } : undefined}
              onClickCapture={celebrate(p)}
            >
              {p.liveUrl ? (
                <a className="work-media-wrap is-live" href={p.liveUrl} target="_blank" rel="noopener noreferrer"
                  aria-label={`${t('projects.live')}: ${p.title}`}>
                  <span className="work-browser-dots" aria-hidden="true"><i /><i /><i /></span>
                  <img src={p.imageUrl} alt={p.imageAlt || p.title} width="1280" height="714" loading="lazy" />
                  <span className="work-media-shade" aria-hidden="true" />
                  <span className="work-category-badge">{p.badge || p.filterGroup}</span>
                  <span className="work-live-pill"><i aria-hidden="true" />{p.liveUrl.replace(/^https?:\/\/(www\.)?/, '')}</span>
                  <span className="work-live-overlay" aria-hidden="true">
                    <span>{t('projects.live')} <Icon name="external" size={16} /></span>
                  </span>
                </a>
              ) : (
                <div className="work-media-wrap">
                  <span className="work-browser-dots" aria-hidden="true"><i /><i /><i /></span>
                  <img src={p.imageUrl} alt={p.imageAlt || p.title} width="1280" height="714" loading="lazy" />
                  <span className="work-media-shade" aria-hidden="true" />
                  <span className="work-category-badge">{p.badge || p.filterGroup}</span>
                </div>
              )}
              <div className="work-info-body">
                <span className="work-card-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}<em>/{String(visible.length).padStart(2, '0')}</em>
                </span>
                <h3 className="work-card-title"><a href={projectHref(p.slug)} onClick={openPage}>{p.title}</a></h3>
                <p className="work-card-desc">{p.cardText}</p>
                <div className="work-tech-chips">
                  {p.tech.map((tag) => <span className="tech-tag-sm" key={tag}>{tag}</span>)}
                </div>
                <div className="work-actions-row">
                  <a className="work-view-btn" href={projectHref(p.slug)} onClick={openPage}>
                    <span>{t('projects.view')}</span>
                    <Icon name="arrow" size={14} strokeWidth={2.5} />
                  </a>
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
        {canScroll && visible.length > 1 && (
          <div className="work-scroller" style={{ '--p': progress }}>
            <span className="work-scroller-count" aria-live="polite">
              <b>{String(current + 1).padStart(2, '0')}</b> / {String(visible.length).padStart(2, '0')}
            </span>
            <button type="button" className="work-scroller-btn" onClick={() => slide(-1)} disabled={current === 0} aria-label={t('projects.scrollPrev')}>
              <Icon name="arrow" size={18} strokeWidth={2.5} />
            </button>
            <input
              type="range"
              className="work-scroller-range"
              min="0"
              max="1000"
              step="1"
              value={Math.round(progress * 1000)}
              onChange={(e) => scrollToProgress(Number(e.target.value) / 1000, true)}
              aria-label={t('projects.scrollBar')}
            />
            <button type="button" className="work-scroller-btn is-next" onClick={() => slide(1)} disabled={current === last} aria-label={t('projects.scrollNext')}>
              <Icon name="arrow" size={18} strokeWidth={2.5} />
            </button>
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