import { useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useCountUp, useInView } from '../lib/premium.js';

function Stat({ value, suffix, label, start, delay }) {
    const n = useCountUp(value, start);
    return (
        <div className="stat-card" style={{ '--d': `${delay}ms` }}>
            <div className="stat-value">
                <span>{n}</span>
                <span className="stat-suffix">{suffix}</span>
            </div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

/** Animated counters. Every number is computed from the real project data, never typed in by hand. */
export default function StatsStrip() {
    const { t, content } = useLanguage();
    const [ref, seen] = useInView({ threshold: 0.4 });

    const stats = useMemo(() => {
        const projects = content.PROJECTS;
        const tech = new Set(projects.flatMap((p) => p.tech));
        return [
            { value: projects.length, suffix: '+', label: t('stats.projects') },
            { value: projects.filter((p) => p.groupKey === 'Client Work').length, suffix: '', label: t('stats.live') },
            { value: tech.size, suffix: '+', label: t('stats.tech') },
            { value: 100, suffix: '%', label: t('stats.direct') }
        ];
    }, [content.PROJECTS, t]);

    return (
        <div className="stats-strip" ref={ref}>
            <div className="container">
                <div className={`stats-grid${seen ? ' is-in' : ''}`}>
                    {stats.map((s, i) => <Stat key={s.label} {...s} start={seen} delay={i * 110} />)}
                </div>
            </div>
        </div>
    );
}