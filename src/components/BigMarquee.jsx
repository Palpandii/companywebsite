import { useEffect, useRef } from 'react';

const WORDS = ['Websites', 'Web Apps', 'E-Commerce', 'Custom Software', 'Admin Panels', 'Tamil + English'];

/**
 * Huge outlined words that drift across the page. Scrolling down nudges them faster,
 * scrolling up runs them the other way for a moment. Purely decorative.
 */
export default function BigMarquee() {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let x = 0;
    let boost = 0;
    let lastY = window.scrollY;
    let frame;
    let visible = false;

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(track);

    const onScroll = () => {
      const y = window.scrollY;
      boost += (y - lastY) * 0.08;
      lastY = y;
    };

    const loop = () => {
      if (visible) {
        boost *= 0.92;
        x -= 0.45 + boost;
        const half = track.scrollWidth / 2;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        track.style.transform = `translate3d(${x}px, 0, 0)`;
      }
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const row = [...WORDS, ...WORDS];
  return (
    <div className="big-marquee" aria-hidden="true">
      <div className="big-marquee-track" ref={trackRef}>
        {row.map((w, i) => (
          <span key={i} className={i % 3 === 1 ? 'is-filled' : ''}>
            {w}
            <i className="big-marquee-star">✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}
