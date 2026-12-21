import { h, on, emit, isPhone } from '../core/util.js';
import * as fs from '../core/fs.js';
import { get, set } from '../core/settings.js';
import { register, openWindow } from '../core/wm.js';
import { FileArea, emptyTrash } from '../core/fileview.js';
import { places } from '../core/menubar.js';
import { icon, iconFor } from '../core/icons.js';
import { button } from '../core/ui.js';

const arrow = d => { const s = h('span', { class: 'arrow' }); s.innerHTML = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`; return s; };
const nameOf = p => places().find(([, x]) => x === p)?.[0] || fs.base(p);

function open({ path = fs.HOME, mode = 'icons' } = {}) {
  if (!fs.isDir(path)) path = fs.HOME;
  const past = [], next = [];
  const area = new FileArea({ path, mode, openFolder: p => go(p), moreMenu: () => ['-', ...view()] });
  const back = button(arrow('M11 2v12L3 8z'), () => { next.push(area.path); show(past.pop()); }, { 'aria-label': 'Back' });
  const forth = button(arrow('M5 2v12l8-6z'), () => { past.push(area.path); show(next.pop()); }, { 'aria-label': 'Forward' });
  const up = button(arrow('M2 11h12L8 3z'), () => go(fs.parent(area.path)), { 'aria-label': 'Up a folder' });
  const modes = [['icons', 'Icons', 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z'], ['list', 'List', 'M2 3h12v2H2zM2 7h12v2H2zM2 11h12v2H2z']].map(([id, label, d]) => button(arrow(d), () => setMode(id), { 'aria-label': label, title: label, data: { mode: id } }));
  const add = button('New Folder', () => area.create('dir'));
  const empty = button('Empty', emptyTrash);
  const side = h('nav', { class: 'side', 'aria-label': 'Places' });
  const foot = h('footer', { class: 'foot' });
  const body = h('div', { class: 'finder' }, h('div', { class: 'toolbar' }, h('span', { class: 'group' }, back, forth, up), h('span', { class: 'group modes' }, modes), h('span', { class: 'gap' }), empty, add), h('div', { class: 'split' }, side, area.el), foot);

  function go(p) { if (p === area.path) return; past.push(area.path); next.length = 0; show(p); }
  function show(p) { while (p && !fs.isDir(p)) p = fs.parent(p); area.go(p || '/'); sync(); }
  function setMode(m) { area.setMode(m); win.args.mode = m; sync(); }
  const view = () => [{ label: 'Icons', checked: area.mode === 'icons', action: () => setMode('icons') }, { label: 'List', checked: area.mode === 'list', action: () => setMode('list') }, { label: 'Show Hidden Files', checked: get('showHidden'), action: () => set('showHidden', !get('showHidden')) }];
  function sync() {
    const p = area.path;
    win.args.path = p;
    win.setTitle(nameOf(p));
    win.setIcon(iconFor(p, fs.stat(p)));
    back.disabled = !past.length; forth.disabled = !next.length; up.disabled = p === '/';
    add.hidden = !fs.writable(p) || p === fs.TRASH; empty.hidden = p !== fs.TRASH;
    modes.forEach(b => b.classList.toggle('on', b.dataset.mode === area.mode));
    side.replaceChildren(...places().map(([label, x]) => h('button', { class: 'place' + (x === p ? ' here' : ''), data: fs.writable(x) ? { drop: x } : {}, onclick: () => go(x) }, icon(iconFor(x, fs.stat(x))), h('span', null, label))));
    count();
  }
  function count() {
    const items = area.items(), n = items.length;
    empty.disabled = !n;
    foot.textContent = `${n} ${n === 1 ? 'item' : 'items'}${fs.writable(area.path) ? '' : ', read-only'}`;
  }
  const win = openWindow({
    app: 'files', title: nameOf(path), width: 640, height: 420, minW: 380, minH: 240, body, args: { path, mode },
    menus: () => {
      const some = area.picked.size ? area.itemMenu() : [];
      return [{ title: 'File', items: [{ label: 'New Window', action: () => open({ path: area.path }) }, ...area.areaMenu().slice(0, 3), ...(some.length ? ['-', ...some] : [])] },
        { title: 'View', items: view() }, ...(isPhone() ? [] : [{ title: 'Go', items: places().map(([label, x]) => ({ label, action: () => go(x) })) }])];
    },
  });
  win.focusTarget = () => area.els()[0];
  area.onrender = count;
  const off = on('fs', () => { if (!fs.isDir(area.path)) show(fs.parent(area.path)); });
  win.onargs = a => { if (a.path) go(a.path); };
  win.onclose = () => { off(); area.destroy(); };
  sync();
  emit('windows');
  return win;
}
register({ id: 'files', name: 'Files', icon: 'files', open });
