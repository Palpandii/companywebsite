import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

const R = 22;
const C = 2 * Math.PI * R;

/** Floating button whose ring fills with scroll progress. Desktop and tablet; phones use the dock. */
export default function BackToTop() {
    const { t } = useLanguage();
    const circleRef = useRef(null);
    const [show, setShow] = useState(false);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const root = document.documentElement;
            const max = root.scrollHeight - root.clientHeight;
            const p = max > 0 ? window.scrollY / max : 0;
            if (circleRef.current) circleRef.current.style.strokeDashoffset = String(C * (1 - p));
            setShow(window.scrollY > 700);
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    return (
        <button
            type="button"
            className={`back-to-top-ring${show ? ' show' : ''}`}
            aria-label={t('footer.top')}
            tabIndex={show ? 0 : -1}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            <svg className="ring-svg" viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
                <circle className="ring-bg" cx="26" cy="26" r={R} />
                <circle className="ring-fg" ref={circleRef} cx="26" cy="26" r={R} strokeDasharray={C} strokeDashoffset={C} />
            </svg>
            <Icon name="up" size={18} strokeWidth={2.5} />
        </button>
    );
}