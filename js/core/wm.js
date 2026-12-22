// The window manager.
import { h, clamp, emit, on, isPhone, store } from './util.js';
import { get, calm } from './settings.js';
import { glyph } from './icons.js';
import { play } from './sound.js';
import { popup } from './ui.js';

export const apps = {};      // id -> { id, name, icon, open(args), menus? }
export const windows = [];   // in stacking order, front last
export const register = app => { apps[app.id] = app; };
export const front = () => windows.find(w => w.el.classList.contains('active')) || null;
export const windowsOf = id => windows.filter(w => w.app === id);

let dockThickness = () => 0;
export const setDockProbe = fn => { dockThickness = fn; };
// The part of the screen that the menu bar and the Dock leave free.
export function workArea() {
  const bar = document.getElementById('menubar').offsetHeight;
  const a = { x: 0, y: bar, w: innerWidth, h: innerHeight - bar };
  const d = get('dockHide') ? 0 : dockThickness();
  const pos = isPhone() ? 'bottom' : get('dockPos');
  if (pos === 'left') a.x += d;
  if (pos === 'left' || pos === 'right') a.w -= d; else a.h -= d;
  if (pos === 'top') a.y += d;
  return a;
}

export function launch(id, args = {}) {
  const app = apps[id];
  if (!app) return null;
  emit('launch', id);
  const mine = windowsOf(id);
  if (mine.length && (app.single || !Object.keys(args).length)) {
    const w = mine[mine.length - 1];
    w.focus();
    w.onargs?.(args);
    return w;
  }
  play('open');
  return app.open(args);
}

// A filled window takes up the work area, with a little air around it.
const filled = a => ({ x: a.x + 8, y: a.y + 4, w: a.w - 16, h: a.h - 10 });
// Where a window goes when it fills the screen ('max') or one half of it ('left', 'right').
function snapRect(win, id) {
  const r = filled(workArea());
  if (id === 'max') return r;
  const w = Math.min(r.w, Math.max(win.minW, (r.w - 8) / 2));
  return { ...r, w, x: id === 'left' ? r.x : r.x + r.w - w };
}
// Which of those the pointer is asking for while it drags a window, if any.
function snapAt(x, y) {
  if (x < 14) return 'left';
  if (x > innerWidth - 14) return 'right';
  return y < document.getElementById('menubar').offsetHeight - 6 ? 'max' : null;
}

