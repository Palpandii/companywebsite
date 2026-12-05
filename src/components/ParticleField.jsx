import { useEffect, useRef } from 'react';

/**
 * Interactive constellation behind the hero: drifting nodes linked by thin lines,
 * gently pulled toward the cursor. Pauses when the hero is off screen or the tab is hidden.
 */
export default function ParticleField() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ctx = canvas.getContext('2d');
        const host = canvas.parentElement;
        let w = 0;
        let h = 0;
        let nodes = [];
        let frame = 0;
        let running = false;
        const mouse = { x: -9999, y: -9999 };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = host.clientWidth;
            h = host.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(Math.min(90, (w * h) / (w < 700 ? 16000 : 13000)));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                r: 1.2 + Math.random() * 1.8
            }));
            if (reduced) draw();
        };

        const LINK = 130;
        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                if (!reduced) {
                    const dx = mouse.x - a.x;
                    const dy = mouse.y - a.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < 180 * 180) {
                        a.vx += dx * 0.00006;
                        a.vy += dy * 0.00006;
                    }
                    a.vx *= 0.995;
                    a.vy *= 0.995;
                    a.x += a.vx;
                    a.y += a.vy;
                    if (a.x < 0 || a.x > w) a.vx *= -1;
                    if (a.y < 0 || a.y > h) a.vy *= -1;
                }
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < LINK) {
                        ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - d / LINK) * 0.18})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
                const md = Math.hypot(mouse.x - a.x, mouse.y - a.y);
                if (md < 160) {
                    ctx.strokeStyle = `rgba(14, 165, 233, ${(1 - md / 160) * 0.45})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
                ctx.fillStyle = md < 160 ? 'rgba(14, 165, 233, 0.9)' : 'rgba(37, 99, 235, 0.45)';
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        const loop = () => {
            draw();
            frame = requestAnimationFrame(loop);
        };
        const start = () => {
            if (running || reduced || document.hidden) return;
            running = true;
            frame = requestAnimationFrame(loop);
        };
        const stop = () => {
            running = false;
            cancelAnimationFrame(frame);
        };

        const onMove = (e) => {
            const r = canvas.getBoundingClientRect();
            mouse.x = e.clientX - r.left;
            mouse.y = e.clientY - r.top;
        };
        const onLeave = () => {
            mouse.x = mouse.y = -9999;
        };
        const onVisibility = () => (document.hidden ? stop() : visible && start());

        let visible = true;
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            visible ? start() : stop();
        });

        resize();
        io.observe(host);
        host.addEventListener('pointermove', onMove, { passive: true });
        host.addEventListener('pointerleave', onLeave);
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            stop();
            io.disconnect();
            host.removeEventListener('pointermove', onMove);
            host.removeEventListener('pointerleave', onLeave);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, []);

    return <canvas ref={canvasRef} className="hero-particles" aria-hidden="true" />;
}