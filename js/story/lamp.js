// Somebody on the desktop.
import { h, on, emit, clamp } from '../core/util.js';
import { get, calm } from '../core/settings.js';
import * as fs from '../core/fs.js';
import { note } from '../core/sound.js';
import { popup } from '../core/ui.js';
import { workArea, windows } from '../core/wm.js';
import { W, is, mark, save, essay } from './index.js';

const S = 92, art = () => h('span', { class: 'ember-art' }, h('i', { class: 'haze' }), h('i', { class: 'flame' }));
const FIVE = [349.23 * 1.122, 349.23 * 1.498, 349.23 * 2, 349.23 * 1.682, 349.23 * 1.498];
const sing = (vol = .16, slow = .42) => FIVE.forEach((f, i) => { note(f, { at: i * slow, len: .9, vol }); note(f * 2, { at: i * slow, len: .5, vol: vol * .25 }); });

export function startLamp() {
  let el = null, held = null, x = 0, y = 0, said = -1, hush = 0;
  const room = () => { const a = workArea(); return [a.x + 4, a.y + 4, a.x + a.w - S - 4, a.y + a.h - S - 4]; };
  const spot = () => { const [l, t, r, b] = room(), p = is('pos') || [.82, .56]; return [l + p[0] * (r - l), t + p[1] * (b - t)]; };
  const place = () => { el.style.transform = `translate(${x}px, ${y}px)`; el.classList.toggle('right', x > innerWidth / 2); el.classList.toggle('low', y < 110); };
  function speak() {
    const duck = document.querySelector('#desktop .duck')?.getBoundingClientRect(), me = el.getBoundingClientRect();
    const near = duck && Math.hypot(duck.x - me.x, duck.y - me.y) < 130, list = !is('done') ? W.pokes.up : near ? W.pokes.duck : W.pokes[get('theme') === 'dark' ? 'dark' : 'light'];
    said = (said + 1) % list.length;
    el.querySelector('.says')?.remove();
    el.append(h('span', { class: 'says', role: 'status' }, list[said]));
    clearTimeout(hush); hush = setTimeout(() => el?.querySelector('.says')?.remove(), 4200);
    note(FIVE[said % 5], { len: .8, vol: .14 });
    el.classList.remove('glad'); void el.offsetWidth; el.classList.add('glad');
  }
  const menu = e => { e.preventDefault(); e.stopPropagation(); popup([{ label: W.toyMenu.hello, action: speak }, ...(is('done') ? [{ label: W.toyMenu.read, action: () => emit('story-lake') }, '-', { label: W.toyMenu.off, action: () => mark({ off: true }) }] : [])], e.clientX, e.clientY, { title: W.toy }); };
  function make() {
    el = h('button', { class: 'ember', 'aria-label': W.toy, onclick: e => { if (e.detail === 0) speak(); }, oncontextmenu: menu }, art());
    el.addEventListener('pointerdown', e => { if (e.button) return; e.stopPropagation(); el.setPointerCapture(e.pointerId); held = { id: e.pointerId, dx: e.clientX - x, dy: e.clientY - y, x0: e.clientX, y0: e.clientY, far: 0 }; });
    el.addEventListener('pointermove', e => {
      if (held?.id !== e.pointerId) return;
      held.far = Math.max(held.far, Math.hypot(e.clientX - held.x0, e.clientY - held.y0));
      if (held.far < 5) return;
      const [l, t, r, b] = room(); x = clamp(e.clientX - held.dx, l, r); y = clamp(e.clientY - held.dy, t, b); el.classList.add('held'); place();
    });
    const drop = e => {
      if (held?.id !== e.pointerId) return;
      const { far } = held; held = null; el.classList.remove('held');
      if (far < 5) return e.type === 'pointerup' && speak();
      const [l, t, r, b] = room(); mark({ pos: [(x - l) / Math.max(1, r - l), (y - t) / Math.max(1, b - t)] });
    };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    document.getElementById('desktop').append(el);
    settle();
  }
  const settle = () => { [x, y] = spot(); place(); };
  let rising = false;
  function sync() { const out = is('up') && !is('off') && !rising; if (out && !el) make(); else if (!out && el) { el.remove(); el = null; } else if (el && !held) settle(); }

  // Up it comes.
  on('story-rise', () => {
    if (rising || is('up')) return;
    rising = true;
    save(fs.DESKTOP, W.file, essay().join('\n\n') + '\n');
    mark({ up: true });
    let step = -1, timer = 0, asked = 0;
    const dot = art(), text = h('p', { 'aria-live': 'polite' }), box = h('div', { class: 'rise', role: 'dialog', 'aria-modal': 'true', 'aria-label': W.toy, tabIndex: -1, onclick: () => next() }, dot, text);
    const PATH = [[.5, 1.02, .5], [.44, .84, .7], [.56, .6, .9], [.46, .36, 1.05], null, null];
    function next() {
      clearTimeout(timer);
      if (performance.now() - asked < 300) return;
      asked = performance.now();
      if (++step >= W.rise.length) return over();
      const to = PATH[step], end = spot(), [px, py] = to ? [innerWidth * to[0] - S / 2, innerHeight * to[1] - S / 2] : end;
      dot.style.transform = `translate(${px}px, ${py}px) scale(${to ? to[2] : 1})`;
      if (step === 4) { [...windows].forEach(w => w.minimize()); box.classList.add('thin'); }
      text.textContent = W.rise[step];
      text.style.animation = 'none'; void text.offsetWidth; text.style.animation = '';
      timer = setTimeout(next, 2600 + W.rise[step].length * 42);
    }
    const keys = e => { if (['Enter', ' ', 'Escape', 'ArrowRight'].includes(e.key)) next(); e.preventDefault(); e.stopPropagation(); };
    function over() { removeEventListener('keydown', keys, true); rising = false; sync(); box.classList.add('gone'); setTimeout(() => box.remove(), calm() ? 0 : 600); }
    document.activeElement?.blur?.();
    document.body.append(box); addEventListener('keydown', keys, true); box.focus({ preventScroll: true });
    dot.style.transform = `translate(${innerWidth / 2 - S / 2}px, ${innerHeight + 30}px) scale(.4)`; void dot.offsetWidth;
    sing();
    next();
  });
  sync();
  on('story', sync);
  for (const k of ['dock', 'phone']) on(k, () => requestAnimationFrame(() => el && settle()));
  addEventListener('resize', () => el && settle());
  // Twelve minutes past three.
  let night = '';
  setInterval(() => { const d = new Date(); if (d.getHours() === 3 && d.getMinutes() === 12 && night !== d.toDateString() && !is('up') && !document.hidden) { night = d.toDateString(); sing(.07, .5); } }, 20000);
}