let count = 0;
// The title bar floats over the body. `lead` and `tail` are controls that go in it, before and after the title.
// With `side`, the body starts with a floating sidebar and the title sits to the right of it.
export function openWindow({ app, title, width = 520, height = 380, minW = 260, minH = 160, x, y, body, menus, args, resizable = true, lead, tail, side = false, night = false }) {
  const a = workArea();
  const n = count++ % 8;
  const rect = { w: Math.min(width, a.w - 12), h: Math.min(height, a.h - 12) };
  rect.x = x ?? a.x + clamp((a.w - rect.w) / 2 - 90 + n * 26, 6, Math.max(6, a.w - rect.w - 6));
  rect.y = y ?? a.y + clamp((a.h - rect.h) / 2 - 80 + n * 24, 6, Math.max(6, a.h - rect.h - 6));

  const name = h('span', { class: 'title-text' }, title), sub = h('small', { class: 'title-sub' });
  const light = (cls, label, fn) => h('button', { class: 'light ' + cls, 'aria-label': label, title: label, onclick: fn }, glyph(cls, 12));
  const lights = h('div', { class: 'lights' }, light('close', 'Close', () => win.close()), light('min', 'Minimise', () => win.minimize()), light('zoom', 'Zoom', () => win.zoom()));
  const bar = h('div', { class: 'titlebar' }, lights,
    h('button', { class: 'home-btn cap', onclick: () => goHome() }, 'Home'),
    lead && h('div', { class: 'lead' }, lead),
    h('div', { class: 'title' }, name, sub),
    tail && h('div', { class: 'tail' }, tail),
    h('button', { class: 'more-btn cap', 'aria-label': 'Menu', onclick: () => phoneMenu(win) }, glyph('more', 20)));
  const el = h('section', { class: 'win opening' + (side ? ' with-side' : '') + (night ? ' night' : ''), role: 'dialog', 'aria-label': title, tabIndex: -1, data: { app } }, bar, h('div', { class: 'win-body' }, body));
  if (resizable) for (const d of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']) el.append(h('div', { class: 'grip ' + d, data: { dir: d } }));
  else lights.lastChild.disabled = true;

  const win = {
    app, el, bar, args, rect, menus, title, minW, resizable, minimized: false,
    snap: null, free: null, // `free` is the place a snapped window goes back to
    setTitle(t) { win.title = t; name.textContent = t; el.setAttribute('aria-label', t); emit('windows'); },
    setSub(t) { sub.textContent = t; },
    setIcon(i) { win.ico = i; },
    setDirty(d) { win.dirty = d; lights.firstChild.classList.toggle('dirty', d); },
    place() { for (const [k, v] of [['left', rect.x], ['top', rect.y], ['width', rect.w], ['height', rect.h]]) el.style[k] = Math.round(v) + 'px'; },
    focus() {
      if (win.gone) return;
      if (win.minimized) win.restore();
      const i = windows.indexOf(win);
      windows.push(...windows.splice(i, 1));
      windows.forEach((w, z) => { w.el.style.zIndex = z + 1; w.el.classList.toggle('active', w === win); });
      document.body.classList.add('app-open');
      if (!el.contains(document.activeElement)) (win.focusTarget?.() || el).focus({ preventScroll: true });
      emit('windows');
    },
    async close(force = false) {
      if (win.gone) return true;
      if (!force && win.beforeClose && !(await win.beforeClose())) return false;
      if (win.gone) return true;
      win.gone = true;
      windows.splice(windows.indexOf(win), 1);
      play('close');
      win.onclose?.();
      el.classList.add('closing');
      setTimeout(() => el.remove(), calm() ? 0 : 140);
      if (isPhone()) goHome(); else focusTop();
      return true;
    },
    minimize() {
      if (win.minimized) return;
      if (isPhone()) return goHome();
      win.minimized = true;
      play('minimize');
      emit('windows');
      fly(win, false);
      focusTop();
    },
    restore() {
      const from = dockRect(win);
      win.minimized = false;
      el.classList.remove('minimized');
      emit('windows');
      fly(win, true, from);
    },
    zoom() {
      win.snapTo(win.snap === 'max' ? null : 'max');
    },
    // Makes the window bigger, and keeps it on the screen.
    grow(w, hh) {
      if (!resizable || isPhone() || win.snap) return;
      const a = workArea();
      el.classList.add('gliding');
      setTimeout(() => el.classList.remove('gliding'), 260);
      rect.w = Math.max(rect.w, Math.min(w, a.w - 12)); rect.h = Math.max(rect.h, Math.min(hh, a.h - 12));
      rect.x = clamp(rect.x, a.x + 6, Math.max(a.x + 6, a.x + a.w - rect.w - 6)); rect.y = clamp(rect.y, a.y + 6, Math.max(a.y + 6, a.y + a.h - rect.h - 6));
      win.place();
    },
    // Snapping to the same place twice puts the window back.
    snapTo(id, free = win.free || { ...rect }) {
      if (!resizable || isPhone()) return;
      if (id === win.snap) id = null;
      el.classList.add('gliding');
      setTimeout(() => el.classList.remove('gliding'), 260);
      Object.assign(rect, id ? snapRect(win, id) : free);
      win.snap = id;
      win.free = id ? free : null;
      win.place();
      emit('windows');
    },
  };

  drag(win, minW, minH);
  el.addEventListener('pointerdown', () => { if (!el.classList.contains('active')) win.focus(); }, true);
  // The title bar only needs a backing once something has slid under it.
  el.addEventListener('scroll', e => { if (!e.target.matches('.side-scroll')) el.classList.toggle('scrolled', e.target.scrollTop > 3); }, true);
  bar.addEventListener('dblclick', e => { if (!e.target.closest('button')) win.minimize(); });
  document.getElementById('windows').append(el);
  win.place();
  windows.push(win);
  win.focus();
  setTimeout(() => el.classList.remove('opening'), 220);
  return win;
}

function drag(win, minW, minH) {
  const { el, rect } = win;
  el.addEventListener('pointerdown', e => {
    if (e.button || isPhone()) return;
    const dir = e.target.dataset?.dir;
    if (!dir && (!e.target.closest('.titlebar') || e.target.closest('button'))) return;
    const s = { ...rect }, x0 = e.clientX, y0 = e.clientY, a = workArea();
    const hold = e.target;
    hold.setPointerCapture(e.pointerId);
    let moved = false, wish = null;
    const before = win.free || { ...rect };
    const preview = h('div', { class: 'snap-preview' });
    const move = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!moved) {
        if (Math.hypot(dx, dy) < 3) return;
        moved = true;
        el.classList.add('dragging');
        // Pulling a snapped window away gives it its old size back, still under the pointer.
        if (win.snap && !dir) {
          s.x = x0 - (x0 - s.x) / s.w * win.free.w;
          Object.assign(rect, { w: win.free.w, h: win.free.h });
        }
        win.snap = win.free = null;
      }
      if (!dir) {
        rect.x = clamp(s.x + dx, 70 - rect.w, innerWidth - 70);
        rect.y = clamp(s.y + dy, a.y, innerHeight - 30);
        const next = win.resizable ? snapAt(ev.clientX, ev.clientY) : null;
        if (next !== wish) {
          wish = next;
          preview.remove();
          if (wish) {
            const r = snapRect(win, wish);
            Object.assign(preview.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', zIndex: el.style.zIndex - 1 });
            el.parentNode.append(preview);
          }
        }
      } else {
        if (dir.includes('e')) rect.w = clamp(s.w + dx, minW, innerWidth - s.x);
        if (dir.includes('s')) rect.h = clamp(s.h + dy, minH, innerHeight - s.y);
        if (dir.includes('w')) { rect.w = Math.max(minW, s.w - dx); rect.x = s.x + s.w - rect.w; }
        if (dir.includes('n')) { rect.h = clamp(s.h - dy, minH, s.y + s.h - a.y); rect.y = s.y + s.h - rect.h; }
      }
      win.place();
    };
    const up = ev => {
      hold.removeEventListener('pointermove', move);
      hold.removeEventListener('pointerup', up);
      hold.removeEventListener('pointercancel', up);
      el.classList.remove('dragging');
      preview.remove();
      if (wish && ev.type === 'pointerup') win.snapTo(wish, before);
      else if (moved) emit('windows');
    };
    hold.addEventListener('pointermove', move);
    hold.addEventListener('pointerup', up);
    hold.addEventListener('pointercancel', up);
  });
}

