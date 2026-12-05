import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import './styles/style.css';
import './styles/extra.css';
import './styles/sections.css';
import './styles/premium.css';

const root = createRoot(document.getElementById('root'));

root.render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(App)
    )
  )
);

const preloader = document.getElementById('preloader');
let hidden = false;

function hide() {
  if (hidden) return;
  hidden = true;
  document.documentElement.classList.remove('is-loading');
  if (preloader) {
    preloader.classList.add('done');
    setTimeout(function () {
      preloader.remove();
    }, 600);
  }
}

if (document.readyState === 'complete') {
  setTimeout(hide, 300);
} else {
  window.addEventListener('load', function () {
    setTimeout(hide, 300);
  }, { once: true });
}

setTimeout(hide, 4000);