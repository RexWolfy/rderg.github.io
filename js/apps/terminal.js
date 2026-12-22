import { h } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow } from '../core/wm.js';
import { makeShell, complete, user } from '../core/shell.js';
import { openPath } from '../core/fileview.js';

const STYLES = { 31: 'c-red', 32: 'c-green', 33: 'c-yellow', 34: 'c-blue', 36: 'c-cyan', 93: 'c-glow', 2: 'c-dim' };

function open({ cwd } = {}) {
  const log = h('div', { class: 'log', role: 'log', 'aria-live': 'polite' });
  const prompt = h('span', { class: 'prompt' });
  const input = h('input', { class: 'line', type: 'text', 'aria-label': 'Command', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, enterkeyhint: 'go' });
  const row = h('form', { class: 'ask' }, prompt, input);
  const screen = h('div', { class: 'screen' }, log, row);
  // Keys that phone keyboards don't have.
  const keys = h('div', { class: 'keys' }, [['Tab', () => tab()], ['Esc', () => guest?.escape(), 'guest'], ['/', () => guest?.slash(), 'guest'], ['↑', () => recall(-1)], ['↓', () => recall(1)], ['|', () => type('|'), 'own'], ['>', () => type('>'), 'own'], ['~', () => type('~'), 'own'], ['Clear', () => wipe()]]
    .map(([t, fn, only]) => h('button', { class: only && 'only-' + only, type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { fn(); refocus(); } }, t)));
  // A program that has taken over the window, such as rdrg.
  let guest = null, sized = false, size = null;
  const wipe = () => guest ? guest.clear() : log.replaceChildren(), refocus = () => guest ? guest.focus() : input.focus({ preventScroll: true });

  const width = () => {
    const probe = h('span', { class: 'probe' }, 'MMMMMMMMMM');
    log.append(probe);
    const w = probe.getBoundingClientRect().width / 10;
    probe.remove();
    return Math.max(20, Math.floor((screen.clientWidth - 24) / (w || 8)));
  };
  let cls = '', dots = null, to = log;
  function print(text) {
    const out = document.createDocumentFragment();
    text.split(/\x1b\[([\d;]+)m/).forEach((bit, i) => {
      if (i % 2) {
        // 38;2 and 48;2 are the top and bottom colours of a picture's dots.
        const m = /^([34])8;2;(\d+;\d+;\d+)$/.exec(bit);
        if (m) (dots ||= {})[m[1] === '3' ? 'top' : 'low'] = `rgb(${m[2].replace(/;/g, ',')})`;
        else { cls = STYLES[bit] || ''; dots = null; }
      } else if (dots && bit) out.append(h('span', { class: 'dots', style: { background: `linear-gradient(${dots.top} 50%, ${dots.low} 50%)` } }, bit));
      else if (bit) out.append(cls ? h('span', { class: cls }, bit) : bit);
    });
    to.append(out);
    if (to !== log) return;
    // Very long sessions get trimmed from the top.
    while (log.childNodes.length > 4000) log.firstChild.remove();
    down();
  }
  const down = () => { screen.scrollTop = screen.scrollHeight; };
  const sh = makeShell({ print, clear: () => log.replaceChildren(), exit: () => win.close(), columns: width, open: openPath, take });
  // Lends the window to a program until it leaves.
  function take(start) {
    return new Promise(done => {
      const before = [...log.childNodes], root = screen.parentElement;
      root.classList.add('taken');
      // Commands that the program runs print into a box of their own.
      const inner = { print, clear() {}, exit() {}, columns: () => Math.min(72, width() - 6), open: openPath }, shell = makeShell(inner);
      const run = async line => { shell.cwd = sh.cwd; const box = h('span'), show = to; to = box; cls = ''; dots = null; try { await shell.run(line); } finally { to = show; cls = ''; dots = null; } sh.cwd = shell.cwd; return { text: box.textContent, node: box.childNodes.length > 1 && box, ok: shell.status === 0 }; };
      const leave = turns => { guest = null; root.classList.remove('taken'); input.placeholder = ''; input.value = ''; log.replaceChildren(...before); down(); done(turns); };
      guest = start({ log, screen, input, row, prompt, down, run, leave });
      win.setTitle('rdrg');
      // Talking needs more room than typing. A window that somebody has already sized is left alone.
      if (!sized && win.rect.w === size[0] && win.rect.h === size[1]) win.grow(700, 540);
      sized = true;
    });
  }
  if (cwd && fs.isDir(cwd)) sh.cwd = cwd;

  let at = 0, draft = '';
  const ask = () => { prompt.textContent = `${user()}:${fs.nice(sh.cwd)}$ `; if (win) { win.setTitle('Terminal: ' + fs.nice(sh.cwd)); win.args.cwd = sh.cwd; } };
  const type = s => input.setRangeText(s, input.selectionStart, input.selectionEnd, 'end');
  function echo(line) { log.append(h('span', { class: 'c-prompt' }, prompt.textContent), line + '\n'); }
  let busy = false;
  async function enter() {
    if (guest) return guest.enter();
    if (busy) return;
    const line = input.value;
    input.value = '';
    echo(line);
    if (line.trim()) { if (sh.history[sh.history.length - 1] !== line) sh.history.push(line); busy = true; try { await sh.run(line); } finally { busy = false; } }
    at = sh.history.length;
    ask();
    down();
  }
  function recall(d) {
    if (guest) return guest.recall(d);
    if (at === sh.history.length) draft = input.value;
    at = Math.max(0, Math.min(sh.history.length, at + d));
    input.value = at === sh.history.length ? draft : sh.history[at];
    input.setSelectionRange(input.value.length, input.value.length);
  }
  function tab() {
    if (guest) return guest.tab();
    const pos = input.selectionStart, r = complete(input.value.slice(0, pos), sh), rest = input.value.slice(pos);
    if (r.options.length && r.line === input.value.slice(0, pos)) { echo(input.value); print(r.options.join('   ') + '\n'); }
    input.value = r.line + rest;
    input.setSelectionRange(r.line.length, r.line.length);
    down();
  }
  row.addEventListener('submit', e => { e.preventDefault(); enter(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) tab();
    else if (e.key === 'ArrowUp') recall(-1);
    else if (e.key === 'ArrowDown') recall(1);
    else if (guest && e.key === 'Escape') { if (!guest.escape()) return; e.stopPropagation(); }
    else if (guest && e.ctrlKey && e.key === 'c' && input.selectionStart === input.selectionEnd && !String(getSelection())) guest.escape();
    else if (e.ctrlKey && e.key === 'c' && input.selectionStart === input.selectionEnd && !String(getSelection())) { echo(input.value + '^C'); input.value = ''; at = sh.history.length; down(); }
    else if (e.ctrlKey && e.key === 'l') wipe();
    else if (e.ctrlKey && e.key === 'u') input.value = '';
    else return;
    e.preventDefault();
  });
  screen.addEventListener('click', () => { if (!String(getSelection())) refocus(); });

  let win;
  win = openWindow({
    app: 'terminal', title: 'Terminal', width: 620, height: 390, minW: 300, night: true, body: h('div', { class: 'terminal' }, screen, keys), args: { cwd: sh.cwd },
    menus: () => [
      { title: 'Shell', items: [{ label: 'New Window', action: () => open({ cwd: sh.cwd }) }, { label: 'Show This Folder in Files', action: () => openPath(sh.cwd) }] },
      { title: 'Edit', items: [{ label: 'Clear Screen', key: 'Ctrl L', action: () => wipe() }] }],
  });
  size = [win.rect.w, win.rect.h];
  win.onclose = () => guest?.stop();
  win.focusTarget = () => guest ? { focus: () => guest?.focus() } : input;
  print(`rdergOS 1.0 (Lagoon)\nType \x1b[33mhelp\x1b[0m to see what works, or \x1b[33mrdrg\x1b[0m to talk to somebody.\n\n`);
  if (fs.exists(fs.HOME + '/.profile') && !fs.isDir(fs.HOME + '/.profile')) fs.read(fs.HOME + '/.profile').split('\n').filter(l => l.trim() && !/^\s*(exit|terminal|open|rdrg)\b/.test(l)).reduce((before, l) => before.then(() => sh.run(l)), Promise.resolve()).then(ask);
  ask();
  input.focus({ preventScroll: true });
  return win;
}
register({ id: 'terminal', name: 'Terminal', icon: 'terminal', open });
