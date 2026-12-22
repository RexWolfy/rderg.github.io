// Wallpapers are painted with canvas, so they are sharp at any size and weigh nothing.
import { get } from './settings.js';
import { on } from './util.js';
import { has } from '../casino/bank.js';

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

// Overlapping sheets of coloured glass, shaded pixel by pixel so the light follows each curve.
// A sheet is { at, bend, wave, turn, from, to, deep }: where its edge sits, how it bends, and its two colours.
function sheets(c, w, h, { tilt, sky, layers, rim, shade }) {
  const cut = Math.min(1, 1500 / Math.max(w, h)) * (w < 300 ? 2 : 1);
  const W = Math.round(w * cut), H = Math.round(h * cut), m = Math.sqrt(W * H);
  const off = document.createElement('canvas');
  off.width = W; off.height = H;
  const o = off.getContext('2d'), img = o.createImageData(W, H), px = img.data;
  const cos = Math.cos(tilt), sin = Math.sin(tilt), tall = H / m;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const [skyA, skyB, skyC] = sky.map(rgb), N = 1400, span = 3;
  const list = layers.map(l => {
    const edge = new Float32Array(N), sheen = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const u = (i / N - .5) * span;
      edge[i] = l.at * tall + l.bend * (Math.sin(u * l.wave + l.turn) + .35 * Math.sin(u * l.wave * 1.9 + l.turn * 2.1));
      sheen[i] = .5 + .5 * Math.sin(u * l.wave * 1.4 + l.turn * 3);
    }
    return { edge, sheen, from: rgb(l.from), to: rgb(l.to), deep: l.deep };
  });
  for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) {
    const X = (x - W / 2) / m, Y = (y - H / 2) / m, u = X * cos + Y * sin, v = Y * cos - X * sin;
    const s = clamp01(v / tall + .5), a = s < .5 ? skyA : skyB, b = s < .5 ? skyB : skyC, f = (s % .5) * 2;
    let r = a[0] + (b[0] - a[0]) * f, g = a[1] + (b[1] - a[1]) * f, q = a[2] + (b[2] - a[2]) * f;
    const at = Math.min(N - 2, Math.max(0, (u / span + .5) * N)), i = at | 0, between = at - i;
    for (const l of list) {
      const d = v - l.edge[i] - (l.edge[i + 1] - l.edge[i]) * between;
      // Each sheet drops a shadow on the one behind it. Blue survives best, so shadows stay colourful.
      if (d < 0) { if (d > -.3) { const dark = shade * Math.exp(d * 14); r *= 1 - dark; g *= 1 - dark * .85; q *= 1 - dark * .3; } continue; }
      const t = 1 - Math.exp(-d / l.deep), light = rim * (Math.exp(-d * 260) * .8 + Math.exp(-d * 22) * .45 * l.sheen[i]), on = Math.min(1, d * m * .8);
      r += (l.from[0] + (l.to[0] - l.from[0]) * t + light * 255 - r) * on;
      g += (l.from[1] + (l.to[1] - l.from[1]) * t + light * 255 - g) * on;
      q += (l.from[2] + (l.to[2] - l.from[2]) * t + light * 255 - q) * on;
    }
    const grain = ((x * 7 + y * 13 + (x * y) % 11) % 17) / 17 - .5; // hides banding
    px[k] = r + grain; px[k + 1] = g + grain; px[k + 2] = q + grain; px[k + 3] = 255;
  }
  o.putImageData(img, 0, 0);
  c.imageSmoothingQuality = 'high';
  c.drawImage(off, 0, 0, w, h);
}
const clamp01 = n => Math.max(0, Math.min(1, n));

export const WALLPAPERS = {
  confluence: ['Confluence', (c, w, h) => sheets(c, w, h, { tilt: -.5, rim: .5, shade: .26, sky: ['#7fd4ff', '#3f9ef2', '#2a6be0'], layers: [
    { at: -.34, bend: .1, wave: 3.1, turn: .4, from: '#8be4f5', to: '#1c8ae8', deep: .3 },
    { at: -.12, bend: .13, wave: 2.7, turn: 2.2, from: '#4f8dff', to: '#3a2fc4', deep: .26 },
    { at: .08, bend: .1, wave: 3.4, turn: 4.2, from: '#b06bff', to: '#5a2fd0', deep: .22 },
    { at: .2, bend: .12, wave: 2.5, turn: 5.4, from: '#ff8f8a', to: '#d63b8f', deep: .24 },
    { at: .42, bend: .09, wave: 3, turn: 1.1, from: '#ffc27a', to: '#ff6a55', deep: .3 }] })],
  undertow: ['Undertow', (c, w, h) => sheets(c, w, h, { tilt: -.5, rim: .34, shade: .5, sky: ['#0a1030', '#0d1a4a', '#0b1238'], layers: [
    { at: -.34, bend: .1, wave: 3.1, turn: .4, from: '#1b57a8', to: '#0a1c4e', deep: .2 },
    { at: -.12, bend: .13, wave: 2.7, turn: 2.2, from: '#2c49c8', to: '#120f4a', deep: .17 },
    { at: .08, bend: .1, wave: 3.4, turn: 4.2, from: '#6a35c9', to: '#1c0f4e', deep: .15 },
    { at: .2, bend: .12, wave: 2.5, turn: 5.4, from: '#b8347f', to: '#2a0f45', deep: .15 },
    { at: .42, bend: .09, wave: 3, turn: 1.1, from: '#d85a4c', to: '#4a1240', deep: .2 }] })],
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
      const t = i / 90, x = t * w * 1.1 - w * .05, top = h * (.2 + .14 * Math.sin(t * 7) + .05 * Math.sin(t * 19)), len = h * (.42 + .1 * Math.sin(t * 13));
      const g = c.createLinearGradient(0, top, 0, top + len);
      const hue = 175 + t * 130;
      g.addColorStop(0, `hsla(${hue},90%,78%,0)`); g.addColorStop(.3, `hsla(${hue},90%,75%,${.13 + .06 * Math.sin(t * 23) * Math.sin(t * 9)})`); g.addColorStop(1, `hsla(${hue},90%,60%,0)`);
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
    for (const [x, y, n] of [[.36, .6, 6], [.76, .28, 3]]) for (let i = 1; i <= n; i++) {
      c.lineWidth = m * .02 * (1 - i / (n + 2));
      for (const [d, s] of [[0, `rgba(255,255,255,${.4 * (1 - i / (n + 1))})`], [m * .011, `rgba(20,30,40,${.3 * (1 - i / (n + 1))})`]]) {
        c.strokeStyle = s; c.beginPath(); c.ellipse(x * w, y * h + d, i * m * .085, i * m * .04, 0, 0, 7); c.stroke();
      }
    }
  }],
};
export const SOLIDS = ['#3b6ea5', '#51607a', '#2e6b5e', '#7a4a6d', '#9a6a3c', '#1d2026'];

