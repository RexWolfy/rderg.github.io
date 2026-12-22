// What rdrg looks like while it has the Terminal window: the welcome box, the thinking, the typing out, and the questions.
import { h } from '../core/util.js';
import { get, calm } from '../core/settings.js';
import * as fs from '../core/fs.js';
import { makeTalk, greeting, SIZES, GROUPS } from './talk.js';
import { MEMO, memo, newMemo } from './doing.js';

const VERBS = ['Paddling', 'Pondering', 'Dredging', 'Wading', 'Skimming', 'Asking the duck', 'Untangling weeds', 'Turning over stones', 'Rippling', 'Listening', 'Sorting index cards', 'Looking under the lily pad', 'Draining the thought', 'Waiting for the mud to settle'];
const RIPPLE = ['·', '∘', '○', '◎', '◉', '◎', '○', '∘'];
const wait = ms => new Promise(r => setTimeout(r, ms));
const curl = s => s.replace(/(\w)'/g, '$1’').replace(/'(\w)/g, '’$1');

// A duck in very few dots. 1 body, 2 shade, 3 beak, 4 eye, 5 water
const DUCK = ['.....111....', '....11411...', '....111133..', '....1111....', '1..11111....', '1111111111..', '.111222111..', '.1111111111.', '..11111111..', '5555.5555.55'];
const INK = { 1: '#ffd447', 2: '#eda52a', 3: '#ff8a3c', 4: '#1c2233', 5: '#6ab8ff' };
function duck() {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 12 10'); s.setAttribute('class', 'rd-duck'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('shape-rendering', 'crispEdges');
  DUCK.forEach((r, y) => [...r].forEach((c, x) => { if (!INK[c]) return; const q = document.createElementNS(ns, 'rect'); for (const [k, v] of Object.entries({ x, y, width: 1, height: 1, fill: INK[c] })) q.setAttribute(k, v); if (c === '4') q.setAttribute('class', 'eye'); s.append(q); }));
  return s;
}

