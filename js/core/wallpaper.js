// Wallpapers are painted with canvas, so they are sharp at any size and weigh nothing.
import { get } from './settings.js';
import { on } from './util.js';

const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const fill = (c, w, h, ...stops) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
};
const glow = (c, w, h, x, y, r, color) => {
  const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * Math.max(w, h));
  g.addColorStop(0, color);
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
};
function hills(c, w, h, y, amp, waves, color, r) {
  const p = r() * 9;
  c.beginPath();
  c.moveTo(0, h);
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    c.lineTo(t * w, h * (y + amp * (Math.sin(t * waves + p) * .7 + Math.sin(t * waves * 2.3 + p * 2) * .3)));
  }
  c.lineTo(w, h);
  c.fillStyle = color;
  c.fill();
}
// A soft sheet of light that swoops across the screen.
function ribbon(c, w, h, y0, y1, bend, thick, top, bottom) {
  const at = (t, o) => h * (y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 1.25 + .3) * bend + o * Math.sin(t * Math.PI * .8 + .5));
  c.beginPath();
  for (let i = 0; i <= 60; i++) c.lineTo(i / 60 * w, at(i / 60, 0));
  for (let i = 60; i >= 0; i--) c.lineTo(i / 60 * w, at(i / 60, thick));
  const g = c.createLinearGradient(0, h * (Math.min(y0, y1) - Math.abs(bend)), 0, h * (Math.max(y0, y1) + Math.abs(bend) + thick));
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fill();
}

export const WALLPAPERS = {
  lagoon: ['Lagoon', (c, w, h) => {
    fill(c, w, h, '#0b3f94', '#2a78cf', '#7fbcf0');
    glow(c, w, h, .72, .3, .6, 'rgba(170,225,255,0.55)');
    for (let i = 0; i < 9; i++) ribbon(c, w, h, .95 - i * .09, .1 + i * .075, -.18 + i * .035, .3 - i * .02, 'rgba(255,255,255,0.13)', 'rgba(255,255,255,0)');
    ribbon(c, w, h, .8, .35, -.1, .5, 'rgba(8,52,130,0.34)', 'rgba(8,52,130,0)');
    ribbon(c, w, h, .62, .2, -.12, .025, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.05)');
    ribbon(c, w, h, .9, .42, -.14, .012, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.05)');
  }],
  aurora: ['Aurora', (c, w, h) => {
    const r = rng(77);
    fill(c, w, h, '#0a0a26', '#251a55', '#5b2f7e', '#1b1440');
    for (let i = 0; i < w * h / 5200; i++) { c.fillStyle = `rgba(255,255,255,${.15 + r() * .65})`; const s = r() * 1.1 + .3; c.fillRect(r() * w, r() * h, s, s); }
    glow(c, w, h, .3, .75, .45, 'rgba(230,90,190,0.45)');
    glow(c, w, h, .72, .35, .45, 'rgba(90,140,255,0.4)');
    for (let i = 0; i < 90; i++) {
      const t = i / 90, x = t * w * 1.1 - w * .05, top = h * (.2 + .14 * Math.sin(t * 7) + .05 * Math.sin(t * 19)), len = h * (.32 + r() * .22);
      const g = c.createLinearGradient(0, top, 0, top + len);
      const hue = 175 + t * 130;
      g.addColorStop(0, `hsla(${hue},90%,78%,0)`); g.addColorStop(.3, `hsla(${hue},90%,75%,${.09 + r() * .12})`); g.addColorStop(1, `hsla(${hue},90%,60%,0)`);
      c.fillStyle = g;
      c.fillRect(x, top, w / 38, len);
    }
  }],
  meadow: ['Meadow', (c, w, h) => {
    const r = rng(12);
    fill(c, w, h, '#2f7fd6', '#9ed2f5', '#e8f6ff');
    for (let i = 0; i < 6; i++) for (let j = 0, x = r(), y = .1 + r() * .28; j < 7; j++) glow(c, w, h, x + (r() - .5) * .16, y + (r() - .5) * .035, .045 + r() * .04, 'rgba(255,255,255,0.4)');
    hills(c, w, h, .68, .05, 5, '#8cc76a', r);
    const g = c.createLinearGradient(0, h * .6, 0, h);
    g.addColorStop(0, '#78c044'); g.addColorStop(1, '#2f7d24');
    hills(c, w, h, .77, .06, 3, g, r);
  }],
  dusk: ['Dusk', (c, w, h) => {
    const r = rng(5);
    fill(c, w, h, '#33295f', '#a5477a', '#f08a5d', '#ffd59a');
    glow(c, w, h, .64, .58, .3, 'rgba(255,240,190,0.9)');
    ['#9a4a72', '#6f3a66', '#4a2c58', '#2a1d44', '#150f2a'].forEach((col, i) => hills(c, w, h, .58 + i * .085, .045, 5 + i * 1.7, col, r));
  }],
  dunes: ['Dunes', (c, w, h) => {
    const r = rng(31);
    fill(c, w, h, '#7fb6d8', '#f3e3c3');
    [['#f0c98d', '#dca063'], ['#e6b26c', '#c98247'], ['#cf8f4d', '#a8622f'], ['#a9682f', '#6f3d1b']].forEach(([a, b], i) => {
      const g = c.createLinearGradient(0, h * (.4 + i * .15), w * .4, h);
      g.addColorStop(0, a); g.addColorStop(1, b);
      hills(c, w, h, .5 + i * .14, .08, 3.2 + i * .8, g, r);
    });
  }],
  glacier: ['Glacier', (c, w, h) => {
    const r = rng(8), nx = 11, ny = 7, pt = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) pt.push([(x + (r() - .5) * .8 * (x % nx ? 1 : 0)) / nx * w, (y + (r() - .5) * .8 * (y % ny ? 1 : 0)) / ny * h]);
    const tri = (a, b, d) => {
      const y = (a[1] + b[1] + d[1]) / 3 / h;
      c.fillStyle = c.strokeStyle = `hsl(${200 + y * 14},${52 + r() * 14}%,${88 - y * 42 + (r() - .5) * 14}%)`;
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fill(); c.stroke();
    };
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x, q = [pt[i], pt[i + 1], pt[i + nx + 1], pt[i + nx + 2]]; tri(q[0], q[1], q[2]); tri(q[1], q[2], q[3]); }
  }],
  ripple: ['Ripple', (c, w, h) => {
    fill(c, w, h, '#8f9daa', '#4d5a67');
    const m = Math.max(w, h);
    for (const [x, y, n] of [[.36, .6, 16], [.76, .28, 9]]) for (let i = 1; i <= n; i++) {
      c.lineWidth = m * .009 * (1 - i / (n + 2));
      for (const [d, s] of [[0, `rgba(255,255,255,${.4 * (1 - i / (n + 1))})`], [m * .005, `rgba(20,30,40,${.3 * (1 - i / (n + 1))})`]]) {
        c.strokeStyle = s; c.beginPath(); c.ellipse(x * w, y * h + d, i * m * .032, i * m * .015, 0, 0, 7); c.stroke();
      }
    }
  }],
  stripes: ['Pinstripe', (c, w, h) => {
    fill(c, w, h, '#5f9fe0', '#3f7fc6');
    c.fillStyle = 'rgba(255,255,255,.1)';
    const s = Math.max(1, h / 300);
    for (let y = 0; y < h; y += s * 2) c.fillRect(0, y, w, s);
    glow(c, w, h, .5, .1, .7, 'rgba(255,255,255,0.35)');
  }],
};
export const SOLIDS = ['#3b6ea5', '#51607a', '#2e6b5e', '#7a4a6d', '#9a6a3c', '#1d2026'];

