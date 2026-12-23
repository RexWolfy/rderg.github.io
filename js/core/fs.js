// The one file system. Files, the desktop, Scribble and Terminal all use it.
// /Applications and /System are rebuilt on every start; /Users and /tmp are kept.
import { store, emit } from './util.js';
import { homeSeed, moreHome, systemSeed, neighbours, tmpSeed, folder, Leaf } from './seed.js';

export const HOME = '/Users/guest';
export const DESKTOP = HOME + '/Desktop';
export const TRASH = HOME + '/.Trash';

export class FsError extends Error {}
const fail = (path, why) => { throw new FsError(`${path}: ${why}`); };

const now = () => Date.now();
const dir = (time = now()) => ({ dir: true, time, kids: new Map() });
const file = (text = '', time = now(), extra) => ({ dir: false, time, text, ...extra });

// A seed is a plain object: strings and Leaf are files, other objects are folders. `ours` stays until somebody changes the file.
const SEED_TIME = new Date(2026, 10, 23, 21, 4).getTime();
const sprout = v => v instanceof Leaf ? file(v.text, v.time, { ours: true, ...(v.from && { from: v.from }) }) : file(v.app ? '' : v, SEED_TIME, v.app ? { app: v.app } : { ours: true });
function plant(seed) {
  const d = dir(0);
  for (const [name, v] of Object.entries(seed)) d.kids.set(name, folder(v) ? plant(v) : sprout(v));
  d.time = Math.max(...[...d.kids.values()].map(n => n.time), 0) || SEED_TIME;
  return d;
}
// Adds files to a disk that somebody already uses. Nothing that is there is touched.
function graft(d, seed) {
  for (const [name, v] of Object.entries(seed)) {
    const old = d.kids.get(name);
    if (!old) d.kids.set(name, folder(v) ? plant(v) : sprout(v));
    else if (old.dir && folder(v)) graft(old, v);
  }
}
const PLANTED = 2; // goes up when moreHome() gets files that people with a disk should be given
const pack = n => n.dir
  ? { d: [...n.kids].map(([k, v]) => [k, pack(v)]), t: n.time, f: n.from }
  : { x: n.text, t: n.time, f: n.from, a: n.app, o: n.ours ? 1 : undefined };
const unpack = p => {
  const n = p.d ? { dir: true, time: p.t, kids: new Map(p.d.map(([k, v]) => [k, unpack(v)])) } : file(p.x || '', p.t);
  if (p.f) n.from = p.f;
  if (p.a) n.app = p.a;
  if (p.o) n.ours = true;
  return n;
};

const root = dir(SEED_TIME);
function load() {
  root.kids.clear();
  for (const [name, node] of plant(systemSeed()).kids) root.kids.set(name, node);
  let users, tmp;
  const saved = store.get('disk', null);
  try { if (saved) { users = unpack(saved.users); tmp = unpack(saved.tmp); } } catch { users = null; }
  // Everybody else's folder is read-only, so only the guest's is kept.
  root.kids.set('Users', plant({ guest: users ? {} : homeSeed(), ...neighbours() }));
  if (users?.kids.get('guest')?.dir) root.kids.get('Users').kids.set('guest', users.kids.get('guest'));
  root.kids.set('tmp', tmp || plant(tmpSeed()));
  return !!users;
}
const save = () => {
  const users = root.kids.get('Users');
  return store.set('disk', { users: pack({ ...users, kids: new Map([['guest', users.kids.get('guest')]]) }), tmp: pack(root.kids.get('tmp')) });
};
const used = load();
if (store.get('planted', 1) < PLANTED) {
  if (used) { graft(stat(HOME), moreHome()); save(); }
  store.set('planted', PLANTED);
}

let warned = false;
function changed() {
  const ok = save();
  if (!ok && !warned) { warned = true; emit('disk-full'); }
  if (ok) warned = false;
  emit('fs');
}
// Another tab changed the disk: read it again so the two don't fight.
addEventListener('storage', e => { if (e.key === 'rdergos.disk' && e.newValue) { load(); emit('fs'); } });

export function resolve(path, cwd = '/') {
  if (path === '~' || path.startsWith('~/')) path = HOME + path.slice(1);
  if (!path.startsWith('/')) path = cwd + '/' + path;
  const out = [];
  for (const part of path.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop(); else out.push(part);
  }
  return '/' + out.join('/');
}
export const base = p => p.slice(p.lastIndexOf('/') + 1) || '/';
export const parent = p => p.slice(0, p.lastIndexOf('/')) || '/';
export const join = (a, b) => (a === '/' ? '' : a) + '/' + b;

