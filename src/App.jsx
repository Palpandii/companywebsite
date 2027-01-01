import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import About from './components/About.jsx';
import Stack from './components/Stack.jsx';
import Projects from './components/Projects.jsx';
import Estimator from './components/Estimator.jsx';
import Advantage from './components/Advantage.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import { useClickEffects, useScrollReveal, useToast } from './lib/hooks.js';
import ScrollProgress from './components/ScrollProgress.jsx';
import MobileDock from './components/MobileDock.jsx';
import Process from './components/Process.jsx';
import Pricing from './components/Pricing.jsx';
import Faq from './components/Faq.jsx';
import Testimonials from './components/Testimonials.jsx';
import StatsStrip from './components/StatsStrip.jsx';
import TechMarquee from './components/TechMarquee.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import { useLanguage } from './context/LanguageContext.jsx';
import { usePageTransitions } from './lib/transitions.js';
import CursorFollower from './components/CursorFollower.jsx';
import BackToTop from './components/BackToTop.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import BigMarquee from './components/BigMarquee.jsx';
import { burstConfetti, useKonami, useHeroScroll, useParallax, useSmoothScroll, useTiltAndMagnet } from './lib/premium.js';

export default function App() {
  const { t, content } = useLanguage();
  usePageTransitions(content);
  useScrollReveal();
  useClickEffects();
  useTiltAndMagnet();
  useSmoothScroll();
  useParallax();
  useHeroScroll();
  const [toast, showToast] = useToast();
  useKonami(useCallback(() => {
    burstConfetti();
    showToast(t('toast.konami'));
  }, [showToast, t]));
  const [prefill, setPrefill] = useState(null);

  // Arriving from a case study page (/#contact): the section only exists once React has rendered it.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target || performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return undefined;
    let timer;
    const jump = () => { timer = setTimeout(() => target.scrollIntoView({ behavior: 'instant' }), window.__pt ? 100 : 250); };
    if (window.__pt || document.readyState === 'complete') jump();
    else window.addEventListener('load', jump, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', jump);
    };
  }, []);

  const applyScope = useCallback((scope) => {
    setPrefill({ ...scope, nonce: Date.now() });
    const box = document.activeElement?.getBoundingClientRect?.();
    burstConfetti(box ? box.left + box.width / 2 : undefined, box ? box.top + box.height / 2 : undefined);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    showToast(t('toast.scope'));
  }, [showToast, t]);

  return (
    <>
      <div className="ambient-glow-wrapper" aria-hidden="true">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
        <div className="glow-orb glow-orb-3" />
        <div className="grid-overlay" />
      </div>

      <CursorFollower />
      <ScrollProgress />
      <a className="skip-link" href="#services">{t('a11y.skip')}</a>
      <Header />

      <main>
        <Hero />
        <StatsStrip />
        <TechMarquee />
        <Services />
        <Process />
        <About onToast={showToast} />
        <Stack />
        <Projects />
        <BigMarquee />
        <Testimonials />
        <Estimator onApply={applyScope} />
        <Pricing onApply={applyScope} />
        <Advantage />
        <Faq />
        <Contact prefill={prefill} onToast={showToast} />
      </main>

      <Footer />
      <MobileDock />
      <WhatsAppFloat />
      <BackToTop />
      <CommandPalette onToast={showToast} />

      <div className={`toast-notice${toast.visible ? ' show' : ''}`} role="status" aria-live="polite">
        {toast.text}
      </div>
    </>
  );
}