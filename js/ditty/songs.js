// Tunes are plain text, so you can read one in Scribble or Terminal, or write one there.
// A note is step:row, or step:row:length. Steps are 0 to 15 and row 0 is the lowest.
import { SCALES, LAYERS, ROWS, STEPS, voicesOf } from './synth.js';

export const LETTERS = 'ABCD';
const within = (n, lo, hi, other) => Number.isFinite(+n) ? Math.max(lo, Math.min(hi, +n)) : other;

export const blank = () => ({ tempo: 104, swing: 0, scale: 'sunny', key: 0, order: [0],
  parts: { tune: { voice: 'glass', vol: 8 }, low: { voice: 'sub', vol: 8 }, pad: { voice: 'fog', vol: 6 }, beat: { voice: 'pond', vol: 8 } },
  bars: Array.from({ length: 4 }, () => ({ tune: [], low: [], pad: [], beat: [] })) });

// Anything it doesn't understand is skipped.
export function read(text) {
  const s = blank();
  for (const line of text.split('\n')) {
    const [a, b, ...rest] = line.trim().split(/\s+/), bar = LETTERS.indexOf(a);
    if (a === 'tempo') s.tempo = Math.round(within(b, 50, 200, 104));
    else if (a === 'swing') s.swing = Math.round(within(b, 0, 10, 0));
    else if (a === 'scale' && Object.hasOwn(SCALES, b || '')) s.scale = b;
    else if (a === 'key') s.key = Math.round(within(b, 0, 11, 0));
    else if (a === 'order') { const o = [b, ...rest].map(x => LETTERS.indexOf(x || '?')).filter(i => i >= 0).slice(0, 32); if (o.length) s.order = o; }
    else if (LAYERS.includes(a)) { if (Object.hasOwn(voicesOf(a), b || '')) s.parts[a].voice = b; s.parts[a].vol = Math.round(within(rest[0], 0, 10, 8)); if (rest[1] === 'off') s.parts[a].mute = true; }
    else if (a && bar >= 0 && LAYERS.includes(b)) s.bars[bar][b] = rest.map(n => n.split(':').map(Number)).filter(([t, r, l = 1]) => t >= 0 && t < STEPS && r >= 0 && r < ROWS[b] && l > 0 && [t, r, l].every(Number.isInteger)).map(([t, r, l = 1]) => b === 'beat' ? [t, r] : [t, r, Math.min(l, STEPS - t)]);
  }
  return s;
}
export function write(s) {
  const out = ['ditty 1', `tempo ${s.tempo}`, `swing ${s.swing}`, `scale ${s.scale}`, `key ${s.key}`, ...LAYERS.map(l => `${l} ${s.parts[l].voice} ${s.parts[l].vol}${s.parts[l].mute ? ' off' : ''}`), `order ${s.order.map(i => LETTERS[i]).join(' ')}`];
  s.bars.forEach((b, i) => LAYERS.forEach(l => { if (b[l].length) out.push(`${LETTERS[i]} ${l} ` + [...b[l]].sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(n => n.join(':')).join(' ')); }));
  return out.join('\n') + '\n';
}