function dockRect(win) {
  const t = document.querySelector(`#dock [data-win="${windowKey(win)}"]`) || document.querySelector(`#dock [data-app="${win.app}"]`);
  return t?.getBoundingClientRect() || new DOMRect(innerWidth / 2, innerHeight, 40, 40);
}
const keys = new WeakMap();
let keyCount = 0;
export function windowKey(win) { if (!keys.has(win)) keys.set(win, ++keyCount); return keys.get(win); }

// Shrinks a window into its place in the Dock, or lets it back out.
function fly(win, out, from) {
  const { el, rect } = win;
  const done = () => { if (!win.gone) el.classList.toggle('minimized', win.minimized); };
  if (calm()) return done();
  win.anim?.cancel();
  requestAnimationFrame(() => {
    const t = from || dockRect(win);
    const dx = t.x + t.width / 2 - rect.x - rect.w / 2, dy = t.y + t.height / 2 - rect.y - rect.h / 2;
    const end = `translate(${dx}px, ${dy}px) scale(${t.width / rect.w}, ${t.height / rect.h})`;
    const pinch = {
      bottom: 'polygon(0 0, 100% 0, 88% 55%, 62% 100%, 38% 100%, 12% 55%)', top: 'polygon(38% 0, 62% 0, 88% 45%, 100% 100%, 0 100%, 12% 45%)',
      left: 'polygon(0 38%, 45% 12%, 100% 0, 100% 100%, 45% 88%, 0 62%)', right: 'polygon(0 0, 55% 12%, 100% 38%, 100% 62%, 55% 88%, 0 100%)',
    }[get('dockPos')];
    const full = 'polygon(0 0, 100% 0, 100% 55%, 100% 100%, 0 100%, 0 55%)';
    const side = ['left', 'right'].includes(get('dockPos')), flat = { top: 'polygon(0 0, 100% 0, 100% 45%, 100% 100%, 0 100%, 0 45%)' }[get('dockPos')]
      || (side ? 'polygon(0 0, 50% 0, 100% 0, 100% 100%, 50% 100%, 0 100%)' : full);
    const frames = get('dockEffect') === 'scale'
      ? [{ transform: 'none', opacity: 1 }, { transform: end, opacity: .2 }]
      : [{ transform: 'none', clipPath: flat, opacity: 1 }, { transform: `translate(${dx * .25}px, ${dy * .25}px) scale(.85)`, clipPath: pinch, opacity: 1, offset: .4 }, { transform: end, clipPath: pinch, opacity: .3 }];
    win.anim = el.animate(frames, { duration: 380, easing: 'ease-in-out', direction: out ? 'reverse' : 'normal' });
    win.anim.onfinish = done;
  });
}

