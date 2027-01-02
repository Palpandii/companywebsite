import { useEffect } from 'react';
import { currentSlug, projectHref } from './routes.js';

/*
 * Page transitions: curve, tear, blocks, label, panels or soft.
 * Case studies: each project names one in projects.json ("transition") and uses its own colour. The old page
 * is covered, the browser navigates, and the new page starts covered (see index.html) and is uncovered here.
 * Menu topics: torn paper and curved wipe take turns, in black and yellow.
 */
const PIECES = { curve: 2, label: 1, soft: 1, tear: 2, panels: 6, blocks: 40 };
const COVER_MS = 460;
const REVEAL_MS = 520;
const STORE = 'pt';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ragged top and bottom edges for the torn paper. Fixed pattern, so both pages tear the same way. */
function tornEdge() {
  const jag = (i) => ((i * i * 7 + i * 3) % 13) * 0.24;
  const steps = Array.from({ length: 41 }, (_, i) => i);
  const top = steps.map((i) => `${i * 2.5}% ${jag(i)}%`);
  const bottom = steps.map((i) => `${100 - i * 2.5}% ${100 - jag(i + 5)}%`);
  return `polygon(${[...top, ...bottom].join(',')})`;
}

function buildOverlay({ type, color, accent, title }, phase) {
  const el = document.createElement('div');
  el.className = 'pt';
  el.dataset.type = type;
  el.dataset.phase = phase;
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--pt-bg', color);
  el.style.setProperty('--pt-accent', accent);
  if (type === 'tear') el.style.setProperty('--pt-tear', tornEdge());
  for (let i = 0; i < PIECES[type]; i += 1) {
    const piece = document.createElement('i');
    piece.style.setProperty('--i', i);
    piece.style.setProperty('--r', (i * 17) % PIECES[type]); // scattered order for the blocks
    piece.style.setProperty('--col', i % 8);
    piece.style.setProperty('--row', Math.floor(i / 8));
    piece.style.setProperty('--dir', i % 2 ? -1 : 1);
    el.append(piece);
  }
  const label = document.createElement('div');
  label.className = 'pt-label';
  const logo = new Image(72, 72);
  logo.src = '/assets/logo.webp';
  logo.alt = '';
  const name = document.createElement('span');
  name.textContent = title;
  label.append(logo, name);
  el.append(label);
  document.body.append(el);
  return el;
}

/** Covers this page, then opens another one that starts covered in the same look. */
function leavePage(href, look) {
  if (document.querySelector('.pt')) return;
  if (reducedMotion() || !PIECES[look.type]) {
    window.location.href = href;
    return;
  }
  look.path = href.split('#')[0];
  try {
    sessionStorage.setItem(STORE, JSON.stringify(look));
  } catch {
    /* storage blocked: the next page just opens with the normal loader */
  }
  // Fetch the next page while the cover animation plays
  const next = document.createElement('link');
  next.rel = 'prefetch';
  next.href = look.path;
  document.head.append(next);
  buildOverlay(look, 'cover');
  setTimeout(() => { window.location.href = href; }, COVER_MS);
}

/** Opens a case study through its project's own transition. */
export function openProjectPage(project) {
  leavePage(projectHref(project.slug), {
    type: project.transition, color: project.color, accent: project.accent, title: project.title
  });
}

/** Look of a menu topic. Topics take turns: torn paper, curved wipe, torn paper... */
function topicLook(id, nav) {
  const index = nav.findIndex((n) => n.id === id) + 1; // 0 is the home section
  return { type: index % 2 ? 'curve' : 'tear', color: '#3b0f4a', accent: '#ff4a26', title: index ? nav[index - 1].label : 'LenoTech' };
}

/** Covers the page, jumps to a section behind the cover, then uncovers it there. */
function jumpToSection(target, look) {
  if (document.querySelector('.pt')) return;
  const el = buildOverlay(look, 'cover');
  setTimeout(() => {
    window.history.pushState(null, '', `#${target.id}`);
    target.scrollIntoView({ behavior: 'instant' });
    // Sections near the target get their real height only now, which can move it: settle before uncovering
    setTimeout(() => {
      target.scrollIntoView({ behavior: 'instant' });
      el.dataset.phase = 'reveal';
      setTimeout(() => el.remove(), REVEAL_MS);
    }, 40);
  }, COVER_MS);
}

/** Uncovers a page that was opened through leavePage. Returns false for a normal page load. */
export function revealPage() {
  const look = window.__pt;
  if (!look || !PIECES[look.type]) return false;
  const el = buildOverlay(look, 'reveal');
  setTimeout(() => el.remove(), REVEAL_MS);
  return true;
}

const TOPIC_LINKS = ':is(.site-header, .site-footer, .mobile-dock) a[href^="#"], a[href^="/#"]';

/** Sends normal clicks on case study links and menu topics through their transition. */
export function usePageTransitions({ PROJECTS: projects, NAV: nav }) {
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;

      const topic = e.target.closest?.(TOPIC_LINKS);
      if (topic) {
        if (reducedMotion()) return;
        const href = topic.getAttribute('href');
        const id = href.split('#')[1];
        const target = currentSlug ? null : document.getElementById(id);
        if (!currentSlug && !target) return;
        e.preventDefault();
        e.stopPropagation(); // the smooth scroller listens on window and would scroll as well
        if (target) jumpToSection(target, topicLook(id, nav));
        else leavePage(href, topicLook(id, nav));
        return;
      }

      const slug = e.target.closest?.('a[href^="/projects/"]')?.getAttribute('href').split('/')[2];
      const project = slug && slug !== currentSlug && projects.find((p) => p.slug === slug);
      if (!project) return;
      e.preventDefault();
      openProjectPage(project);
    };
    // The Back button can restore this page exactly as it was left, still covered.
    const onShow = (e) => { if (e.persisted) document.querySelectorAll('.pt').forEach((el) => el.remove()); };
    document.addEventListener('click', onClick);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('pageshow', onShow);
    };
  }, [projects, nav]);
}
