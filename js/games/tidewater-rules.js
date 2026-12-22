// The rules of Tidewater, a patience with forty cards. The deal checker uses this file too.
// A card is suit * 10 + rank, with ranks 0 to 9 (shown as 1 to 10).
//   Nests: each suit is built from 1 up to 10.
//   Low tide: in the columns, a card goes on one that is a step higher.
//   High tide: a card goes on one that is a step lower.
//   Warm and cool suits must take turns in a column. An empty column takes any card. A rock holds one card.
//   The tide turns after TURN moves. Moves to a nest don't count.
export const COLS = 7, TURN = 7;
export const suit = c => Math.floor(c / 10), rank = c => c % 10;
export const warm = c => suit(c) < 2;

export function random(seed) {
  let s = seed | 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function deal(number, rocks) {
  const rnd = random(number * 104729), pack = Array.from({ length: 40 }, (_, i) => i);
  for (let i = 39; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pack[i], pack[j]] = [pack[j], pack[i]]; }
  return { cols: Array.from({ length: COLS }, (_, c) => pack.filter((_, i) => i % COLS === c)), rocks: Array(rocks).fill(null), nests: [0, 0, 0, 0], count: 0 };
}
export const high = s => Math.floor(s.count / TURN) % 2 === 1;
export const left = s => TURN - s.count % TURN;
export const fits = (s, card, on) => warm(card) !== warm(on) && rank(card) === rank(on) + (high(s) ? 1 : -1);

// Places are written "c3" for a column, "r0" for a rock, "n1" for a nest.
export const cardAt = (s, from) => from[0] === 'c' ? s.cols[from[1]].at(-1) : s.rocks[from[1]];
export function allowed(s, from, to) {
  const card = cardAt(s, from), i = +to[1];
  if (card == null || from === to) return false;
  if (to[0] === 'n') return suit(card) === i && rank(card) === s.nests[i];
  if (to[0] === 'r') return s.rocks[i] === null && from[0] !== 'r';
  return !s.cols[i].length || fits(s, card, s.cols[i].at(-1));
}
export function move(s, from, to) {
  const n = { cols: s.cols.map(c => [...c]), rocks: [...s.rocks], nests: [...s.nests], count: s.count }, i = +to[1];
  const card = cardAt(s, from);
  if (from[0] === 'c') n.cols[from[1]].pop(); else n.rocks[from[1]] = null;
  if (to[0] === 'n') n.nests[i]++; else { n.count++; if (to[0] === 'r') n.rocks[i] = card; else n.cols[i].push(card); }
  return n;
}
export const won = s => s.nests.every(n => n === 10);
export function moves(s) {
  const from = [], out = [];
  s.cols.forEach((c, i) => c.length && from.push('c' + i));
  s.rocks.forEach((c, i) => c !== null && from.push('r' + i));
  for (const f of from) {
    const card = cardAt(s, f);
    if (allowed(s, f, 'n' + suit(card))) out.push([f, 'n' + suit(card)]);
    let empty = false;
    for (let i = 0; i < COLS; i++) {
      if (!s.cols[i].length) { if (empty || (f[0] === 'c' && s.cols[f[1]].length === 1)) continue; empty = true; }
      if (allowed(s, f, 'c' + i)) out.push([f, 'c' + i]);
    }
    const r = s.rocks.indexOf(null);
    if (r >= 0 && f[0] === 'c') out.push([f, 'r' + r]);
  }
  return out;
}

// Looks for a way to finish. Best guesses first, so it is quick when there is one. Used for deals and hints.
const keyOf = s => s.cols.map(c => String.fromCharCode(...c.map(x => x + 48))).sort().join('|') + [...s.rocks].map(x => x ?? 99).sort().join() + '/' + s.count % (TURN * 2);
function worth(s) {
  let v = 0;
  for (const n of s.nests) v += n * 10;
  v += Math.min(...s.nests) * 6;
  for (const r of s.rocks) if (r !== null) v -= 5;
  for (const c of s.cols) {
    if (!c.length) { v += 9; continue; }
    // Cards sitting on top of one that is needed soon are in the way.
    c.forEach((card, i) => { const wait = rank(card) - s.nests[suit(card)]; if (wait < 4) v -= (c.length - 1 - i) * (4 - wait); });
  }
  return v;
}
export function solve(start, limit = 6000) {
  const seen = new Set([keyOf(start)]), buckets = new Map();
  let top = -1e9, count = 0;
  const push = n => { const w = Math.round(worth(n.s) - n.d * .4); (buckets.get(w) || buckets.set(w, []).get(w)).push(n); top = Math.max(top, w); };
  push({ s: start, d: 0, back: null });
  while (buckets.size && count++ < limit) {
    while (!buckets.get(top)?.length) { buckets.delete(top); if (!buckets.size) return null; top = Math.max(...buckets.keys()); }
    const node = buckets.get(top).pop();
    for (const m of moves(node.s)) {
      const s = move(node.s, ...m), next = { s, d: node.d + 1, m, back: node };
      if (won(s)) { const list = []; for (let q = next; q.m; q = q.back) list.unshift(q.m); return list; }
      const k = keyOf(s);
      if (!seen.has(k)) { seen.add(k); push(next); }
    }
  }
  return null;
}
