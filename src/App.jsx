import { useCallback, useState } from 'react';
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
import { useLanguage } from './context/LanguageContext.jsx';
import Preloader from './components/Preloader.jsx';
import CursorFollower from './components/CursorFollower.jsx';
import StatsStrip from './components/StatsStrip.jsx';
import TechMarquee from './components/TechMarquee.jsx';
import Process from './components/Process.jsx';
import FAQ from './components/FAQ.jsx';
import BackToTop from './components/BackToTop.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import { burstConfetti, useKonami, useTiltAndMagnet } from './lib/premium.js';

export default function App() {
  const { t } = useLanguage();
  useScrollReveal();
  useClickEffects();
  useTiltAndMagnet();
  const [toast, showToast] = useToast();
  useKonami(useCallback(() => {
    burstConfetti();
    showToast(t('toast.konami'));
  }, [showToast, t]));
  const [prefill, setPrefill] = useState(null);

  const applyScope = useCallback((scope) => {
    setPrefill({ ...scope, nonce: Date.now() });
    const btn = document.activeElement?.getBoundingClientRect?.();
    burstConfetti(btn ? btn.left + btn.width / 2 : undefined, btn ? btn.top + btn.height / 2 : undefined);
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

      <Preloader />
      <CursorFollower />
      <ScrollProgress />
      <a className="skip-link" href="#services">{t('a11y.skip')}</a>
      <Header />

      <main>
        <Hero />
        <StatsStrip />
        <Services />
        <About />
        <Stack />
        <TechMarquee />
        <Projects />
        <Process />
        <Estimator onApply={applyScope} />
        <Advantage />
        <FAQ />
        <Contact prefill={prefill} onToast={showToast} />
      </main>

      <Footer />
      <MobileDock />
      <BackToTop />
      <CommandPalette onToast={showToast} />

      <div className={`toast-notice${toast.visible ? ' show' : ''}`} role="status" aria-live="polite">
        {toast.text}
      </div>
    </>
  );
}