// Dabble's brushes. Each one draws a piece of a stroke onto a layer; the easel then lays the layer over the picture.
// ctx.begin(p) and ctx.move(a, b) get points as { x, y, t }. `size` is roughly the width in picture pixels.
import { thingPic } from '../core/things.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
export const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${rgb(c).join()},${a})`;
export const darker = (c, k) => '#' + rgb(c).map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('');
const paler = (c, k) => '#' + rgb(c).map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('');

function line(c, a, b, w) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
// Calls f at even steps along a line, so quick strokes have no gaps.
function along(s, a, b, gap, f) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
  let at = gap - (s.left || 0);
  for (; at <= d; at += gap) f(a.x + (b.x - a.x) * at / d, a.y + (b.y - a.y) * at / d, ang);
  s.left = d - (at - gap);
}
// A soft wobbly blot.
function blot(c, x, y, r, seed) {
  c.beginPath();
  for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, k = r * (.9 + .07 * Math.sin(a * 3 + seed) + .04 * Math.sin(a * 5 - seed * 1.7)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
  c.fill();
}

// `how` says how the finished layer goes on the paper: { alpha, blend }.
export const BRUSHES = {
  pencil: { name: 'Pencil', size: 5, how: { alpha: .92 },
    move(c, a, b, s) { c.fillStyle = s.color; along(s, a, b, Math.max(.7, s.size * .14), (x, y) => { for (let i = 0; i < 3 + s.size * .35; i++) { const r = Math.sqrt(Math.random()) * s.size / 2, t = rnd(0, TAU); c.globalAlpha = rnd(.12, .5); c.fillRect(x + Math.cos(t) * r, y + Math.sin(t) * r, 1.1, 1.1); } }); c.globalAlpha = 1; } },
  ink: { name: 'Ink', size: 12, how: {},
    begin(c, p, s) { s.w = s.size * .55; c.fillStyle = s.color; c.beginPath(); c.arc(p.x, p.y, s.w / 2, 0, TAU); c.fill(); },
    // Thin when you hurry, thick when you don't.
    move(c, a, b, s) { const v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(4, b.t - a.t), want = s.size * Math.max(.22, 1.15 - v * .42), n = 4, w0 = s.w; c.strokeStyle = s.color; for (let i = 0; i < n; i++) { const p = k => ({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }); s.w += (want - s.w) * .09; line(c, p(i), p(i + 1), (w0 + s.w) / 2); } } },
  marker: { name: 'Marker', size: 26, how: { alpha: .62, blend: 'multiply' },
    begin(c, p, s) { this.move(c, p, { ...p, x: p.x + .1 }, s); },
    move(c, a, b, s) { c.fillStyle = s.color; const h = s.size / 2, k = h * .42; c.beginPath(); for (const [x, y] of [[a.x - k, a.y + h], [a.x + k, a.y - h], [b.x + k, b.y - h], [b.x - k, b.y + h]]) c.lineTo(x, y); c.fill(); c.strokeStyle = s.color; c.lineWidth = Math.max(2, s.size * .22); c.lineCap = 'round'; for (const p of [a, b]) { c.beginPath(); c.moveTo(p.x - k, p.y + h); c.lineTo(p.x + k, p.y - h); c.stroke(); } } },
  wash: { name: 'Watercolour', size: 54, how: { alpha: .5, blend: 'multiply' }, wet: true,
    begin(c, p, s) { s.seed = rnd(0, 9); this.dab(c, p.x, p.y, s); },
    dab(c, x, y, s) { s.seed += .035; const r = s.size / 2 * (1 + .09 * Math.sin(s.seed * 2.7) + .05 * Math.sin(s.seed * 6.1)); c.fillStyle = s.color; blot(c, x, y, r, s.seed); s.inner.fillStyle = '#000'; blot(s.inner, x, y, Math.max(1, r - 1.5 - s.size * .035), s.seed); },
    move(c, a, b, s) { along(s, a, b, Math.max(2, s.size * .1), (x, y) => this.dab(c, x, y, s)); } },
  spray: { name: 'Spray', size: 60, how: {},
    begin(c, p, s) { this.puff(c, p.x, p.y, s, 3); },
    puff(c, x, y, s, k = 1) { c.fillStyle = s.color; for (let i = 0; i < s.size * 1.1 * k; i++) { const r = Math.abs((Math.random() + Math.random() + Math.random()) / 1.5 - 1) * s.size * .62, t = rnd(0, TAU); c.globalAlpha = rnd(.25, .9); c.fillRect(x + Math.cos(t) * r, y + Math.sin(t) * r, 1.9, 1.9); } c.globalAlpha = 1; },
    move(c, a, b, s) { along(s, a, b, Math.max(3, s.size * .1), (x, y) => this.puff(c, x, y, s, .55)); } },
  ribbon: { name: 'Ribbon', size: 34, how: {},
    // A fan of threads that swings as you turn.
    begin(c, p, s) { s.dir = null; }, move(c, a, b, s) { const d = Math.atan2(b.y - a.y, b.x - a.x); let turn = s.dir == null ? 0 : ((d - s.dir + Math.PI * 3) % TAU) - Math.PI; const from = s.dir ?? d; s.dir = from + turn * .25; const n = 9; for (let i = 0; i < n; i++) { const k = (i / (n - 1) - .5) * s.size, A = from + Math.PI / 2, B = s.dir + Math.PI / 2; c.strokeStyle = i % 3 === 1 ? paler(s.color, .4) : i % 3 ? s.color : darker(s.color, .8); line(c, { x: a.x + Math.cos(A) * k, y: a.y + Math.sin(A) * k }, { x: b.x + Math.cos(B) * k, y: b.y + Math.sin(B) * k }, Math.max(1, s.size / n * 1.3)); } } },
  gold: { name: 'Gold leaf', size: 20, how: {}, prize: 'gold',
    begin(c, p, s) { s.seed = 0; this.dab(c, p.x, p.y, s); },
    dab(c, x, y, s) { const h = s.size / 2, a = x * .021 + y * .013, k = .5 + .5 * Math.sin(a * 3) * Math.cos(y * .03 - x * .01); c.fillStyle = `rgb(${196 + k * 58 | 0},${134 + k * 88 | 0},${36 + k * 88 | 0})`; blot(c, x, y, h, s.seed += .2); if (Math.random() < .3) { c.fillStyle = 'rgba(255,250,214,.95)'; c.fillRect(x + rnd(-h, h) * .7, y + rnd(-h, h) * .7, rnd(1, 2.6), rnd(1, 2.6)); } },
    move(c, a, b, s) { along(s, a, b, Math.max(1.5, s.size * .12), (x, y) => this.dab(c, x, y, s)); } },
  smudge: { name: 'Finger', size: 44, direct: true,
    // Carries a patch of wet paint along, and swaps a little of it for what is underneath.
    move(c, a, b, s) {
      const r = Math.max(3, Math.round(s.size / 2)), n = r * 2;
      along(s, a, b, Math.max(1.5, r * .16), (x, y) => {
        const img = c.getImageData(Math.round(x) - r, Math.round(y) - r, n, n), d = img.data, wet = s.wet;
        if (!wet) { s.wet = Float32Array.from(d); return; }
        for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) {
          const far = Math.hypot(k - r, j - r) / r;
          if (far >= 1 || !d[i + 3]) continue;
          const m = Math.min(1, (1 - far) * 2.2) * .82;
          for (let q = 0; q < 3; q++) { const under = d[i + q]; d[i + q] = Math.round(under + (wet[i + q] - under) * m); wet[i + q] += (under - wet[i + q]) * .12; }
        }
        c.putImageData(img, Math.round(x) - r, Math.round(y) - r);
      });
    } },
  rubber: { name: 'Rubber', size: 40, how: {}, paper: true,
    begin(c, p, s) { c.fillStyle = s.color; c.beginPath(); c.arc(p.x, p.y, s.size / 2, 0, TAU); c.fill(); },
    move(c, a, b, s) { c.strokeStyle = s.color; line(c, a, b, s.size); } },
  fill: { name: 'Paint pot' },
  shape: { name: 'Shapes', size: 8, how: {} },
  stamp: { name: 'Stamps', size: 90, how: {} },
};
export const SHAPES = { line: 'Line', box: 'Box', round: 'Circle', drop: 'Drop', star: 'Star', bubble: 'Speech bubble' };

export function shape(c, kind, a, b, s) {
  let { x: x0, y: y0 } = a, w = b.x - x0, h = b.y - y0;
  if (s.even && kind !== 'line') { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; }
  if (s.even && kind === 'line') { const d = Math.hypot(w, h), t = Math.round(Math.atan2(h, w) / (Math.PI / 12)) * Math.PI / 12; w = Math.cos(t) * d; h = Math.sin(t) * d; }
  const X = Math.min(x0, x0 + w), Y = Math.min(y0, y0 + h), W = Math.abs(w), H = Math.abs(h), cx = X + W / 2, cy = Y + H / 2;
  c.beginPath();
  if (kind === 'line') { c.moveTo(x0, y0); c.lineTo(x0 + w, y0 + h); }
  else if (kind === 'box') c.roundRect(X, Y, W, H, Math.min(W, H, 24) * .25);
  else if (kind === 'round') c.ellipse(cx, cy, W / 2, H / 2, 0, 0, TAU);
  else if (kind === 'drop') { c.moveTo(cx, Y); c.bezierCurveTo(cx + W * .22, Y + H * .28, X + W, Y + H * .44, X + W, Y + H * .66); c.bezierCurveTo(X + W, Y + H * 1.11, X, Y + H * 1.11, X, Y + H * .66); c.bezierCurveTo(X, Y + H * .44, cx - W * .22, Y + H * .28, cx, Y); }
  else if (kind === 'star') for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? .45 : 1; c.lineTo(cx + Math.cos(t) * W / 2 * k, cy + Math.sin(t) * H / 2 * k); }
  else { const r = Math.min(W, H) * .28, B = Y + H * .78; c.moveTo(X + r, Y); c.arcTo(X + W, Y, X + W, B, r); c.arcTo(X + W, B, X, B, r); c.lineTo(X + W * .42, B); c.lineTo(X + W * .2, Y + H); c.lineTo(X + W * .22, B); c.arcTo(X, B, X, Y, r); c.arcTo(X, Y, X + W, Y, r); }
  if (kind !== 'line') c.closePath();
  c.lineJoin = c.lineCap = 'round';
  if (s.solid && kind !== 'line') { c.fillStyle = s.color; c.fill(); }
  else { c.strokeStyle = s.color; c.lineWidth = s.size; c.stroke(); }
}
export function stamp(c, id, x, y, size, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(thingPic(id), -size / 2, -size / 2, size, size); c.restore(); }

// Fills everything of one colour that touches the point. Forgiving, so soft edges don't leave a halo.
export function pour(c, x, y, color) {
  const { width: w, height: h } = c.canvas, img = c.getImageData(0, 0, w, h), d = new Uint32Array(img.data.buffer), px = img.data;
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= w || y >= h) return false;
  const at = (y * w + x) * 4, [r, g, b] = [px[at], px[at + 1], px[at + 2]], [R, G, B] = rgb(color);
  if (Math.abs(r - R) + Math.abs(g - G) + Math.abs(b - B) < 6) return false;
  const seen = new Uint8Array(w * h), like = i => !seen[i] && Math.abs(px[i * 4] - r) + Math.abs(px[i * 4 + 1] - g) + Math.abs(px[i * 4 + 2] - b) < 90;
  const next = (255 << 24 | B << 16 | G << 8 | R) >>> 0, stack = [y * w + x], edge = [];
  while (stack.length) {
    let i = stack.pop();
    if (!like(i)) continue;
    const row = Math.floor(i / w) * w;
    while (i > row && like(i - 1)) i--;
    let up = false, down = false;
    for (; i < row + w && like(i); i++) {
      seen[i] = 1;
      if (i >= w) { const k = like(i - w); if (k && !up) stack.push(i - w); up = k; if (!k && !seen[i - w]) edge.push(i - w); }
      if (i < w * (h - 1)) { const k = like(i + w); if (k && !down) stack.push(i + w); down = k; if (!k && !seen[i + w]) edge.push(i + w); }
    }
    if (i < row + w) edge.push(i);
  }
  for (let i = 0; i < seen.length; i++) if (seen[i]) d[i] = next;
  // Soften the join: pixels just outside get half the new colour, if they were a blend to begin with.
  for (const i of edge) if (!seen[i]) { seen[i] = 1; const k = i * 4, far = Math.abs(px[k] - r) + Math.abs(px[k + 1] - g) + Math.abs(px[k + 2] - b); if (far < 330) { px[k] = (px[k] + R) / 2; px[k + 1] = (px[k + 1] + G) / 2; px[k + 2] = (px[k + 2] + B) / 2; } }
  c.putImageData(img, 0, 0);
  return true;
}