export function focusTop() {
  const w = windows.filter(w => !w.minimized).pop();
  if (w) return w.focus();
  blurAll();
}
export function blurAll() {
  windows.forEach(w => w.el.classList.remove('active'));
  document.body.classList.remove('app-open');
  emit('windows');
}
export function goHome() { document.activeElement?.blur(); blurAll(); }
export function cycle() {
  const live = windows.filter(w => !w.minimized);
  if (live.length > 1) live[0].focus();
}
export async function quit(id) {
  for (const w of [...windowsOf(id)]) if (!(await w.close())) return false;
  return true;
}

function phoneMenu(win) {
  const items = [];
  for (const m of win.menus?.(win) || []) items.push({ head: m.title }, ...m.items.filter(i => i !== '-'));
  items.push({ head: 'Window' }, { label: 'Close', action: () => win.close() });
  popup(items, 0, 0, { title: win.title });
}

// Keep every window reachable when the screen or the Dock changes.
export function tidy() {
  if (isPhone()) return;
  const a = workArea();
  for (const w of windows) {
    if (w.snap) Object.assign(w.rect, snapRect(w, w.snap));
    else {
      w.rect.w = Math.min(w.rect.w, a.w);
      w.rect.h = Math.min(w.rect.h, a.h);
      w.rect.x = clamp(w.rect.x, a.x, a.x + a.w - w.rect.w);
      w.rect.y = clamp(w.rect.y, a.y, a.y + a.h - w.rect.h);
    }
    w.place();
  }
}
addEventListener('resize', tidy);

// Remember what was open.
export function saveSession() {
  store.set('session', windows.map(w => ({ app: w.app, args: w.args || {}, rect: w.rect, snap: w.snap, free: w.free, min: w.minimized })));
}
export function restoreSession() {
  const list = store.get('session', []);
  if (!Array.isArray(list)) return false;
  for (const s of list) {
    if (!apps[s.app]) continue;
    const w = apps[s.app].open(s.args || {});
    if (!w) continue;
    if (s.rect) { Object.assign(w.rect, s.rect); if (s.snap && s.free) { w.snap = s.snap; w.free = s.free; } w.place(); }
    if (s.min && !isPhone()) { w.minimized = true; w.el.classList.add('minimized'); }
  }
  tidy();
  if (isPhone()) goHome(); else focusTop();
  return list.length > 0;
}
let timer;
let quiet = false;
export const stopSaving = () => { quiet = true; };
on('windows', () => { clearTimeout(timer); timer = setTimeout(() => { if (!quiet) saveSession(); }, 300); });
addEventListener('pagehide', () => { if (!quiet && windows.length) saveSession(); });
