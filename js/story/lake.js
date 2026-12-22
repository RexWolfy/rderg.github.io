// The painting, and the film that uses it.
import { h, on, clamp } from '../core/util.js';
import { get, calm } from '../core/settings.js';
import { WALLPAPERS } from '../core/wallpaper.js';
import { audio } from '../core/sound.js';
import { launch } from '../core/wm.js';
import * as fs from '../core/fs.js';
import { Player } from '../ditty/synth.js';
import { read } from '../ditty/songs.js';
import { W, is, finish } from './index.js';

const mix = (a, b, t) => a + (b - a) * t;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
const dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const smooth = t => t * t * (3 - 2 * t);
// Three skies: a grey day, a warm evening, and night. `dusk` and `night` run from 0 to 1.
const SKY = [['#8fa9bd', '#4a3f7d', '#050a20'], ['#b7c9d2', '#c0688a', '#0e1c4a'], ['#dfe6e2', '#ffc48c', '#2a3f7c']];
const tone = ([a, b, c], p) => { const x = hex(a), y = hex(b), z = hex(c); return `rgb(${x.map((v, i) => Math.round(mix(mix(v, y[i], p.dusk), z[i], p.night))).join()})`; };

export const LAST = { water: 1, rain: 0, dusk: 1, night: 1, dark: 0, moon: 1, glint: 1, home: 1, things: .75, boat: 1, light: 1, ducks: 1 };
export function paint(c, w, H, p, t) {
  const m = Math.min(w, H * 1.25), cx = w / 2, half = Math.min(w * .43, H * .62), top = H * .56, deep = H * .22;
  const bed = x => { const u = (x - cx) / half; return Math.abs(u) >= 1 ? top : top + deep * (1 - u * u) ** .72 * (1 + .05 * Math.sin(u * 7 + 1)); };
  const level = mix(top + deep * 1.09, top + H * .012, p.water), wave = x => level + Math.sin(x / m * 26 + t * 1.3) * m * .0022 + Math.sin(x / m * 61 - t * 1.9) * m * .0011;
  const r = dice(41);
  c.save();
  let g = c.createLinearGradient(0, 0, 0, top);
  SKY.forEach((s, i) => g.addColorStop(i / 2, tone(s, p)));
  c.fillStyle = g; c.fillRect(0, 0, w, top + 2);
  // Stars
  const stars = Math.round(clamp(w * H / 5200, 60, 260));
  for (let i = 0; i < stars; i++) { const x = r() * w, y = r() ** 1.3 * top * .92, s = (.5 + r() * 1.1) * Math.max(.6, m / 900), a = .25 + r() * .7; c.globalAlpha = p.night * a * (.75 + .25 * Math.sin(t * (1 + r()) + i)) * (1 - p.dark * .75); c.fillStyle = '#eaf1ff'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  // Moon
  const mx = w * .76, my = H * .17, mr = m * .046, moon = p.night * p.moon;
  if (moon > .01) {
    c.globalAlpha = moon; g = c.createRadialGradient(mx, my, mr * .6, mx, my, mr * 7); g.addColorStop(0, 'rgba(210,225,255,.42)'); g.addColorStop(1, 'rgba(210,225,255,0)'); c.fillStyle = g; c.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
    c.fillStyle = '#f6f1dc'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
    c.fillStyle = 'rgba(176,178,176,.38)'; for (const [a, b, s] of [[-.3, -.25, .26], [.3, .1, .18], [-.12, .42, .2], [.38, -.42, .1]]) { c.beginPath(); c.arc(mx + a * mr, my + b * mr, s * mr, 0, 7); c.fill(); }
  }
  c.globalAlpha = 1;
  // Far hills
  for (const [k, y, amp, cols] of [[0, .4, .05, ['#9fb4bb', '#7d4f82', '#101d48']], [1, .47, .035, ['#7c9a8c', '#573a6a', '#0b1536']]]) {
    c.fillStyle = tone(cols, p); c.beginPath(); c.moveTo(0, top + 4);
    for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(u * w, H * (y + amp * Math.sin(u * 5 + k * 2.3) + amp * .4 * Math.sin(u * 13 + k))); }
    c.lineTo(w, top + 4); c.fill();
  }
  // What is behind the water, then the water
  g = c.createLinearGradient(0, top - H * .02, 0, top + deep);
  g.addColorStop(0, tone(['#a99a80', '#6b4a5c', '#101634'], p)); g.addColorStop(1, tone(['#7d6c55', '#47314a', '#090d22'], p));
  const bowl = () => { c.beginPath(); c.moveTo(cx - half, top); for (let i = 0; i <= 80; i++) { const x = cx - half + i / 80 * half * 2; c.lineTo(x, bed(x)); } c.closePath(); };
  bowl(); c.fillStyle = g; c.fill();
  c.save(); bowl(); c.clip();
  c.beginPath(); c.moveTo(cx - half, top + deep * 1.3); for (let i = 0; i <= 70; i++) { const x = cx - half + i / 70 * half * 2; c.lineTo(x, wave(x)); } c.lineTo(cx + half, top + deep * 1.3); c.closePath();
  g = c.createLinearGradient(0, level, 0, top + deep);
  g.addColorStop(0, tone(['#86b6c4', '#d1808a', '#25478f'], p)); g.addColorStop(.3, tone(['#4f8ba6', '#6a4c8c', '#152d6b'], p)); g.addColorStop(1, tone(['#2b5a78', '#332a5e', '#081233'], p));
  c.fillStyle = g; c.fill(); c.clip();
  // Moonlight in the water
  const gl = p.night * p.glint;
  if (gl > .01) for (let i = 0; i < 46; i++) { const u = r(), y = level + m * .006 + u * u * deep * .55, x = clamp(mx, cx - half * .7, cx + half * .62) + (r() - .5) * m * (.05 + u * .2) + Math.sin(t * .8 + i) * m * .006; c.globalAlpha = gl * (1 - u) * (.35 + .4 * Math.sin(t * 1.6 + i * 2.1) ** 2) * (p.moon ? 1 : .8); c.fillStyle = '#dfe9ff'; c.beginPath(); c.ellipse(x, y, m * (.006 + r() * .012), m * .0017, 0, 0, 7); c.fill(); }
  c.restore();
  const bx = mix(cx - half * .8, cx, smooth(p.boat)), by = level + Math.sin(t * 1.1) * m * .0025;
  // The lamp lights the water from above
  if (p.light > .01) {
    c.save(); bowl(); c.clip(); c.globalCompositeOperation = 'lighter';
    c.beginPath(); c.rect(0, level, w, H); c.clip();
    c.globalAlpha = p.light; g = c.createRadialGradient(bx, level, 0, bx, level, half * .8); g.addColorStop(0, 'rgba(255,186,92,.62)'); g.addColorStop(.35, 'rgba(230,130,60,.2)'); g.addColorStop(1, 'rgba(230,130,60,0)'); c.fillStyle = g; c.fillRect(0, level, w, deep * 2);
    c.restore();
  }
  // The things it keeps. They float when there is water, and lie on the bottom when there isn't.
  if (p.things > .01) for (const [k, u, d] of [['ring', -.46, .42], ['boot', .4, .6], ['sun', -.02, .62], ['page', .68, .3]]) {
    const x = cx + u * half + Math.sin(t * .5 + u * 9) * m * .005, floor = bed(x) - m * .02, y = Math.min(floor, Math.max(top + deep * d, level + m * .02) + Math.sin(t * .7 + u * 5) * m * .004), s = m * .03;
    c.save(); c.translate(x, y); c.rotate((y >= floor - 1 ? .5 : .16) * Math.sin(t * .4 + u * 7) + u); c.globalAlpha = p.things; c.lineJoin = c.lineCap = 'round';
    if (k === 'ring') { c.strokeStyle = '#f2c65a'; c.lineWidth = s * .2; c.beginPath(); c.arc(0, 0, s * .5, 0, 7); c.stroke(); c.fillStyle = '#e8f6ff'; c.beginPath(); c.moveTo(0, -s * .45); c.lineTo(-s * .26, -s * .78); c.lineTo(0, -s * .98); c.lineTo(s * .26, -s * .78); c.fill(); }
    if (k === 'boot') { c.fillStyle = '#c4513e'; c.beginPath(); c.moveTo(-s * .5, -s); c.lineTo(s * .12, -s); c.lineTo(s * .14, -s * .05); c.quadraticCurveTo(s * .9, 0, s * .9, s * .5); c.lineTo(-s * .5, s * .5); c.fill(); c.fillStyle = '#f0ddc0'; c.fillRect(-s * .5, s * .42, s * 1.4, s * .18); }
    if (k === 'sun') { const q = c.createRadialGradient(0, 0, 0, 0, 0, s * 3); q.addColorStop(0, 'rgba(255,214,110,.6)'); q.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = q; c.fillRect(-s * 3, -s * 3, s * 6, s * 6); c.fillStyle = '#ffd766'; c.beginPath(); c.arc(0, 0, s * .52, 0, 7); c.fill(); c.strokeStyle = '#ffd766'; c.lineWidth = s * .13; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + t * .15; c.beginPath(); c.moveTo(Math.cos(a) * s * .78, Math.sin(a) * s * .78); c.lineTo(Math.cos(a) * s * 1.08, Math.sin(a) * s * 1.08); c.stroke(); } }
    if (k === 'page') { c.fillStyle = '#f3ecd6'; c.beginPath(); c.moveTo(-s * .5, -s * .62); c.lineTo(s * .42, -s * .7); c.quadraticCurveTo(s * .62, 0, s * .5, s * .62); c.quadraticCurveTo(0, s * .5, -s * .46, s * .72); c.quadraticCurveTo(-s * .3, 0, -s * .5, -s * .62); c.fill(); }
    c.restore();
  }
  // Ground
  g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, tone(['#7c8a5a', '#4b3350', '#0a1129'], p)); g.addColorStop(.12, tone(['#6e5c44', '#372642', '#070c1f'], p)); g.addColorStop(1, tone(['#43372b', '#1f1630', '#03060f'], p));
  c.fillStyle = g; c.beginPath(); c.moveTo(0, top); c.lineTo(cx - half, top); for (let i = 0; i <= 80; i++) { const x = cx - half + i / 80 * half * 2; c.lineTo(x, bed(x)); } c.lineTo(w, top); c.lineTo(w, H); c.lineTo(0, H); c.fill();
  // Reeds on both banks
  c.strokeStyle = tone(['#62733f', '#3b2747', '#0a1330'], p); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = cx + side * (half + m * (.012 + r() * .07)), tall = m * (.02 + r() * .045), lean = Math.sin(t * .9 + i) * m * .004 + (r() - .5) * m * .012; c.lineWidth = Math.max(1, m * .0022); c.beginPath(); c.moveTo(x, top + 2); c.quadraticCurveTo(x, top - tall * .6, x + lean, top - tall); c.stroke(); }
  // The house, with a window
  const hx = Math.max(m * .1, cx - half - m * .15), s = m * .1;
  c.fillStyle = tone(['#e9dfcd', '#5f3f66', '#0c1430'], p); c.fillRect(hx - s * .5, top - s * .62, s, s * .64);
  c.fillStyle = tone(['#a4553f', '#3c2550', '#070c20'], p); c.beginPath(); c.moveTo(hx - s * .62, top - s * .6); c.lineTo(hx, top - s * 1.1); c.lineTo(hx + s * .62, top - s * .6); c.fill(); c.fillRect(hx + s * .2, top - s * 1.12, s * .13, s * .35);
  const lit = p.night * p.home;
  c.fillStyle = blend('#7f98a5', '#0a0f24', p.night); c.fillRect(hx - s * .02, top - s * .46, s * .3, s * .28);
  if (lit > .01) { c.globalAlpha = lit; c.fillStyle = '#ffd58a'; c.fillRect(hx - s * .02, top - s * .46, s * .3, s * .28); g = c.createRadialGradient(hx + s * .13, top - s * .32, 0, hx + s * .13, top - s * .32, s * 1.2); g.addColorStop(0, 'rgba(255,205,120,.5)'); g.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = g; c.fillRect(hx - s * 1.2, top - s * 1.6, s * 2.6, s * 1.6);
    // Somebody is looking out.
    c.fillStyle = '#4a2c2c'; c.beginPath(); c.arc(hx + s * .12, top - s * .28, s * .055, 0, 7); c.fill(); c.fillRect(hx + s * .045, top - s * .235, s * .15, s * .055); c.globalAlpha = 1; }
  // Rain
  if (p.rain > .01) { c.strokeStyle = '#e6f0f4'; c.lineWidth = Math.max(1, m * .0016); for (let i = 0; i < 130; i++) { const x = r() * w * 1.1, sp = .8 + r() * .5, y = ((r() + t * sp) % 1) * (top + deep * .3); if (y > Math.max(top, 0) && Math.abs(x - cx) > half) continue; c.globalAlpha = p.rain * .5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - m * .005, y + m * .03); c.stroke(); } c.globalAlpha = 1; }
  // The boat and what is in it
  if (p.light > .01) {
    const b = m * .052, k = p.light, f = 1 + Math.sin(t * 7.3) * .04 + Math.sin(t * 11.1) * .03, ly = by - b * .72;
    c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter';
    for (const [rad, a] of [[m * .42, .3], [m * .14, .5]]) { g = c.createRadialGradient(bx, ly, 0, bx, ly, rad * f); g.addColorStop(0, `rgba(255,180,84,${a})`); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(bx - rad * 1.1, ly - rad * 1.1, rad * 2.2, rad * 2.2); }
    c.restore(); c.save(); c.globalAlpha = k; c.translate(bx, by); c.rotate(Math.sin(t * .9) * .03);
    flame(c, 0, -b * .34, b * .36 * f);
    c.fillStyle = '#4a2b22'; c.beginPath(); c.moveTo(-b, -b * .34); c.quadraticCurveTo(0, -b * .16, b, -b * .34); c.quadraticCurveTo(b * .72, b * .2, b * .4, b * .2); c.lineTo(-b * .4, b * .2); c.quadraticCurveTo(-b * .72, b * .2, -b, -b * .34); c.fill();
    c.strokeStyle = 'rgba(255,190,110,.75)'; c.lineWidth = Math.max(1, b * .06); c.beginPath(); c.moveTo(-b, -b * .34); c.quadraticCurveTo(0, -b * .16, b, -b * .34); c.stroke(); c.restore();
  }
  // Ducks
  if (p.ducks > .01) for (const [i, [u, side, size]] of [[-.2, -1, 1], [.17, 1, 1.05], [-.36, -1, .8], [.3, 1, .72], [.41, 1, .62], [-.5, -1, .7]].entries()) {
    const go = smooth(clamp(p.ducks * 1.7 - i * .12, 0, 1)), x = mix(cx + side * half * .97, cx + u * half, go), d = m * .021 * size, y = wave(x) - d * .1 + Math.sin(t * 1.4 + i * 2) * d * .1, near = 1 - Math.min(1, Math.abs(x - bx) / half);
    c.save(); c.globalAlpha = Math.min(1, go * 6) * Math.min(1, p.ducks * 4); c.translate(x, y); c.scale(-side, 1);
    c.fillStyle = blend('#6f6a78', '#ffcf7a', .25 + near * .65); c.beginPath(); c.moveTo(-d * 1.35, -d * .55); c.quadraticCurveTo(-d * .9, d * .5, 0, d * .42); c.quadraticCurveTo(d * 1.05, d * .42, d, -d * .28); c.quadraticCurveTo(d * .3, -d * .5, -d * .3, -d * .4); c.quadraticCurveTo(-d * .9, -d * .28, -d * 1.35, -d * .55); c.fill();
    c.beginPath(); c.arc(d * .72, -d * .82, d * .46, 0, 7); c.fill(); c.fillStyle = '#ef8a3a'; c.beginPath(); c.moveTo(d * 1.1, -d * .95); c.lineTo(d * 1.62, -d * .72); c.lineTo(d * 1.08, -d * .6); c.fill(); c.fillStyle = '#1b1524'; c.beginPath(); c.arc(d * .86, -d * .92, d * .075, 0, 7); c.fill(); c.restore();
  }
  if (p.dark > .01) { c.globalAlpha = p.dark * .82; c.fillStyle = '#01030b'; c.fillRect(0, 0, w, H); if (p.glint * p.night > .01) { c.globalAlpha = p.dark * p.glint * .5; c.strokeStyle = '#bcd0ff'; c.lineWidth = Math.max(1, m * .002); c.beginPath(); for (let i = 0; i <= 60; i++) { const x = cx - half * .96 + i / 60 * half * 1.92; c.lineTo(x, wave(x)); } c.stroke(); } }
  c.restore();
}
export function flame(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createRadialGradient(0, -.55, .05, 0, -.8, 1.5); g.addColorStop(0, '#fffbe8'); g.addColorStop(.35, '#ffe08a'); g.addColorStop(.75, '#ffa63d'); g.addColorStop(1, '#f0702a');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -2.3); c.bezierCurveTo(.25, -1.6, .95, -1.2, .82, -.5); c.bezierCurveTo(.72, .12, -.72, .12, -.82, -.5); c.bezierCurveTo(-.92, -1.1, -.2, -1.4, 0, -2.3); c.fill();
  c.restore();
}

