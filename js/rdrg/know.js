// Everything rdrg knows, and how it finds the right part of it.
// In js/rdrg/know/ each topic starts with a line: @id|words people use, separated by commas|how to call it in a sentence
// The lines after it each start with a mark:
//   = what it is     + a further fact     ? why       > a step        ~ an example    ! a common mistake
//   * good for       - less good for      : in simple words            ^ a question to ask back    & related topics
import here from './know/here.js';
import life from './know/life.js';
import tech from './know/tech.js';
import world from './know/world.js';

// Plain letters only, so that “Don’t!” and “dont” are the same thing.
export const plain = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/c\+\+/g, 'c plus plus').replace(/c#/g, 'c sharp').replace(/['’‘`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const PART = { '=': 'core', '+': 'facts', '?': 'why', '>': 'steps', '~': 'egs', '!': 'slip', '*': 'good', '-': 'bad', ':': 'simple', '^': 'ask', '&': 'near' };
const MANY = ['facts', 'steps', 'egs'];
export const TOPICS = new Map();
export const GROUPS = {};
for (const [group, text] of Object.entries({ 'Everyday life': life, 'Computers and code': tech, 'The world': world, 'This computer': here })) {
  GROUPS[group] = [];
  for (const block of text.split(/\n@/).map(b => b.replace(/^\s*@?/, '').trim()).filter(Boolean)) {
    const [head, ...lines] = block.split('\n'), [id, keys, title] = head.split('|');
    const t = { id, title, group, keys: keys.split(',').map(plain), facts: [], steps: [], egs: [], near: [] };
    for (const l of lines) { const p = PART[l[0]], v = l.slice(1).trim(); if (MANY.includes(p)) t[p].push(v); else if (p === 'near') t.near = v.split(','); else if (p) t[p] = v; }
    TOPICS.set(id, t); GROUPS[group].push(t);
  }
}

// Words that name a topic but also turn up in ordinary sentences. They count only when nothing better does.
const WEAK = new Set('ex down run running scale light book books present pack data chance chances space plot star stars cell cells heart idea ideas character wind wood commit branch code tired sign server servers c ts js py data average time image color colour colors colours rain sea waves water energy rock rocks paint draw design agenda friend friends money spending trip element average element elements memory reading writing learning language meeting gift gifts present container chip camera photo photos art cake dinner sleep happy sad worry nervous fate soul war tax sport running container query index react down key fan frogs settings lunch cat joy lazy exhausted election vote plants boss family parents date baby relationship cough died goal goals decide lottery luck'.split(' '));
const INDEX = [...TOPICS.values()].flatMap(t => t.keys.map((k, i) => ({ t, k, n: k.split(' ').length, i, weak: WEAK.has(k) }))).sort((a, b) => b.k.length - a.k.length);
const SINGLE = INDEX.filter(e => e.n === 1 && e.k.length > 5 && !e.weak);
const COMMON = new Set('about after again being could doing every first great other people really should something their there these thing things think those through today tomorrow under where which while without would write little better please before because always another working having making taking getting texting resting tasting dating sorting parent parents starting staring string planning parking baking'.split(' '));

export function near(a, b, most = 1) {
  if (Math.abs(a.length - b.length) > most) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j], next[j - 1], row[j - 1]); row = next; }
  return row[b.length] <= most || (a.length === b.length && a[0] === b[0] && [...a].filter((c, i) => c !== b[i]).length === 2 && [...a].sort().join() === [...b].sort().join());
}

// The topics in a sentence, in the order they are mentioned. Longer phrases win over the words inside them.
export function find(text, weak = false) {
  let s = ` ${plain(text)} `;
  const hits = new Map();
  const hit = (e, at, score) => { const h = hits.get(e.t); if (h) { h.score += score / 2; h.at = Math.min(h.at, at); } else hits.set(e.t, { t: e.t, at, score, word: e.k }); };
  for (const e of INDEX) {
    let at = s.indexOf(` ${e.k} `);
    if (at < 0 && e.n === 1 && e.k.length > 3) at = s.indexOf(` ${e.k}s `);
    if (at < 0) continue;
    const len = s.slice(at + 1).startsWith(e.k + 's ') ? e.k.length + 1 : e.k.length;
    hit(e, at, e.weak ? 3 : 8 + e.n * 4 + Math.min(6, e.k.length / 2));
    s = s.slice(0, at + 1) + '·'.repeat(len) + s.slice(at + 1 + len);
  }
  // Nothing at all: perhaps it was a typing slip.
  if (!hits.size) s.trim().split(' ').forEach((w, _, l) => { if (w.length > (l.length > 5 ? 8 : 5) && !COMMON.has(w)) { const e = SINGLE.find(x => near(w, x.k)); if (e) hit(e, s.indexOf(w), 7); } });
  const all = [...hits.values()], best = Math.max(0, ...all.map(h => h.score));
  return all.filter(h => weak || h.score >= 7 || h.score >= best).sort((a, b) => a.at - b.at);
}
export const topic = id => TOPICS.get(id);
export const nearTo = t => t.near.map(topic).filter(Boolean);
