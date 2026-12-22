// What every game gets: a window, a canvas, a clock that stops when you look away, saving, sounds and badges.
import { h, on, emit, store, isPhone, clamp } from '../core/util.js';
import { openWindow, front, windowsOf } from '../core/wm.js';
import { button, menuOpen } from '../core/ui.js';
import { searchOpen } from '../core/search.js';
import { icon, glyph } from '../core/icons.js';
import { get, calm } from '../core/settings.js';
import { note, splash } from '../core/sound.js';
import { GAMES, gameById } from './index.js';

export { h, clamp, button, icon, glyph, calm, isPhone };

// Saved progress, one object for each game.
export const saved = id => store.get('game.' + id, {});
export const save = (id, data) => { store.set('game.' + id, { ...saved(id), ...data }); emit('games'); };

// The daily puzzles are the same for everybody, and change at midnight.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daySeed = (key = dayKey()) => [...key].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0) | 0, 7);
export const dailyDone = id => saved(id).daily === dayKey();
export function finishDaily(id) {
  const s = saved(id), yesterday = new Date();
  if (s.daily === dayKey()) return;
  yesterday.setDate(yesterday.getDate() - 1);
  save(id, { daily: dayKey(), streak: s.daily === dayKey(yesterday) ? (s.streak || 1) + 1 : 1 });
}

export const badges = () => store.get('badges', {});
export function award(game, id) {
  const all = badges(), key = game + '.' + id;
  if (all[key]) return;
  store.set('badges', { ...all, [key]: Date.now() });
  const b = gameById(game).badges.find(x => x.id === id);
  [784, 988, 1319].forEach((f, i) => note(f, { at: i * .09, len: .5, vol: .22, type: 'triangle' }));
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = h('div', { class: 'toast', role: 'status' }, icon(game), h('div', null, h('b', null, b.name), h('small', null, b.secret ? gameById(game).name + ', a secret badge' : b.how)));
  document.getElementById('layer').append(t);
  setTimeout(() => { t.classList.add('going'); setTimeout(() => t.remove(), 400); }, 4200);
  emit('games');
}

