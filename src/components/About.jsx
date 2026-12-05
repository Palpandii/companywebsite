import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';
import VisitingCard from './VisitingCard.jsx';



export default function About({ onToast }) {
  const { t, content } = useLanguage();
  const { ABOUT } = content;
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="about-narrative">
          <h2 className="about-headline" id="about-title">{ABOUT.headline}</h2>

          <blockquote className="about-intro-quote">
            <p>&ldquo;{ABOUT.quote}&rdquo;</p>
            <div className="intro-author-tag">
              <span className="intro-author-name">{SITE.owner}</span>
              <span className="intro-author-title">{t('about.founder')}</span>
            </div>
          </blockquote>

          {ABOUT.paragraphs.map((p) => <p className="about-body-text" key={p}>{p}</p>)}

          <div className="about-pillars-grid">
            {ABOUT.pillars.map((p) => (
              <div className="pillar-item" key={p.title}>
                <Icon name={p.icon} size={20} className="pillar-icon" />
                <div>
                  <h3 style={{ fontSize: '0.95rem' }}>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <VisitingCard onToast={onToast} />
      </div>
    </section>
  );
}