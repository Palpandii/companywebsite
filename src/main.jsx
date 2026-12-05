import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import './styles/style.css';
import './styles/extra.css';
import './styles/sections.css';
import './styles/premium.css';

// Same as <React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>,
// written without JSX tags so copy-paste can never strip them.
createRoot(document.getElementById('root')).render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(LanguageProvider, null, React.createElement(App))
  )
);

// Fade out the static preloader from index.html once the page has loaded,
// then release the hero entrance animations.
const preloader = document.getElementById('preloader');
let hidden = false;

const hide = () => {
  if (hidden) return;
  hidden = true;
  document.documentElement.classList.remove('is-loading');
  if (preloader) {
    preloader.classList.add('done');
    setTimeout(() => preloader.remove(), 600);
  }
};

if (document.readyState === 'complete') {
  setTimeout(hide, 300);
} else {
  window.addEventListener('load', () => setTimeout(hide, 300), { once: true });
}

// Never block the page if a resource hangs.
setTimeout(hide, 4000);