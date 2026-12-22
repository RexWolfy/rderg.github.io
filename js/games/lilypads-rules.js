// The rules of Lilypads: how ponds are made, and how to work one out without ever guessing.
import { random } from './tidewater-rules.js';

export const WAYS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // the six directions, clockwise from the right
export const SIZES = {
  puddle: { name: 'Puddle', r: 3, trim: 4, frogs: 7, flies: 3 },
  pond: { name: 'Pond', r: 4, trim: 8, frogs: 14, flies: 7 },
  lake: { name: 'Lake', r: 5, trim: 14, frogs: 24, flies: 12 },
};

// A pond is a list of pads. Each pad is { q, r, near: [pads touching it], frog, count, fly }.
// `fly` is the direction a dragonfly faces. Its number counts every frog that way, up to the bank.
function shape(rnd, { r: R, trim }) {
  const pads = new Map(), key = (q, r) => q + ',' + r;
  for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (Math.abs(q + r) <= R) pads.set(key(q, r), { q, r });
  const near = p => WAYS.map(([a, b]) => pads.get(key(p.q + a, p.r + b)));
  // Nibble at the edge so no two ponds have the same outline.
  for (let t = 0; trim > 0 && t < 200; t++) {
    const list = [...pads.values()], p = list[Math.floor(rnd() * list.length)], n = near(p).filter(Boolean).length;
    if (n > 4 || n < 3 || near(p).some(x => x && near(x).filter(Boolean).length < 4)) continue;
    pads.delete(key(p.q, p.r));
    trim--;
  }
  const list = [...pads.values()];
  list.forEach((p, i) => { p.i = i; });
  for (const p of list) {
    p.near = near(p).filter(Boolean).map(x => x.i);
    p.lines = WAYS.map(([a, b]) => { const out = []; for (let k = 1; ; k++) { const x = pads.get(key(p.q + a * k, p.r + b * k)); if (!x) { if (k > R * 2) break; continue; } out.push(x.i); } return out; });
  }
  return list;
}
export const sees = p => p.fly == null ? p.near : p.lines[p.fly];

// Opens a pad, and everything round it when it counts nothing. Returns what opened, in order.
export function openFrom(pads, open, start) {
  const out = [], queue = [start];
  while (queue.length) {
    const i = queue.shift();
    if (open.has(i) || pads[i].frog) continue;
    open.add(i);
    out.push(i);
    if (pads[i].fly == null && !pads[i].count) queue.push(...pads[i].near);
  }
  return out;
}

// What can be worked out from the open pads. Returns the first certain thing:
// { safe: [pads], frogs: [pads], because: [the clues that prove it] } or null.
export function deduce(pads, open, frogs, total) {
  const clues = [];
  for (const i of open) {
    const all = sees(pads[i]), unknown = all.filter(x => !open.has(x) && !frogs.has(x));
    if (unknown.length) clues.push({ i: [i], set: new Set(unknown), n: pads[i].count - all.filter(x => frogs.has(x)).length });
  }
  for (const c of clues) {
    if (c.n === 0) return { safe: [...c.set], frogs: [], because: c.i };
    if (c.n === c.set.size) return { safe: [], frogs: [...c.set], because: c.i };
  }
  const rest = pads.filter(p => !open.has(p.i) && !frogs.has(p.i)).map(p => p.i);
  if (rest.length) {
    const c = { i: [], set: new Set(rest), n: total - frogs.size };
    if (c.n === 0) return { safe: rest, frogs: [], because: [], last: true };
    if (c.n === rest.length) return { safe: [], frogs: rest, because: [], last: true };
    if (rest.length < 14) clues.push(c);
  }
  // Two clues together: if A needs so many more frogs than B that all of A's own pads are frogs, B's own are clear.
  for (const a of clues) for (const b of clues) {
    if (a === b) continue;
    const own = [...a.set].filter(x => !b.set.has(x)), theirs = [...b.set].filter(x => !a.set.has(x));
    if (own.length === a.set.size) continue;
    if (a.n - b.n === own.length && (own.length || theirs.length)) return { safe: theirs, frogs: own, because: [...a.i, ...b.i], pair: true, last: !a.i.length || !b.i.length };
  }
  return null;
}

// Plays a pond through. `done` says whether it can be finished without a guess, `open` how far it got.
export function tryOut(pads, start, total) {
  const open = new Set(), frogs = new Set();
  let pairs = 0;
  openFrom(pads, open, start);
  for (;;) {
    const done = open.size + total === pads.length, d = done ? null : deduce(pads, open, frogs, total);
    if (!d) return { done, pairs, open, frogs };
    if (d.pair) pairs++;
    d.frogs.forEach(x => frogs.add(x));
    d.safe.forEach(x => openFrom(pads, open, x));
  }
}

const recount = pads => { for (const p of pads) p.count = p.frog ? 0 : sees(p).filter(x => pads[x].frog).length; };
export function makePond(seed, size) {
  const s = SIZES[size], rnd = random(seed), pick = list => list[Math.floor(rnd() * list.length)];
  let best = null;
  for (let t = 0; t < 25; t++) {
    const pads = shape(rnd, s), start = pick(pads.filter(p => p.near.length === 6)).i;
    // The first pads you see are clear, so there is always somewhere to begin.
    const keep = new Set([start, ...pads[start].near]);
    for (let k = 0; k < s.frogs;) { const p = pick(pads); if (!p.frog && !keep.has(p.i)) { p.frog = true; k++; } }
    for (let k = 0, g = 0; k < s.flies && g < 300; g++) {
      const p = pick(pads), way = Math.floor(rnd() * 6);
      if (p.frog || p.i === start || p.fly != null || p.lines[way].length < 3) continue;
      p.fly = way;
      k++;
    }
    recount(pads);
    let how = tryOut(pads, start, s.frogs);
    // Where it can't be worked out, move one of the hidden frogs and look again. Keep changes that help.
    for (let g = 0; !how.done && g < 60; g++) {
      const hidden = pads.filter(p => !how.open.has(p.i)), a = pick(hidden.filter(p => p.frog && !how.frogs.has(p.i))), b = pick(hidden.filter(p => !p.frog && !keep.has(p.i)));
      if (!a || !b) break;
      const [fa, fb] = [a.fly, b.fly];
      a.frog = false; b.frog = true; a.fly = b.fly; delete b.fly;
      if (a.fly != null && a.lines[a.fly].length < 2) delete a.fly;
      recount(pads);
      const next = tryOut(pads, start, s.frogs);
      if (next.done || next.open.size >= how.open.size) { how = next; continue; }
      a.frog = true; b.frog = false; a.fly = fa; b.fly = fb;
      recount(pads);
    }
    if (!how.done) continue;
    if (!best || how.pairs > best.pairs) best = { pads, start, frogs: s.frogs, pairs: how.pairs, tried: t };
    if (how.pairs >= { puddle: 1, pond: 3, lake: 4 }[size]) break;
  }
  return best;
}
