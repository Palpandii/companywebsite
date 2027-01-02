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
import './styles/projects.css';
import './styles/case-study.css';
import './styles/transitions.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      {currentSlug ? <ProjectPage slug={currentSlug} /> : <App />}
    </LanguageProvider>
  </React.StrictMode>
);

// Fade out the static preloader from index.html once the page is drawn,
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
// The page is drawn as soon as React has rendered; images can follow. Transitions to a home section wait
// a little longer, because App.jsx first jumps to that section behind the cover.
// On the first open, the logo entrance (index.html) plays to its end before that.
Promise.resolve(window.__intro).then(() => setTimeout(hide, window.__pt && !currentSlug ? 260 : 60));
