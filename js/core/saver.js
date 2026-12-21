// Screen savers, and the timer that starts them.
import { h, on } from './util.js';
import { get, calm } from './settings.js';
import { iconUrl } from './icons.js';

export const SAVERS = {
  bubbles: ['Bubbles', () => {
    const b = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random() * 1.2, r: .008 + Math.random() ** 2 * .05, p: Math.random() * 9 }));
    return (c, w, h, t, dt) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0c4a94'); g.addColorStop(1, '#020b22');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const o of b) {
        o.y -= dt * (.02 + o.r * 1.6);
        if (o.y < -.12) { o.y = 1.12; o.x = Math.random(); }
        const x = (o.x + Math.sin(t * .9 + o.p) * .012) * w, y = o.y * h, r = o.r * Math.min(w, h) * 1.3;
        const s = c.createRadialGradient(x, y, r * .55, x, y, r);
        s.addColorStop(0, 'rgba(150,215,255,.03)'); s.addColorStop(1, 'rgba(190,235,255,.5)');
        c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, r * .08); c.lineCap = 'round';
        c.beginPath(); c.arc(x, y, r * .72, 3.5, 4.4); c.stroke();
      }
    };
  }],
  stars: ['Starfield', () => {
    const s = Array.from({ length: 420 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    return (c, w, h, t, dt) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const m = Math.max(w, h) * .5;
      for (const o of s) {
        o.z -= dt * .14;
        if (o.z <= .01) Object.assign(o, { z: 1, x: Math.random() * 2 - 1, y: Math.random() * 2 - 1 });
        const r = (1 - o.z) * m / 260;
        c.fillStyle = `rgba(225,238,255,${1 - o.z})`;
        c.beginPath(); c.arc(w / 2 + o.x / o.z * m * .35, h / 2 + o.y / o.z * m * .35, r, 0, 7); c.fill();
      }
    };
  }],
  drift: ['Drifting Logo', () => {
    const img = new Image(); img.src = iconUrl('logo');
    let x = .2, y = .3, vx = .07, vy = .055, hue = 0;
    return (c, w, h, t, dt) => {
      c.fillStyle = '#05070c'; c.fillRect(0, 0, w, h);
      const s = Math.min(w, h) * .26, mx = 1 - s / w, my = 1 - s / h;
      x += vx * dt; y += vy * dt;
      if (x < 0 || x > mx) { vx *= -1; x = Math.max(0, Math.min(mx, x)); hue += 47; }
      if (y < 0 || y > my) { vy *= -1; y = Math.max(0, Math.min(my, y)); hue += 47; }
      if ('filter' in c) c.filter = `hue-rotate(${hue}deg)`;
      if (img.complete && img.naturalWidth) c.drawImage(img, x * w, y * h, s, s);
      if ('filter' in c) c.filter = 'none';
    };
  }],
};

export function runSaver(canvas, id) {
  const c = canvas.getContext('2d'), draw = SAVERS[id][1]();
  let last = 0, live = true;
  const frame = now => {
    if (!live) return;
    if (!canvas.isConnected && last) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    if (w) draw(c, w, h, now / 1000, last ? Math.min(.05, (now - last) / 1000) : 0);
    last = now;
    // With reduced motion the picture stays still.
    if (!calm()) requestAnimationFrame(frame); else setTimeout(() => requestAnimationFrame(frame), 1000);
  };
  requestAnimationFrame(frame);
  return () => { live = false; };
}

let up = false;
export function startSaver(id = get('saver')) {
  if (up || !SAVERS[id]) return;
  up = true;
  const canvas = h('canvas', { class: 'saver', 'aria-label': 'Screen saver. Press any key to go back.' });
  document.body.append(canvas);
  const stop = runSaver(canvas, id), born = Date.now();
  let from;
  const end = e => {
    if (Date.now() - born < 500) return;
    if (e.type === 'pointermove') { from ||= e; if (Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) < 12) return; }
    e.preventDefault(); e.stopPropagation();
    for (const n of WAKE) removeEventListener(n, end, true);
    up = false; stop();
    canvas.classList.add('gone');
    setTimeout(() => canvas.remove(), 350);
  };
  for (const n of WAKE) addEventListener(n, end, true);
}
const WAKE = ['pointermove', 'pointerdown', 'keydown'];

export function watchIdle() {
  let seen = Date.now();
  for (const n of [...WAKE, 'wheel', 'touchstart']) addEventListener(n, () => { seen = Date.now(); }, { capture: true, passive: true });
  setInterval(() => {
    const wait = get('saverWait');
    if (wait && !up && !document.hidden && Date.now() - seen > wait * 60000) { seen = Date.now(); startSaver(); }
  }, 5000);
  on('saver', () => startSaver(get('saver') === 'none' ? 'bubbles' : get('saver')));
}
