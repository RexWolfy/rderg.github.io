// The command language behind Terminal. It knows nothing about the screen:
// commands get arguments and input text, and give back output text.
import * as fs from './fs.js';
import { get, set, ACCENTS } from './settings.js';
import { WALLPAPERS } from './wallpaper.js';
import { bytes, store } from './util.js';
import { apps, launch, windows } from './wm.js';
import { SITES, siteAt, address, urlOf, search } from '../sites/index.js';
import { pageText } from '../sites/text.js';
import { GAMES } from '../games/index.js';
import { Player, tickOf } from '../ditty/synth.js';
import { read as readTune, SONGS } from '../ditty/songs.js';
import { audio } from './sound.js';
import { bank, count } from '../casino/bank.js';
import * as story from '../story/index.js';
import { DUCK, FORTUNES, PINGS, unknown } from './chatter.js';

const C = { red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', blue: '\x1b[34m', cyan: '\x1b[36m', dim: '\x1b[2m', off: '\x1b[0m' };
const boom = m => { throw new fs.FsError(m); };
const started = Date.now();
let humming = null;

// Splits a line into words and operators. Quoted words are never expanded.
export function parse(line, sh) {
  const out = [];
  let word = null, wild = false, i = 0;
  const end = () => { if (word != null) out.push({ word, wild }); word = null; wild = false; };
  const variable = () => {
    const m = /^\$(\w+|\?)/.exec(line.slice(i));
    if (!m) { i++; return '$'; }
    i += m[0].length;
    return sh.env[m[1]] ?? '';
  };
  while (i < line.length) {
    const c = line[i];
    if (/\s/.test(c)) { end(); i++; }
    else if (c === '#' && word == null) break;
    else if (c === "'") { const j = line.indexOf("'", i + 1); if (j < 0) boom('A quote is missing its other half'); word = (word ?? '') + line.slice(i + 1, j); i = j + 1; }
    else if (c === '"') {
      word ??= '';
      for (i++; line[i] !== '"';) {
        if (i >= line.length) boom('A quote is missing its other half');
        if (line[i] === '\\' && /["\\$]/.test(line[i + 1])) { word += line[i + 1]; i += 2; }
        else if (line[i] === '$') word += variable();
        else word += line[i++];
      }
      i++;
    } else if (c === '\\' && i + 1 < line.length) { word = (word ?? '') + line[i + 1]; i += 2; }
    else if (c === '$') word = (word ?? '') + variable();
    else if (c === '|' || c === ';' || c === '>' || c === '<' || c === '&') {
      end();
      const two = line.slice(i, i + 2);
      if (['&&', '||', '>>'].includes(two)) { out.push({ op: two }); i += 2; }
      else if (c === '&') boom('“&” on its own isn’t supported here');
      else { out.push({ op: c }); i++; }
    } else {
      if (c === '*' || c === '?') wild = true;
      if (c === '~' && word == null && /^~(\/|\s|$)/.test(line.slice(i))) word = fs.HOME; else word = (word ?? '') + c;
      i++;
    }
  }
  end();
  return out;
}
const toRegex = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
function expand(t, cwd) {
  if (!t.wild) return [t.word];
  const cut = t.word.lastIndexOf('/'), head = t.word.slice(0, cut + 1), tail = t.word.slice(cut + 1);
  const d = fs.resolve(head || '.', cwd);
  if (!fs.isDir(d)) return [t.word];
  const re = toRegex(tail), hits = fs.list(d).filter(i => re.test(i.name) && (tail[0] === '.' || i.name[0] !== '.'));
  return hits.length ? hits.map(i => head + i.name) : [t.word];
}

export function makeShell(io) {
  const sh = {
    cwd: fs.HOME, prev: fs.HOME, history: [], io,
    get env() { return { HOME: fs.HOME, USER: user(), PWD: sh.cwd, SHELL: 'rsh', '?': String(sh.status), ...Object.fromEntries((sh.words || []).map((w, i) => [i + 1, w])) }; },
    status: 0,
    path: p => fs.resolve(p, sh.cwd),
    // Runs one line. Text goes out through io.print. Most commands finish at once; `fetch` takes a moment.
    async run(line) {
      let tokens;
      try { tokens = parse(line, sh); } catch (e) { io.print(C.red + e.message + C.off + '\n'); sh.status = 2; return; }
      let i = 0, go = true;
      while (i < tokens.length) {
        const chain = [];
        while (i < tokens.length && !['&&', '||', ';'].includes(tokens[i].op)) chain.push(tokens[i++]);
        const op = tokens[i++]?.op;
        if (!chain.length) { io.print(C.red + 'Something is missing next to “' + (op || '') + '”' + C.off + '\n'); sh.status = 2; return; }
        if (go) sh.status = await pipeline(chain) ? 0 : 1;
        go = op === '&&' ? sh.status === 0 : op === '||' ? sh.status !== 0 : true;
      }
    },
  };
  async function pipeline(tokens) {
    const parts = [[]];
    for (const t of tokens) t.op === '|' ? parts.push([]) : parts[parts.length - 1].push(t);
    let text = null, ok = true;
    for (let n = 0; n < parts.length; n++) {
      const last = n === parts.length - 1, args = [];
      let into = null, add = false;
      try {
        for (let k = 0; k < parts[n].length; k++) {
          const t = parts[n][k];
          if (t.op) {
            const f = parts[n][++k];
            if (!f || f.op) boom(`“${t.op}” needs a file name after it`);
            if (t.op === '<') text = fs.read(sh.path(f.word)); else { into = sh.path(f.word); add = t.op === '>>'; }
          } else args.push(...expand(t, sh.cwd));
        }
        const name = args.shift();
        if (!name) { if (into && parts.length === 1) { fs.write(into, '', add); return true; } boom('There is nothing to run on one side of the “|”'); }
        const cmd = Object.hasOwn(commands, name) ? commands[name] : story.isName(name) && { run: story.call };
        if (!cmd) boom(unknown(name, args, sh, commands));
        const r = await cmd.run({ args, text, sh, tty: last && !into });
        text = typeof r === 'string' ? r : '';
        if (text && !text.endsWith('\n')) text += '\n';
        ok = r !== false;
        if (into) { fs.write(into, text, add); text = ''; }
      } catch (e) {
        if (!(e instanceof fs.FsError)) throw e;
        io.print(C.red + e.message + C.off + '\n');
        text = '';
        ok = false;
      }
    }
    if (text) io.print(text);
    return ok;
  }
  return sh;
}
export const user = () => (get('userName') || 'guest').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'guest';

function flags(args, allowed) {
  const f = new Set(), rest = [];
  let stop = false;
  for (const a of args) {
    if (a === '--') stop = true;
    else if (!stop && /^-[a-zA-Z]+$/.test(a)) for (const c of a.slice(1)) { if (!allowed.includes(c)) boom(`Unknown option -${c}`); f.add(c); }
    else rest.push(a);
  }
  return [f, rest];
}
const some = (a, what) => { if (!a.length) boom(`Tell me which ${what}`); return a; };
const words = (a, sh) => { const p = sh.path(a); if (fs.kind(p) === 'picture') boom(`${a}: That’s a picture. Try: look ${a}`); return fs.read(p); };
const input = ({ args, text, sh }) => args.length ? args.map(a => words(a, sh)).join('') : text ?? boom('Tell me which file');
const linesOf = t => { const l = t.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
const paint = (i, tty) => !tty ? i.name : i.node.dir ? C.blue + i.name + C.off : i.node.app ? C.green + i.name + C.off : i.name;
const when = t => new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const dest = (from, to) => fs.isDir(to) ? fs.join(to, fs.base(from)) : to;

function visible(s) { return s.replace(/\x1b\[[\d;]+m/g, '').length; }
function columns(names, width) {
  const w = Math.max(...names.map(visible)) + 2, n = Math.max(1, Math.floor(width / w)), rows = Math.ceil(names.length / n);
  return Array.from({ length: rows }, (_, r) => names.filter((_, i) => i % rows === r).map(s => s + ' '.repeat(w - visible(s))).join('').trimEnd()).join('\n');
}

const def = (group, use, help, run) => ({ group, use, help, run });
export const commands = {
  help: def('Getting around', 'help [command]', 'Show this list', ({ args }) => {
    if (args[0]) { const c = Object.hasOwn(commands, args[0]) && commands[args[0]]; return c ? `${C.yellow}${c.use}${C.off}\n  ${c.help}` : boom(`${args[0]}: no such command`); }
    const g = {};
    for (const [n, c] of Object.entries(commands)) if (c.group) (g[c.group] ||= []).push([n, c]);
    return Object.entries(g).map(([t, l]) => C.yellow + t + C.off + '\n' + l.map(([n, c]) => '  ' + C.green + n.padEnd(11) + C.off + c.help).join('\n')).join('\n\n') + '\n\nJoin commands with |, save output with > or >>, press Tab to finish a name.';
  }),
  ls: def('Getting around', 'ls [-la] [folder]', 'List what is in a folder', ({ args, sh, tty }) => {
    const [f, rest] = flags(args, 'la1'), targets = rest.length ? rest : ['.'], out = [];
    const show = items => {
      if (f.has('l')) return items.map(i => `${i.node.dir ? 'folder' : i.node.app ? 'app   ' : 'file  '}  ${(i.node.dir ? '-' : bytes(fs.size(i.path))).padStart(10)}  ${when(i.node.time)}  ${paint(i, tty)}`).join('\n');
      const names = items.map(i => paint(i, tty));
      return names.length ? (tty && !f.has('1') ? columns(names, sh.io.columns()) : names.join('\n')) : '';
    };
    for (const t of targets) {
      const p = sh.path(t), n = fs.stat(p) || boom(`${t}: No such file or directory`);
      const items = n.dir ? fs.list(p).filter(i => f.has('a') || i.name[0] !== '.') : [{ name: t, path: p, node: n }];
      out.push((targets.length > 1 && n.dir ? `${t}:\n` : '') + show(items));
    }
    return out.join('\n');
  }),
  cd: def('Getting around', 'cd [folder]', 'Go to a folder. “cd ..” goes up, “cd -” goes back', ({ args, sh }) => {
    const p = args[0] === '-' ? sh.prev : args[0] ? sh.path(args.join(' ')) : fs.HOME;
    if (!fs.exists(p)) boom(`${args.join(' ')}: No such file or directory`);
    if (!fs.isDir(p)) boom(`${args.join(' ')}: Not a directory`);
    sh.prev = sh.cwd; sh.cwd = p;
  }),
  pwd: def('Getting around', 'pwd', 'Say which folder you are in', ({ sh }) => sh.cwd),
  tree: def('Getting around', 'tree [folder]', 'Draw a folder and everything in it', ({ args, sh, tty }) => {
    const p = sh.path(args[0] || '.'), out = [args[0] || '.'];
    const walk = (d, pre) => { const l = fs.list(d).filter(i => i.name[0] !== '.'); l.forEach((i, k) => { const end = k === l.length - 1; out.push(pre + (end ? '└─ ' : '├─ ') + paint(i, tty)); if (i.node.dir) walk(i.path, pre + (end ? '   ' : '│  ')); }); };
    walk(p, '');
    return out.join('\n');
  }),
  open: def('Getting around', 'open <file, folder, app or website>', 'Open something in its app', ({ args, sh }) => {
    if (args[0] === '-a') args = args.slice(1);
    const name = some(args, 'file or app').join(' '), p = sh.path(name);
    if (fs.exists(p)) { sh.io.open(p); return; }
    const a = Object.values(apps).find(x => x.name.toLowerCase() === name.toLowerCase().replace(/\.app$/, ''));
    if (!a && siteAt(address(name).host)) { launch('paddle', { url: urlOf(address(name)) }); return; }
    if (!a) boom(`${name}: No such file or app`);
    launch(a.id);
  }),

  cat: def('Files', 'cat <file>…', 'Print a file', input),
  touch: def('Files', 'touch <file>…', 'Make an empty file', ({ args, sh }) => { some(args, 'file').forEach(a => fs.touch(sh.path(a))); }),
  mkdir: def('Files', 'mkdir [-p] <folder>…', 'Make a folder', ({ args, sh }) => { const [f, r] = flags(args, 'p'); some(r, 'folder').forEach(a => fs.mkdir(sh.path(a), f.has('p'))); }),
  cp: def('Files', 'cp [-r] <from>… <to>', 'Copy', ({ args, sh }) => {
    const [f, r] = flags(args, 'r');
    if (r.length < 2) boom('cp needs a “from” and a “to”');
    const to = sh.path(r.pop());
    if (r.length > 1 && !fs.isDir(to)) boom(`${to}: Not a directory`);
    for (const a of r) { const p = sh.path(a); if (fs.isDir(p) && !f.has('r')) boom(`${a}: Is a directory. Use cp -r`); fs.copy(p, dest(p, to)); }
  }),
  mv: def('Files', 'mv <from>… <to>', 'Move or rename', ({ args, sh }) => {
    const r = [...args];
    if (r.length < 2) boom('mv needs a “from” and a “to”');
    const to = sh.path(r.pop());
    if (r.length > 1 && !fs.isDir(to)) boom(`${to}: Not a directory`);
    for (const a of r) { const p = sh.path(a); fs.move(p, dest(p, to)); }
  }),
  rm: def('Files', 'rm [-rf] <file>…', 'Delete for good. This skips the Trash', ({ args, sh }) => {
    const [f, r] = flags(args, 'rf');
    for (const a of some(r, 'file')) {
      const p = sh.path(a);
      if (!fs.exists(p) && f.has('f')) continue;
      if (fs.isDir(p) && !f.has('r')) boom(`${a}: Is a directory. Use rm -r`);
      fs.remove(p);
      if (!fs.exists(sh.cwd)) sh.cwd = fs.HOME;
    }
  }),
  trash: def('Files', 'trash <file>…', 'Move to the Trash', ({ args, sh }) => { some(args, 'file').forEach(a => fs.trash(sh.path(a))); if (!fs.exists(sh.cwd)) sh.cwd = fs.HOME; }),
  find: def('Files', 'find [folder] <part of a name>', 'Look for files by name', ({ args, sh }) => {
    const words = args.filter(a => a !== '-name'), want = some(words, 'name').pop(), start = words[0] || '.', out = [];
    const re = /[*?]/.test(want) ? toRegex(want) : null, from = sh.path(start);
    const walk = d => fs.list(d).forEach(i => { if (re ? re.test(i.name) : i.name.toLowerCase().includes(want.toLowerCase())) out.push(i.path.startsWith(sh.cwd + '/') ? i.path.slice(sh.cwd.length + 1) : i.path); if (i.node.dir) walk(i.path); });
    walk(from);
    return out.length ? out.join('\n') : false;
  }),

  echo: def('Text', 'echo <words>', 'Say something back', ({ args }) => (args[0] === '-n' ? args.slice(1) : args).join(' ') + '\n'),
  grep: def('Text', 'grep [-inv] <words> [file]…', 'Keep only the lines that match', ({ args, text, sh, tty }) => {
    const [f, r] = flags(args, 'inv'), want = some(r, 'words').shift();
    let re;
    try { re = new RegExp(want, f.has('i') ? 'gi' : 'g'); } catch { boom(`“${want}” isn’t a pattern I can use`); }
    const from = r.length ? r.map(a => [a, fs.read(sh.path(a))]) : [['', text ?? boom('Tell me which file')]], out = [];
    for (const [name, t] of from) linesOf(t).forEach((l, i) => {
      re.lastIndex = 0;
      if (re.test(l) === f.has('v')) return;
      out.push((from.length > 1 ? name + ':' : '') + (f.has('n') ? i + 1 + ':' : '') + (tty && !f.has('v') ? l.replace(re, m => m && C.red + m + C.off) : l));
    });
    return out.length ? out.join('\n') : false;
  }),
  head: def('Text', 'head [-n 10] [file]', 'The first lines', o => cut(o, (l, n) => l.slice(0, n))),
  tail: def('Text', 'tail [-n 10] [file]', 'The last lines', o => cut(o, (l, n) => n ? l.slice(-n) : [])),
  sort: def('Text', 'sort [-r] [file]', 'Put lines in order', ({ args, text, sh }) => { const [f, r] = flags(args, 'rn'); const l = linesOf(input({ args: r, text, sh })).sort((a, b) => a.localeCompare(b, 'en', { numeric: f.has('n') })); return (f.has('r') ? l.reverse() : l).join('\n'); }),
  uniq: def('Text', 'uniq [file]', 'Drop repeated lines', o => linesOf(input(o)).filter((l, i, a) => l !== a[i - 1]).join('\n')),
  wc: def('Text', 'wc [file]', 'Count lines, words and letters', o => { const t = input(o); return `${linesOf(t).length} lines, ${(t.match(/\S+/g) || []).length} words, ${t.length} letters`; }),
  rev: def('Text', 'rev [file]', 'Turn lines backwards', o => linesOf(input(o)).map(l => [...l].reverse().join('')).join('\n')),

  tee: def('Text', 'tee <file>', 'Save what comes through, and pass it on', ({ args, text, sh }) => { some(args, 'file').forEach(a => fs.write(sh.path(a), text ?? '')); return text ?? ''; }),
  seq: def('Text', 'seq [from] <to>', 'Count', ({ args }) => {
    const n = args.map(Number), [a, b] = n.length > 1 ? n : [1, n[0]];
    if (!args.length || n.some(x => !Number.isInteger(x))) boom('seq needs whole numbers, such as seq 5');
    if (Math.abs(b - a) > 2000) boom('That is more numbers than I am willing to say');
    return Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + Math.sign(b - a) * i).join('\n');
  }),
  run: def('Text', 'run <file> [words]', 'Do every line in a file, such as ~/Programs/hello.sh', async ({ args, sh }) => {
    const [name, ...rest] = some(args, 'file'), lines = linesOf(words(name, sh));
    if (sh.deep > 4) boom('That file runs itself. I have stopped it for its own good');
    const before = sh.words;
    sh.deep = (sh.deep || 0) + 1; sh.words = rest;
    try { for (const l of lines) if (l.trim() && !/^\s*exit\b/.test(l)) await sh.run(l); } finally { sh.deep--; sh.words = before; }
  }),
  calc: def('Text', 'calc <sum>', 'Do a sum, such as calc “(2 + 3) * 4”', ({ args, text }) => sum(args.join(' ') || text || boom('Give me a sum'))),

  rdrg: def('Company', 'rdrg [question]', 'Talk to rdrg, an assistant. Add -p for one plain answer', async ({ args, text, sh, tty }) => {
    const plain = args[0] === '-p', line = (plain ? args.slice(1) : args).join(' ').trim();
    if (!plain && tty && text == null && sh.io.take) {
      const { start } = await import('../rdrg/screen.js').catch(() => boom('rdrg didn’t load. Check your connection and try again'));
      const turns = await sh.io.take(t => start(t, line));
      return turns ? 'rdrg went back to the pond.' : '';
    }
    if (!line && !text) boom('Ask it something, such as rdrg -p "why is the sky blue"');
    const { once } = await import('../rdrg/screen.js').catch(() => boom('rdrg didn’t load. Check your connection and try again'));
    return once(line || text, line ? text : null);
  }),

  sites: def('The Pond', 'sites', 'List every website', ({ tty }) => SITES.map(s => tty ? C.green + s.host.padEnd(20) + C.off + s.name : s.host).join('\n')),
  browse: def('The Pond', 'browse <address or words>', 'Open a website, or search for one', ({ args }) => { const a = address(args.join(' ')); launch('paddle', { url: urlOf(a) }); }),
  dredge: def('The Pond', 'dredge <words>', 'Search the Pond from here', ({ args }) => { const l = search(some(args, 'words').join(' ')); return l.length ? l.slice(0, 8).map(p => C.green + p.url.replace(/\/$/, '') + C.off + '\n  ' + p.title).join('\n') : (boom('Nothing came up but mud')); }),
  fetch: def('The Pond', 'fetch <address>', 'Read a page as plain text', async ({ args }) => {
    const p = await pageText(some(args, 'address')[0]).catch(() => boom('The page got stuck on the way up'));
    return p ? p.text : boom(`${args[0]}: No water here`);
  }),
  ping: def('The Pond', 'ping <address>', 'Throw a stone at a website', ({ args }) => {
    const s = siteAt(address(some(args, 'address')[0]).host) || boom(`${args[0]}: The stone was never heard to land`);
    return `Throwing 4 stones at ${s.host}\n` + [1, 2, 3, 4].map(n => `stone ${n}: ${PINGS[s.id]?.[n - 1] || `${3 + (s.id.length * n * 7) % 19} ripples`}`).join('\n');
  }),

  look: def('Pictures and music', 'look <picture>', 'Show a picture, in rather large dots', async ({ args, sh, tty }) => {
    const name = some(args, 'picture').join(' '), p = sh.path(name);
    if (fs.kind(p) !== 'picture') boom(`${name}: ${fs.exists(p) ? 'Not a picture' : 'No such file'}`);
    const img = new Image();
    img.src = fs.read(p);
    await img.decode().catch(() => boom(`${name}: I can’t make this out`));
    const w = Math.min(tty ? sh.io.columns() : 72, 72, img.width), H = Math.max(1, Math.round(w * img.height / img.width / (tty ? 1 : 2.1))), c = document.createElement('canvas');
    c.width = w; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, H); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, H);
    const d = g.getImageData(0, 0, w, H).data, at = (x, y) => { const i = (Math.min(y, H - 1) * w + x) * 4; return [d[i], d[i + 1], d[i + 2]].map(n => n & 0xf8).join(';'); };
    const out = [];
    if (!tty) for (let y = 0; y < H; y++) out.push(Array.from({ length: w }, (_, x) => { const [r, gg, b] = at(x, y).split(';'); return ' .:-=+*#%@'[9 - Math.min(9, Math.floor((r * .3 + gg * .59 + b * .11) / 25))]; }).join('').trimEnd());
    else for (let y = 0; y < H; y += 2) { let line = '', was = ''; for (let x = 0; x < w; x++) { const now = `\x1b[38;2;${at(x, y)}m\x1b[48;2;${at(x, y + 1)}m`; line += (now === was ? '' : now) + '▀'; was = now; } out.push(line + C.off); }
    return out.join('\n');
  }),
  hum: def('Pictures and music', 'hum <tune>, or hum stop', 'Play a tune from Ditty', ({ args, sh }) => {
    const name = args.join(' ');
    humming?.stop();
    if (name === 'stop') { const was = humming; humming = null; return was ? '' : 'I wasn’t humming'; }
    const own = Object.keys(SONGS).find(n => n.toLowerCase() === name.toLowerCase()), p = name && sh.path(name);
    if (!name) return ['I know these, and any .tune file:', ...Object.keys(SONGS).map(n => '  ' + n)].join('\n');
    if (!own && fs.kind(p) !== 'tune') boom(`${name}: ${fs.exists(p) ? 'Not a tune' : 'I don’t know that one'}`);
    if (get('mute') || get('volume') <= 0) boom('The sound is off, and I don’t like to hum alone');
    const song = readTune(own ? SONGS[own] : fs.read(p)), a = audio();
    if (!a) boom('This browser has no voice');
    const mine = humming = Object.assign(new Player(a), { once: true, onend: () => { humming = null; } }), at = story.hearSong(song);
    humming.start(song, () => song.order.map((b, i) => [i, b]));
    if (at) setTimeout(() => { if (humming === mine && story.answer()) { mine.stop(); humming = null; } }, at * 16 * tickOf(song) * 1000);
    return 'Hmm hmm hmm. Type “hum stop” if it’s too much.';
  }),
  pebbles: def('The Arcade', 'pebbles', 'How many pebbles you have', () => { const n = bank().pebbles; return n === 1 ? '1 pebble' : count(n) + ' pebbles'; }),

  play: def('The Arcade', 'play [game]', 'Play a game, or list them all', ({ args, tty }) => {
    if (!args[0]) return GAMES.map(g => tty ? C.green + g.name.toLowerCase().padEnd(11) + C.off + g.blurb : g.name.toLowerCase()).join('\n');
    const g = GAMES.find(x => x.name.toLowerCase() === args.join(' ').toLowerCase());
    if (!g) boom(`${args.join(' ')}: no such game. Type play to list them`);
    launch(g.id);
  }),
  scores: def('The Arcade', 'scores', 'How you are doing at every game', ({ tty }) => {
    const have = store.get('badges', {});
    return GAMES.map(g => {
      const n = g.badges.filter(b => have[g.id + '.' + b.id]).length, dots = '●'.repeat(n) + '○'.repeat(g.badges.length - n);
      return (tty ? C.green : '') + g.name.toLowerCase().padEnd(11) + (tty ? C.yellow : '') + dots + (tty ? C.off : '') + '  ' + g.score(store.get('game.' + g.id, {}));
    }).join('\n');
  }),
  duck: def('No reason', 'duck <words>', 'A duck says it for you', ({ args, text }) => DUCK(args.join(' ') || text?.trim() || 'quack')),
  fortune: def('No reason', 'fortune', 'Some advice', () => FORTUNES[Math.floor(Math.random() * FORTUNES.length)]),
  roll: def('No reason', 'roll [2d6]', 'Roll dice', ({ args }) => {
    const m = /^(\d*)d?(\d+)$/.exec(args[0] || 'd6') || boom('Say it like 2d6, for two dice with six sides');
    const [n, sides] = args[0]?.includes('d') || !args[0] ? [+(m[1] || 1), +m[2]] : [1, +args[0]];
    if (n > 50 || !n) boom('I have between 1 and 50 dice'); if (!sides) boom('A dice with no sides is a hole');
    const r = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * sides));
    return n > 1 ? `${r.join(' + ')} = ${r.reduce((a, b) => a + b)}` : String(r[0]);
  }),

  theme: def('This computer', 'theme [light or dark]', 'Change the look', ({ args }) => { if (!args[0]) return get('theme'); if (!['light', 'dark'].includes(args[0])) boom('There are two looks: light and dark'); set('theme', args[0]); }),
  accent: def('This computer', 'accent [colour]', 'Change the button colour', ({ args }) => { if (!args[0]) return Object.keys(ACCENTS).map(a => (a === get('accent') ? '* ' : '  ') + a).join('\n'); if (!Object.hasOwn(ACCENTS, args[0])) boom(`${args[0]}: not one of ${Object.keys(ACCENTS).join(', ')}`); set('accent', args[0]); }),
  wallpaper: def('This computer', 'wallpaper [name]', 'Change the picture behind it all', ({ args }) => { if (!args[0]) return Object.keys(WALLPAPERS).join('\n'); if (!Object.hasOwn(WALLPAPERS, args[0])) boom(`${args[0]}: no such wallpaper`); set('wallpaper', args[0]); }),
  dock: def('This computer', 'dock [left, bottom, right or top]', 'Move the Dock', ({ args }) => { if (!args[0]) return get('dockPos'); if (!['left', 'bottom', 'right', 'top'].includes(args[0])) boom('The Dock can go left, bottom, right or top'); set('dockPos', args[0]); }),
  date: def('This computer', 'date', 'The date and time', () => new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'medium', timeZone: get('zone') || undefined })),
  uptime: def('This computer', 'uptime', 'How long it has been on', () => { const m = Math.floor((Date.now() - started) / 60000); return `Up ${m < 60 ? m + (m === 1 ? ' minute' : ' minutes') : Math.floor(m / 60) + ' h ' + m % 60 + ' min'}, ${windows.length} ${windows.length === 1 ? 'window' : 'windows'} open`; }),
  who: def('This computer', 'who', 'Who is on', () => story.who(user())),
  ps: def('This computer', 'ps', 'What is running, and who asked', () => story.ps()),
  whoami: def('This computer', 'whoami', 'Your user name', () => user()),
  sysinfo: def('This computer', 'sysinfo', 'About this computer, with a picture', () => {
    const pic = ['      .      ', '     / \\     ', '    /   \\    ', '   /  .  \\   ', '  |  /    |  ', '  | (     |  ', "   \\ '.  /   ", "    '---'    "];
    const facts = [`${user()}@rdergos`, 'rdergOS 1.0 (Lagoon)', `Look      ${get('theme')}, ${get('accent')}`, `Screen    ${innerWidth} x ${innerHeight}`, `Dock      ${get('dockPos')}`, 'Processor 8 cores', 'Memory    8 GB', `On disk   ${bytes(fs.size('/'))}`];
    return pic.map((l, i) => C.cyan + l + C.off + '  ' + (i ? facts[i] : C.yellow + facts[0] + C.off)).join('\n');
  }),
  history: def('This computer', 'history', 'What you typed before', ({ sh }) => sh.history.map((l, i) => String(i + 1).padStart(4) + '  ' + l).join('\n')),
  clear: def('This computer', 'clear', 'Wipe the screen', ({ sh }) => { sh.io.clear(); }),
  exit: def('This computer', 'exit', 'Close Terminal', ({ sh }) => { sh.io.exit(); }),
  uname: def(null, 'uname', 'The system name', ({ args }) => args[0] === '-a' ? 'rdergOS 1.0 Lagoon 23 Nov 2026' : 'rdergOS'),
  man: def(null, 'man <command>', 'Same as help', o => commands.help.run(o)),
  sh: def(null, 'sh <file>', 'Same as run', o => commands.run.run(o)),
  true: def(null, 'true', 'Succeed at nothing', () => {}),
  false: def(null, 'false', 'Fail at nothing', () => false),
  sudo: def(null, 'sudo <command>', 'Ask nicely', () => boom('You are a guest here. rderg has the only key.')),
  edit: def(null, 'edit <file>', 'Open a file in Scribble', ({ args, sh }) => { const p = sh.path(some(args, 'file').join(' ')); if (!fs.exists(p)) fs.touch(p); sh.io.open(p); }),
  fan: def(null, 'fan', 'About the fan', () => story.fan()),
  hello: def(null, 'hello', 'Hello', () => `Hello, ${get('userName')}.`),
};
// Works out a sum. Only numbers, brackets and + - * / ^ % are understood.
function sum(src) {
  const t = src.replace(/×|x/g, '*').replace(/÷/g, '/').match(/\d*\.?\d+|[-+*/^%()]|\S/g) || [];
  let i = 0;
  const atom = () => {
    const c = t[i++];
    if (c === '-') return -power();
    if (c === '(') { const v = add(); if (t[i++] !== ')') boom('A bracket is missing its other half'); return v; }
    return /^[\d.]+$/.test(c || '') ? +c : boom(c ? `I can’t do “${c}”` : 'That sum stops half way');
  };
  const power = () => { const a = atom(); if (t[i] !== '^') return a; i++; return a ** power(); };
  const times = () => { let a = power(); while (/^[*/%]$/.test(t[i] || '')) { const o = t[i++], b = power(); if (!b && o !== '*') boom('You can’t divide by nothing. The duck tried'); a = o === '*' ? a * b : o === '/' ? a / b : a % b; } return a; };
  const add = () => { let a = times(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + times() : a - times(); return a; };
  const v = add();
  if (i < t.length) boom(`I can’t do “${t[i]}” there`);
  return String(+v.toPrecision(12));
}
function cut({ args, text, sh }, pick) {
  let n = 10;
  const r = [];
  for (let i = 0; i < args.length; i++) {
    const m = /^-n?(\d+)$/.exec(args[i]);
    if (m) n = +m[1];
    else if (args[i] === '-n') { n = parseInt(args[++i], 10); if (!(n >= 0)) boom('-n needs a number'); } else r.push(args[i]);
  }
  return pick(linesOf(input({ args: r, text, sh })), n).join('\n');
}

// Tab: finishes the word you are typing. Returns { line, options }.
export function complete(line, sh) {
  const m = /(?:[^\s\\|;&>]|\\.)*$/.exec(line), raw = m[0], before = line.slice(0, line.length - raw.length);
  const word = raw.replace(/\\(.)/g, '$1');
  const first = /(^|[|;&]\s*)$/.test(before.trimEnd() === '' ? '' : before.replace(/\s+$/, ' ').trimEnd() + (/[|;&]\s*$/.test(before) ? '' : 'x'));
  let options, head = '';
  if (first && !word.includes('/')) options = Object.keys(commands).filter(c => c.startsWith(word) && commands[c].group).map(name => ({ name, end: ' ' }));
  else {
    head = word.slice(0, word.lastIndexOf('/') + 1);
    const tail = word.slice(head.length), d = fs.resolve(head || '.', sh.cwd);
    options = fs.isDir(d) ? fs.list(d).filter(i => i.name.toLowerCase().startsWith(tail.toLowerCase()) && (tail[0] === '.' || i.name[0] !== '.')).map(i => ({ name: i.name, end: i.node.dir ? '/' : ' ' })) : [];
  }
  // Addresses and apps can be finished too, where they make sense.
  const verb = /([a-z]+)\s+$/.exec(before)?.[1], more = !head && word && ({ browse: 'sites', fetch: 'sites', ping: 'sites', open: 'both', play: 'games' })[verb];
  if (more) {
    const extra = (more === 'games' ? GAMES.map(g => g.name.toLowerCase()) : [...SITES.map(s => s.host), ...(more === 'both' ? Object.values(apps).map(a => a.name.toLowerCase()) : [])]).filter(n => n.startsWith(word.toLowerCase())).map(name => ({ name, end: ' ' }));
    options = more !== 'both' ? extra : [...options, ...extra.filter(e => !options.some(o => o.name.toLowerCase() === e.name))];
  }
  if (!options.length) return { line, options: [] };
  let same = options[0].name;
  for (const o of options) while (!o.name.toLowerCase().startsWith(same.toLowerCase())) same = same.slice(0, -1);
  const esc = s => s.replace(/([\s\\'"|;&<>()$*?#])/g, '\\$1');
  const lead = head.startsWith('~/') ? '~/' + esc(head.slice(2)) : esc(head);
  return { line: before + lead + esc(same) + (options.length === 1 ? options[0].end : ''), options: options.length > 1 ? options.map(o => o.name + (o.end === '/' ? '/' : '')) : [] };
}