// Turns the little marks in an answer into elements: **bold**, `code`, lists, and fenced blocks.
const inline = t => t.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/).filter(Boolean).map(b => /^\*\*.+\*\*$/.test(b) ? h('b', {}, curl(b.slice(2, -2))) : /^`.+`$/.test(b) ? h('code', {}, b.slice(1, -1)) : /^\*.+\*$/.test(b) && b.length > 2 ? h('em', {}, curl(b.slice(1, -1))) : curl(b));
const WORDS = { javascript: /\b(const|let|function|return|if|else|for|while|of|in|new|class|await|async|import|from|throw|true|false|null|undefined)\b/, python: /\b(def|return|if|elif|else|for|while|in|not|import|from|as|with|class|None|True|False|yield|nonlocal|and|or)\b/, sql: /\b(SELECT|FROM|LEFT JOIN|ON|GROUP BY|ORDER BY|DESC|COUNT|AS)\b/, rust: /\b(fn|let|mut)\b/, c: /\b(int|void|return)\b/, java: /\b(public|class|static|void)\b/ };
function paint(text, lang) {
  if (lang === 'text' || !lang) return [text];
  const note = lang === 'python' || lang === 'bash' ? '#[^\\n]*' : lang === 'sql' ? '--[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
  const re = new RegExp(`(${note})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`[^\`]*\`)|(\\b\\d+(?:\\.\\d+)?\\b)${WORDS[lang] ? '|' + WORDS[lang].source : ''}`, 'g'), out = [];
  let at = 0;
  for (const m of text.matchAll(re)) { out.push(text.slice(at, m.index), h('span', { class: m[1] ? 'k-note' : m[2] ? 'k-text' : m[3] ? 'k-num' : 'k-word' }, m[0])); at = m.index + m[0].length; }
  return [...out, text.slice(at)].filter(x => x !== '');
}
export function render(md) {
  const out = [];
  for (const [i, part] of md.split('```').entries()) {
    if (i % 2) { const at = part.indexOf('\n'), lang = part.slice(0, at), text = part.slice(at + 1).replace(/\n$/, ''); out.push(h('div', { class: 'rd-code' + (lang === 'text' ? ' plain' : '') }, lang !== 'text' && h('span', { class: 'rd-lang' }, lang), h('pre', {}, ...paint(text, lang)))); continue; }
    for (const block of part.trim().split(/\n{2,}/).filter(Boolean)) {
      let list = null;
      for (const l of block.split('\n')) {
        const b = /^- (\[ \] )?(.*)$/.exec(l), n = /^(\d+)\. (.*)$/.exec(l);
        if (b || n) { if (!list) out.push(list = h('div', { class: 'rd-list' })); list.append(h('div', { class: 'rd-li' }, h('span', { class: 'rd-dot' }, n ? n[1] + '.' : b[1] ? '☐' : '•'), h('span', {}, ...inline(n ? n[2] : b[2])))); }
        else { list = null; out.push(h('p', {}, ...inline(l))); }
      }
    }
  }
  return out;
}
export const flat = md => curl(md.replace(/```\w*\n?/g, '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1'));

const COMMANDS = {
  '/help': 'What rdrg can do, and which keys work',
  '/topics': 'Everything it has notes on',
  '/size': 'Puddle, pond or lake: how much it says',
  '/memory': 'What it remembers about you',
  '/init': 'Make a memory file, RDRG.md',
  '/save': 'Keep this conversation as a file',
  '/copy': 'Copy the last answer',
  '/cost': 'What this has cost you so far',
  '/clear': 'Start again with nothing on the screen',
  '/exit': 'Go back to Terminal',
};

// `t` is what Terminal lends out: { log, screen, input, row, prompt, down, run(line) -> { text, ok }, leave() }
export function start(t, first) {
  let talk = makeTalk({ name: guestName(), size: 'pond' }), turn = 0, busy = null, gone = false, asking = null, last = '', always = new Set(), began = Date.now(), menuAt = 0, menu = [];
  const said = [], past = [];
  let at = 0, draft = '';
  function guestName() { const n = (get('userName') || '').trim(); return /^guest$/i.test(n) ? '' : n; }

  const put = (...k) => { t.log.append(...k); while (t.log.childNodes.length > 600) t.log.firstChild.remove(); t.down(); };
  const note = (text, cls = '') => put(h('div', { class: 'rd-note ' + cls }, h('span', { class: 'rd-elbow', 'aria-hidden': 'true' }, '⎿'), h('span', {}, ...[].concat(text))));
  const hint = h('div', { class: 'rd-hint' }), side = h('span', {}), size = h('button', { type: 'button', class: 'rd-size', title: 'How much rdrg says', onclick: () => { const k = Object.keys(SIZES); setSize(k[(k.indexOf(talk.st.size) + 1) % k.length]); t.input.focus({ preventScroll: true }); } });
  hint.append(side, size);
  const pop = h('div', { class: 'rd-menu', role: 'listbox', 'aria-label': 'Commands', hidden: true });
  const foot = () => { side.textContent = busy ? 'esc to stop' : '/ for commands'; size.textContent = '◍ ' + talk.st.size; };
  function setSize(s) { talk.st.size = s; foot(); note(`Now a ${s}: ${SIZES[s]}.`); }

  function welcome() {
    const n = memo().length;
    put(h('div', { class: 'rd-hello' },
      h('div', { class: 'rd-left' }, h('b', {}, `${greeting()}${talk.st.name ? ', ' + talk.st.name : ''}`), duck(), h('span', { class: 'c-dim' }, 'rdrg 1.0'), h('span', { class: 'c-dim' }, 'written by hand, no AI inside')),
      h('div', { class: 'rd-right' }, h('b', {}, 'Ask me about'), ...['why can’t I sleep', 'python vs javascript', 'an email to my landlord', 'black holes, like I’m five'].map(s => h('button', { type: 'button', onclick: () => { if (!busy) say(s.replace(/^an email/, 'write an email')); } }, s)),
        h('b', {}, 'Good to know'), h('span', {}, n ? `${n} ${n === 1 ? 'thing' : 'things'} remembered from RDRG.md` : 'Nothing you type leaves this browser'))));
  }

  // Shows the ripple while it “thinks”. Resolves false if it was stopped.
  async function think(run, verb, ms) {
    if (calm()) ms = Math.min(ms, 200);
    const mark = h('span', { class: 'rd-ripple', 'aria-hidden': 'true' }, RIPPLE[0]), secs = h('span', { class: 'c-dim' }), box = h('div', { class: 'rd-think' }, mark, h('span', {}, ` ${verb}… `), secs), from = Date.now();
    put(box);
    for (let i = 0; Date.now() - from < ms && !run.stop && !run.skip; i++) { if (!calm()) mark.textContent = RIPPLE[i % RIPPLE.length]; secs.textContent = `(${Math.floor((Date.now() - from) / 1000)}s · esc to stop)`; await wait(90); }
    box.remove();
    return !run.stop;
  }
  // Writes an answer out a few words at a time.
  async function tell(run, md) {
    const blocks = render(md), box = h('div', { class: 'rd-say' }, h('span', { class: 'rd-lead', 'aria-hidden': 'true' }, '●'), h('div', { class: 'rd-body' }, ...blocks));
    last = md; said.push('rdrg: ' + flat(md));
    if (calm()) { put(box); return; }
    const parts = [], walk = n => { if (n.nodeType === 3) { parts.push([n, n.data.match(/\s*\S+\s*/g) || [n.data]]); n.data = ''; } else n.childNodes.forEach(walk); };
    const units = blocks.flatMap(b => b.classList.contains('rd-list') ? [b, ...b.children] : [b]);
    walk(box.lastChild);
    units.forEach(b => { b.hidden = true; });
    t.log.setAttribute('aria-busy', 'true');
    put(box);
    const total = parts.reduce((n, p) => n + p[1].length, 0), pace = Math.max(1, Math.round(total / 150));
    let n = 0;
    for (const [node, words] of parts) {
      for (let e = node.parentElement; e && e !== box; e = e.parentElement) e.hidden = false;
      for (const w of words) {
        node.data += w;
        if (++n % pace === 0 && !run.skip && !run.stop) { t.down(); await wait(18); }
        if (run.stop) { units.filter(u => u.hidden).forEach(u => u.remove()); t.log.removeAttribute('aria-busy'); return; }
      }
    }
    t.log.removeAttribute('aria-busy');
    t.down();
  }
  // Asks before it changes something. Resolves 'yes', 'always' or 'no'.
  function permission(act) {
    return new Promise(done => {
      const kind = act.line.split(' ')[0], picks = [['yes', 'Yes'], ...(act.always === false ? [] : [['always', `Yes, and don’t ask about “${kind}” again`]]), ['no', 'No, and tell rdrg what to do instead (esc)']];
      let on = 0;
      const rows = picks.map(([k, label], i) => h('button', { type: 'button', onclick: () => end(k), onfocus: () => mark(i) }, h('span', { class: 'rd-arrow', 'aria-hidden': 'true' }, '❯'), ` ${i + 1}. ${label}`));
      const mark = i => { on = i; rows.forEach((r, j) => r.classList.toggle('on', j === i)); };
      const box = h('div', { class: 'rd-ask', role: 'group', 'aria-label': act.ask }, h('b', {}, act.ask), h('div', { class: 'rd-cmd' }, act.line), act.show && h('pre', { class: 'rd-show' }, act.show.trimEnd()), h('span', {}, 'Do you want to go ahead?'), ...rows);
      const end = k => { asking = null; box.remove(); t.row.hidden = hint.hidden = false; done(k); t.input.focus({ preventScroll: true }); };
      box.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (d) { rows[(on + d + rows.length) % rows.length].focus(); } else if (/^[1-3]$/.test(e.key) && picks[e.key - 1]) end(picks[e.key - 1][0]); else if (e.key === 'Escape' || (e.ctrlKey && e.key === 'c')) end('no'); else return;
        e.preventDefault(); e.stopPropagation();
      });
      asking = { end, focus: () => rows[on].focus({ preventScroll: true }) };
      t.row.hidden = hint.hidden = true;
      put(box); mark(0); asking.focus(); t.down();
    });
  }
  async function perform(run, act) {
    const kind = act.line.split(' ')[0];
    if (act.ask && !always.has(kind)) {
      const a = await permission(act);
      if (gone) return;
      if (a === 'no') { put(h('div', { class: 'rd-tool' }, h('span', { class: 'rd-lead no', 'aria-hidden': 'true' }, '●'), h('b', {}, 'Terminal'), `(${act.line})`)); note('You said no.', 'c-red'); return tell(run, 'All right, I\'ve left it as it was. What would you like instead?'); }
      if (a === 'always') always.add(kind);
    }
    const dot = h('span', { class: 'rd-lead wait', 'aria-hidden': 'true' }, '●');
    put(h('div', { class: 'rd-tool' }, dot, h('b', {}, 'Terminal'), `(${act.line})`));
    if (!calm()) await wait(350);
    let r;
    try { r = act.act ? { text: act.act(), ok: true } : await t.run(act.line); } catch (e) { if (!(e instanceof fs.FsError)) throw e; r = { text: e.message, ok: false }; }
    if (gone) return;
    dot.className = 'rd-lead ' + (r.ok ? 'yes' : 'no');
    const lines = r.text.replace(/\n$/, '').split('\n'), most = act.fold ? 4 : 18;
    if (r.node) note(r.node); else note(r.text.trim() ? lines.slice(0, most).join('\n') + (lines.length > most ? `\n… ${lines.length - most} more lines` : '') : r.ok ? 'Done' : 'It didn’t work', r.ok ? '' : 'c-red');
    const after = r.ok ? typeof act.say === 'function' ? act.say(r.text) : act.say : 'That didn\'t work, and the reason is just above. Shall we try another way?';
    if (after) await tell(run, after);
  }

  async function answer(line) {
    const run = busy = {};
    foot(); turn++;
    try {
      let r;
      try { r = talk.reply(line); } catch (e) { console.error(e); r = { md: 'Something in my notes fell over, and that\'s on me. Could you put it another way?' }; }
      const verb = typeof r.think === 'string' && r.think !== 'quick' ? r.think : VERBS[Math.floor(Math.random() * VERBS.length)];
      if (r.think !== false && !(await think(run, verb, r.think === 'quick' ? 350 : 650 + Math.min(1100, (r.md || '').length * 1.1)))) { if (!gone) note('Stopped. What should I do instead?', 'c-red'); return; }
      if (gone) return;
      if (r.act) await perform(run, r.act); else await tell(run, r.md);
      if (run.stop && !gone) note('Stopped. What should I do instead?', 'c-red');
    } finally { if (busy === run) busy = null; if (!gone) { foot(); t.down(); } }
  }
  const echo = line => { put(h('div', { class: 'rd-you' }, h('span', { 'aria-hidden': 'true' }, '❯ '), line)); said.push('You: ' + line); };
  async function say(line) {
    // Typing while it talks lets it finish at once, and then answers you.
    while (busy) { busy.skip = true; await wait(20); if (gone) return; }
    echo(line);
    if (line[0] === '/') return command(line);
    if (line[0] === '!') return shell(line.slice(1).trim());
    if (/^(exit|quit|:q!?|:wq)$/i.test(line)) return leave();
    if (/^clear$/i.test(line)) return command('/clear');
    return answer(line);
  }
  async function shell(line) {
    if (!line) return note('Put a Terminal command after the “!”, such as !ls');
    if (/^rdrg\b/.test(line)) return note('One of me is plenty.');
    if (/^exit\b/.test(line)) return leave();
    const run = busy = {}; foot();
    try { const r = await t.run(line); if (!gone) { if (r.node) note(r.node); else note(r.text.trimEnd() || (r.ok ? 'Done' : 'Nothing')); } } finally { if (busy === run) busy = null; if (!gone) foot(); }
  }
  function command(line) {
    const [c, ...rest] = line.slice(1).toLowerCase().trim().split(/\s+/), arg = rest.join(' '), out = md => { const b = h('div', { class: 'rd-out' }, ...render(md)); put(b); };
    if (c === 'help' || c === '?' || c === '') return out(`**rdrg** talks things through with you. Ask in your own words, and then keep going: **why?**, **an example**, **simpler**, **more**, **what about sleep?**

**Commands**
${Object.entries(COMMANDS).map(([k, v]) => `- \`${k}\` ${v}`).join('\n')}

**Keys**
- **Esc** stops an answer. **Enter** while it's writing shows the rest at once.
- **↑** and **↓** go through what you asked before.
- **!** runs a Terminal command from here, such as \`!ls\`
- \`rdrg -p "a question"\` in Terminal answers once, and works with pipes.`);
    if (c === 'topics') return out(Object.entries(GROUPS).map(([g, l]) => `**${g}**\n${l.map(x => x.title).join(', ')}`).join('\n\n') + '\n\nI also write things, do sums, convert units and look after small errands. **/help** has more.');
    if (c === 'size' || c === 'model' || c === 'style') return Object.hasOwn(SIZES, arg) ? setSize(arg) : out(`${Object.entries(SIZES).map(([k, v]) => `- ${k === talk.st.size ? `**${k}**` : k}: ${v}`).join('\n')}\n\nType \`/size lake\`, or press the word under the box.`);
    if (c === 'memory') { const l = memo(); return out(l.length ? `From ~/RDRG.md:\n${l.map(x => `- ${x}`).join('\n')}\n\nIt's an ordinary file. Change it in Scribble with \`!edit ~/RDRG.md\`` : 'Nothing yet. Say **remember that** and something, and I\'ll keep it in ~/RDRG.md.'); }
    if (c === 'init') { if (fs.exists(MEMO)) return note('There’s already a RDRG.md in your home folder.'); newMemo(); return note('Made ~/RDRG.md. Add lines that start with “- ”, such as “- my name is Jo” or “- short answers”.'); }
    if (c === 'save') { if (said.length < 2) return note('There’s nothing to save yet.'); fs.mkdir(fs.HOME + '/Documents', true); const p = fs.freeName(fs.HOME + '/Documents', 'Conversation.txt'); fs.write(p, said.filter(s => !s.startsWith('You: /')).join('\n\n') + '\n'); return note(`Saved as ${fs.nice(p)}`); }
    if (c === 'copy') { if (!last) return note('I haven’t said anything worth copying yet.'); const ok = () => gone || note('Copied.'), no = () => gone || note('The browser won’t let me near the clipboard.'); return navigator.clipboard ? navigator.clipboard.writeText(flat(last)).then(ok, no) : no(); }
    if (c === 'cost') { const m = Math.max(1, Math.round((Date.now() - began) / 60000)); return note(`0 pebbles, 0 tokens. ${turn} ${turn === 1 ? 'question' : 'questions'} in ${m} ${m === 1 ? 'minute' : 'minutes'}, and nothing was sent anywhere.`); }
    if (c === 'clear' || c === 'new' || c === 'reset') { t.log.replaceChildren(); const s = talk.st.size; talk = makeTalk({ name: talk.st.name, size: s }); said.length = 0; last = ''; welcome(); return foot(); }
    if (c === 'exit' || c === 'quit') return leave();
    if (c === 'compact') return note('I only keep the subject and what I’ve told you about it, so I’m already quite compact.');
    note(`There’s no /${c}. Type /help to see what there is.`, 'c-red');
  }
  function leave() { stop(); t.leave(turn); }
  function stop() { if (gone) return; gone = true; if (busy) busy.stop = true; asking?.end('no'); hint.remove(); pop.remove(); t.row.classList.remove('rd-row'); t.row.hidden = false; t.log.removeAttribute('aria-busy'); }

  // The list of commands, while you type one.
  function suggest() {
    const v = t.input.value.toLowerCase();
    menu = v[0] === '/' && !/\s/.test(v) ? Object.keys(COMMANDS).filter(k => k.startsWith(v)) : [];
    menuAt = Math.min(menuAt, Math.max(0, menu.length - 1));
    pop.hidden = !menu.length;
    pop.replaceChildren(...menu.map((k, i) => h('div', { role: 'option', class: i === menuAt ? 'on' : '', 'aria-selected': String(i === menuAt), onpointerdown: e => e.preventDefault(), onclick: () => { t.input.value = ''; suggest(); say(k); } }, h('span', {}, k), h('span', { class: 'c-dim' }, COMMANDS[k]))));
    if (menu.length) t.down();
  }
  t.input.addEventListener('input', () => { if (!gone) { menuAt = 0; suggest(); } });

  t.log.replaceChildren();
  t.row.classList.add('rd-row');
  t.prompt.textContent = '❯ ';
  t.row.after(hint, pop);
  t.input.placeholder = 'Ask rdrg anything';
  welcome(); foot();
  if (first) say(first);

  return {
    stop,
    enter() {
      if (menu.length && t.input.value !== menu[menuAt]) t.input.value = menu[menuAt];
      const line = t.input.value.trim();
      t.input.value = ''; suggest();
      if (!line) { if (busy) busy.skip = true; return; }
      if (past[past.length - 1] !== line) past.push(line);
      at = past.length;
      say(line);
    },
    tab() { if (menu.length) { t.input.value = menu[menuAt]; suggest(); } },
    recall(d) {
      if (menu.length) { menuAt = (menuAt + d + menu.length) % menu.length; return suggest(); }
      if (at === past.length) draft = t.input.value;
      at = Math.max(0, Math.min(past.length, at + d));
      t.input.value = at === past.length ? draft : past[at];
      t.input.setSelectionRange(t.input.value.length, t.input.value.length);
    },
    // Esc and Ctrl C. Returns whether there was something to stop.
    escape() { if (asking) asking.end('no'); else if (busy) busy.stop = true; else if (t.input.value) { t.input.value = ''; suggest(); } else return false; return true; },
    clear: () => command('/clear'),
    slash() { t.input.value = '/'; suggest(); },
    focus: () => { if (asking) asking.focus(); else t.input.focus({ preventScroll: true }); },
  };
}

// One question, one answer, as plain text. For `rdrg -p`, and for pipes.
export function once(line, extra) {
  const talk = makeTalk({}), work = extra && /^(proof ?read|summari[sz]e|check|count words)/i.exec(line);
  const r = talk.reply(work ? `${work[0]}: ${extra}` : line);
  return r.act ? 'I only do things when I can ask you first. Type “rdrg” on its own, and say that again.' : flat(r.md);
}
