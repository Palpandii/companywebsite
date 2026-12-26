/**
 * A short themed particle burst drawn on a temporary full-screen canvas, matched to the
 * project's sound: fireworks, sweet sprinkles, road speed-lines, wedding petals or gold coins.
 */
const PALETTES = {
  crackers: ['#ffc000', '#ff5a36', '#ff2d95', '#7c5cff', '#2ee6a6', '#ffffff'],
  sweets: ['#f7c873', '#e8a33d', '#ff9eb5', '#ffffff', '#c96b2c'],
  vehicle: ['#ffc000', '#ffffff', '#ffd54d'],
  kettimelam: ['#ff9f1c', '#ffc000', '#ff4d6d', '#ffffff', '#e63946'],
  money: ['#f5c542', '#e0a92e', '#ffd86b', '#c8901f']
};

export function playProjectFx(type, x = window.innerWidth / 2, y = window.innerHeight / 2) {
  if (!PALETTES[type] || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  document.body.appendChild(canvas);
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  const pal = PALETTES[type];
  const pick = () => pal[(Math.random() * pal.length) | 0];
  const parts = [];
  let duration = 1800;

  if (type === 'crackers') {
    duration = 2200;
    // Two shells: one at the click, one higher up
    [[x, y, 0], [x + (Math.random() - 0.5) * 300, Math.max(80, y - 220), 280]].forEach(([cx, cy, delay]) => {
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2;
        const s = 3 + Math.random() * 4.5;
        parts.push({ kind: 'spark', x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.012 + Math.random() * 0.01, color: pick(), delay, trail: [] });
      }
    });
  } else if (type === 'sweets') {
    for (let i = 0; i < 70; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const s = 4 + Math.random() * 7;
      parts.push({ kind: Math.random() < 0.25 ? 'star' : 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2.5 + Math.random() * 4, life: 1, decay: 0.01 + Math.random() * 0.008, color: pick(), spin: Math.random() * 6 });
    }
  } else if (type === 'vehicle') {
    duration = 1400;
    for (let i = 0; i < 46; i++) {
      parts.push({ kind: 'streak', x: x - 200 - Math.random() * 300, y: y + (Math.random() - 0.5) * 260, vx: 22 + Math.random() * 20, len: 60 + Math.random() * 140, life: 1, decay: 0.018 + Math.random() * 0.012, color: pick(), delay: Math.random() * 300 });
    }
  } else if (type === 'kettimelam') {
    duration = 3000;
    for (let i = 0; i < 90; i++) {
      parts.push({ kind: 'petal', x: Math.random() * W, y: -10 - Math.random() * H * 0.25, vx: (Math.random() - 0.5) * 1.2, vy: 2.6 + Math.random() * 2.6, r: 5 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.15, sway: Math.random() * 6, life: 1, decay: 0.004, color: pick() });
    }
  } else if (type === 'money') {
    duration = 2200;
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = 5 + Math.random() * 8;
      parts.push({ kind: 'coin', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 7 + Math.random() * 6, flip: Math.random() * 6, vf: 0.15 + Math.random() * 0.2, life: 1, decay: 0.008 + Math.random() * 0.005, color: pick(), delay: Math.random() * 180 });
    }
  }

  const t0 = performance.now();
  const star = (px, py, r, rot) => {
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr = k % 2 ? r * 0.45 : r;
      const a = rot + (k * Math.PI) / 5;
      c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  };

  const draw = (now) => {
    const el = now - t0;
    c.clearRect(0, 0, W, H);
    c.globalCompositeOperation = type === 'crackers' ? 'lighter' : 'source-over';
    parts.forEach((p) => {
      if (p.delay && el < p.delay) return;
      if (p.life <= 0) return;
      p.life -= p.decay;
      c.globalAlpha = Math.max(0, p.life);
      c.fillStyle = p.color;
      c.strokeStyle = p.color;
      if (p.kind === 'spark') {
        p.trail.push([p.x, p.y]);
        if (p.trail.length > 6) p.trail.shift();
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.06;
        p.x += p.vx;
        p.y += p.vy;
        c.lineWidth = 2;
        c.beginPath();
        p.trail.forEach(([tx, ty], k) => (k ? c.lineTo(tx, ty) : c.moveTo(tx, ty)));
        c.lineTo(p.x, p.y);
        c.stroke();
      } else if (p.kind === 'dot' || p.kind === 'star') {
        p.vy += 0.28;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.spin += 0.2;
        if (p.kind === 'star') star(p.x, p.y, p.r * 1.4, p.spin);
        else {
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          c.fill();
        }
      } else if (p.kind === 'streak') {
        p.x += p.vx;
        const g = c.createLinearGradient(p.x - p.len, p.y, p.x, p.y);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(1, p.color);
        c.strokeStyle = g;
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(p.x - p.len, p.y);
        c.lineTo(p.x, p.y);
        c.stroke();
      } else if (p.kind === 'coin') {
        p.vy += 0.32;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.flip += p.vf;
        const w = Math.max(0.15, Math.abs(Math.cos(p.flip)));
        c.save();
        c.translate(p.x, p.y);
        c.beginPath();
        c.ellipse(0, 0, p.r * w, p.r, 0, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha *= 0.55;
        c.fillStyle = '#fff3c4';
        c.beginPath();
        c.ellipse(-p.r * w * 0.25, -p.r * 0.25, p.r * w * 0.35, p.r * 0.35, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      } else if (p.kind === 'petal') {
        p.sway += 0.05;
        p.x += p.vx + Math.sin(p.sway) * 0.8;
        p.y += p.vy;
        p.rot += p.vr;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.beginPath();
        c.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    });
    if (el < duration) requestAnimationFrame(draw);
    else canvas.remove();
  };
  requestAnimationFrame(draw);
}
