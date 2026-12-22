// Ditty's instruments. Every one is made of plain Web Audio parts, so the same code plays live and writes a sound file.
// An instrument is (c, out, t, f, len, v): context, where to send it, start time, pitch, length, loudness.

const osc = (c, type, f, t, end) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(end); return o; };
const amp = (c, out) => { const g = c.createGain(); g.gain.value = 0; g.connect(out); return g; };
const filter = (c, type, f, q, out) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(out); return n; };
// Struck: a quick start, then a long fade.
function struck(c, out, t, v, fade) { const g = amp(c, out); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + fade); return g; }
// Held: rises, stays, lets go.
function held(c, out, t, len, v, up = .02, down = .09) { const g = amp(c, out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + up); g.gain.setValueAtTime(v, t + Math.max(up, len)); g.gain.linearRampToValueAtTime(0, t + Math.max(up, len) + down); return g; }

let hiss;
function noise(c) {
  if (!hiss || hiss.sampleRate !== c.sampleRate) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = hiss; s.loop = true; return s;
}
function puff(c, out, t, len, v, type, f, q = 1, to = f) { const g = struck(c, out, t, v, len), b = filter(c, type, f, q, g), s = noise(c); b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(b); s.start(t, Math.random() * .5); s.stop(t + len + .02); }
function blip(c, out, t, len, v, from, to, type = 'sine') { const g = struck(c, out, t, v, len), o = osc(c, type, from, t, t + len + .02); o.frequency.exponentialRampToValueAtTime(to, t + len * .7); o.connect(g); }

// A plucked string: a burst of noise going round and round a short loop, losing its edge each time.
const strings = new Map();
function string(c, f, bright) {
  const key = [c.sampleRate, f.toFixed(2), bright].join();
  if (!strings.has(key)) {
    if (strings.size > 90) strings.clear();
    const sr = c.sampleRate, n = Math.max(2, Math.round(sr / f)), len = Math.round(sr * 1.7), b = c.createBuffer(1, len, sr), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; last += (r - last) * bright; d[i] = last; }
    const keep = f < 150 ? .998 : .996;
    for (let i = n; i < len; i++) d[i] = (d[i - n] + d[i - n + 1 < i ? i - n + 1 : i - n]) * .5 * keep;
    strings.set(key, b);
  }
  return strings.get(key);
}
const pluck = (bright, gain) => (c, out, t, f, len, v) => { const g = c.createGain(), s = c.createBufferSource(), end = t + Math.max(.5, len + .5); s.buffer = string(c, f, bright); g.gain.setValueAtTime(v * gain, t); g.gain.setValueAtTime(v * gain, Math.max(t, end - .25)); g.gain.linearRampToValueAtTime(0, end); s.connect(g).connect(out); s.start(t); s.stop(end + .02); };
const wobble = (c, o, t, end, rate, depth) => { const l = osc(c, 'sine', rate, t, end), g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + .25); l.connect(g).connect(o.frequency); };

