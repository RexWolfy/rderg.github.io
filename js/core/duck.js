// The rubber duck from the Deep End's prize counter. It sits on the desktop, under the windows.
import { h, on, store, clamp } from './util.js';
import { thingUrl } from './things.js';
import { note } from './sound.js';
import { calm } from './settings.js';
import { popup } from './ui.js';
import { workArea, launch } from './wm.js';
import { has } from '../casino/bank.js';

export function startDuck() {
  let el = null, x = 0, y = 0, vx = 0, vy = 0, held = null, raf = 0, last = 0, pokes = [], S = 76;
  const place = () => { el.style.transform = `translate(${x}px, ${y}px)`; };
  const room = () => { const a = workArea(); return [a.x + 4, a.y + 4, a.x + a.w - S - 4, a.y + a.h - S - 4]; };
  const keep = () => { const [l, t, r, b] = room(); if (x < l || x > r) { vx *= -.6; x = clamp(x, l, r); } if (y < t || y > b) { vy *= -.6; y = clamp(y, t, b); } };
  const remember = () => { const [l, t, r, b] = room(); store.set('duck', { ...store.get('duck', {}), x: (x - l) / Math.max(1, r - l), y: (y - t) / Math.max(1, b - t) }); };
  const settle = () => { const d = store.get('duck', {}), [l, t, r, b] = room(); x = l + (d.x ?? .16) * (r - l); y = t + (d.y ?? .8) * (b - t); place(); };
  function glide(now) {
    raf = 0;
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    x += vx * dt; y += vy * dt; vx *= 1 - 1.8 * dt; vy *= 1 - 1.8 * dt;
    keep(); place();
    if (Math.hypot(vx, vy) > 9) raf = requestAnimationFrame(glide); else remember();
  }
  function quack() {
    const now = Date.now();
    pokes = [...pokes.filter(t => now - t < 3500), now];
    const cross = pokes.length > 7, f = cross ? 300 : 560 + Math.random() * 120;
    for (const [k, v] of [[1, .13], [2.02, .07]]) note(f * k, { to: f * k * .72, len: .16, type: 'sawtooth', vol: v });
    note(f * 1.1, { at: .13, to: f * .7, len: .12, type: 'sawtooth', vol: .08 });
    el.classList.remove('squash', 'cross'); void el.offsetWidth; el.classList.add(cross ? 'cross' : 'squash');
    if (cross && !el.querySelector('.says')) { const s = h('span', { class: 'says' }, 'Quack!'); el.append(s); setTimeout(() => s.remove(), 1600); }
  }
  function make() {
    el = h('button', { class: 'duck', 'aria-label': 'Rubber duck', onclick: e => { if (e.detail === 0) quack(); }, oncontextmenu: e => { e.preventDefault(); e.stopPropagation(); popup([{ label: 'Quack', action: quack }, { label: 'Put the Duck Away', action: () => { store.set('duck', { ...store.get('duck', {}), away: true }); sync(); } }, '-', { label: 'Visit the Prize Counter', action: () => launch('deepend', { room: 'counter' }) }], e.clientX, e.clientY); } },
      h('span', { class: 'bob' }, h('img', { src: thingUrl('duck'), alt: '', draggable: false }), h('img', { class: 'crown', src: thingUrl('crown'), alt: '', draggable: false })));
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      e.stopPropagation(); el.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); raf = 0;
      held = { id: e.pointerId, dx: e.clientX - x, dy: e.clientY - y, x0: e.clientX, y0: e.clientY, px: e.clientX, py: e.clientY, t: performance.now(), far: 0 }; vx = vy = 0;
    });
    el.addEventListener('pointermove', e => {
      if (!held || e.pointerId !== held.id) return;
      const now = performance.now(), dt = Math.max(8, now - held.t) / 1000;
      held.far = Math.max(held.far, Math.hypot(e.clientX - held.x0, e.clientY - held.y0));
      if (held.far < 5) return;
      vx = vx * .6 + (e.clientX - held.px) / dt * .4; vy = vy * .6 + (e.clientY - held.py) / dt * .4;
      held.px = e.clientX; held.py = e.clientY; held.t = now;
      x = e.clientX - held.dx; y = e.clientY - held.dy; keep(); place(); el.classList.add('held');
    });
    const drop = e => {
      if (!held || e.pointerId !== held.id) return;
      const far = held.far, late = performance.now() - held.t; held = null; el.classList.remove('held');
      if (far < 5) return e.type === 'pointerup' && quack();
      if (late > 90 || calm()) vx = vy = 0;
      const s = Math.min(1, 1500 / Math.max(1, Math.hypot(vx, vy))); vx *= s; vy *= s;
      last = performance.now(); raf = requestAnimationFrame(glide);
    };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    document.getElementById('desktop').append(el);
    settle();
  }
  function sync() {
    const out = has('duck') && !store.get('duck', {}).away;
    if (out && !el) make();
    else if (!out && el) { cancelAnimationFrame(raf); el.remove(); el = null; }
    el?.classList.toggle('royal', has('crown'));
  }
  sync();
  on('bank', sync);
  for (const k of ['dock', 'phone']) on(k, () => { if (el) requestAnimationFrame(() => el && settle()); });
  addEventListener('resize', () => el && settle());
}
