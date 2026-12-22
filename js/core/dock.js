import { h, on, emit, onContext, isPhone, clamp } from './util.js';
import { get, set, calm } from './settings.js';
import * as fs from './fs.js';
import { icon } from './icons.js';
import { lens } from './lens.js';
import { apps, windows, windowsOf, windowKey, launch, setDockProbe, quit, front, tidy } from './wm.js';
import { popup } from './ui.js';
import { emptyTrash } from './fileview.js';

const PINNED = ['files', 'paddle', 'arcade', 'deepend', 'dabble', 'ditty', 'scribble', 'terminal', 'settings'];
export const POSITIONS = { left: 'Left', bottom: 'Bottom', right: 'Right', top: 'Top' };

export function startDock() {
  const dock = document.getElementById('dock');
  const shelf = h('div', { class: 'shelf' });
  const tiles = h('div', { class: 'tiles' });
  const edge = h('div', { class: 'dock-edge' });
  dock.append(shelf, tiles);
  lens(shelf);
  document.body.append(edge);

  const upright = () => !isPhone() && ['left', 'right'].includes(get('dockPos'));
  let size = 52;
  const tile = (name, art, props, act, menu) => {
    const el = h('button', { class: 'tile', 'aria-label': name, ...props, onclick: () => act(el) }, icon(art), h('span', { class: 'tip' }, name), h('i', { class: 'lamp' }));
    onContext(el, e => { hush(); popup(menu(), e.clientX, e.clientY, { title: name }); });
    return el;
  };
  const hush = () => dock.classList.remove('awake');
  const dockMenu = () => ['-', ...Object.entries(POSITIONS).map(([k, v]) => ({ label: 'Dock on the ' + v.toLowerCase(), checked: get('dockPos') === k, action: () => set('dockPos', k) }))];

  let shape = '';
  function render() {
    const running = [...new Set(windows.map(w => w.app))].filter(id => !PINNED.includes(id));
    // A phone only has room for a few.
    const ids = (isPhone() ? ['files', 'paddle', 'arcade', 'terminal', 'settings'] : [...PINNED, ...running]).filter(id => apps[id]);
    const small = isPhone() ? [] : windows.filter(w => w.minimized);
    const full = fs.list(fs.TRASH).length > 0;
    const next = JSON.stringify([ids, small.map(w => [windowKey(w), w.title]), full, isPhone()]);
    if (next !== shape) {
      shape = next;
      const had = document.activeElement?.closest?.('.tile')?.dataset;
      const wasApp = had?.app;
      tiles.replaceChildren(
        ...ids.map(id => tile(apps[id].name, apps[id].icon, { data: { app: id } }, el => {
          if (!windowsOf(id).length && !calm()) { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }
          launch(id);
        }, () => {
          const mine = windowsOf(id);
          return [...mine.map(w => ({ label: w.title, checked: w === front(), action: () => w.focus() })), mine.length && '-',
            apps[id].single ? null : { label: 'New Window', action: () => apps[id].open({}) },
            mine.length ? { label: 'Quit', action: () => quit(id) } : apps[id].single && { label: 'Open', action: () => launch(id) }, ...(isPhone() ? [] : dockMenu())].filter(Boolean);
        })),
        h('span', { class: 'divider' }),
        ...small.map(w => { const t = tile(w.title, w.ico || apps[w.app].icon, { data: { win: windowKey(w) } }, () => w.focus(), () => [{ label: 'Open', action: () => w.focus() }, { label: 'Close', action: () => w.close() }]); t.classList.add('mini'); return t; }),
        tile('Trash', full ? 'trashfull' : 'trash', { data: { drop: fs.TRASH } }, () => launch('files', { path: fs.TRASH }), () => [
          { label: 'Open', action: () => launch('files', { path: fs.TRASH }) }, { label: 'Empty Trash…', disabled: !full, action: emptyTrash }]));
      if (wasApp) tiles.querySelector(`[data-app="${wasApp}"]`)?.focus({ preventScroll: true });
    }
    for (const t of tiles.querySelectorAll('[data-app]')) t.classList.toggle('running', windowsOf(t.dataset.app).length > 0);
    layout();
  }
  function layout() {
    const n = tiles.querySelectorAll('.tile').length;
    const room = (upright() ? innerHeight - document.getElementById('menubar').offsetHeight : innerWidth) - 80;
    size = isPhone() ? clamp((innerWidth - 72) / n, 44, 60) : clamp(Math.min(get('dockSize'), room / n - 7), 22, 96);
    dock.style.setProperty('--tile', size + 'px');
    tiles.querySelectorAll('.tile').forEach(t => t.style.removeProperty('--s'));
    emit('dock');
  }
  setDockProbe(() => size + 38); // the shelf, and the gap on either side of it

  // Tiles near the pointer swell.
  let mids = null;
  dock.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || isPhone() || get('dockZoom') <= 1) return;
    const up = upright(), all = [...tiles.children];
    mids ||= all.map(t => { const r = t.getBoundingClientRect(); return up ? r.y + r.height / 2 : r.x + r.width / 2; });
    if (mids.length !== all.length) return void (mids = null);
    const at = up ? e.clientY : e.clientX;
    dock.classList.add('swell');
    all.forEach((t, i) => {
      const d = Math.abs(at - mids[i]) / (size * 2.4);
      t.style.setProperty('--s', d < 1 ? 1 + (get('dockZoom') - 1) * (Math.cos(d * Math.PI) + 1) / 2 : 1);
    });
  });
  const rest = () => { mids = null; dock.classList.remove('swell'); [...tiles.children].forEach(t => t.style.removeProperty('--s')); };
  dock.addEventListener('pointerleave', () => { rest(); hush(); });
  edge.addEventListener('pointerenter', () => dock.classList.add('awake'));
  dock.addEventListener('pointerenter', () => dock.classList.add('awake'));
  dock.addEventListener('focusin', () => { if (dock.querySelector(':focus-visible')) dock.classList.add('awake'); });
  dock.addEventListener('focusout', hush);
  onContext(shelf, e => popup([{ label: 'Hide the Dock', checked: get('dockHide'), action: () => set('dockHide', !get('dockHide')) }, { label: 'Dock Settings…', action: () => launch('settings', { pane: 'dock' }) }, ...dockMenu()], e.clientX, e.clientY));

  on('windows', render);
  on('fs', render);
  on('phone', () => { shape = ''; render(); tidy(); });
  on('setting', k => { if (k.startsWith('dock')) { rest(); layout(); tidy(); } });
  addEventListener('resize', () => { rest(); layout(); });
  render();
}