export const VOICES = {
  tune: {
    glass: ['Glass', (c, out, t, f, len, v) => { for (const [k, a, d] of [[1, .5, 1.5], [2.76, .12, .5], [5.4, .05, .2]]) osc(c, 'sine', f * k, t, t + d + .1).connect(struck(c, out, t, v * a, d)); }],
    box: ['Music box', (c, out, t, f, len, v) => { osc(c, 'triangle', f * 2, t, t + 1.1).connect(struck(c, out, t, v * .32, 1)); osc(c, 'sine', f * 6.1, t, t + .2).connect(struck(c, out, t, v * .08, .12)); osc(c, 'sine', f, t, t + .8).connect(struck(c, out, t, v * .16, .7)); }],
    string: ['Strings, plucked', pluck(.75, .75)],
    reed: ['Reed', (c, out, t, f, len, v) => { const end = t + len + .2, g = held(c, out, t, len, v * .3, .03), b = filter(c, 'lowpass', Math.min(5200, f * 5), 1, g); for (const [ty, k, a] of [['sawtooth', 1, .7], ['square', 1.003, .35]]) { const o = osc(c, ty, f * k, t, end), x = c.createGain(); x.gain.value = a; wobble(c, o, t, end, 5.2, f * .006); o.connect(x).connect(b); } }],
    organ: ['Organ', (c, out, t, f, len, v) => { const g = held(c, out, t, len, v * .2, .012, .06); for (const [k, a] of [[1, 1], [2, .6], [3, .32], [4, .22], [6, .1]]) { const x = c.createGain(); x.gain.value = a; osc(c, 'sine', f * k, t, t + len + .15).connect(x).connect(g); } }],
    frogs: ['Frogs', (c, out, t, f, len, v) => { const l = Math.max(.16, Math.min(len, .5)), end = t + l + .12, g = held(c, out, t, l, v * 1.1, .015, .05), chop = c.createGain(), o = osc(c, 'sawtooth', f * .5, t, end), r = osc(c, 'square', 31, t, end), d = c.createGain(); chop.gain.value = .5; d.gain.value = .5; r.connect(d).connect(chop.gain); o.frequency.linearRampToValueAtTime(f * .53, t + l); for (const [k, q] of [[620, 6], [1250, 8]]) chop.connect(filter(c, 'bandpass', k, q, g)); o.connect(chop); }],
    goose: ['The goose', (c, out, t, f, len, v) => { const l = Math.max(.14, len), end = t + l + .1, g = held(c, out, t, l, v * .85, .012, .06), o = osc(c, 'sawtooth', f * .86, t, end); o.frequency.exponentialRampToValueAtTime(f, t + .045); o.frequency.setValueAtTime(f, t + l * .8); o.frequency.exponentialRampToValueAtTime(f * .9, t + l + .08); wobble(c, o, t, end, 7, f * .014); for (const [k, q] of [[1050, 5], [2700, 6]]) o.connect(filter(c, 'bandpass', k, q, g)); }, 'goose'],
  },
  low: {
    sub: ['Deep', (c, out, t, f, len, v) => { const g = held(c, out, t, len, v * .62, .01, .07); osc(c, 'sine', f, t, t + len + .15).connect(g); const x = c.createGain(); x.gain.value = .22; osc(c, 'triangle', f * 2, t, t + len + .15).connect(x).connect(g); }],
    upright: ['Upright', pluck(.35, 1.5)],
    rubber: ['Rubber', (c, out, t, f, len, v) => { const end = t + len + .15, g = held(c, out, t, len, v * .4, .006, .05), b = filter(c, 'lowpass', f * 3, 9, g); b.frequency.setValueAtTime(f * 14, t); b.frequency.exponentialRampToValueAtTime(f * 2.5, t + .24); osc(c, 'sawtooth', f, t, end).connect(b); }],
    tuba: ['Tuba', (c, out, t, f, len, v) => { const end = t + len + .15, g = held(c, out, t, len, v * .6, .03, .06), b = filter(c, 'lowpass', f * 4.5, 1.5, g), o = osc(c, 'sawtooth', f * .97, t, end); o.frequency.exponentialRampToValueAtTime(f, t + .05); o.connect(b); }],
  },
  pad: {
    fog: ['Fog', (c, out, t, f, len, v) => { const g = held(c, out, t, len, v * .13, Math.min(.25, len * .6), .45), b = filter(c, 'lowpass', 950, .7, g); for (const k of [.994, 1, 1.007]) osc(c, 'sawtooth', f * k, t, t + len + .6).connect(b); }],
    tide: ['Tide', (c, out, t, f, len, v) => { const end = t + len + .5, g = held(c, out, t, len, v * .3, Math.min(.15, len * .5), .35), w = c.createGain(), l = osc(c, 'sine', 4.5, t, end), d = c.createGain(); w.gain.value = .7; d.gain.value = .3; l.connect(d).connect(w.gain); w.connect(g); osc(c, 'triangle', f, t, end).connect(w); osc(c, 'sine', f * 2.004, t, end).connect(w); }],
    choir: ['Choir', (c, out, t, f, len, v) => { const end = t + len + .5, g = held(c, out, t, len, v * .5, Math.min(.18, len * .5), .35); for (const k of [.996, 1.005]) { const o = osc(c, 'sawtooth', f * k, t, end); wobble(c, o, t, end, 4.8, f * .006); for (const [q, w] of [[640, 6], [1080, 7], [2400, 9]]) o.connect(filter(c, 'bandpass', q, w, g)); } }],
    pianola: ['Pianola', (c, out, t, f, len, v) => { const d = Math.max(.35, len + .3); for (const [k, a] of [[1, .3], [2.001, .13], [3.003, .05]]) osc(c, 'triangle', f * k, t, t + d + .05).connect(struck(c, out, t, v * a, d / k ** .5)); }],
  },
};
const croak = (c, o, t, v, f = 170) => VOICES.tune.frogs[1](c, o, t, f * 2, .13, v);
const quack = (c, o, t, v, f = 330) => VOICES.tune.goose[1](c, o, t, f, .1, v);
// Eight drums in each kit, lowest first.
export const KITS = {
  pond: ['Pond', [['Plop', (c, o, t, v) => { blip(c, o, t, .24, v, 190, 46); blip(c, o, t + .03, .1, v * .25, 420, 900); }], ['Splash', (c, o, t, v) => { puff(c, o, t, .22, v * .75, 'bandpass', 2400, .8, 700); blip(c, o, t, .07, v * .4, 260, 140); }],
    ['Twig', (c, o, t, v) => { puff(c, o, t, .035, v * 1.2, 'bandpass', 2600, 4); blip(c, o, t, .03, v * .3, 1500, 800, 'triangle'); }], ['Cricket', (c, o, t, v) => { for (const d of [0, .028, .056]) blip(c, o, t + d, .022, v * .13, 4700, 4500, 'square'); }],
    ['Drip', (c, o, t, v) => blip(c, o, t, .09, v * .5, 700, 1900)], ['Stones', (c, o, t, v) => { blip(c, o, t, .05, v * .5, 880, 700, 'triangle'); blip(c, o, t + .045, .05, v * .4, 1180, 940, 'triangle'); }], ['Frog', (c, o, t, v) => croak(c, o, t, v)], ['Duck', (c, o, t, v) => quack(c, o, t, v * .8)]]],
  machine: ['Machine', [['Kick', (c, o, t, v) => { blip(c, o, t, .3, v * 1.1, 165, 42); puff(c, o, t, .012, v * .4, 'highpass', 1800); }], ['Snare', (c, o, t, v) => { puff(c, o, t, .19, v * .7, 'highpass', 1500); blip(c, o, t, .1, v * .5, 230, 160, 'triangle'); }],
    ['Clap', (c, o, t, v) => { for (const d of [0, .012, .024]) puff(c, o, t + d, d > .02 ? .16 : .02, v * .7, 'bandpass', 1350, 1.4); }], ['Hat', (c, o, t, v) => puff(c, o, t, .045, v * .4, 'highpass', 7500)],
    ['Open hat', (c, o, t, v) => puff(c, o, t, .3, v * .33, 'highpass', 7000)], ['Tom', (c, o, t, v) => blip(c, o, t, .26, v * .8, 210, 95)], ['Cowbell', (c, o, t, v) => { blip(c, o, t, .2, v * .2, 562, 560, 'square'); blip(c, o, t, .2, v * .2, 845, 843, 'square'); }], ['Zap', (c, o, t, v) => blip(c, o, t, .2, v * .25, 2600, 110, 'sawtooth')]]],
  kitchen: ['Kitchen', [['Saucepan', (c, o, t, v) => { blip(c, o, t, .3, v * .8, 124, 96, 'triangle'); blip(c, o, t, .35, v * .12, 611, 609); }], ['Lid', (c, o, t, v) => { puff(c, o, t, .12, v * .45, 'highpass', 3500); for (const f of [1210, 1873, 2690]) blip(c, o, t, .24, v * .1, f, f * .995, 'square'); }],
    ['Spoons', (c, o, t, v) => { for (const d of [0, .05]) blip(c, o, t + d, .04, v * .35, 2350, 2200, 'triangle'); }], ['Rice', (c, o, t, v) => puff(c, o, t, .08, v * .5, 'highpass', 5200, .7)], ['Glass', (c, o, t, v) => { blip(c, o, t, .6, v * .22, 1960, 1958); blip(c, o, t, .3, v * .1, 5180, 5170); }],
    ['Cork', (c, o, t, v) => blip(c, o, t, .06, v * .8, 340, 900)], ['Whisk', (c, o, t, v) => { for (let i = 0; i < 4; i++) puff(c, o, t + i * .032, .03, v * .35, 'bandpass', 3800, 2); }], ['Kettle', (c, o, t, v) => { blip(c, o, t, .32, v * .1, 1900, 2500); puff(c, o, t, .3, v * .12, 'bandpass', 3000, 3); }]]],
};

