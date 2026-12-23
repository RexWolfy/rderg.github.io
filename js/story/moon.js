// Looks through the Pictures folder for one particular thing.
import * as fs from '../core/fs.js';
import { W } from './index.js';

const hull = pts => {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => { const o = []; for (const p of list) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...half(pts), ...half([...pts].reverse())];
};
// Gives back what is wrong with a picture, or { moon } when nothing is.
async function judge(src) {
  const img = new Image();
  img.src = src;
  try { await img.decode(); } catch { return 'dim'; }
  const k = 120 / Math.max(img.width, img.height), w = Math.max(1, Math.round(img.width * k)), hh = Math.max(1, Math.round(img.height * k)), n = w * hh;
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.canvas.width = w; c.canvas.height = hh;
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.drawImage(img, 0, 0, w, hh);
  const d = c.getImageData(0, 0, w, hh).data, lum = Array.from({ length: n }, (_, i) => d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
  // The sky is whatever the edge of the picture mostly is.
  const edge = lum.filter((_, i) => i < w || i >= n - w || i % w === 0 || i % w === w - 1).sort((a, b) => a - b), sky = edge[edge.length >> 1];
  if (sky > 105) return edge[Math.floor(edge.length * .1)] < 90 ? 'big' : 'day';
  const lit = lum.map(l => l > Math.max(135, sky + 60));
  // Finds each separate patch of light, biggest first.
  const seen = new Uint8Array(n), patches = [];
  const near = i => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter(j => j >= 0 && j < n && !seen[j]);
  const flood = (from, may) => { const out = [], todo = [from]; seen[from] = 1; while (todo.length) { const i = todo.pop(); out.push(i); for (const j of near(i)) if (may(j)) { seen[j] = 1; todo.push(j); } } return out; };
  for (let i = 0; i < n; i++) if (lit[i] && !seen[i]) patches.push(flood(i, j => lit[j]));
  patches.sort((a, b) => b.length - a.length);
  if (!patches.length) return 'dim';
  const one = patches[0], total = patches.reduce((a, p) => a + p.length, 0);
  if (patches.filter(p => p.length > one.length * .4).length > 1 || one.length < total * .6) return 'many';
  if (one.length < n * .006) return 'small';
  if (one.length > n * .7) return 'big';
  const h = hull(one.flatMap(i => { const x = i % w, y = i / w | 0; return [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]; }));
  let area = 0, wide = 0;
  h.forEach((p, i) => { const q = h[(i + 1) % h.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2; for (const r of h) wide = Math.max(wide, Math.hypot(p[0] - r[0], p[1] - r[1])); });
  if (area / (Math.PI * wide * wide / 4) < .76) return 'shape';
  // Craters are fine, so only a bite out of the side counts against it. Holes are filled by walking in from the edge.
  seen.fill(0);
  const mine = new Set(one);
  let outside = 0;
  for (let i = 0; i < n; i++) if ((i < w || i >= n - w || i % w === 0 || i % w === w - 1) && !mine.has(i) && !seen[i]) outside += flood(i, j => !mine.has(j)).length;
  if ((n - outside) / area < .78) return 'shape';
  const xs = h.map(p => p[0]), ys = h.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2 / k, cy = (Math.min(...ys) + Math.max(...ys)) / 2 / k, r = wide / 2 / k * 1.04;
  const m = document.createElement('canvas').getContext('2d');
  m.canvas.width = m.canvas.height = 260;
  m.beginPath(); m.arc(130, 130, 130, 0, 7); m.clip();
  m.drawImage(img, cx - r, cy - r, r * 2, r * 2, 0, 0, 260, 260);
  return { moon: m.canvas.toDataURL('image/png') };
}
export async function findMoon() {
  const folder = fs.HOME + '/Pictures', pics = [];
  const walk = d => { for (const i of fs.list(d)) i.node.dir ? walk(i.path) : !i.node.ours && fs.kind(i.path, i.node) === 'picture' && pics.push(i.node); };
  if (fs.isDir(folder)) walk(folder);
  if (!pics.length) return { say: W.moth.none };
  let first;
  for (const p of pics.sort((a, b) => b.time - a.time).slice(0, 40)) { const r = await judge(p.text); if (r.moon) return { say: W.moth.yes, moon: r.moon }; first ??= r; }
  return { say: W.moth[first] };
}