export const SONGS = {
  Lagoon: `ditty 1
tempo 98
swing 2
scale proper
tune glass 8
low sub 8
pad fog 6
beat pond 7
order A B C D A B C D
A tune 0:7:2 3:6 4:4:3 8:4 10:5 12:4:3
A low 0:0:3 6:0 8:0:3 14:4
A pad 0:0:15 0:2:15 0:4:15
A beat 0:0 8:0 10:0 4:1 12:1 2:3 6:3 10:3 14:3 7:4 15:5
B tune 0:7:2 3:8 4:9:3 8:9 10:8 12:7:3
B low 0:5:3 6:5 8:5:3 14:5
B pad 0:2:15 0:5:15 0:7:15
B beat 0:0 8:0 10:0 4:1 12:1 2:3 6:3 10:3 14:3 7:4
C tune 0:9:2 3:8 4:7:3 8:5:2 11:7 12:5:4
C low 0:3:3 6:3 8:3:3 14:3
C pad 0:3:15 0:5:15 0:7:15
C beat 0:0 8:0 10:0 4:1 12:1 2:3 6:3 10:3 14:3 7:4 15:5
D tune 0:4:2 3:5 4:6:3 8:8:2 11:6 12:4:4
D low 0:4:3 6:4 8:4:3 14:6
D pad 0:4:15 0:6:15 0:8:15
D beat 0:0 8:0 10:0 4:1 12:1 2:3 6:3 10:3 14:3 13:4 14:4 15:6
`,
  'Rain on the roof': `ditty 1
tempo 72
swing 3
scale moody
key 2
tune box 8
low upright 7
pad tide 5
beat kitchen 5
order A B C D A B C D
A tune 0:9 4:7 6:8 8:9:2 12:11:2
A low 0:0:4 8:4:3
A pad 0:0:15 0:2:15 0:4:15
A beat 0:0 8:0 4:3 12:3 6:4 14:4
B tune 0:7 4:5 6:7 8:9:4
B low 0:5:4 8:5:3
B pad 0:2:15 0:5:15 0:7:15
B beat 0:0 8:0 4:3 12:3 10:4
C tune 0:11:2 4:9 6:8 8:9:2 12:6:3
C low 0:2:4 8:6:3
C pad 0:2:15 0:4:15 0:6:15
C beat 0:0 8:0 4:3 12:3 6:4 15:4
D tune 0:8:2 4:10 6:8 8:6:6
D low 0:6:4 8:3:3
D pad 0:3:15 0:6:15 0:8:15
D beat 0:0 8:0 4:3 12:3 2:4 7:4 11:4
`,
  'Duck parade': `ditty 1
tempo 122
swing 0
scale proper
key 5
tune reed 8
low tuba 9
pad pianola 7
beat pond 8
order A B A D C B A D
A tune 0:4 2:4 4:7:2 8:9 10:7 12:9:3
A low 0:0:2 4:4:2 8:0:2 12:4:2
A pad 2:2 2:4 6:2 6:4 10:2 10:4 14:2 14:4
A beat 0:0 8:0 4:1 12:1 2:2 6:2 10:2 14:2 15:7
B tune 0:8 2:8 4:6:2 8:8 10:10 12:8:3
B low 0:4:2 4:1:2 8:4:2 12:1:2
B pad 2:4 2:6 6:4 6:6 10:4 10:6 14:4 14:6
B beat 0:0 8:0 4:1 12:1 2:2 6:2 10:2 14:2
C tune 0:9 2:10 4:9 6:7 8:5:3 12:7:3
C low 0:3:2 4:0:2 8:3:2 12:0:2
C pad 2:3 2:5 6:3 6:5 10:3 10:5 14:3 14:5
C beat 0:0 8:0 4:1 12:1 2:2 6:2 10:2 14:2 13:7 15:7
D tune 0:6 2:8 4:6 6:5 8:4:2 12:7:3
D low 0:4:2 4:4:2 8:4:2 12:0:3
D pad 2:4 2:6 6:4 6:6 10:4 10:6 12:0:3 12:2:3 12:4:3
D beat 0:0 4:0 8:0 12:0 2:2 6:2 10:2 12:1 14:7 15:7
`,
  'The fan is loud': `ditty 1
tempo 126
swing 1
scale rainy
key 9
tune organ 6
low rubber 8
pad choir 5
beat machine 8
order A A B B C D
A low 0:0 3:0 6:0 8:1 11:0 14:4
A beat 0:0 4:0 8:0 12:0 4:2 12:2 2:4 6:4 10:4 14:4
B tune 0:5 3:7 6:6:2 10:5 12:3:3
B low 0:0 3:0 6:0 8:1 11:0 14:4
B beat 0:0 4:0 8:0 12:0 4:2 12:2 2:4 6:4 10:4 14:4 7:6 15:6
C tune 0:8 3:7 6:6:2 10:7 12:5:3
C low 0:2 3:2 6:2 8:3 11:2 14:1
C pad 0:2:15 0:5:15 0:7:15
C beat 0:0 4:0 8:0 12:0 4:2 12:2 2:4 6:4 10:4 14:4
D tune 0:10 2:9 4:8 6:7 8:6 10:5 12:3:4
D low 0:3 3:3 6:3 8:4 11:4 14:4
D pad 0:3:15 0:5:15 0:8:15
D beat 0:0 4:0 8:0 12:0 13:1 14:1 15:1 2:4 6:4 10:4 15:7
`,
};