export function openGame(id, args = {}) {
  const g = gameById(id);
  const stage = h('div', { class: 'game game-' + id });
  const mess = [];
  const ctx = { id, stage, args, W: 0, H: 0, top: 54 };
  const win = openWindow({
    app: id, title: g.name, width: g.width, height: g.height, minW: g.minW, minH: g.minH, body: stage, night: g.night,
    menus: () => [...(ctx.menus?.() || []), { title: 'Help', items: [{ label: `How to play ${g.name}`, action: () => ctx.help?.() }, { label: 'Badges', action: () => showBadges(id) }] }],
  });
  win.game = ctx;
  win.onargs = a => ctx.wake?.(a);
  win.onclose = () => { mess.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } }); };

  const paused = () => win.gone || win.minimized || document.hidden || (g.live && front() !== win) || (g.live && (menuOpen() || searchOpen() || !!document.querySelector('.dialog-shade, .saver')));
  Object.assign(ctx, {
    win, calm, paused,
    off: f => mess.push(f),
    load: () => saved(id), save: d => save(id, d), award: b => award(id, b),
    note: (f, o) => { if (!paused()) note(f, o); }, splash: (l, v, o) => { if (!paused()) splash(l, v, o); },
    on: (name, f) => mess.push(on(name, f)),
    listen(el, name, f, o) { el.addEventListener(name, f, o); mess.push(() => el.removeEventListener(name, f, o)); },
    // Keys only count when this window is at the front and nothing is over it.
    keys(down, up) {
      const mine = e => front() === win && !e.altKey && !e.ctrlKey && !e.metaKey && !menuOpen() && !searchOpen() && !document.querySelector('.dialog-shade, .saver');
      ctx.listen(window, 'keydown', e => { if (mine(e) && down(e) === true) e.preventDefault(); });
      if (up) ctx.listen(window, 'keyup', e => up(e));
    },
    later(f, ms) { const t = setTimeout(f, ms); mess.push(() => clearTimeout(t)); return t; },
    // Calls f(seconds since last time) before each repaint. It waits while the game is paused.
    frames(f) {
      let id2, last = 0;
      const tick = now => {
        id2 = requestAnimationFrame(tick);
        if (paused()) { last = 0; return; }
        const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
        last = now;
        f(dt, now / 1000);
      };
      id2 = requestAnimationFrame(tick);
      mess.push(() => cancelAnimationFrame(id2));
    },
    // A canvas that fills the window and stays sharp. Coordinates are in ordinary pixels.
    canvas(resized) {
      const c = h('canvas', { 'aria-hidden': 'true' }), g2 = c.getContext('2d');
      stage.prepend(c);
      // The game is still setting itself up on the first call, so only tell it about later ones.
      let ready = false;
      const fit = () => {
        const w = stage.clientWidth, hh = stage.clientHeight, d = Math.min(2, devicePixelRatio || 1);
        if (!w || !hh) return;
        ctx.top = win.bar.offsetHeight;
        ctx.W = w; ctx.H = hh;
        c.width = w * d; c.height = hh * d;
        g2.setTransform(d, 0, 0, d, 0, 0);
        if (ready) resized?.();
      };
      const watch = new ResizeObserver(fit);
      watch.observe(stage);
      mess.push(() => watch.disconnect());
      fit();
      ready = true;
      return g2;
    },
    // A glass card over the game, for starts, ends and help. Resolves to the pressed button's value.
    card({ title, art, body, buttons = [], cls = '' }) {
      ctx.clear();
      return new Promise(done => {
        const shut = v => { el.remove(); if (ctx.up === el) ctx.up = null; done(v); };
        const el = ctx.up = h('div', { class: 'game-shade ' + cls }, h('div', { class: 'game-card', role: 'group', 'aria-label': title }, art && icon(art, 'card-ico'), title && h('h2', null, title), body,
          buttons.length && h('div', { class: 'card-btns' }, buttons.map((b, i) => button(b.label, () => shut(b.value), { class: i === buttons.length - 1 ? 'primary' : '' })))));
        el.shut = shut;
        stage.append(el);
        if (!isPhone()) el.querySelector('.card-btns .btn:last-child')?.focus({ preventScroll: true });
      });
    },
    clear() { ctx.up?.shut(undefined); },
    badges: () => showBadges(id),
  });
  if (g.live) {
    const veil = h('div', { class: 'veil', hidden: true }, h('b', null, 'Paused'));
    stage.append(veil);
    ctx.on('windows', () => { veil.hidden = front() === win; });
  }
  g.load().then(m => { if (!win.gone) m.default(ctx); })
    .catch(e => { console.error(e); stage.replaceChildren(h('p', { class: 'nothing' }, 'This game couldn’t be loaded. Close it and try again.')); });
  return win;
}

export function badgeRow(game) {
  const have = badges();
  return h('ul', { class: 'badges' }, gameById(game).badges.map(b => {
    const got = have[game + '.' + b.id], hidden = b.secret && !got;
    return h('li', { class: got ? 'got' : '' }, h('i', { 'aria-hidden': 'true' }, got ? glyph('star', 15) : hidden ? '?' : ''),
      h('div', null, h('b', null, hidden ? 'A secret' : b.name), h('small', null, b.secret && got ? 'Secret badge' : b.how)));
  }));
}
export function showBadges(id) {
  const w = windowsOf(id)[0];
  if (w?.game?.card) return w.game.card({ title: 'Badges', body: badgeRow(id), buttons: [{ label: 'Close' }], cls: 'over' });
}

// ---- things more than one game draws ----

export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - (1 - t) ** 3;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const blend = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
export const theme = () => get('theme');
export const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export { GAMES };
