import { useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

/** Accordion with a smooth height animation (CSS grid rows trick, no measuring). */
export default function FAQ() {
    const { t, content } = useLanguage();
    const [open, setOpen] = useState(0);

    return (
        <section className="faq-section" id="faq" aria-labelledby="faq-title">
            <div className="container faq-layout">
                <div className="faq-intro">
                    <div className="section-header section-header--left">
                        <span className="section-eyebrow"><Icon name="sparkle" size={14} /> {t('faq.eyebrow')}</span>
                        <h2 className="section-title" id="faq-title">{t('faq.title')}</h2>
                        <p className="section-desc">{t('faq.desc')}</p>
                    </div>
                    <div className="faq-help-card">
                        <strong>{t('faq.more')}</strong>
                        <a className="btn btn-whatsapp btn-sm" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
                            <Icon name="chat" size={16} />
                            <span>{t('faq.ask')}</span>
                        </a>
                    </div>
                </div>

                <div className="faq-list">
                    {content.FAQ.map((item, i) => {
                        const isOpen = open === i;
                        return (
                            <div className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                                <h3>
                                    <button
                                        type="button"
                                        className="faq-q"
                                        aria-expanded={isOpen}
                                        aria-controls={`faq-a-${i}`}
                                        id={`faq-q-${i}`}
                                        onClick={() => setOpen(isOpen ? -1 : i)}
                                    >
                                        <span>{item.q}</span>
                                        <span className="faq-icon" aria-hidden="true"><Icon name="plus" size={18} strokeWidth={2.5} /></span>
                                    </button>
                                </h3>
                                <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                                    <div><p>{item.a}</p></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}