// Won at the Deep End, so it only joins the others once you have it.
export const AFTER_HOURS = ['After Hours', (c, w, h) => {
  sheets(c, w, h, { tilt: -.38, rim: .3, shade: .3, sky: ['#1a0b3d', '#0d0a2e', '#060618'], layers: [
    { at: -.2, bend: .12, wave: 2.8, turn: 1.1, from: '#5a1590', to: '#1a0a48', deep: .16 },
    { at: .06, bend: .13, wave: 2.5, turn: 2.9, from: '#0f4a8f', to: '#0a1240', deep: .16 },
    { at: .3, bend: .1, wave: 3.2, turn: 4.4, from: '#a0156f', to: '#1c0838', deep: .14 }] });
  c.lineCap = 'round';
  const m = Math.sqrt(w * h);
  [['#ff4fc3', -.2, .12, 2.8, 1.1], ['#38e8ff', .06, .13, 2.5, 2.9], ['#ffc24d', .3, .1, 3.2, 4.4]].forEach(([col, at, bend, wave, turn]) => {
    const cos = Math.cos(-.38), sin = Math.sin(-.38);
    for (const [wide, blur, a] of [[.007, .05, .5], [.0035, .02, 1], [.0014, 0, 1]]) {
      c.strokeStyle = blur ? col : '#fff'; c.globalAlpha = a; c.lineWidth = Math.max(.6, wide * m); c.shadowColor = col; c.shadowBlur = blur * m;
      c.beginPath();
      for (let i = 0; i <= 160; i++) { const u = (i / 160 - .5) * 2.6, v = at * h / m + bend * (Math.sin(u * wave + turn) + .35 * Math.sin(u * wave * 1.9 + turn * 2.1)); c.lineTo(w / 2 + (u * cos - v * sin) * m, h / 2 + (u * sin + v * cos) * m); }
      c.stroke();
    }
  });
  c.globalAlpha = 1; c.shadowBlur = 0;
}];
const won = () => { if (has('neon')) WALLPAPERS.afterhours = AFTER_HOURS; };
won();
on('bank', won);

// The wallpaper that goes with the light or dark appearance.
export const matching = () => get('theme') === 'dark' ? 'undertow' : 'confluence';
export function current() {
  const w = get('wallpaper');
  return WALLPAPERS[w] || w === 'picture' || w.startsWith('#') ? w : matching();
}
export function paint(canvas, id, w, h, dpr = 1) {
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  if (id.startsWith('#')) { c.fillStyle = id; c.fillRect(0, 0, w, h); }
  else (WALLPAPERS[id] || WALLPAPERS.confluence)[1](c, w, h);
}

// The menu bar has no background of its own, so each end of it uses dark or white text to suit the picture behind.
function matchBar(source, w, h) {
  const c = document.createElement('canvas').getContext('2d');
  c.canvas.width = 40; c.canvas.height = 1;
  c.drawImage(source, 0, 0, w, h * .045, 0, 0, 40, 1);
  const d = c.getImageData(0, 0, 40, 1).data;
  const pale = (from, to) => {
    let sum = 0;
    for (let i = from * 4; i < to * 4; i += 4) sum += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    return sum / (to - from) > 160;
  };
  document.documentElement.dataset.pale = [pale(0, 14) && 'left', pale(32, 40) && 'right'].filter(Boolean).join(' ');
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
      const img = new Image();
      img.onload = () => matchBar(img, img.naturalWidth, img.naturalHeight);
      img.src = pic;
      return;
    }
    canvas.style.visibility = '';
    document.body.style.backgroundImage = '';
    const key = [id, w, h].join();
    if (key === last) return;
    last = key;
    paint(canvas, id === 'picture' ? matching() : id, w, h, Math.min(devicePixelRatio || 1, 2));
    matchBar(canvas, canvas.width, canvas.height);
  };
  draw();
  on('setting', k => { if (['wallpaper', 'theme', 'picture', 'pictureFit'].includes(k)) draw(); });
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(draw, 120); });
}