// Makes something up. Chords first, then a bass that follows them, then a tune that mostly lands on them.
export function surprise(r = Math.random) {
  const pick = a => a[Math.floor(r() * a.length)], s = blank();
  s.scale = pick(['sunny', 'rainy', 'proper', 'moody', 'proper', 'moody', 'dream']);
  s.key = Math.floor(r() * 12); s.tempo = 76 + Math.floor(r() * 56); s.swing = pick([0, 0, 2, 4, 6]);
  s.parts = { tune: { voice: pick(['glass', 'box', 'string', 'reed', 'organ', 'frogs']), vol: 8 }, low: { voice: pick(['sub', 'upright', 'rubber', 'tuba']), vol: 8 }, pad: { voice: pick(['fog', 'tide', 'choir', 'pianola']), vol: 6 }, beat: { voice: pick(['pond', 'machine', 'kitchen']), vol: 7 } };
  const seven = SCALES[s.scale][1].length === 7, n = SCALES[s.scale][1].length;
  const roots = pick(seven ? [[0, 5, 3, 4], [0, 3, 4, 0], [0, 4, 5, 3], [5, 3, 0, 4]] : [[0, 3, 1, 2], [0, 2, 4, 3], [0, 1, 3, 2]]);
  const rhythm = pick([[0, 3, 4, 8, 10, 12], [0, 2, 4, 7, 8, 12], [0, 4, 6, 8, 11, 12, 14], [0, 3, 6, 8, 12]]), foot = pick([[0, 6, 8], [0, 3, 8, 11], [0, 4, 8, 12], [0, 8, 10, 14]]);
  const drums = pick([[[0, 0], [8, 0], [10, 0], [4, 1], [12, 1], [2, 3], [6, 3], [10, 3], [14, 3]], [[0, 0], [4, 0], [8, 0], [12, 0], [4, 1], [12, 1], [2, 3], [6, 3], [10, 3], [14, 3]], [[0, 0], [7, 0], [10, 0], [8, 1], [0, 3], [4, 3], [12, 3], [14, 2]]]);
  let at = n;
  s.bars.forEach((b, i) => {
    const chord = [0, 2, 4].map(k => roots[i] + k);
    b.pad = chord.filter(x => x < 12).map(x => [0, x, 15]);
    b.low = foot.map((t, k) => [t, r() < .25 ? Math.min(11, roots[i] + (seven ? 4 : 3)) : roots[i], Math.min(3, (foot[k + 1] ?? 16) - t)]);
    b.tune = rhythm.filter(() => r() < .88).map(t => {
      at = Math.max(1, Math.min(11, at + pick([-2, -1, -1, 0, 1, 1, 2])));
      if (t % 4 === 0) at = Array.from({ length: 12 }, (_, x) => x).filter(x => chord.some(c => (x - c) % n === 0)).sort((x, y) => Math.abs(x - at) - Math.abs(y - at))[0];
      return [t, at, t === 12 ? 3 : 1];
    });
    b.beat = drums.map(d => [...d]);
    if (i % 2) b.beat.push([15, pick([4, 5, 6, 7])], [13, pick([2, 5])]);
  });
  s.order = [0, 1, 2, 3, 0, 1, 2, 3];
  return s;
}