export function current() {
  const w = get('wallpaper');
  return w === 'auto' ? (get('theme') === 'frost' ? 'aurora' : 'lagoon') : w;
}
export function paint(canvas, id, w, h, dpr = 1) {
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  if (id.startsWith('#')) { c.fillStyle = id; c.fillRect(0, 0, w, h); }
  else (WALLPAPERS[id] || WALLPAPERS.lagoon)[1](c, w, h);
}

export function startWallpaper() {
  const canvas = document.getElementById('wallpaper');
  let last = '', timer;
  const draw = () => {
    const id = current(), w = innerWidth, h = innerHeight;
    const pic = id === 'picture' && get('picture');
    document.body.classList.toggle('has-picture', !!pic);
    if (pic) {
      last = '';
      canvas.style.visibility = 'hidden';
      document.body.style.backgroundImage = `url("${pic}")`;
      const fit = get('pictureFit');
      document.body.style.backgroundSize = { fill: 'cover', fit: 'contain', center: 'auto', tile: 'auto' }[fit];
      document.body.style.backgroundRepeat = fit === 'tile' ? 'repeat' : 'no-repeat';
      return;
    }
    canvas.style.visibility = '';
    document.body.style.backgroundImage = '';
    const key = [id, w, h].join();
    if (key === last) return;
    last = key;
    paint(canvas, id === 'picture' ? 'lagoon' : id, w, h, Math.min(devicePixelRatio || 1, 2));
  };
  draw();
  on('setting', k => { if (['wallpaper', 'theme', 'picture', 'pictureFit'].includes(k)) draw(); });
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(draw, 120); });
}
