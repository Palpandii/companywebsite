import { useEffect, useRef, useState } from 'react';

const finePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const MAGNET_SELECTOR = '.btn, .back-to-top-ring, .cmd-trigger';

/**
 * "Magnetic" buttons that lean slightly toward the cursor. One delegated listener for the page.
 * Desktop mouse only, and off for reduced-motion users.
 */
export function useTiltAndMagnet() {
  useEffect(() => {
    if (!finePointer()) return undefined;
    let magnetEl = null;
    let frame = 0;
    let last = null;

    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const btn = e.target.closest?.(MAGNET_SELECTOR);
      if (magnetEl && magnetEl !== btn) magnetEl.style.translate = '';
      magnetEl = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.translate = `${dx * 0.14}px ${dy * 0.22}px`;
      }
    };

    const onMove = (e) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      if (magnetEl) magnetEl.style.translate = '';
      magnetEl = null;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      onLeave();
    };
  }, []);
}

/**
 * Smooth "butter" scrolling with Lenis on desktop wheels and trackpads.
 * Phones keep their native touch scrolling. Pauses while a modal locks the body,
 * and leaves scrollable panels (command palette, project modal, menus) alone.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (!finePointer()) return undefined;
    let lenis;
    let observer;
    let cancelled = false;

    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        smoothWheel: true,
        anchors: true,
        autoRaf: true,
        prevent: (node) => !!node.closest?.('.cmd-panel, .modal-window, [role="dialog"], .nav-menu, [data-lenis-prevent]')
      });
      window.__lenis = lenis;
      const sync = () => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start());
      observer = new MutationObserver(sync);
      observer.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
      sync();
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      lenis?.destroy();
      if (window.__lenis === lenis) window.__lenis = undefined;
    };
  }, []);
}

/** Scrolls the page to y, through Lenis when it is running so the two never fight. */
export function scrollPageTo(y, immediate = false) {
  if (window.__lenis) window.__lenis.scrollTo(y, { immediate, duration: 0.9 });
  else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
}

/** Project screenshots drift a little slower than the page while scrolling. */
export function useParallax(selector = '.work-media-wrap img', strength = 26) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      document.querySelectorAll(selector).forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 around the centre
        img.style.setProperty('--par', `${(-p * strength).toFixed(1)}px`);
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [selector, strength]);
}

/**
 * Cinematic hero exit: as the hero scrolls away the copy lifts and fades while the
 * product mockup pushes toward the camera. Drives a single --hp (0 → 1) variable.
 */
export function useHeroScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const hero = document.getElementById('hero');
    if (!hero) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = hero.offsetHeight || 1;
      const p = Math.min(1, Math.max(0, window.scrollY / h));
      hero.style.setProperty('--hp', p.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
}

/**
 * Pins a row of cards and slides it sideways while the page scrolls down (desktop only).
 * `pinRef` is the tall outer box, `trackRef` the row. Returns whether pinning is on.
 */
export function usePinnedScroll(pinRef, trackRef, deps = []) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return undefined;
    if (!on) {
      pin.style.height = '';
      track.style.transform = '';
      pin.style.removeProperty('--pin');
      return undefined;
    }
    let distance = 0;
    let frame = 0;

    const measure = () => {
      distance = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
      pin.style.height = `${track.parentElement.offsetHeight + distance}px`;
      update();
    };
    const update = () => {
      frame = 0;
      const top = pin.getBoundingClientRect().top;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 76;
      const p = distance ? Math.min(1, Math.max(0, (nav - top) / distance)) : 0;
      track.style.transform = `translate3d(${(-p * distance).toFixed(1)}px, 0, 0)`;
      pin.style.setProperty('--pin', p.toFixed(3));
      pin.closest('section')?.style.setProperty('--pin', p.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      pin.style.height = '';
      track.style.transform = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, ...deps]);

  return on;
}

/** Runs once when the element first scrolls into view. Returns [ref, seen]. */
export function useInView(options = { threshold: 0.35 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, seen];
}

/** Counts from 0 to `target` with an ease-out curve once `start` is true. */
export function useCountUp(target, start, duration = 1600) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return undefined;
    }
    let frame;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setValue(Math.round(target * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, start, duration]);
  return value;
}

/** Small celebration burst drawn on a temporary canvas. No library needed. */
export function burstConfetti(originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const colors = ['#ffc000', '#ffd54d', '#917300', '#202020', '#ffffff'];
  const pieces = Array.from({ length: 120 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 9;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6,
      w: 5 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      color: colors[(Math.random() * colors.length) | 0]
    };
  });

  const t0 = performance.now();
  const draw = (now) => {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = Math.max(0, 1 - elapsed / 2200);
    pieces.forEach((p) => {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      ctx.restore();
    });
    if (elapsed < 2200) requestAnimationFrame(draw);
    else canvas.remove();
  };
  requestAnimationFrame(draw);
}

/** Secret Konami code (↑↑↓↓←→←→BA) easter egg. */
export function useKonami(onUnlock) {
  useEffect(() => {
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === code[pos] ? pos + 1 : key === code[0] ? 1 : 0;
      if (pos === code.length) {
        pos = 0;
        onUnlock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUnlock]);
}
