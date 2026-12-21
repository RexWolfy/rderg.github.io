import { h, on } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, windowsOf } from '../core/wm.js';
import { dialog, select, confirmBox } from '../core/ui.js';
import { attempt, openPath } from '../core/fileview.js';

// Lists every folder you can save into, indented by depth.
function folders(path = fs.HOME, depth = 0, out = []) {
  out.push([path, '\u2003'.repeat(depth) + (path === fs.HOME ? 'My Files' : fs.base(path))]);
  for (const i of fs.list(path)) if (i.node.dir && !i.name.startsWith('.')) folders(i.path, depth + 1, out);
  return out;
}

function open({ path = null } = {}) {
  const already = path && windowsOf('scribble').find(w => w.args.path === path);
  if (already) { already.focus(); return already; }
  if (path && !fs.exists(path)) path = null;
  let saved = path ? fs.read(path) : '';
  let big = 1, mono = false;
  const area = h('textarea', { class: 'page', 'aria-label': 'Text', spellcheck: false, readOnly: !!path && !fs.writable(path) });
  area.value = saved;
  const foot = h('footer', { class: 'foot' });
  const count = () => { const n = (area.value.match(/\S+/g) || []).length; foot.textContent = `${n} ${n === 1 ? 'word' : 'words'}${area.readOnly ? ', read-only' : ''}`; };
  const look = () => { area.style.fontSize = big + 'rem'; area.classList.toggle('mono', mono); };
  const mark = () => { win.setDirty(area.value !== saved); count(); };
  area.addEventListener('input', mark);

  async function saveAs() {
    let folder = path && fs.writable(path) ? fs.parent(path) : fs.HOME + '/Documents';
    if (!fs.isDir(folder)) folder = fs.HOME;
    const name = await dialog({
      title: 'Save as', art: 'scribble', sound: false, input: path ? fs.base(path) : 'Untitled.txt',
      body: h('label', { class: 'where' }, 'In ', select('Folder', folder, folders(), v => { folder = v; })),
      buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true }],
    });
    if (!name?.trim()) return false;
    if (name.includes('/')) { await dialog({ title: 'Names can’t contain a slash' }); return false; }
    const to = fs.join(folder, name.trim());
    if (to !== path && fs.exists(to) && !(await confirmBox(`Replace “${name.trim()}”?`, 'There is already a file with that name here.', 'Replace'))) return false;
    return put(to);
  }
  function put(to) {
    const text = area.value;
    const before = path;
    path = to; // set first, so the change event below knows it is ours
    saved = text;
    const ok = attempt(() => { fs.write(to, text); return true; });
    if (!ok) { path = before; saved = null; mark(); return false; }
    area.readOnly = false;
    win.args.path = path;
    win.setTitle(fs.base(path));
    mark();
    return true;
  }
  const save = () => path && !area.readOnly ? put(path) : saveAs();

  const win = openWindow({
    app: 'scribble', title: path ? fs.base(path) : 'Untitled', width: 520, height: 440, minW: 240, args: { path },
    body: h('div', { class: 'scribble' }, area, foot),
    menus: () => [
      { title: 'File', items: [{ label: 'New', action: () => open({}) }, { label: 'Open…', action: () => openPath(fs.HOME + '/Documents') }, '-', { label: 'Save', key: 'Ctrl S', disabled: area.readOnly, action: save }, { label: 'Save As…', action: saveAs }] },
      { title: 'Edit', items: [{ label: 'Undo', disabled: area.readOnly, action: () => { area.focus(); document.execCommand('undo'); } }, { label: 'Select All', action: () => { area.focus(); area.select(); } }] },
      { title: 'Format', items: [{ label: 'Typewriter Font', checked: mono, action: () => { mono = !mono; look(); } }, '-', { label: 'Bigger', disabled: big >= 2.2, action: () => { big += .2; look(); } }, { label: 'Smaller', disabled: big <= .85, action: () => { big -= .2; look(); } }] }],
  });
  win.focusTarget = () => area;
  win.setIcon('text');
  win.el.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.code === 'KeyS') { e.preventDefault(); save(); } });
  win.beforeClose = async () => {
    if (area.value === saved || (!path && !area.value)) return true;
    const a = await dialog({ title: `Save changes to “${win.title}”?`, text: 'If you don’t, they are lost.', art: 'scribble', buttons: [{ label: 'Don’t Save', value: 'no' }, { label: 'Cancel', value: null }, { label: 'Save', value: 'yes' }] });
    return a === 'no' || (a === 'yes' && save());
  };
  // Something else changed the file, such as Terminal.
  const off = on('fs', () => {
    if (!path) return;
    const n = fs.stat(path);
    if (!n || n.dir) { path = null; saved = null; win.args.path = null; mark(); return; }
    if (n.text !== saved && area.value === saved) { area.value = saved = n.text; count(); }
  });
  win.onclose = off;
  mark();
  area.setSelectionRange(0, 0);
  if (!matchMedia('(pointer: coarse)').matches) area.focus();
  area.scrollTop = 0;
  return win;
}
register({ id: 'scribble', name: 'Scribble', icon: 'scribble', open });
