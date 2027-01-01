import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { sectionHref } from '../lib/routes.js';
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

function LocalClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  return <span className="footer-clock-time" suppressHydrationWarning>{time}</span>;
}

export default function Footer() {
  const { t, content } = useLanguage();
  const { NAV, SERVICES } = content;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cta-band">
          <div className="footer-cta-glow" aria-hidden="true" />
          <div className="footer-cta-text">
            <h2>{t('cta.title')}</h2>
            <p>{t('cta.desc')}</p>
          </div>
          <div className="footer-cta-actions">
            <a href={sectionHref('contact')} className="btn btn-light">
              <span>{t('cta.primary')}</span>
              <Icon name="arrow" size={18} className="btn-icon-right" />
            </a>
            <a href={`https://wa.me/${SITE.whatsapp}`} className="btn btn-ghost-light" target="_blank" rel="noopener noreferrer">
              <Icon name="chat" size={18} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="footer-top-grid">
          <div className="footer-brand-col">
            <div className="footer-brand-title">Leno<span>Tech</span></div>
            <div className="footer-owner-badge">
              <span className="footer-run-by">{t('footer.runBy', { owner: <strong>{SITE.owner}</strong> })}</span>
              <span className="footer-dev-title">{t('site.role')}</span>
            </div>
            <p className="footer-mission-statement">{t('footer.mission')}</p>
            <div className="footer-clock">
              <span className="footer-clock-dot" aria-hidden="true" />
              <div>
                <span className="footer-clock-label">{t('footer.localTime')}</span>
                <LocalClock />
                <span className="footer-clock-note">{t('footer.available')}</span>
              </div>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>{t('footer.navigate')}</h4>
            <ul className="footer-links-list">
              {NAV.map((n) => <li key={n.id}><a href={sectionHref(n.id)}>{n.label}</a></li>)}
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>{t('footer.services')}</h4>
            <ul className="footer-links-list">
              {SERVICES.map((s) => <li key={s.title}><a href={sectionHref('services')}>{s.title}</a></li>)}
            </ul>
          </div>

          <div className="footer-links-col">
            <h4>{t('footer.contact')}</h4>
            <ul className="footer-links-list">
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><a href={SITE.phoneHref}>{SITE.phone}</a></li>
              <li><span style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{t('site.location')}</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-giant-word" aria-hidden="true">Leno<span>Tech</span></div>

        <div className="footer-bottom-row">
          <div className="footer-copy-text">
            {t('footer.copy', { year: new Date().getFullYear(), brand: <strong>LenoTech</strong>, owner: SITE.owner })}
          </div>
          <button type="button" className="back-to-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Icon name="up" size={14} /> {t('footer.top')}
          </button>
        </div>
      </div>
    </footer>
  );
}