export const SCALES = { sunny: ['Sunny', [0, 2, 4, 7, 9]], rainy: ['Rainy', [0, 3, 5, 7, 10]], proper: ['Proper', [0, 2, 4, 5, 7, 9, 11]], moody: ['Moody', [0, 2, 3, 5, 7, 8, 10]], dream: ['Dreaming', [0, 2, 4, 6, 8, 10]] };
export const KEYS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const LAYERS = ['tune', 'low', 'pad', 'beat'];
export const ROWS = { tune: 12, low: 12, pad: 12, beat: 8 };
export const STEPS = 16;
export const voicesOf = layer => layer === 'beat' ? KITS : VOICES[layer];
const FLOOR = { tune: 60, low: 36, pad: 48 };
export function pitch(song, layer, row) { const s = SCALES[song.scale][1]; return 440 * 2 ** ((FLOOR[layer] + song.key + s[row % s.length] + 12 * Math.floor(row / s.length) - 69) / 12); }

// The desk everything goes through: a little echo of a room, and something to stop it getting too loud.
export function desk(c, out) {
  const press = c.createDynamicsCompressor(), room = c.createConvolver(), wet = c.createGain(), len = Math.round(c.sampleRate * 1.6), b = c.createBuffer(2, len, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
  room.buffer = b; wet.gain.value = .22;
  press.threshold.value = -14; press.ratio.value = 5;
  press.connect(out); room.connect(wet).connect(press);
  const sends = {};
  for (const [l, a] of Object.entries({ tune: 1, low: .1, pad: .9, beat: .45 })) { const g = c.createGain(), s = c.createGain(); s.gain.value = a; g.connect(press); g.connect(s).connect(room); sends[l] = g; }
  return { sends, shut() { press.disconnect(); room.disconnect(); } };
}
// Plays one step of one bar at time t.
export function strike(c, board, song, bar, step, t, tick) {
  for (const layer of LAYERS) {
    const p = song.parts[layer];
    if (p.mute) continue;
    for (const [s, row, len = 1] of song.bars[bar][layer]) if (s === step) sound(c, board, song, layer, row, t, len * tick * .96);
  }
}
export function sound(c, board, song, layer, row, t, len) {
  const p = song.parts[layer], v = p.vol / 10, all = voicesOf(layer), voice = all[p.voice] || Object.values(all)[0];
  if (layer === 'beat') voice[1][row][1](c, board.sends.beat, t, v * .8);
  else voice[1](c, board.sends[layer], t, pitch(song, layer, row), len, v);
}
export const tickOf = song => 60 / song.tempo / 4;
export const lean = (song, step, tick) => step % 2 ? song.swing / 10 * tick * .66 : 0;

// Plays a song and says where it has got to. `where` gives the bars to play: [[place in the order, bar], …].
export class Player {
  constructor(audio, onstep) { this.audio = audio; this.onstep = onstep; this.playing = false; }
  start(song, where) {
    this.stop();
    const c = this.audio.ctx;
    Object.assign(this, { song, where, playing: true, at: 0, step: 0, next: c.currentTime + .08, board: desk(c, this.audio.out), queue: [] });
    this.timer = setInterval(() => this.fill(), 30);
    this.fill();
  }
  fill() {
    const c = this.audio.ctx, ahead = document.hidden ? 1.5 : .14;
    if (this.next < c.currentTime - .4) this.next = c.currentTime + .05; // the page was asleep
    while (this.playing && this.next < c.currentTime + ahead) {
      const list = this.where();
      if (!list.length) return this.stop();
      if (this.at >= list.length) { if (this.once) { this.over = this.next; if (c.currentTime > this.over + 1) { this.stop(); this.onend?.(); } return; } this.at = 0; }
      const tick = tickOf(this.song), t = this.next + lean(this.song, this.step, tick), [place, bar] = list[this.at];
      strike(c, this.board, this.song, bar, this.step, t, tick);
      this.queue.push({ t, place, bar, step: this.step });
      this.next += tick;
      if (++this.step === STEPS) { this.step = 0; this.at++; }
    }
  }
  // What should be lit up right now.
  now() { const t = this.audio.ctx.currentTime, out = []; while (this.queue.length && this.queue[0].t <= t) { this.here = this.queue.shift(); out.push(this.here); } return out; }
  stop() { clearInterval(this.timer); if (this.playing) { this.playing = false; const b = this.board; for (const g of Object.values(b.sends)) { g.gain.setTargetAtTime(0, this.audio.ctx.currentTime, .03); } setTimeout(() => b.shut(), 400); } this.here = null; }
}

// Writes the whole song into a WAV file.
export async function record(song) {
  const rate = 44100, tick = tickOf(song), total = song.order.length * STEPS * tick + 1.8;
  const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, Math.ceil(total * rate), rate), out = c.createGain(), board = desk(c, out);
  out.gain.value = .68; out.connect(c.destination);
  song.order.forEach((bar, i) => { for (let s = 0; s < STEPS; s++) strike(c, board, song, bar, s, .02 + (i * STEPS + s) * tick + lean(song, s, tick), tick); });
  const b = await c.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), v = new DataView(new ArrayBuffer(44 + l.length * 4));
  const word = (at, s) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  word(0, 'RIFF'); v.setUint32(4, 36 + l.length * 4, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); word(36, 'data'); v.setUint32(40, l.length * 4, true);
  for (let i = 0; i < l.length; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
  return new Blob([v.buffer], { type: 'audio/wav' });
}
