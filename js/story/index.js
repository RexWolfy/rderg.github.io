// SPOILERS. This folder holds a story that is hidden in the system. Play it before you read it.
// core/fs.js has to be loaded before this file, as each of them uses the other. main.js sees to that.
import { store, emit } from '../core/util.js';
import * as fs from '../core/fs.js';
import { get, calm } from '../core/settings.js';
import sealed from './words.js';

const raw = Uint8Array.from(atob(sealed.replace(/\s/g, '')), c => c.charCodeAt(0));
for (let i = 0, s = 40503; i < raw.length; i++) { s = (s * 25173 + 13849) % 65536; raw[i] ^= s >> 8; }
export const W = JSON.parse(new TextDecoder().decode(raw));

// What has happened so far. It is also held here, so the story works when the browser won't store anything.
let now = store.get('story', {});
addEventListener('storage', e => { if (e.key === 'rdergos.story') { now = store.get('story', {}); emit('story'); } });
export const is = k => now[k];
export function mark(more) { now = { ...now, ...more }; store.set('story', now); emit('story'); }
export const KEYS = ['a', 'b', 'c'];
export const all = () => KEYS.every(is);

const quietly = f => { try { f(); } catch (e) { if (!(e instanceof fs.FsError)) throw e; } };
export function save(folder, name, text) { quietly(() => { fs.mkdir(folder, true); fs.write(fs.freeName(folder, name), text); }); }
const NAMES = { a: 'The first reason.txt', b: 'The second reason.txt', c: 'The third reason.txt' };
export function found(k) {
  if (is(k)) return;
  save(fs.HOME + '/Documents/' + W.folder, NAMES[k], W.pieces[k] + '\n');
  mark({ [k]: true });
}
export const essay = () => [W.essay[0], W.essay[1], ...KEYS.map(k => W.pieces[k]), W.essay[2]];

// The five notes. True when they are heard and somebody is ready to follow them.
const NOTES = '2,4,7,5,4';
function heard() {
  if (is('up')) return false;
  if (!is('met') || !all()) { if (!is('sang')) mark({ sang: true }); return false; }
  emit('story-rise');
  return true;
}
const inBar = (song, bar) => ['tune', 'low', 'pad'].some(l => !song.parts[l].mute && [...song.bars[bar][l]].sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(n => n[1]).join().match(`(^|,)${NOTES}(,|$)`));
export const hearBar = (song, bar) => inBar(song, bar) && heard();
// Where in a song they come, counted in bars, or 0.
export const hearSong = song => song.order.findIndex(b => inBar(song, b)) + 1;
export const answer = heard;
let last = [];
export function hearKey(row) { last = [...last, row].slice(-5); return last.join() === NOTES && heard(); }

// ---- Terminal ----
const C = '\x1b[93m', D = '\x1b[2m', O = '\x1b[0m';
// Speaks one line at a time. Any key or tap hurries it along.
async function say(lines, sh, tty) {
  if (!tty) return lines.map(l => l.text ?? l).join('\n');
  let hurry = calm(), wake = () => {};
  const go = () => { hurry = true; wake(); };
  addEventListener('keydown', go); addEventListener('pointerdown', go);
  for (const [i, l] of lines.entries()) {
    const t = l.text ?? l;
    sh.io.print(t ? (l.text ? D : C) + t + O + '\n' : '\n');
    if (t && !hurry && i < lines.length - 1) await new Promise(r => { wake = r; setTimeout(r, Math.min(2100, 500 + t.length * 17)); });
  }
  removeEventListener('keydown', go); removeEventListener('pointerdown', go);
}
const aside = text => ({ text });
const errand = () => all() ? is('sang') ? [W.sang] : W.song : KEYS.map(k => is(k) ? W.got[k] : W.clue[k]);
function hint(which) {
  const left = KEYS.filter(k => !is(k)), k = is('up') ? 'give' : !left.length ? 'song' : left.find(x => W.labels[x] === which) || left[0];
  const list = W.hints[k], n = Math.min(is('hints')?.[k] || 0, list.length - 1), more = left.filter(x => x !== k);
  mark({ hints: { ...is('hints'), [k]: n + 1 } });
  return [list[n], ...(n < list.length - 1 ? [aside(W.hintMore)] : []), ...(!is('up') && more.length ? [aside(W.hintOther + more.map(x => `${W.name} hint ${W.labels[x]}`).join(', '))] : [])];
}
export const isName = name => name.toLowerCase() === W.name;
export function call({ args, sh, tty }) {
  const words = args.join(' ').toLowerCase().replace(/[.,!’']/g, '').trim();
  if (is('done')) {
    if (is('off')) mark({ off: false });
    if (words === 'lake' || words === 'essay') { emit('story-lake'); return ''; }
    if (!words || words === 'hint') return say(W.done, sh, tty);
  } else if (!is('met')) {
    if (get('theme') !== 'dark') {
      const first = !is('said');
      mark({ said: true });
      return first ? W.bright0.join('\n') : say(W.bright1, sh, tty);
    }
    mark({ said: true, met: true });
    return say([...W.meet, ...errand(), '', aside(W.meetEnd)], sh, tty);
  } else if (/^(hint|help|clue|stuck)/.test(words)) return say(hint(words.split(' ')[1]), sh, tty);
  else if (!words) return say(is('up') ? W.up : [...W.again, ...errand()], sh, tty);
  return say([Object.hasOwn(W.talk, words) ? W.talk[words] : W.mumble[words.length % W.mumble.length]], sh, tty);
}
export function who(name) {
  const row = is('done') ? W.whoNow : is('met') ? [W.name, ...W.whoLast.slice(1)] : W.whoLast;
  return [...W.who.map(r => r[0] === 'guest' ? [name, ...r.slice(1)] : r), row].map(([a, b, c]) => a.padEnd(11) + b.padEnd(19) + c).join('\n') + '\n\n' + (is('done') ? W.whoEndNow : W.whoEnd);
}
export const ps = () => (is('done') ? W.psNow : W.ps).join('\n');
export const fan = () => is('up') ? W.fanNow : W.fan;
export const aboutFan = () => is('up') ? W.aboutFanNow : W.aboutFan;

export const systemFiles = () => ({ Logs: { 'fan.log': W.sys.Logs['fan.log'] + (is('up') ? W.logEnd : '') }, old: W.sys.old });

// Everything that is different once it's over.
export function finish() {
  if (is('done')) return;
  const swap = (path, [a, b]) => quietly(() => { const p = fs.HOME + '/Documents/' + path; if (fs.exists(p) && !fs.isDir(p) && fs.read(p).includes(a)) fs.write(p, fs.read(p).replace(a, b)); });
  swap('A short history.txt', W.hist);
  swap('Things to fix.txt', W.todo);
  save(fs.DESKTOP, W.letter, W.letterText);
  save(fs.HOME + '/Music', W.tuneFile, W.tune);
  mark({ up: true, given: true, done: true });
}
