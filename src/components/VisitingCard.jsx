import { useEffect, useRef, useState } from 'react';
import { SITE } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import Icon from './Icon.jsx';

// Brand palette for the card: Deep Midnight Teal, Soft Pearl, Vibrant Neon Lime.
const TEAL = '#3b0f4a';
const PEARL = '#FFFFFF';
const LIME = '#ff4a26';

const PHOTO = '/assets/images/palpandi.webp';
const LOGO = '/assets/logo.webp';
const TITLE = 'Founder & CEO';
const TAGLINE = 'Build · Innovate · Grow';
const SERVICES = 'Websites  ·  Web Apps  ·  E-commerce  ·  Custom Software';

const GITHUB_PATH = 'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2 0-.4-.5-1.6.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3';
const LINKEDIN_PATH = 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.9-3-1.9 0-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3zM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z';

/** "Virudhunagar, Tamil Nadu" out of the full postal address. */
const shortLocation = () => SITE.location.split(',').slice(1, 3).map((x) => x.trim()).join(', ');

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Draws a print-sized (1050 × 600, 3.5 × 2 in at 300 dpi) PNG of the card. */
async function drawCardPng() {
  const W = 1050;
  const H = 600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const font = '"Plus Jakarta Sans", system-ui, sans-serif';
  try {
    await Promise.all([
      document.fonts.load(`800 56px ${font}`),
      document.fonts.load(`700 26px ${font}`),
      document.fonts.load(`500 24px ${font}`)
    ]);
  } catch { /* system font is fine */ }
  const [photo, logo] = await Promise.all([loadImage(PHOTO), loadImage(LOGO)]);

  // Background + soft lime glow + dot grid
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W, 0, 0, W, 0, 520);
  glow.addColorStop(0, 'rgba(255, 74, 38, 0.22)');
  glow.addColorStop(1, 'rgba(255, 74, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  for (let x = 20; x < W; x += 26) for (let y = 20; y < H; y += 26) ctx.fillRect(x, y, 2, 2);

  // Lime edge bar + corner wedge
  ctx.fillStyle = LIME;
  ctx.fillRect(0, 0, 14, H);
  ctx.beginPath();
  ctx.moveTo(W, H - 150);
  ctx.lineTo(W, H);
  ctx.lineTo(W - 260, H);
  ctx.closePath();
  ctx.fill();

  // Brand
  if (logo) ctx.drawImage(logo, 60, 48, 56, 56);
  ctx.textBaseline = 'middle';
  ctx.font = `800 34px ${font}`;
  // Same gold as --logo-gold in theme.css
  const gold = ctx.createLinearGradient(0, 62, 0, 90);
  gold.addColorStop(0, '#f7dfb5');
  gold.addColorStop(0.5, '#d9bd8c');
  gold.addColorStop(1, '#b08d57');
  ctx.fillStyle = gold;
  ctx.fillText('LenoTech', 132, 76);
  ctx.font = `600 16px ${font}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.fillText(TAGLINE, 134, 106);

  // Photo with lime ring
  const cx = 200;
  const cy = 330;
  const r = 118;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fillStyle = LIME;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (photo) ctx.drawImage(photo, cx - r, cy - r, r * 2, r * 2);
  else {
    ctx.fillStyle = '#522064';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();

  // Name, title, contacts
  const x = 375;
  ctx.fillStyle = PEARL;
  ctx.font = `800 56px ${font}`;
  ctx.fillText(SITE.owner, x, 240);
  ctx.fillStyle = LIME;
  ctx.font = `700 24px ${font}`;
  ctx.fillText(TITLE, x, 288);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(x, 318, 600, 2);

  const rows = [
    ['Phone', SITE.phone],
    ['Email', SITE.email],
    ['Based in', shortLocation()]
  ];
  rows.forEach(([label, value], i) => {
    const y = 362 + i * 46;
    ctx.beginPath();
    ctx.arc(x + 8, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = LIME;
    ctx.fill();
    ctx.font = `600 18px ${font}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillText(label.toUpperCase(), x + 30, y);
    ctx.font = `600 25px ${font}`;
    ctx.fillStyle = PEARL;
    ctx.fillText(value, x + 150, y);
  });

  ctx.font = `600 18px ${font}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillText(SERVICES, 60, H - 46);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

function vcardText() {
  const [first, ...rest] = SITE.owner.split(' ');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${rest.join(' ')};${first};;;`,
    `FN:${SITE.owner}`,
    'ORG:LenoTech',
    `TITLE:${TITLE}`,
    `TEL;TYPE=CELL:${SITE.phone.replace(/\s/g, '')}`,
    `EMAIL;TYPE=INTERNET:${SITE.email}`,
    `ADR;TYPE=WORK:;;${SITE.location.replace(/,/g, '\\,')};;;;India`,
    SITE.linkedin && `URL:${SITE.linkedin}`,
    SITE.github && `X-SOCIALPROFILE;TYPE=github:${SITE.github}`,
    'END:VCARD'
  ].filter(Boolean);
  return lines.join('\r\n');
}