const join = () => { if (is('done')) WALLPAPERS.lake = [W.wall, (c, w, H) => paint(c, w, H, LAST, 8)]; };
join();
on('story', join);

// What the picture does at each line.
const CUES = {
  0: { water: 1, dusk: 1 }, 1: { dusk: .35 }, 3: { dusk: 0 }, 4: { water: 0 }, 5: { rain: 1, water: .75 }, 6: { water: 1 }, 7: { rain: 0 },
  8: { dusk: 1, things: 1 }, 10: { water: 0 }, 11: { water: 1 }, 12: { night: 1, things: .25 }, 13: { dark: 1 }, 14: { glint: 1 }, 15: { dark: 0, home: 1, moon: 1, things: .75 }, 16: { dark: .35 }, 18: { dark: 0, light: 1, boat: 1 }, 20: { ducks: 1 },
};
let showing = false;
// Shows the film. Gives back a promise that is kept when it is over.
export function film() {
  if (showing) return Promise.resolve();
  showing = true;
  const first = document.activeElement, canvas = h('canvas', { 'aria-hidden': 'true' }), text = h('div', { class: 'film-text', 'aria-live': 'polite' }), more = h('p', { class: 'film-more' }, W.next);
  const skip = h('button', { class: 'film-skip', onclick: e => { e.stopPropagation(); over(); } }, W.skip);
  const el = h('div', { class: 'film', role: 'dialog', 'aria-modal': 'true', 'aria-label': W.wall, tabIndex: -1, onclick: () => next() }, canvas, text, more, skip);
  const p = { ...LAST, night: 0, things: 0, boat: 0, light: 0, ducks: 0, moon: 0, glint: 0, home: 0, dusk: 1 }, to = { ...p }, c = canvas.getContext('2d');
  // Slow things take longer than others to get where they are going.
  const RATE = { water: .55, boat: .16, ducks: .22, light: .8, dark: 1, rain: 1.4 };
  let i = -1, timer = 0, raf = 0, last = performance.now(), w = 0, H = 0, done, asked = 0;
  const pages = [...W.scene, { credits: [...W.credits.slice(0, 3), W.credits[3] + (get('userName') || 'you')] }, { end: W.end }];
  const fit = () => { w = el.clientWidth; H = el.clientHeight; const d = Math.min(2, devicePixelRatio || 1); canvas.width = w * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  function draw(now) {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(.06, (now - last) / 1000); last = now;
    for (const k in to) { const v = RATE[k] || .6, d = to[k] - p[k]; p[k] = calm() ? to[k] : Math.abs(d) < v * dt ? to[k] : p[k] + Math.sign(d) * v * dt; }
    paint(c, w, H, p, calm() ? 4 : now / 1000);
  }
  function next() {
    clearTimeout(timer);
    if (performance.now() - asked < 250) return;
    asked = performance.now();
    const page = pages[++i];
    if (page === undefined) return over();
    Object.assign(to, CUES[i]);
    more.hidden = i > 1;
    const lines = Array.isArray(page) ? [h('h1', null, page[0]), h('p', null, page[1])] : page.credits ? page.credits.map(l => h('p', { class: 'small' }, l)) : page.end ? [h('h1', null, page.end)] : [h('p', null, page)];
    text.replaceChildren(h('div', { class: 'film-line' }, lines));
    const n = text.textContent.length;
    timer = setTimeout(next, page.end ? 6500 : page.credits ? 9000 : i === 20 ? 9000 : 2600 + n * 52);
  }
  const keys = e => { if (e.key === 'Tab') { e.preventDefault(); skip.focus(); } else if (e.key === 'Escape') over(); else if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') && document.activeElement !== skip) next(); else if (!(e.key === 'Enter' || e.key === ' ')) return; else return e.stopPropagation(); e.preventDefault(); e.stopPropagation(); };
  let player = null;
  const a = audio();
  if (a) { const song = read(W.tune); player = new Player(a); player.start(song, () => song.order.map((b, k) => [k, b])); }
  function over() {
    if (!showing || el.classList.contains('gone')) return;
    clearTimeout(timer); player?.stop(); removeEventListener('keydown', keys, true); removeEventListener('resize', fit);
    el.classList.add('gone');
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); showing = false; first?.isConnected && first.focus?.({ preventScroll: true }); done(); }, calm() ? 0 : 900);
  }
  document.body.append(el);
  fit(); addEventListener('resize', fit); addEventListener('keydown', keys, true);
  el.focus({ preventScroll: true });
  raf = requestAnimationFrame(draw);
  next();
  return new Promise(r => { done = r; });
}
on('story-lake', film);
on('story-given', async () => { finish(); await film(); launch('scribble', { path: fs.DESKTOP + '/' + W.letter }); });
