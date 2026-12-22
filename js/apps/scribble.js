import { h } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, windowsOf } from '../core/wm.js';
import { openPath } from '../core/fileview.js';
import { documentFor } from '../core/save.js';

function open({ path = null } = {}) {
  const already = path && windowsOf('scribble').find(w => w.args.path === path);
  if (already) { already.focus(); return already; }
  if (path && !fs.exists(path)) path = null;
  let big = 1, mono = false;
  const area = h('textarea', { class: 'page', 'aria-label': 'Text', spellcheck: false, readOnly: !!path && !fs.writable(path) });
  area.value = path ? fs.read(path) : '';
  const count = () => { const n = (area.value.match(/\S+/g) || []).length; win.setSub(`${n} ${n === 1 ? 'word' : 'words'}${area.readOnly ? ', read-only' : ''}`); };
  const look = () => { area.style.fontSize = big + 'rem'; area.classList.toggle('mono', mono); };
  const mark = () => { doc.mark(area.value !== (doc.saved ?? '')); count(); };
  area.addEventListener('input', mark);

  const win = openWindow({
    app: 'scribble', title: path ? fs.base(path) : 'Untitled', width: 520, height: 440, minW: 240, args: { path },
    body: h('div', { class: 'scribble' }, area),
    menus: () => [
      { title: 'File', items: [{ label: 'New', action: () => open({}) }, { label: 'Open…', action: () => openPath(fs.HOME + '/Documents') }, '-', { label: 'Save', key: 'Ctrl S', disabled: area.readOnly, action: () => doc.save() }, { label: 'Save As…', action: () => doc.saveAs() }] },
      { title: 'Edit', items: [{ label: 'Undo', disabled: area.readOnly, action: () => { area.focus(); document.execCommand('undo'); } }, { label: 'Select All', action: () => { area.focus(); area.select(); } }] },
      { title: 'Format', items: [{ label: 'Typewriter Font', checked: mono, action: () => { mono = !mono; look(); } }, '-', { label: 'Bigger', disabled: big >= 2.2, action: () => { big += .2; look(); } }, { label: 'Smaller', disabled: big <= .85, action: () => { big -= .2; look(); } }] }],
  });
  win.focusTarget = () => area;
  win.setIcon('text');
  const doc = documentFor({
    win, path, art: 'scribble', folder: 'Documents', untitled: 'Untitled.txt', make: () => area.value,
    loaded: t => { area.value = t; count(); }, onsave: () => { area.readOnly = false; count(); },
  });
  win.onclose = doc.off;
  mark();
  area.setSelectionRange(0, 0);
  if (!matchMedia('(pointer: coarse)').matches) area.focus();
  area.scrollTop = 0;
  return win;
}
register({ id: 'scribble', name: 'Scribble', icon: 'scribble', open });
