import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ProjectPage from './components/ProjectPage.jsx';
import { currentSlug } from './lib/routes.js';
import { revealPage } from './lib/transitions.js';
import { LanguageProvider } from './context/LanguageContext.jsx';
import 'lenis/dist/lenis.css';
import './styles/style.css';
import './styles/extra.css';
import './styles/sections.css';
import './styles/premium.css';
import './styles/theme.css';
import './styles/case-study.css';
import './styles/transitions.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      {currentSlug ? <ProjectPage slug={currentSlug} /> : <App />}
    </LanguageProvider>
  </React.StrictMode>
);

// Fade out the static preloader from index.html once the page has loaded,
// then start the hero entrance animations (index.html holds them with .is-loading).
const pre = document.getElementById('preloader');
let hidden = false;
const hide = () => {
  if (hidden) return;
  hidden = true;
  document.documentElement.classList.remove('is-loading');
  if (revealPage()) {
    pre?.remove();
  } else if (pre) {
    pre.classList.add('done');
    setTimeout(() => pre.remove(), 600);
  }
};
const delay = !window.__pt ? 300 : currentSlug ? 50 : 200; // home first jumps to the section behind the cover
if (document.readyState === 'complete') setTimeout(hide, delay);
else window.addEventListener('load', () => setTimeout(hide, delay), { once: true });
setTimeout(hide, window.__pt ? 1200 : 4000); // never block the page if a resource hangs
