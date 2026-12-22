// The water behind the glass, shared by both machines.
import { calm } from '../core/settings.js';
import { thingPic } from '../core/things.js';

export const PEBBLE = '<ellipse cx="32" cy="36" rx="24" ry="19" fill="#7f8fb0"/><path d="M8 36c0-12 12-20 25-19 12 1 22 7 23 17-6 7-15 9-25 9-9 0-18-2-23-7z" fill="#a9b8d6"/><path d="M15 31c3-7 10-10 18-10 5 0 9 1 12 3-7-1-14 0-19 3-4 2-7 4-11 4z" fill="#e6eefb"/><circle cx="42" cy="40" r="2" fill="#66769a"/><circle cx="35" cy="45" r="1.4" fill="#66769a"/><circle cx="24" cy="42" r="1.6" fill="#66769a"/>';
export const pebbleUrl = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">${PEBBLE}</svg>`);
export const pebblePic = Object.assign(new Image(), { src: pebbleUrl });

// A canvas that keeps itself sharp and the right size.
export function board(cls, label) {
  const el = document.createElement('canvas'), g = el.getContext('2d'), v = { el, g, w: 0, h: 0, d: 1 };
  el.className = cls; el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  v.fit = () => {
    const w = el.clientWidth, hh = el.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w || !hh || (w === v.w && hh === v.h && d === v.d)) return false;
    el.width = Math.round(w * d); el.height = Math.round(hh * d); Object.assign(v, { w, h: hh, d });
    g.setTransform(d, 0, 0, d, 0, 0);
    return true;
  };
  return v;
}
const layer = (v, draw) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = v.w * v.d; c.height = v.h * v.d; g.scale(v.d, v.d); draw(g); return c; };
export const sprite = (img, size, d) => { const c = document.createElement('canvas'); c.width = c.height = Math.max(1, Math.round(size * d)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };

export function water(v) {
  let back = null, t = 0, spares = [];
  const swim = Array.from({ length: 5 }, (_, i) => ({ y: .14 + i * .17, x: Math.random(), v: (.012 + Math.random() * .02) * (i % 2 ? 1 : -1), s: 13 + i % 3 * 6 }));
  const air = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3.4, v: .02 + Math.random() * .05 }));
  return {
    // deep runs from 0, by the light at the top, to 1, where there isn't any.
    draw(dt, deep = 0) {
      const { g, w, h } = v;
      if (!back || back.for !== w + 'x' + h) {
        back = layer(v, c => {
          let f = c.createLinearGradient(0, 0, 0, h);
          f.addColorStop(0, '#2a57c9'); f.addColorStop(.34, '#2a2f95'); f.addColorStop(.72, '#1d1454'); f.addColorStop(1, '#130a38');
          c.fillStyle = f; c.fillRect(0, 0, w, h);
          for (const [x, wide, a] of [[.12, .1, .2], [.31, .05, .14], [.52, .13, .18], [.78, .07, .16], [.93, .1, .12]]) { f = c.createLinearGradient(0, 0, 0, h * .85); f.addColorStop(0, `rgba(150,215,255,${a})`); f.addColorStop(1, 'rgba(150,215,255,0)'); c.fillStyle = f; c.beginPath(); c.moveTo(w * x, -4); c.lineTo(w * (x + wide), -4); c.lineTo(w * (x + wide * 2.1 - .16), h); c.lineTo(w * (x - .24), h); c.fill(); }
          for (const [y, amp, col, k] of [[.88, 12, '#2a1a6b', 1.4], [.94, 9, '#1c0f4c', 2.3]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * y + Math.sin(x / w * 6 * k + k) * amp); c.lineTo(w, h); c.fill(); }
        });
        back.for = w + 'x' + h;
        spares = swim.map(s => sprite(thingPic('fish'), s.s * 2, v.d));
      }
      t += dt;
      const slow = calm() ? 0 : 1;
      g.drawImage(back, 0, 0, w, h);
      // Weed on the sea bed.
      for (let i = 0; i < 9; i++) { const x = w * [.03, .07, .1, .22, .79, .88, .91, .95, .985][i], tall = h * (.13 + (i * 37 % 11) / 70), lean = Math.sin(t * .8 + i) * 9 * slow; g.strokeStyle = i % 3 ? '#24135e' : '#36207f'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, h * .97); g.bezierCurveTo(x - 9, h * .97 - tall * .35, x + 10 + lean * .5, h * .97 - tall * .65, x + lean, h * .97 - tall); g.stroke(); }
      swim.forEach((s, i) => { s.x += s.v * dt * slow; if (s.x > 1.1) s.x = -.1; if (s.x < -.1) s.x = 1.1; g.save(); g.globalAlpha = .34 * (1 - deep * .7); g.translate(s.x * w, h * s.y + Math.sin(t + i) * 5 * slow); if (s.v > 0) g.scale(-1, 1); g.drawImage(spares[i], -s.s, -s.s, s.s * 2, s.s * 2); g.restore(); });
      if (deep > 0) {
        g.fillStyle = `rgba(3,4,20,${deep * .72})`; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 34; i++) { const a = (Math.sin(t * 1.3 + i * 2.4) + 1) / 2 * deep, x = (i * 97 % 101) / 101 * w, y = (i * 53 % 89) / 89 * h; g.fillStyle = ['rgba(90,255,220,', 'rgba(120,170,255,', 'rgba(255,120,220,'][i % 3] + a * .8 + ')'; g.beginPath(); g.arc(x, y + Math.sin(t * .4 + i) * 6 * slow, 1.6, 0, 7); g.fill(); }
      }
      g.lineWidth = 1;
      for (const b of air) { b.y -= b.v * dt * slow * (1 + deep * 2); if (b.y < -.03) { b.y = 1.03; b.x = Math.random(); } const x = b.x * w + Math.sin(t * 1.6 + b.r * 9) * 4 * slow; g.strokeStyle = 'rgba(200,230,255,.4)'; g.beginPath(); g.arc(x, b.y * h, b.r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - b.r * .35, b.y * h - b.r * .35, b.r * .3, 0, 7); g.fill(); }
    },
  };
}
// Pebbles thrown in the air when something good happens.
export function shower(v) {
  let bits = [], pic = null;
  return {
    go(n, x, y) { if (calm()) n = Math.min(n, 6); for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .5) * 560, vy: -260 - Math.random() * 420, r: 7 + Math.random() * 9, a: Math.random() * 7, s: (Math.random() - .5) * 9, late: i * .018 }); },
    draw(dt) {
      if (!bits.length) return;
      pic ||= sprite(pebblePic, 40, v.d);
      for (const b of bits) { if ((b.late -= dt) > 0) continue; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; v.g.save(); v.g.translate(b.x, b.y); v.g.rotate(b.a); v.g.drawImage(pic, -b.r, -b.r, b.r * 2, b.r * 2); v.g.restore(); }
      bits = bits.filter(b => b.y < v.h + 30);
    },
  };
}
// − and + for how much to play.
export function stepper(h, label, list, value, change) {
  const num = h('b'), less = h('button', { 'aria-label': 'Less', onclick: () => go(-1) }, '−'), more = h('button', { 'aria-label': 'More', onclick: () => go(1) }, '+');
  let i = Math.max(0, list.indexOf(value));
  const show = () => { num.textContent = list[i]; less.disabled = i === 0; more.disabled = i === list.length - 1; };
  const go = d => { i = Math.max(0, Math.min(list.length - 1, i + d)); show(); change(list[i]); };
  show();
  return h('div', { class: 'bet', role: 'group', 'aria-label': label }, less, h('span', { 'aria-live': 'polite' }, h('small', null, label), num), more);
}
