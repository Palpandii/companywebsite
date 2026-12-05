import { useEffect, useRef } from 'react';

const HOVER = 'a, button, [role="button"], input, textarea, select, .service-card, .cap-card, .adv-card, .process-card';

/** Soft ring that trails the mouse and swells over anything clickable. Mouse users only. */
export default function CursorFollower() {
    const ringRef = useRef(null);
    const dotRef = useRef(null);

    useEffect(() => {
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ring = ringRef.current;
        const dot = dotRef.current;
        if (!fine || reduced || !ring || !dot) return undefined;

        document.documentElement.classList.add('has-cursor');
        let x = -100;
        let y = -100;
        let rx = -100;
        let ry = -100;
        let frame;

        const loop = () => {
            rx += (x - rx) * 0.18;
            ry += (y - ry) * 0.18;
            ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
            dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            frame = requestAnimationFrame(loop);
        };

        const onMove = (e) => {
            x = e.clientX;
            y = e.clientY;
            ring.classList.add('is-visible');
            dot.classList.add('is-visible');
            const target = e.target.closest?.(HOVER);
            ring.classList.toggle('is-hover', !!target);
            ring.classList.toggle('is-media', !!e.target.closest?.('.work-media-wrap'));
        };
        const onDown = () => ring.classList.add('is-down');
        const onUp = () => ring.classList.remove('is-down');
        const onLeave = () => {
            ring.classList.remove('is-visible');
            dot.classList.remove('is-visible');
        };

        frame = requestAnimationFrame(loop);
        document.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('pointerup', onUp);
        document.documentElement.addEventListener('pointerleave', onLeave);
        return () => {
            cancelAnimationFrame(frame);
            document.documentElement.classList.remove('has-cursor');
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('pointerup', onUp);
            document.documentElement.removeEventListener('pointerleave', onLeave);
        };
    }, []);

    return (
        <>
            <div className="cursor-ring" ref={ringRef} aria-hidden="true"><span>View</span></div>
            <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
        </>
    );
}