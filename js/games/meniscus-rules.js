// The rules of Meniscus, with nothing about how it looks. The level maker uses this file too.
// A level is rows joined with "/". Each cell is one character:
//   .  floor     #  wall      o  drain     ~  honey (a drop stops when it reaches it)
//   1-4 drops    +  cork (slides, never joins)
//   a-d  a film that only lets drop 1-4 through     w-z  a dye that turns a drop into 1-4
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const CORK = -1;

export function parse(text) {
  const rows = text.split('/'), W = rows[0].length, H = rows.length, cells = [], pieces = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const drop = '1234'.indexOf(ch);
    if (drop >= 0 || ch === '+') { pieces.push({ id: pieces.length, c: ch === '+' ? CORK : drop, p: y * W + x, n: 1 }); ch = '.'; }
    cells.push(ch);
  }));
  return { W, H, cells, pieces };
}

// Tilts the tray. Gives back the new pieces, and what happened to each one on the way.
export function tilt({ W, H, cells }, pieces, dir) {
  const [dx, dy] = DIRS[dir], step = dy * W + dx, at = new Map(), out = [], moves = [];
  const front = q => (dx ? q.p % W * dx : Math.floor(q.p / W) * dy);
  for (const q of [...pieces].sort((a, b) => front(b) - front(a))) {
    let p = q.p, c = q.c, into = null, lost = false;
    const dyed = [];
    for (;;) {
      const x = p % W + dx, y = Math.floor(p / W) + dy, n = p + step;
      if (x < 0 || y < 0 || x >= W || y >= H) break;
      const cell = cells[n], film = 'abcd'.indexOf(cell);
      if (cell === '#' || (film >= 0 && film !== c)) break;
      const other = at.get(n);
      if (other) { if (other.c === c && c !== CORK) { p = n; into = other; } break; }
      p = n;
      if (cell === 'o') { lost = true; break; }
      const dye = 'wxyz'.indexOf(cell);
      if (dye >= 0 && c !== CORK && dye !== c) { c = dye; dyed.push([p, c]); }
      if (cell === '~') break;
    }
    moves.push({ id: q.id, from: q.p, to: p, c: q.c, dyed, into: into?.id ?? null, lost });
    if (into) into.n += q.n;
    else if (!lost) { const next = { id: q.id, c, p, n: q.n }; at.set(p, next); out.push(next); }
  }
  return { pieces: out, moves, moved: moves.some(m => m.from !== m.to), lost: moves.some(m => m.lost && m.c !== CORK) };
}

// Finished when no colour has more than one drop left.
export function done(pieces) {
  const seen = new Set();
  for (const { c } of pieces) if (c !== CORK) { if (seen.has(c)) return false; seen.add(c); }
  return true;
}

const keyOf = pieces => pieces.map(q => q.p * 8 + q.c + 1).sort((a, b) => a - b).join();
// The shortest way to finish from here, as a list of tilts, or null.
export function solve(level, pieces = level.pieces, limit = 40000) {
  if (done(pieces)) return [];
  const seen = new Set([keyOf(pieces)]);
  let layer = [{ pieces, path: null }];
  while (layer.length) {
    const next = [];
    for (const s of layer) for (const dir in DIRS) {
      const t = tilt(level, s.pieces, dir);
      if (!t.moved || t.lost) continue;
      const k = keyOf(t.pieces);
      if (seen.has(k)) continue;
      seen.add(k);
      const path = { dir, back: s.path };
      if (done(t.pieces)) { const list = []; for (let q = path; q; q = q.back) list.unshift(q.dir); return Object.assign(list, { seen: seen.size }); }
      if (seen.size > limit) return null;
      next.push({ pieces: t.pieces, path });
    }
    layer = next;
  }
  return null;
}

// Makes a level from random numbers. `want` is [fewest, most] tilts, and `bits` says what may be in it.
export function make(rnd, { size, colours, each, walls, bits, want, tries = 4000 }) {
  const pick = list => list[Math.floor(rnd() * list.length)];
  for (let t = 0; t < tries; t++) {
    const [W, H] = pick(size), g = Array(W * H).fill('.');
    // Everything fixed is placed in matching pairs, so the tray looks as if somebody meant it.
    const mirror = pick([i => W * H - 1 - i, i => Math.floor(i / W) * W + W - 1 - i % W, i => (H - 1 - Math.floor(i / W)) * W + i % W]);
    const put = (ch, n) => { for (let k = 0, guard = 0; k < n && guard < 90; guard++) { const i = Math.floor(rnd() * g.length), j = mirror(i); if (g[i] !== '.' || g[j] !== '.') continue; g[i] = g[j] = ch; k += i === j ? 1 : 2; } };
    put('#', walls[0] + Math.floor(rnd() * (walls[1] - walls[0] + 1)));
    const n = pick(colours);
    for (const b of bits) {
      if (b === 'film') put('abcd'[Math.floor(rnd() * n)], 2);
      else if (b === 'dye') put('wxyz'[Math.floor(rnd() * n)], pick([1, 2]));
      else if (b === 'drain') put('o', pick([1, 2, 2, 4]));
      else if (b === 'honey') put('~', pick([1, 2, 2, 4]));
    }
    const free = g.map((c, i) => c === '.' ? i : -1).filter(i => i >= 0);
    const place = ch => { const k = Math.floor(rnd() * free.length), i = free.splice(k, 1)[0]; if (i != null) g[i] = ch; };
    for (let c = 0; c < n; c++) for (let k = 0, m = pick(each); k < m; k++) place('1234'[c]);
    if (bits.includes('cork')) for (let k = pick([1, 1, 2, 3]); k--;) place('+');
    const text = Array.from({ length: H }, (_, y) => g.slice(y * W, y * W + W).join('')).join('/');
    const level = parse(text), way = solve(level, level.pieces, 12000);
    if (!way || way.length < want[0] || way.length > want[1]) continue;
    // Each special thing has to matter: without it, the answer should change.
    const useful = [...new Set(text.match(/[a-dw-zo~+]/g) || [])].every(ch => solve(parse(text.replaceAll(ch, '.')), undefined, 12000)?.length !== way.length);
    if (useful) return { text, par: way.length, seen: way.seen };
  }
  return null;
}
