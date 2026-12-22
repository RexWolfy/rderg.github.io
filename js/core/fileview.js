// Icons for files: selecting, opening, renaming, dragging. Used by the desktop and by Files.
import { h, on, emit, onContext, isPhone, bytes } from './util.js';
import * as fs from './fs.js';
import { get, set } from './settings.js';
import { icon, iconFor } from './icons.js';
import { launch, apps } from './wm.js';
import { popup, dialog, complain, confirmBox } from './ui.js';
import { play } from './sound.js';

export function openPath(path) {
  const n = fs.stat(path);
  if (!n) return dialog({ title: 'That file is gone', text: path });
  if (n.app) return launch(n.app);
  if (n.dir) return launch('files', { path });
  return launch({ picture: 'dabble', tune: 'ditty' }[fs.kind(path, n)] || 'scribble', { path });
}
export const attempt = fn => { try { return fn(); } catch (e) { if (!(e instanceof fs.FsError)) throw e; complain(e); return undefined; } };
export const showName = item => item.node.app ? item.name.replace(/\.app$/, '') : item.name;

export async function emptyTrash() {
  if (!fs.list(fs.TRASH).length) return;
  if (await confirmBox('Empty the Trash?', 'Everything in it will be deleted. You can’t undo this.', 'Empty Trash', 'trashfull')) { fs.emptyTrash(); play('empty'); }
}
export function toTrash(paths) {
  attempt(() => {
    for (const p of paths) if (fs.fixed(p)) fs.move(p, fs.TRASH + '/x'); // raises the right message
    paths.forEach(p => fs.trash(p));
    play('trash');
  });
}
export function moveInto(paths, folder) {
  attempt(() => {
    for (const p of paths) if (fs.parent(p) !== folder && p !== folder) fs.move(p, fs.freeName(folder, fs.base(p)));
  });
}

let clip = { paths: [], cut: false };
export const canPaste = () => clip.paths.some(fs.exists);
export function paste(folder) {
  attempt(() => {
    for (const p of clip.paths.filter(fs.exists)) {
      const to = fs.freeName(folder, fs.base(p));
      clip.cut ? fs.move(p, to) : fs.copy(p, to);
    }
    if (clip.cut) clip = { paths: [], cut: false };
  });
}
export function info(path) {
  const n = fs.stat(path);
  const kind = n.app ? 'Application' : n.dir ? 'Folder' : { picture: 'Picture', tune: 'Tune' }[fs.kind(path, n)] || 'Text file';
  const rows = [['Kind', kind], ['Where', fs.nice(fs.parent(path))], ['Size', bytes(fs.size(path))], ['Changed', new Date(n.time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })],
    ['You can', fs.writable(path) ? 'Read and change it' : 'Only read it'], n.from && ['Came from', fs.nice(fs.parent(n.from))]].filter(Boolean);
  dialog({ title: fs.base(path), art: iconFor(path, n), sound: false, body: h('dl', { class: 'info' }, rows.map(([a, b]) => [h('dt', null, a), h('dd', null, b)])) });
}

