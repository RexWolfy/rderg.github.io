// The Deep End: a casino at the bottom of the sea. It runs on pebbles, which are free and worth nothing.
import { h, on, isPhone } from '../core/util.js';
import { register, openWindow, windowsOf, front } from '../core/wm.js';
import { glyph } from '../core/icons.js';
import { note, splash } from '../core/sound.js';
import { pebbles, collect, change, bank, count } from '../casino/bank.js';
import { diveRoom } from '../casino/dive.js';
import { dropRoom } from '../casino/drop.js';
import { counterRoom } from '../casino/counter.js';
import { pebbleUrl } from '../casino/scene.js';

const ROOMS = { dive: ['Night Dive', diveRoom], drop: ['Pebble Drop', dropRoom], counter: ['Prizes', counterRoom] };
// What else turns up down the back of the chair.
const FOUND = ['a button and half a biscuit', 'somebody’s spare key', 'a very small sock', 'a receipt for one diving bell', 'a crab, who says it was here first', 'a note that says “stop looking down here”', 'the other very small sock'];

function open({ room = 'dive' } = {}) {
  const already = windowsOf('deepend')[0];
  if (already) { already.focus(); already.go(room); return already; }
  collect(); // anything won by a machine that was switched off half way
  const stage = h('div', { class: 'room' }), wallet = h('b'), nav = h('div', { class: 'rooms', role: 'tablist', 'aria-label': 'Rooms' });
  let now = null, here = room, card = null, toast = null, shown = pebbles(), raf = 0, last = 0;
  // A line at the bottom, or a card over the top of everything.
  function tell(text, big) {
    if (!big) { toast?.remove(); toast = h('div', { class: 'deep-toast', role: 'status' }, text); stage.append(toast); const t = toast; setTimeout(() => t.remove(), 2600); return; }
    shut();
    const from = document.activeElement;
    card = h('div', { class: 'deep-shade', onclick: e => { if (e.target === card) shut(); }, onkeydown: e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); from?.focus?.(); } } },
      h('div', { class: 'deep-card', role: 'dialog', 'aria-label': big.title }, h('div', { class: 'deep-head' }, h('h2', null, big.title), !big.stay && h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { shut(); from?.focus?.(); } }, glyph('close', 16))), big.body));
    house.append(card);
    card.querySelector('button').focus({ preventScroll: true });
  }
  const shut = () => { card?.remove(); card = null; };
  function broke() {
    if (card || win.gone) return;
    const text = h('p', null, 'You’re down to your last few pebbles. There’s an old armchair by the door, and people do drop things.');
    const feel = h('button', { class: 'gold-btn', onclick: () => {
      const n = 180 + Math.floor(Math.random() * 9) * 20, c = bank().chairs;
      change({ pebbles: pebbles() + n, chairs: c + 1 });
      splash(.2, .25, { pitch: 1500 }); [523, 659, 880].forEach((f, i) => note(f, { at: .1 + i * .07, len: .2, type: 'triangle', vol: .15 }));
      text.textContent = `You find ${n} pebbles and ${FOUND[c % FOUND.length]}.`;
      const back = h('button', { class: 'gold-btn', onclick: () => { shut(); now.focus?.()?.focus?.(); } }, 'Carry on'); feel.replaceWith(back); back.focus();
    } }, 'Feel down the back of it');
    tell(null, { title: 'Out of pebbles', stay: true, body: h('div', { class: 'chair' }, chair(), text, feel) });
  }
  const chair = () => { const e = h('span', { 'aria-hidden': 'true' }); e.innerHTML = '<svg viewBox="0 0 120 96" width="168"><ellipse cx="60" cy="90" rx="46" ry="5" fill="#000" opacity=".3"/><path d="M26 82v8M94 82v8" stroke="#6d3b1c" stroke-width="7" stroke-linecap="round"/><path d="M24 48C22 16 34 6 60 6s38 10 36 42z" fill="#c23a5e"/><path d="M32 44C31 20 40 13 60 13s29 7 28 31z" fill="#e0587c"/><path d="M26 58h68v24H26z" fill="#a52a4c"/><rect x="29" y="46" width="62" height="19" rx="9" fill="#f07a99"/><path d="M12 46c0-8 16-9 17 1v36H18c-4 0-6-3-6-6zM108 46c0-8-16-9-17 1v36h11c4 0 6-3 6-6z" fill="#cf4168"/><g fill="#8f1f3f"><circle cx="48" cy="24" r="2"/><circle cx="60" cy="31" r="2"/><circle cx="72" cy="24" r="2"/></g></svg>'; return e; };
  const purse = h('div', { class: 'purse', title: 'Pebbles. They’re free, and worth nothing at all' }, h('img', { src: pebbleUrl, alt: '' }), wallet, h('span', { class: 'sr' }, 'pebbles'));
  const house = h('div', { class: 'deepend' }, h('div', { class: 'lobby' }, nav, purse), stage);
  const win = openWindow({
    app: 'deepend', title: 'The Deep End', width: 940, height: 690, minW: 380, minH: 460, night: true, args: { room },
    body: house,
    menus: () => [
      { title: 'Rooms', items: Object.entries(ROOMS).map(([id, [name]]) => ({ label: name, checked: here === id, action: () => go(id) })) },
      here !== 'counter' && { title: 'Machine', items: [{ label: here === 'dive' ? 'What It Pays' : 'About the Drop', action: () => now.about ? now.about() : stage.querySelector('.odds').click() }] }].filter(Boolean),
  });
  function go(id) {
    if (!ROOMS[id]) id = 'dive';
    if (now && here === id) return;
    if (now?.busy) return tell('Let it finish first.');
    shut();
    win.args.room = here = id;
    now = ROOMS[id][1]({ tell, broke });
    stage.replaceChildren(now.el);
    nav.replaceChildren(...Object.entries(ROOMS).map(([k, [name]]) => h('button', { role: 'tab', 'aria-selected': String(k === id), class: k === id ? 'on' : '', onclick: () => go(k) }, name)));
    now.refresh();
    if (id !== 'counter' && pebbles() < 10) broke();
  }
  win.go = go;
  win.focusTarget = () => card?.querySelector('button') || now?.focus?.();
  const purseDraw = () => { wallet.textContent = count(Math.round(shown)); };
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!stage.clientWidth) return;
    now.draw?.(dt);
    const to = pebbles();
    if (shown !== to) { shown = Math.abs(to - shown) < 1 ? to : shown + (to - shown) * Math.min(1, dt * 9); purseDraw(); }
  }
  const offs = [on('bank', () => { if (here === 'counter') now.refresh(); })];
  const keys = e => {
    if (e.code !== 'Space' || e.repeat || front() !== win || card || !now.press || e.target.closest?.('button, input') || document.querySelector('.dialog-shade, .menu, .finder-shade')) return;
    e.preventDefault(); now.press();
  };
  addEventListener('keydown', keys);
  win.onclose = () => { cancelAnimationFrame(raf); removeEventListener('keydown', keys); offs.forEach(f => f()); collect(); };
  Object.defineProperty(win, 'test', { get: () => ({ room: now, ...now.test }) });
  go(room); purseDraw();
  raf = requestAnimationFrame(frame);
  return win;
}
register({ id: 'deepend', name: 'The Deep End', icon: 'deepend', open });
