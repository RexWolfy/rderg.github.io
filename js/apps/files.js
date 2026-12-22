import { h, on, emit, isPhone } from '../core/util.js';
import * as fs from '../core/fs.js';
import { get, set } from '../core/settings.js';
import { register, openWindow } from '../core/wm.js';
import { FileArea, emptyTrash } from '../core/fileview.js';
import { places } from '../core/menubar.js';
import { icon, iconFor, glyph } from '../core/icons.js';
import { button } from '../core/ui.js';

const nameOf = p => places().find(([, x]) => x === p)?.[0] || fs.base(p);

function open({ path = fs.HOME, mode = 'icons' } = {}) {
  if (!fs.isDir(path)) path = fs.HOME;
  const past = [], next = [];
  const area = new FileArea({ path, mode, openFolder: p => go(p), moreMenu: () => ['-', ...view()] });
  const tool = (name, label, action, props) => button(glyph(name), action, { 'aria-label': label, title: label, ...props });
  const back = tool('back', 'Back', () => { next.push(area.path); show(past.pop()); });
  const forth = tool('forward', 'Forward', () => { past.push(area.path); show(next.pop()); });
  const up = tool('up', 'Up a folder', () => go(fs.parent(area.path)));
  const modes = [['icons', 'Icons'], ['list', 'List']].map(([id, label]) => tool(id, label, () => setMode(id), { data: { mode: id } }));
  const add = tool('newFolder', 'New Folder', () => area.create('dir'), { class: 'round' });
  const empty = button('Empty', emptyTrash);
  const list = h('div', { class: 'side-scroll' }), side = h('nav', { class: 'side', 'aria-label': 'Places' }, list);
  const body = h('div', { class: 'finder' }, side, area.el);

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
    list.replaceChildren(...places().map(([label, x]) => h('button', { class: 'place' + (x === p ? ' here' : ''), data: fs.writable(x) ? { drop: x } : {}, onclick: () => go(x) }, icon(iconFor(x, fs.stat(x))), h('span', null, label))));
    if (isPhone()) { const here = list.querySelector('.here'); if (here) list.scrollLeft = here.offsetLeft - 60; }
    count();
  }
  function count() {
    const items = area.items(), n = items.length;
    empty.disabled = !n;
    win.setSub(`${n} ${n === 1 ? 'item' : 'items'}${fs.writable(area.path) ? '' : ', read-only'}`);
  }
  const win = openWindow({
    app: 'files', title: nameOf(path), width: 740, height: 460, minW: 560, minH: 300, body, args: { path, mode }, side: true,
    lead: h('span', { class: 'group cap' }, back, forth, up), tail: [empty, h('span', { class: 'group cap' }, modes), add],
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