export class FileArea {
  // o: { path, mode: 'icons' | 'list' | 'desktop', extra: () => items shown before the files, openFolder }
  constructor(o) {
    Object.assign(this, o);
    this.picked = new Set();
    this.el = h('div', { class: 'files ' + this.mode, role: 'listbox', 'aria-multiselectable': 'true', 'aria-label': 'Files', data: { drop: this.path } });
    this.el.addEventListener('click', e => this.click(e));
    this.el.addEventListener('dblclick', e => { const p = this.at(e); if (p && !get('singleClick') && !this.wasTouch) this.open(p); });
    this.el.addEventListener('keydown', e => this.key(e));
    this.el.addEventListener('pointerdown', e => { this.wasTouch = e.pointerType === 'touch'; this.press(e); });
    onContext(this.el, e => this.context(e));
    this.off = [on('fs', () => { if (!this.renaming) this.render(); }), on('setting', k => { if (k === 'showHidden') this.render(); })];
    this.render();
  }
  destroy() { this.off.forEach(f => f()); }
  go(path) { this.path = path; this.picked.clear(); this.el.dataset.drop = path; this.render(); this.el.scrollTop = 0; }
  setMode(m) { this.mode = m; this.render(); }
  items() {
    if (!fs.isDir(this.path)) return [];
    return [...(this.extra?.() || []), ...fs.list(this.path).filter(i => get('showHidden') || !i.name.startsWith('.') || fs.inTrash(i.path))];
  }
  render() {
    const had = this.el.contains(document.activeElement);
    const items = this.items();
    this.el.className = 'files ' + this.mode;
    this.picked.forEach(p => { if (!items.some(i => i.path === p)) this.picked.delete(p); });
    const head = this.mode === 'list' && h('div', { class: 'list-head' }, h('span', null, 'Name'), h('span', null, 'Changed'), h('span', null, 'Size'));
    this.el.replaceChildren(...[head, ...items.map(i => this.item(i)), !items.length && this.mode !== 'desktop' && h('p', { class: 'nothing' }, this.path === fs.TRASH ? 'The Trash is empty.' : 'Nothing in here yet.')].filter(Boolean));
    this.mark();
    this.arrange?.();
    if (had) this.focusItem([...this.picked][0]);
    this.onrender?.(items);
  }
  item(i) {
    const extra = this.mode === 'list' ? [h('span', { class: 'when' }, new Date(i.node.time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })), h('span', { class: 'size' }, i.node.dir ? '–' : bytes(fs.size(i.path)))] : [];
    const el = h('div', { class: 'file', role: 'option', tabIndex: 0, data: { path: i.path } },
      h('span', { class: 'pic' }, icon(iconFor(i.path, i.node))), h('span', { class: 'name' }, h('span', null, i.label || showName(i))), extra);
    if (i.node.dir && !fs.inTrash(i.path)) el.dataset.drop = i.path;
    return el;
  }
  els() { return [...this.el.querySelectorAll('.file')]; }
  elOf(p) { return this.els().find(e => e.dataset.path === p); }
  at(e) { return e.target.closest('.file')?.dataset.path; }
  mark() { this.els().forEach(e => { const s = this.picked.has(e.dataset.path); e.classList.toggle('picked', s); e.setAttribute('aria-selected', String(s)); }); }
  pick(...paths) { this.picked = new Set(paths); this.mark(); }
  focusItem(p) { (this.elOf(p) || this.els()[0])?.focus({ preventScroll: true }); }
  open(p) {
    const n = fs.stat(p);
    if (fs.inTrash(p)) return this.context({ clientX: innerWidth / 2, clientY: innerHeight / 2, target: this.elOf(p) });
    if (n?.dir && this.openFolder) return this.openFolder(p);
    openPath(p);
  }
  click(e) {
    if (e.target.closest('input') || this.dragged) return;
    const p = this.at(e);
    if (!p) return this.pick();
    if (this.wasTouch || isPhone() || (get('singleClick') && !e.metaKey && !e.ctrlKey && !e.shiftKey)) { this.pick(p); return this.open(p); }
    if (e.metaKey || e.ctrlKey) { this.picked.has(p) ? this.picked.delete(p) : this.picked.add(p); this.mark(); }
    else if (e.shiftKey && this.picked.size) {
      const all = this.els().map(x => x.dataset.path), a = all.indexOf([...this.picked][0]), b = all.indexOf(p);
      const first = all[a];
      this.pick(first, ...all.slice(Math.min(a, b), Math.max(a, b) + 1));
    } else this.pick(p);
  }
  key(e) {
    if (e.target.tagName === 'INPUT') return;
    const els = this.els(), i = els.indexOf(document.activeElement), p = document.activeElement?.dataset?.path;
    const cmd = e.metaKey || e.ctrlKey;
    if (e.key === 'Enter' && p) this.open(p);
    else if (e.key === ' ' && p) this.pick(p);
    else if (e.key === 'F2' && p) this.rename(p);
    else if ((e.key === 'Delete' || e.key === 'Backspace') && this.picked.size) { if (!fs.inTrash([...this.picked][0])) toTrash([...this.picked]); }
    else if (cmd && e.key === 'a') this.pick(...els.map(x => x.dataset.path));
    else if (cmd && e.key === 'c' && this.picked.size) clip = { paths: [...this.picked], cut: false };
    else if (cmd && e.key === 'x' && this.picked.size) clip = { paths: [...this.picked], cut: true };
    else if (cmd && e.key === 'v' && canPaste()) paste(this.path);
    else if (e.key.startsWith('Arrow') && els.length) {
      const a = (els[i] || els[0]).getBoundingClientRect(), cx = a.x + a.width / 2, cy = a.y + a.height / 2;
      const [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      let best = i < 0 ? els[0] : null, score = 1e9;
      if (i >= 0) for (const x of els) {
        const r = x.getBoundingClientRect(), ox = r.x + r.width / 2 - cx, oy = r.y + r.height / 2 - cy;
        const along = ox * dx + oy * dy, off = Math.abs(ox * dy) + Math.abs(oy * dx);
        if (along > 4 && along + off * 3 < score) { score = along + off * 3; best = x; }
      }
      if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); this.pick(best.dataset.path); }
    } else if (e.key.length === 1 && !cmd && e.key !== ' ') {
      const hit = els.find(x => x.querySelector('.name').textContent.toLowerCase().startsWith(e.key.toLowerCase()));
      if (!hit) return;
      hit.focus();
      this.pick(hit.dataset.path);
    } else return;
    e.preventDefault();
  }
  rename(p) {
    const el = this.elOf(p), label = el?.querySelector('.name');
    if (!el || fs.fixed(p)) return complain(new Error('That name can’t be changed'));
    this.renaming = true;
    const old = fs.base(p);
    const input = h('input', { class: 'rename', value: old, 'aria-label': 'New name', spellcheck: false });
    let done = false;
    const finish = ok => {
      if (done) return;
      done = true;
      this.renaming = false;
      const name = input.value.trim();
      if (ok && name && name !== old) attempt(() => {
        if (name.includes('/') || name === '.' || name === '..') throw new fs.FsError('Names can’t contain a slash');
        const to = fs.join(fs.parent(p), name);
        if (fs.exists(to)) throw new fs.FsError('There is already something called “' + name + '”');
        fs.move(p, to);
        const pos = get('iconPos');
        if (pos[p]) set('iconPos', { ...pos, [to]: pos[p] });
        this.picked = new Set([to]);
      });
      this.render();
    };
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); finish(e.key === 'Enter'); } });
    input.addEventListener('blur', () => finish(true));
    label.replaceChildren(input);
    input.focus();
    const dot = old.lastIndexOf('.');
    input.setSelectionRange(0, dot > 0 ? dot : old.length);
  }
  create(kind) {
    const p = fs.freeName(this.path, kind === 'dir' ? 'New folder' : 'New note.txt');
    attempt(() => { kind === 'dir' ? fs.mkdir(p) : fs.write(p, ''); this.pick(p); this.elOf(p)?.scrollIntoView({ block: 'nearest' }); this.rename(p); });
  }
  itemMenu() {
    const all = [...this.picked], p = all[0], one = all.length === 1, n = fs.stat(p);
    if (!n) return [];
    if (fs.inTrash(p)) return [
      { label: 'Put Back', action: () => all.forEach(x => attempt(() => fs.putBack(x))) },
      { label: 'Delete Forever…', action: async () => { if (await confirmBox(one ? `Delete “${fs.base(p)}”?` : `Delete ${all.length} things?`, 'You can’t undo this.', 'Delete', 'trashfull')) { all.forEach(x => fs.remove(x)); play('empty'); } } },
      '-', { label: 'Get Info', disabled: !one, action: () => info(p) }];
    const locked = all.some(fs.fixed);
    return [
      { label: 'Open', action: () => all.forEach(x => this.open(x)) }, '-',
      { label: 'Get Info', disabled: !one, action: () => info(p) },
      { label: 'Rename', disabled: !one || locked, action: () => this.rename(p) },
      { label: 'Duplicate', disabled: !!n.app || !fs.writable(fs.parent(p)) || locked, action: () => all.forEach(x => attempt(() => fs.copy(x, fs.freeName(fs.parent(x), fs.base(x))))) }, '-',
      { label: 'Cut', disabled: locked, action: () => { clip = { paths: all, cut: true }; } },
      { label: 'Copy', action: () => { clip = { paths: all, cut: false }; } }, '-',
      { label: 'Move to Trash', disabled: locked, action: () => toTrash(all) }];
  }
  areaMenu() {
    if (this.path === fs.TRASH) return [{ label: 'Empty Trash…', disabled: !fs.list(fs.TRASH).length, action: emptyTrash }];
    const w = fs.writable(this.path);
    return [
      { label: 'New Folder', disabled: !w, action: () => this.create('dir') },
      { label: 'New Note', disabled: !w, action: () => this.create('file') },
      { label: 'Paste', disabled: !w || !canPaste(), action: () => paste(this.path) }, ...(this.moreMenu?.() || [])];
  }
  context(e) {
    const p = e.target?.closest?.('.file')?.dataset.path;
    if (p && !this.picked.has(p)) this.pick(p);
    if (!p) this.pick();
    popup(p ? this.itemMenu() : this.areaMenu(), e.clientX, e.clientY, { title: p ? (this.picked.size > 1 ? this.picked.size + ' things' : fs.base(p)) : null });
  }
  // Mouse and pen dragging. Fingers scroll, and use the menu instead.
  press(e) {
    if (e.button || e.pointerType === 'touch' || isPhone() || e.target.closest('input')) return;
    const p = this.at(e), x0 = e.clientX, y0 = e.clientY;
    if (!p) return this.lasso(e);
    let ghost, over, paths;
    this.dragged = false;
    const r0 = this.elOf(p).getBoundingClientRect();
    const move = ev => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
        if (!this.picked.has(p)) this.pick(p);
        paths = [...this.picked];
        ghost = h('div', { class: 'ghost' }, icon(iconFor(p, fs.stat(p))), paths.length > 1 && h('b', null, String(paths.length)));
        document.body.append(ghost);
        this.dragged = true;
      }
      ghost.style.transform = `translate(${ev.clientX - 28}px, ${ev.clientY - 28}px)`;
      const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-drop]');
      const ok = t && !paths.includes(t.dataset.drop) ? t : null;
      if (ok !== over) { over?.classList.remove('drop-over'); over = ok; if (over && over !== this.el) over.classList.add('drop-over'); }
    };
    const stop = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', stop);
      removeEventListener('keydown', esc, true);
      over?.classList.remove('drop-over');
      ghost?.remove();
      setTimeout(() => { this.dragged = false; });
    };
    const esc = ev => { if (ev.key === 'Escape') { over = null; stop(); } };
    const up = ev => {
      const t = over;
      stop();
      if (!ghost || !t) return;
      if (t.dataset.drop === fs.TRASH) { const live = paths.filter(x => !fs.inTrash(x)); if (live.length) toTrash(live); }
      else if (t === this.el) this.reposition?.(paths, ev.clientX - x0, ev.clientY - y0, p, r0);
      else moveInto(paths, t.dataset.drop);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', stop);
    addEventListener('keydown', esc, true);
  }
  // Drag across empty space to select several things.
  lasso(e) {
    if (e.target.closest('.list-head')) return;
    const x0 = e.clientX, y0 = e.clientY, keep = e.shiftKey || e.metaKey || e.ctrlKey ? [...this.picked] : [];
    const edge = this.el.getBoundingClientRect();
    if (x0 > edge.left + this.el.clientWidth) return; // the scroll bar
    let box;
    const move = ev => {
      if (!box) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; box = h('div', { class: 'lasso' }); document.body.append(box); this.dragged = true; }
      const x = Math.max(edge.left, Math.min(x0, ev.clientX)), y = Math.max(edge.top, Math.min(y0, ev.clientY));
      const X = Math.min(edge.right, Math.max(x0, ev.clientX)), Y = Math.min(edge.bottom, Math.max(y0, ev.clientY));
      Object.assign(box.style, { left: x + 'px', top: y + 'px', width: X - x + 'px', height: Y - y + 'px' });
      this.pick(...keep, ...this.els().filter(f => { const r = f.getBoundingClientRect(); return r.left < X && r.right > x && r.top < Y && r.bottom > y; }).map(f => f.dataset.path));
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); box?.remove(); setTimeout(() => { this.dragged = false; }); };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }
}
