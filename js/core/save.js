// Saving a document: where to put it, and what to do with changes when a window closes.
// Scribble, Dabble and Ditty all use this.
import { h, on } from './util.js';
import * as fs from './fs.js';
import { dialog, select, confirmBox } from './ui.js';
import { attempt } from './fileview.js';
import { front } from './wm.js';

// Every folder you can save into, indented by depth.
function folders(path = fs.HOME, depth = 0, out = []) {
  out.push([path, '\u2003'.repeat(depth) + (path === fs.HOME ? 'My Files' : fs.base(path))]);
  for (const i of fs.list(path)) if (i.node.dir && !i.name.startsWith('.')) folders(i.path, depth + 1, out);
  return out;
}

// o: { win, path, art, folder, untitled, ending, make() -> text, loaded(text), locked }
// Gives back { path, saved, dirty(), save(), saveAs(), mark() }.
export function documentFor(o) {
  const { win } = o;
  const doc = {
    path: o.path || null, saved: o.path ? fs.read(o.path) : null, changed: false,
    mark(changed = true) { doc.changed = changed; win.setDirty(changed); },
    async saveAs() {
      let folder = doc.path && fs.writable(doc.path) ? fs.parent(doc.path) : fs.HOME + '/' + o.folder;
      if (!fs.isDir(folder)) folder = fs.HOME;
      let name = await dialog({
        title: 'Save as', art: o.art, sound: false, input: doc.path ? fs.base(doc.path) : fs.base(fs.freeName(folder, o.untitled)),
        body: h('label', { class: 'where' }, 'In ', select('Folder', folder, folders(), v => { folder = v; })),
        buttons: [{ label: 'Cancel', value: false }, { label: 'Save', value: true }],
      });
      name = name?.trim();
      if (!name) return false;
      if (name.includes('/')) { await dialog({ title: 'Names can’t contain a slash' }); return false; }
      if (o.ending && !name.toLowerCase().endsWith(o.ending)) name += o.ending;
      const to = fs.join(folder, name);
      if (to !== doc.path && fs.exists(to) && !(await confirmBox(`Replace “${name}”?`, 'There is already a file with that name here.', 'Replace'))) return false;
      return put(to);
    },
    save: () => doc.path && fs.writable(doc.path) ? put(doc.path) : doc.saveAs(),
  };
  function put(to) {
    const text = o.make(), before = [doc.path, doc.saved];
    // Set first, so the change event knows it is ours.
    doc.path = to; doc.saved = text;
    if (!attempt(() => { fs.write(to, text); return true; })) { [doc.path, doc.saved] = before; return false; }
    win.args.path = to;
    win.setTitle(fs.base(to));
    doc.mark(false);
    o.onsave?.();
    return true;
  }
  win.beforeClose = async () => {
    if (!(o.isDirty ? o.isDirty() : doc.changed)) return true;
    const a = await dialog({ title: `Save changes to “${win.title}”?`, text: 'If you don’t, they are lost.', art: o.art, buttons: [{ label: 'Don’t Save', value: 'no' }, { label: 'Cancel', value: null }, { label: 'Save', value: 'yes' }] });
    return a === 'no' || (a === 'yes' && doc.save());
  };
  // Something else changed the file, such as Terminal.
  const unwatch = on('fs', () => {
    if (!doc.path) return;
    const n = fs.stat(doc.path);
    if (!n || n.dir) { doc.path = doc.saved = null; win.args.path = null; doc.mark(); o.lost?.(); return; }
    if (n.text !== doc.saved && !doc.changed) { doc.saved = n.text; o.loaded?.(n.text); }
  });
  const keys = e => { if (front() === win && !document.querySelector('.dialog-shade, .menu') && (e.metaKey || e.ctrlKey) && !e.altKey && e.code === 'KeyS') { e.preventDefault(); e.shiftKey ? doc.saveAs() : doc.save(); } };
  addEventListener('keydown', keys);
  doc.off = () => { unwatch(); removeEventListener('keydown', keys); };
  return doc;
}
