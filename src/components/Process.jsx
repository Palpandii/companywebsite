import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

/** Four-step timeline. The connecting line draws itself as the section scrolls past. */
export default function Process() {
    const { t, content } = useLanguage();
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25)));
            el.style.setProperty('--line', p.toFixed(3));
            el.querySelectorAll('.process-card').forEach((card, i, all) => {
                card.classList.toggle('is-lit', p >= (i + 0.35) / all.length);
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
    }, []);

    return (
        <section className="process-section" id="process" aria-labelledby="process-title">
            <div className="container">
                <div className="section-header">
                    <span className="section-eyebrow"><Icon name="sparkle" size={14} /> {t('process.eyebrow')}</span>
                    <h2 className="section-title" id="process-title">{t('process.title')}</h2>
                    <p className="section-desc">{t('process.desc')}</p>
                </div>

                <ol className="process-track" ref={ref}>
                    <span className="process-line" aria-hidden="true"><span /></span>
                    {content.PROCESS.map((step, i) => (
                        <li className="process-card" key={step.title}>
                            <div className="process-node" aria-hidden="true">
                                <Icon name={step.icon} size={22} />
                            </div>
                            <span className="process-step">{t('process.step', { n: String(i + 1).padStart(2, '0') })}</span>
                            <h3 className="process-title">{step.title}</h3>
                            <p className="process-text">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}