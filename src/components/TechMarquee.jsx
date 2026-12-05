import { useLanguage } from '../context/LanguageContext.jsx';

const ROW_A = ['React.js', 'Spring Boot', 'Java 21', 'MySQL', 'JavaScript ES6+', 'REST APIs', 'JWT Auth', 'WebRTC'];
const ROW_B = ['Vite', 'React Router', 'Cloudinary', 'Railway', 'Git & GitHub', 'HTML5', 'CSS3', 'OpenPDF', 'Multithreading'];

function Row({ items, reverse }) {
    const doubled = [...items, ...items];
    return (
        <div className={`marquee-row${reverse ? ' is-reverse' : ''}`}>
            <div className="marquee-track">
                {doubled.map((name, i) => (
                    <span className="marquee-chip" key={i} aria-hidden={i >= items.length ? 'true' : undefined}>
                        <i className="marquee-dot" />
                        {name}
                    </span>
                ))}
            </div>
        </div>
    );
}

/** Two infinite, opposite-direction rows of technology chips. Pauses on hover. */
export default function TechMarquee() {
    const { t } = useLanguage();
    return (
        <div className="tech-marquee" role="region" aria-label={t('marquee.label')}>
            <Row items={ROW_A} />
            <Row items={ROW_B} reverse />
        </div>
    );
}