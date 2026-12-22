// All sounds are made on the spot with Web Audio. There are no audio files.
import { get } from './settings.js';
import { on } from './util.js';

let ctx, out;
function ready() {
  if (get('mute') || get('volume') <= 0) return false;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    if (!out) { out = ctx.createGain(); out.connect(ctx.destination); }
    out.gain.value = get('volume') * 0.5;
    return true;
  } catch { return false; }
}
// For Ditty, which keeps going while the sound is off, so you can still see it play.
export function audio() {
  if (!ready()) { const k = get('mute'); try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); if (!out) { out = ctx.createGain(); out.connect(ctx.destination); } out.gain.value = k ? 0 : get('volume') * .5; } catch { return null; } }
  return { ctx, out };
}
on('setting', k => { if (out && (k === 'mute' || k === 'volume')) out.gain.value = get('mute') ? 0 : get('volume') * .5; });
function tone(freq, at, len, { to = freq, type = 'sine', vol = 0.5 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
}
function noise(at, len, vol) {
  const t = ctx.currentTime + at, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * (Math.random() < .3 ? 1 : .2);
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b;
  g.gain.value = vol;
  s.connect(g).connect(out);
  s.start(t);
}

export const ALERTS = { drip: 'Drip', glass: 'Glass', pluck: 'Pluck', honk: 'Honk' };
const SOUNDS = {
  drip: () => { tone(500, 0, .09, { to: 1300 }); tone(700, .1, .12, { to: 1900, vol: .3 }); },
  glass: () => { tone(1320, 0, .9, { vol: .3 }); tone(2217, 0, .6, { vol: .15 }); tone(3520, 0, .3, { vol: .08 }); },
  pluck: () => tone(330, 0, .35, { type: 'triangle', to: 320 }),
  honk: () => { tone(220, 0, .22, { type: 'sawtooth', vol: .18 }); tone(277, 0, .22, { type: 'sawtooth', vol: .15 }); },
  click: () => tone(1800, 0, .03, { to: 900, vol: .12 }),
  open: () => tone(420, 0, .12, { to: 840, vol: .18 }),
  close: () => tone(700, 0, .1, { to: 350, vol: .15 }),
  minimize: () => tone(900, 0, .25, { to: 220, vol: .15 }),
  trash: () => noise(0, .22, .25),
  empty: () => { noise(0, .4, .35); noise(.18, .4, .25); },
  chime: () => [196, 293.660, 392, 493.880, 587.330].forEach((f, i) => tone(f, i * .05, 2.2, { type: 'triangle', vol: .2 })),
};
export function play(name) {
  if (!['chime', ...Object.keys(ALERTS)].includes(name) && !get('uiSounds')) return;
  if (ready()) SOUNDS[name]?.();
}
export const alertSound = () => play(get('alert'));

// One note, and one splash of water, for games.
export function note(freq, { at = 0, len = .15, ...rest } = {}) { if (ready()) tone(freq, at, len, rest); }
export function splash(len = .25, vol = .2, { at = 0, pitch = 900 } = {}) {
  if (!ready()) return;
  const t = ctx.currentTime + at, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b;
  f.type = 'bandpass'; f.Q.value = .8;
  f.frequency.setValueAtTime(pitch * 1.8, t);
  f.frequency.exponentialRampToValueAtTime(pitch * .5, t + len);
  g.gain.value = vol * 2;
  s.connect(f).connect(g).connect(out);
  s.start(t);
}

// Plays a list of notes: [frequency or 'drum' or 'hat', start, length, volume]. Returns a way to stop it.
export function tune(notes, { type = 'square', vol = .12 } = {}) {
  if (!ready()) return () => {};
  const main = out, bus = ctx.createGain();
  bus.connect(main);
  out = bus;
  for (const [f, at, len, v = 1] of notes) {
    if (f === 'drum') tone(150, at, len || .12, { to: 45, vol: vol * 3 * v });
    else if (f === 'hat') noise(at, len || .05, vol * 1.6 * v);
    else tone(f, at, len, { type, vol: vol * v });
  }
  out = main;
  return () => { bus.gain.value = 0; bus.disconnect(); };
}
