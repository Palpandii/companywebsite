import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

const KEY = 'lenotech_intro_seen';

function shouldShow() {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
        return !sessionStorage.getItem(KEY);
    } catch {
        return true;
    }
}

/** Branded intro: logo draws in, wordmark letters rise, then a curtain lifts. Once per browser session. */
export default function Preloader() {
    const { t } = useLanguage();
    const [phase, setPhase] = useState(() => (shouldShow() ? 'in' : 'done'));

    // Timers start once on mount; a click on the overlay skips straight to the curtain.
    useEffect(() => {
        if (!shouldShow()) return undefined;
        document.documentElement.classList.add('is-loading');
        const out = setTimeout(() => setPhase('out'), 1500);
        const done = setTimeout(() => {
            setPhase('done');
            try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
        }, 2350);
        return () => {
            clearTimeout(out);
            clearTimeout(done);
        };
    }, []);

    useEffect(() => {
        if (phase !== 'in') document.documentElement.classList.remove('is-loading');
        if (phase === 'out') {
            const id = setTimeout(() => setPhase('done'), 850);
            return () => clearTimeout(id);
        }
        return undefined;
    }, [phase]);

    if (phase === 'done') return null;

    const letters = 'LenoTech'.split('');
    return (
        <div className={`preloader${phase === 'out' ? ' is-out' : ''}`} aria-hidden="true" onClick={() => setPhase('out')}>
            <div className="preloader-inner">
                <div className="preloader-logo">
                    <svg viewBox="0 0 64 64" width="64" height="64">
                        <rect className="pl-ring" x="4" y="4" width="56" height="56" rx="16" />
                        <path className="pl-mark" d="M22 18v28h20" />
                        <circle className="pl-dot" cx="44" cy="22" r="4" />
                    </svg>
                </div>
                <div className="preloader-word">
                    {letters.map((ch, i) => (
                        <span key={i} className={i >= 4 ? 'accent' : ''} style={{ '--i': i }}>{ch}</span>
                    ))}
                </div>
                <div className="preloader-tag">{t('loader.tag')}</div>
                <div className="preloader-bar"><span /></div>
            </div>
        </div>
    );
}