export function stat(path) {
  let n = root;
  for (const part of path.split('/')) {
    if (!part) continue;
    if (!n.dir) return null;
    n = n.kids.get(part);
    if (!n) return null;
  }
  return n;
}
export const exists = p => !!stat(p);
export const isDir = p => !!stat(p)?.dir;
const inside = (p, d) => p === d || p.startsWith(d + '/');
export const writable = p => inside(p, HOME) || inside(p, '/tmp');
// These folders hold the system together, so they can't be moved or removed.
const FIXED = [HOME, '/tmp', DESKTOP, TRASH, HOME + '/Documents'];
export const fixed = p => !writable(p) || FIXED.includes(p);

const need = p => stat(p) || fail(p, 'No such file or directory');
const needWritable = p => writable(p) || fail(p, 'Read-only file system');
function parentOf(p) {
  const d = need(parent(p));
  if (!d.dir) fail(parent(p), 'Not a directory');
  needWritable(p);
  if (!base(p) || base(p) === '/') fail(p, 'Invalid name');
  if (base(p).length > 120) fail(p, 'Name too long');
  return d;
}

export function list(path) {
  const n = need(path);
  if (!n.dir) fail(path, 'Not a directory');
  return [...n.kids].map(([name, node]) => ({ name, path: join(path, name), node }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base', numeric: true }));
}
export function read(path) {
  const n = need(path);
  if (n.dir) fail(path, 'Is a directory');
  if (n.app) fail(path, 'Is an application');
  return n.text;
}
export function write(path, text, append = false) {
  const n = stat(path);
  if (n?.dir) fail(path, 'Is a directory');
  const d = parentOf(path);
  if (n) { n.text = append ? n.text + text : text; n.time = now(); delete n.app; delete n.ours; }
  else d.kids.set(base(path), file(text));
  changed();
}
export function touch(path) {
  const n = stat(path);
  if (!n) return write(path, '');
  needWritable(path);
  n.time = now();
  changed();
}
export function mkdir(path, deep = false) {
  if (stat(path)) { if (deep && isDir(path)) return; fail(path, 'File exists'); }
  if (deep && !stat(parent(path))) mkdir(parent(path), true);
  parentOf(path).kids.set(base(path), dir());
  changed();
}
export function remove(path) {
  need(path);
  if (fixed(path)) fail(path, writable(path) ? 'Needed by the system' : 'Read-only file system');
  stat(parent(path)).kids.delete(base(path));
  changed();
}
export function move(from, to) {
  const n = need(from);
  if (from === to) return;
  if (fixed(from)) fail(from, writable(from) ? 'Needed by the system' : 'Read-only file system');
  if (inside(to, from)) fail(to, 'Can’t put a folder inside itself');
  const d = parentOf(to), old = stat(to);
  if (old && (fixed(to) || old.dir)) fail(to, 'File exists');
  if (old && n.dir) fail(to, 'Not a directory');
  stat(parent(from)).kids.delete(base(from));
  if (!inside(to, TRASH)) delete n.from;
  d.kids.set(base(to), n);
  changed();
}
export function copy(from, to) {
  const n = need(from);
  if (from === to) fail(to, 'Source and destination are the same');
  if (n.dir && inside(to, from)) fail(to, 'Can’t put a folder inside itself');
  const d = parentOf(to), old = stat(to);
  if (old && (old.dir || n.dir)) fail(to, 'File exists');
  const c = unpack(pack(n));
  delete c.from;
  c.time = now();
  d.kids.set(base(to), c);
  changed();
}
// "Notes.txt" becomes "Notes 2.txt" when the name is taken.
export function freeName(folder, name) {
  if (!exists(join(folder, name))) return join(folder, name);
  const dot = name.lastIndexOf('.');
  const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
  for (let i = 2; ; i++) {
    const p = join(folder, `${stem} ${i}${ext}`);
    if (!exists(p)) return p;
  }
}
export function trash(path) {
  const n = need(path);
  const to = freeName(TRASH, base(path));
  move(path, to);
  n.from = path;
  changed();
  return to;
}
export function putBack(path) {
  const n = need(path);
  const wanted = n.from || join(DESKTOP, base(path));
  const folder = isDir(parent(wanted)) && writable(wanted) ? parent(wanted) : DESKTOP;
  const to = freeName(folder, base(wanted));
  move(path, to);
  return to;
}
export function emptyTrash() { stat(TRASH).kids.clear(); changed(); }
export const inTrash = p => p.startsWith(TRASH + '/');

const measure = new TextEncoder();
export function size(path, node = need(path)) {
  if (!node.dir) return measure.encode(node.text).length;
  let n = 0;
  for (const k of node.kids.values()) n += size('', k);
  return n;
}
// Pictures are stored as data addresses, and tunes by their ending.
export const kind = (path, node = stat(path)) => !node || node.dir || node.app ? null : node.text.startsWith('data:image/') ? 'picture' : /\.tune$/i.test(path) ? 'tune' : 'text';
export const nice = p => p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p;