/** Business-card style profile. Tap the card for download options (PNG card or phone contact). */
export default function VisitingCard({ onToast }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const downloadPng = async () => {
    setBusy(true);
    try {
      const blob = await drawCardPng();
      if (blob) saveBlob(blob, 'LenoTech-Palpandi-M-Visiting-Card.png');
      onToast?.(t('vc.toastCard'));
    } finally {
      setBusy(false);
      setOpen(false);
    }
  };

  const downloadVcf = () => {
    saveBlob(new Blob([vcardText()], { type: 'text/vcard;charset=utf-8' }), 'Palpandi-M-LenoTech.vcf');
    onToast?.(t('vc.toastContact'));
    setOpen(false);
  };

  return (
    <aside className="vcard-aside" ref={wrapRef} aria-label={t('about.profileLabel', { owner: SITE.owner })}>
      <button
        type="button"
        className={`vcard${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls="vcard-actions"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="vcard-shine" aria-hidden="true" />
        <span className="vcard-wedge" aria-hidden="true" />

        <span className="vcard-top">
          <span className="vcard-brand">
            <img src={LOGO} alt="" width="30" height="30" />
            <span className="vcard-name-block">
              <span className="vcard-wordmark">LenoTech</span>
              <small>{TAGLINE}</small>
            </span>
          </span>
          <span className="vcard-tap"><Icon name="download" size={13} strokeWidth={2.5} />{t('vc.tap')}</span>
        </span>

        <span className="vcard-body">
          <span className="vcard-photo">
            <img src={PHOTO} alt={SITE.owner} width="160" height="160" loading="lazy" />
          </span>
          <span className="vcard-info">
            <span className="vcard-name">{SITE.owner}</span>
            <span className="vcard-title">{TITLE}</span>
            <span className="vcard-lines">
              <span><Icon name="phone" size={13} />{SITE.phone}</span>
              <span><Icon name="mail" size={13} />{SITE.email}</span>
              <span><Icon name="pin" size={13} />{shortLocation()}</span>
            </span>
          </span>
        </span>
      </button>

      <div className={`vcard-actions${open ? ' is-open' : ''}`} id="vcard-actions" role="region" aria-label={t('vc.options')}>
        <div className="vcard-actions-inner">
          <button type="button" className="vcard-action" onClick={downloadPng} disabled={busy}>
            <span className="vcard-action-icon"><Icon name="download" size={18} /></span>
            <span><strong>{t('vc.download')}</strong><small>{t('vc.downloadSub')}</small></span>
          </button>
          <button type="button" className="vcard-action" onClick={downloadVcf}>
            <span className="vcard-action-icon"><Icon name="users" size={18} /></span>
            <span><strong>{t('vc.save')}</strong><small>{t('vc.saveSub')}</small></span>
          </button>
        </div>
      </div>

      <div className="vcard-footer">
        <div className="vcard-socials">
          {SITE.linkedin && (
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={LINKEDIN_PATH} /></svg>
            </a>
          )}
          {SITE.github && (
            <a href={SITE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={GITHUB_PATH} /></svg>
            </a>
          )}
        </div>
        <a href="#contact" className="btn btn-sm vcard-cta">
          <span>{t('about.contact')}</span>
          <Icon name="arrow" size={16} className="btn-icon-right" />
        </a>
      </div>
    </aside>
  );
}
