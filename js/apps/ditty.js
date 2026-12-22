// Ditty: a music maker. Four layers share one grid of sixteen steps; bars are put in order along the bottom.
import { h, on, isPhone, clamp, store } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, windowsOf, front } from '../core/wm.js';
import { popup, dialog } from '../core/ui.js';
import { glyph } from '../core/icons.js';
import { get, set, calm } from '../core/settings.js';
import { openPath } from '../core/fileview.js';
import { documentFor } from '../core/save.js';
import { audio } from '../core/sound.js';
import { has } from '../casino/bank.js';
import { hearBar, hearKey } from '../story/index.js';
import { SCALES, KEYS, LAYERS, ROWS, STEPS, voicesOf, desk, sound, tickOf, Player, record } from '../ditty/synth.js';
import { SONGS, LETTERS, blank, read, write, surprise } from '../ditty/songs.js';

const LOOK = { tune: ['Tune', '#3f8cff', '#9cc7ff'], low: ['Low', '#ff8432', '#ffc79a'], pad: ['Chords', '#a45cf0', '#dcb8ff'], beat: ['Beat', '#12a87c', '#8fe6c8'] };
const KEYROW = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Backslash'];

function open({ path = null, song: named } = {}) {
  const already = path && windowsOf('ditty').find(w => w.args.path === path);
  if (already) { already.focus(); return already; }
  if (path && fs.kind(path) !== 'tune') path = null;
  const first = !path && !named && !store.get('dittySeen', false);
  if (first) { store.set('dittySeen', true); named = 'Lagoon'; }
  let song = path ? read(fs.read(path)) : named ? read(SONGS[named]) : blank();
  let layer = 'tune', bar = 0, whole = !!(named || path) && song.order.length > 1, taking = false;
  let past = [], future = [], player = null, board = null, lit = new Map(), rings = [], head = -1, place = -1, at = { s: 0, r: 0 }, showAt = false;
  const bump = () => { past.push(write(song)); if (past.length > 80) past.shift(); future = []; };

  // ---- sound ----
  const hear = () => { const a = audio(); if (a && !board) board = desk(a.ctx, a.out); return a; };
  function tap(row, l = layer) { const a = hear(); if (a) sound(a.ctx, board, song, l, row, a.ctx.currentTime + .005, .22); }
  function toggle() {
    if (player?.playing) { player.stop(); head = place = -1; lit.clear(); return drawAll(); }
    const a = audio();
    if (!a) return;
    player = new Player(a);
    player.start(song, () => whole ? song.order.map((b, i) => [i, b]) : [[-1, bar]]);
    drawAll();
  }

  // ---- the grid ----
  const canvas = h('canvas', { class: 'roll', tabIndex: 0, role: 'application', 'aria-label': 'Notes. Arrow keys move, Enter adds or removes a note.' }), g = canvas.getContext('2d');
  const box = h('div', { class: 'roll-box' }, canvas), sr = h('div', { class: 'sr', 'aria-live': 'polite' });
  let CW = 0, CH = 0, tall = false, geo = { x: 0, y: 0, w: 1, hh: 1 };
  const rows = () => ROWS[layer], notes = (l = layer, b = bar) => song.bars[b][l];
  function fit() {
    CW = box.clientWidth; CH = box.clientHeight;
    if (!CW || !CH) return;
    const d = Math.min(2, devicePixelRatio || 1);
    canvas.width = CW * d; canvas.height = CH * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    paint();
  }
  // On a phone held upright, time runs down the screen, so the cells are big enough for a finger.
  function measure() {
    tall = isPhone() && CH > CW;
    const n = rows(), label = layer === 'beat' ? tall ? 30 : 74 : 0, gap = 9;
    geo = tall ? { x: 0, y: label, w: CW / n, hh: (CH - label - gap * 3) / STEPS, gap } : { x: label, y: 0, w: (CW - label - gap * 3) / STEPS, hh: CH / n, gap };
  }
  const along = s => s * (tall ? geo.hh : geo.w) + Math.floor(clamp(s, 0, STEPS - 1) / 4) * geo.gap;
  // The rectangle of a note, whichever way the grid is turned.
  function rect(s, r, l = 1, n = rows()) {
    const a = along(s), len = along(s + l - 1) + (tall ? geo.hh : geo.w) - a;
    if (tall) { const w = CW / n; return [r * w, geo.y + a, w, len]; }
    const hh = CH / n;
    return [geo.x + a, (n - 1 - r) * hh, len, hh];
  }
  function cell(e) {
    const b = canvas.getBoundingClientRect(), px = e.clientX - b.x, py = e.clientY - b.y, t = tall ? py - geo.y : px - geo.x, one = tall ? geo.hh : geo.w;
    let s = 0;
    while (s < STEPS - 1 && t >= along(s + 1)) s++;
    const r = tall ? Math.floor(px / (CW / rows())) : rows() - 1 - Math.floor(py / (CH / rows()));
    return { s: clamp(s, 0, STEPS - 1), r: clamp(r, 0, rows() - 1), off: t < 0 && one > 0 };
  }
  const covers = (s, r) => notes().find(n => n[1] === r && s >= n[0] && s < n[0] + (n[2] || 1));
  const pill = (x, y, w, hh, r) => { g.beginPath(); g.roundRect(x, y, w, hh, Math.min(r, w / 2, hh / 2)); };
  function paint() {
    if (!CW) return;
    measure();
    g.clearRect(0, 0, CW, CH);
    const night = get('theme') === 'dark', [, deep, pale] = LOOK[layer], len = SCALES[song.scale][1].length, pad = 1.6;
    for (let s = 0; s < STEPS; s++) for (let r = 0; r < rows(); r++) {
      const [x, y, w, hh] = rect(s, r), home = layer !== 'beat' && r % len === 0;
      g.fillStyle = s === head ? night ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.95)' : home ? night ? 'rgba(255,255,255,.12)' : 'rgba(40,70,130,.13)' : night ? 'rgba(255,255,255,.065)' : 'rgba(40,70,130,.07)';
      pill(x + pad, y + pad, w - pad * 2, hh - pad * 2, 8); g.fill();
    }
    // The other layers show through as small dots.
    if (layer !== 'beat') for (const l of LAYERS) if (l !== layer && l !== 'beat' && !song.parts[l].mute) for (const [s, r] of notes(l)) { const [x, y, w, hh] = rect(s, r); g.fillStyle = LOOK[l][1]; g.globalAlpha = .45; g.beginPath(); g.arc(x + w / 2 + (l === 'pad' ? 5 : -5), y + hh / 2, 2.6, 0, 7); g.fill(); g.globalAlpha = 1; }
    const now = performance.now();
    for (const n of notes()) {
      const [s, r, l = 1] = n, [x, y, w, hh] = rect(s, r, l), since = (now - (lit.get(n) || -1e9)) / 260, k = since < 1 ? Math.sin(since * Math.PI) : 0, grow = k * 2.6;
      const f = tall ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + hh);
      f.addColorStop(0, k ? '#fff' : pale); f.addColorStop(.55, k > .4 ? pale : deep); f.addColorStop(1, deep);
      g.save(); g.shadowColor = deep; g.shadowBlur = 5 + k * 18; g.shadowOffsetY = 1.5;
      g.fillStyle = f; pill(x + 2.4 - grow, y + 2.4 - grow, w - 4.8 + grow * 2, hh - 4.8 + grow * 2, 10); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.6)'; pill(x + 7, y + 4.6, Math.max(3, Math.min(w, 60) - 16), Math.max(1.8, hh * .13), 3); g.fill();
    }
    for (const q of rings) { const a = (now - q.t) / 900; g.strokeStyle = LOOK[q.l][1]; g.globalAlpha = (1 - a) * .55; g.lineWidth = 2 * (1 - a) + .4; for (const d of [0, .22]) if (a > d) { g.beginPath(); g.arc(q.x, q.y, (a - d) * q.big, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    if (layer === 'beat') {
      g.fillStyle = getComputedStyle(canvas).color; g.textBaseline = 'middle';
      voicesOf('beat')[song.parts.beat.voice][1].forEach(([name], r) => {
        const [x, y, w, hh] = rect(0, r);
        g.font = `600 ${tall ? 10.5 : 12}px "Open Sans", sans-serif`; g.textAlign = tall ? 'center' : 'right';
        tall ? g.fillText(name.length > 7 ? name.slice(0, 6) + '.' : name, x + w / 2, 14) : g.fillText(name, geo.x - 9, y + hh / 2);
      });
    }
    if (showAt) { const [x, y, w, hh] = rect(at.s, at.r); g.strokeStyle = getComputedStyle(canvas).color; g.lineWidth = 2.5; pill(x + 1.5, y + 1.5, w - 3, hh - 3, 9); g.stroke(); }
  }

  // Tap to add or remove. Drag across empty space to paint a run of notes. Drag a note to stretch it or move it.
  let hand = null;
  canvas.addEventListener('pointerdown', e => {
    if (e.button || hand) return;
    e.preventDefault(); canvas.focus({ preventScroll: true }); showAt = false;
    const c = cell(e);
    if (c.off) { if (layer === 'beat') tap(c.r); return; }
    canvas.setPointerCapture(e.pointerId);
    const n = covers(c.s, c.r);
    const before = write(song);
    if (layer === 'beat') { hand = { id: e.pointerId, before, wipe: !!n, last: '' }; brush(c); }
    else if (n) hand = { id: e.pointerId, before, note: n, from: c, was: [...n] };
    else { hand = { id: e.pointerId, before, last: '' }; brush(c); }
  });
  function brush(c) {
    const key = c.s + ':' + c.r, list = notes();
    if (hand.last === key) return;
    hand.last = key;
    const n = covers(c.s, c.r);
    if (hand.wipe) { if (n) list.splice(list.indexOf(n), 1); }
    else if (!n) { const m = layer === 'beat' ? [c.s, c.r] : [c.s, c.r, 1]; list.push(m); lit.set(m, performance.now()); tap(c.r); }
    soon();
  }
  canvas.addEventListener('pointermove', e => {
    if (!hand || e.pointerId !== hand.id) return;
    const c = cell(e);
    if (!hand.note) return brush(c);
    const { note: n, from, was } = hand, ds = c.s - from.s, dr = c.r - from.r;
    if (!ds && !dr && !hand.moved) return;
    hand.moved = true;
    n[2] = clamp(was[2] + ds, 1, STEPS - n[0]);
    const r = clamp(was[1] + dr, 0, rows() - 1);
    if (r !== n[1]) { n[1] = r; tap(r); }
    soon();
  });
  const drop = e => {
    if (!hand || e.pointerId !== hand.id) return;
    const { note: n, moved, before } = hand;
    hand = null;
    if (n && !moved && e.type === 'pointerup') notes().splice(notes().indexOf(n), 1);
    // Two notes on top of each other become one.
    const list = notes(); for (let i = list.length - 1; i >= 0; i--) if (list.some((o, k) => k < i && o[0] === list[i][0] && o[1] === list[i][1])) list.splice(i, 1);
    if (write(song) !== before) { past.push(before); if (past.length > 80) past.shift(); future = []; doc.mark(); }
    drawAll();
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d && !e.ctrlKey && !e.metaKey && !e.altKey) { showAt = true; at = { s: clamp(at.s + (tall ? -d[1] : d[0]), 0, 15), r: clamp(at.r + (tall ? d[0] : d[1]), 0, rows() - 1) }; sr.textContent = `Step ${at.s + 1}, ${layer === 'beat' ? voicesOf('beat')[song.parts.beat.voice][1][at.r][0] : 'row ' + (at.r + 1)}${covers(at.s, at.r) ? ', on' : ''}`; }
    else if (e.key === 'Enter') { showAt = true; at.r = Math.min(at.r, rows() - 1); bump(); const n = covers(at.s, at.r); if (n) notes().splice(notes().indexOf(n), 1); else { notes().push(layer === 'beat' ? [at.s, at.r] : [at.s, at.r, 1]); tap(at.r); } sr.textContent = n ? 'Removed' : 'Added'; doc.mark(); }
    else return;
    e.preventDefault(); soon();
  });
  canvas.addEventListener('blur', () => { showAt = false; soon(); });

  // ---- time ----
  let raf = 0;
  function loop() {
    raf = 0;
    if (win.gone) return;
    const now = performance.now(), going = player?.playing;
    if (going) for (const e of player.now()) {
      head = -1;
      if (e.place !== place) { place = e.place; strip(); }
      if (whole && e.bar !== bar && !hand) { bar = e.bar; strip(); }
      if (e.bar === bar) head = e.step;
      if (e.step === STEPS - 1 && hearBar(song, e.bar)) { toggle(); break; }
      for (const l of LAYERS) if (!song.parts[l].mute) for (const n of song.bars[e.bar][l]) if (n[0] === e.step) {
        lit.set(n, now);
        if (!calm() && e.bar === bar && (l === layer || (layer !== 'beat' && l !== 'beat'))) { const [x, y, w, hh] = rect(n[0], n[1], 1); rings.push({ x: x + w / 2, y: y + hh / 2, t: now, l, big: l === layer ? 64 : 34 }); }
      }
    }
    rings = rings.filter(q => now - q.t < 900);
    paint();
    if (going || rings.length || [...lit.values()].some(t => now - t < 280)) soon(); else lit.clear();
  }
  const soon = () => { raf ||= requestAnimationFrame(loop); };

  // ---- controls ----
  const act = (f, quiet) => { bump(); f(); doc.mark(); if (!quiet) drawAll(); };
  const menuBtn = (label, value, items, title) => h('button', { class: 'knob', 'aria-haspopup': 'menu', 'aria-label': `${label}: ${value}`, onclick: e => { const r = e.currentTarget.getBoundingClientRect(); popup(items(), r.x, r.bottom + 6, { title: title || label }); } }, h('small', null, label), h('b', null, value), glyph('updown', 12));
  const scaleItems = () => Object.entries(SCALES).map(([id, [n]]) => ({ label: n, checked: song.scale === id, action: () => act(() => { song.scale = id; }) }));
  const keyItems = () => KEYS.map((n, i) => ({ label: n, checked: song.key === i, action: () => act(() => { song.key = i; }) }));
  const swingItems = () => [['Straight', 0], ['A little', 3], ['Swung', 6], ['Drunk', 10]].map(([n, v]) => ({ label: n, checked: song.swing === v, action: () => act(() => { song.swing = v; }) }));
  const swingName = () => song.swing > 7 ? 'Drunk' : song.swing > 4 ? 'Swung' : song.swing ? 'A little' : 'Straight';
  const voiceItems = l => Object.entries(voicesOf(l)).filter(([, v]) => !v[2] || typeof v[2] !== 'string' || has(v[2])).map(([id, v]) => ({ label: v[0], checked: song.parts[l].voice === id, action: () => { act(() => { song.parts[l].voice = id; }); if (!player?.playing) tap(l === 'beat' ? 0 : 5, l); } }));
  const tempoTo = t => { song.tempo = clamp(t, 50, 200); };
  function tempo() {
    const num = h('b', null, String(song.tempo));
    let from = null;
    const el = h('div', { class: 'knob tempo', role: 'spinbutton', tabIndex: 0, 'aria-label': 'Beats a minute', 'aria-valuenow': String(song.tempo), 'aria-valuemin': '50', 'aria-valuemax': '200', title: 'Drag up or down',
      onpointerdown: e => { from = { y: e.clientY, t: song.tempo, before: write(song) }; el.setPointerCapture(e.pointerId); },
      onpointermove: e => { if (from) { tempoTo(from.t + Math.round((from.y - e.clientY) / 2.5)); num.textContent = song.tempo; } },
      onpointerup: () => { if (from && from.t !== song.tempo) { past.push(from.before); future = []; doc.mark(); } from = null; },
      onkeydown: e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); act(() => tempoTo(song.tempo + d), true); num.textContent = song.tempo; el.setAttribute('aria-valuenow', song.tempo); } },
    h('button', { class: 'step', 'aria-label': 'Slower', onpointerdown: e => e.stopPropagation(), onclick: () => act(() => tempoTo(song.tempo - 4)) }, '−'), h('span', null, h('small', null, 'Speed'), num), h('button', { class: 'step', 'aria-label': 'Faster', onpointerdown: e => e.stopPropagation(), onclick: () => act(() => tempoTo(song.tempo + 4)) }, '+'));
    return el;
  }
  const top = h('div', { class: 'transport' }), tabs = h('div', { class: 'layers', role: 'tablist', 'aria-label': 'Layers' }), foot = h('div', { class: 'order' });
  function controls() {
    const going = !!player?.playing, small = (g2, label, fn, props = {}) => h('button', { ...props, class: 'btn round ' + (props.class || ''), 'aria-label': label, title: label, onclick: fn }, glyph(g2, 17));
    top.replaceChildren(...[
      h('button', { class: 'go' + (going ? ' on' : ''), 'aria-label': going ? 'Stop' : 'Play', title: going ? 'Stop (Space)' : 'Play (Space)', onclick: toggle }, glyph(going ? 'stop' : 'play', 26)),
      h('div', { class: 'cap which', role: 'radiogroup', 'aria-label': 'What to play' }, [['This bar', false], ['Whole tune', true]].map(([t, v]) => h('button', { class: whole === v ? 'on' : '', role: 'radio', 'aria-checked': String(whole === v), onclick: () => { whole = v; if (player?.playing) { player.at = v ? Math.max(0, song.order.indexOf(bar)) : 0; } place = -1; drawAll(); } }, t))),
      tempo(), menuBtn('Mood', SCALES[song.scale][0], scaleItems), menuBtn('Key', KEYS[song.key], keyItems), menuBtn('Swing', swingName(), swingItems),
      h('span', { class: 'space' }),
      !isPhone() && small('rec', taking ? 'Stop writing down what you play on the keyboard' : 'Write down what you play on the keyboard', () => { taking = !taking; controls(); }, { class: 'rec' + (taking ? ' on' : ''), 'aria-pressed': String(taking) }),
      small('undo', 'Undo', undo, { disabled: !past.length }), small('redo', 'Redo', redo, { disabled: !future.length }),
      h('button', { class: 'btn dice', title: 'Make something up', onclick: lucky }, glyph('dice', 17), h('span', null, 'Surprise me'))].filter(Boolean));
    tabs.replaceChildren(...LAYERS.map(l => {
      const p = song.parts[l], on = l === layer;
      return h('div', { class: 'layer' + (on ? ' on' : '') + (p.mute ? ' off' : ''), style: { '--l': LOOK[l][1] } },
        h('button', { class: 'layer-name', role: 'tab', 'aria-selected': String(on), onclick: () => { layer = l; at.r = Math.min(at.r, rows() - 1); drawAll(); } }, h('i'), h('span', null, h('b', null, LOOK[l][0]), h('small', null, voicesOf(l)[p.voice][0]))),
        h('button', { class: 'pickv', 'aria-label': `${LOOK[l][0]} instrument`, title: 'Change instrument', onclick: e => { const r = e.currentTarget.getBoundingClientRect(); popup([...voiceItems(l), '-', { label: p.mute ? 'Turn on' : 'Turn off', action: () => act(() => { p.mute = !p.mute; }) }, ...[['Quiet', 4], ['Medium', 7], ['Loud', 10]].map(([n, v]) => ({ label: n, checked: Math.abs(p.vol - v) < 2, action: () => act(() => { p.vol = v; }) }))], r.x, r.bottom + 6, { title: LOOK[l][0] }); } }, glyph('updown', 14)));
    }));
    quiet.hidden = !get('mute') && get('volume') > 0;
    box.dataset.empty = song.bars.every(b => LAYERS.every(l => !b[l].length)) ? 'yes' : '';
  }
  function strip() {
    const scroll = foot.querySelector('.beads')?.scrollLeft || 0;
    const has2 = i => LAYERS.some(l => song.bars[i][l].length);
    foot.replaceChildren(
      h('div', { class: 'bars cap', role: 'radiogroup', 'aria-label': 'Bar to work on' }, [0, 1, 2, 3].map(i => h('button', { class: (i === bar ? 'on ' : '') + (has2(i) ? 'full' : ''), role: 'radio', 'aria-checked': String(i === bar), 'aria-label': 'Bar ' + LETTERS[i], title: 'Work on bar ' + LETTERS[i], onclick: () => { bar = i; drawAll(); }, oncontextmenu: e => { e.preventDefault(); bar = i; drawAll(); popup(barItems(), e.clientX, e.clientY - 120, { title: 'Bar ' + LETTERS[i] }); } }, LETTERS[i]))),
      h('span', { class: 'then' }, 'Played in this order'),
      h('div', { class: 'beads' }, song.order.map((b, i) => h('button', { class: 'bead b' + b + (i === place ? ' on' : ''), 'aria-label': `Number ${i + 1}, bar ${LETTERS[b]}. Press to change it`, onclick: e => { const r = e.currentTarget.getBoundingClientRect(); popup([...LETTERS].map((x, k) => ({ label: 'Bar ' + x, checked: k === b, action: () => act(() => { song.order[i] = k; }) })).concat('-', { label: 'Take It Out', disabled: song.order.length < 2, action: () => act(() => { song.order.splice(i, 1); }) }), r.x, r.y - 190, { title: 'Number ' + (i + 1) }); } }, LETTERS[b])),
        song.order.length < 32 && h('button', { class: 'bead add', 'aria-label': `Add bar ${LETTERS[bar]} to the end`, title: `Add bar ${LETTERS[bar]} to the end`, onclick: () => { act(() => { song.order.push(bar); }); foot.querySelector('.beads').scrollLeft = 1e5; } }, glyph('plus', 14))));
    const beads = foot.querySelector('.beads'), here = beads.querySelector('.on');
    beads.scrollLeft = here && (here.offsetLeft < scroll || here.offsetLeft > scroll + beads.clientWidth - 40) ? here.offsetLeft - 60 : scroll;
  }
  let clipBar = null;
  const barItems = () => [{ label: 'Copy Bar ' + LETTERS[bar], action: () => { clipBar = JSON.stringify(song.bars[bar]); } }, { label: 'Paste Over It', disabled: !clipBar, action: () => act(() => { song.bars[bar] = JSON.parse(clipBar); }) }, { label: `Clear the ${LOOK[layer][0]}`, action: () => act(() => { song.bars[bar][layer] = []; }) }, { label: 'Clear the Whole Bar', action: () => act(() => { for (const l of LAYERS) song.bars[bar][l] = []; }) }];
  const quiet = h('button', { class: 'quiet', hidden: true, onclick: () => { set('mute', false); if (get('volume') <= 0) set('volume', .5); controls(); } }, glyph('silent', 16), 'Your sound is off. Turn it on');
  function drawAll() { controls(); strip(); fit(); soon(); }
  function swap(text) { Object.assign(song, { parts: undefined }, read(text)); lit.clear(); if (song.order.length < 2) whole = false; drawAll(); }
  function undo() { if (!past.length || hand) return; future.push(write(song)); swap(past.pop()); doc.mark(); }
  function redo() { if (!future.length || hand) return; past.push(write(song)); swap(future.pop()); doc.mark(); }
  function lucky() { bump(); swap(write(surprise())); whole = true; bar = 0; doc.mark(); if (!player?.playing) toggle(); else { player.at = 0; player.step = 0; } drawAll(); }
  async function sendOut() {
    win.setSub('Writing it down…');
    try {
      const url = URL.createObjectURL(await record(song));
      h('a', { href: url, download: (doc.path ? fs.base(doc.path).replace(/\.tune$/i, '') : 'Ditty') + '.wav' }).click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { dialog({ title: 'That didn’t work', text: 'Your browser can’t write sound files.', art: 'ditty' }); }
    win.setSub('');
  }

  const win = openWindow({
    app: 'ditty', title: path ? fs.base(path) : named || 'Untitled tune', width: 960, height: 640, minW: 420, minH: 420, args: { path, song: path ? undefined : named },
    body: h('div', { class: 'ditty' }, top, tabs, box, foot, quiet, sr),
    menus: () => [
      { title: 'File', items: [{ label: 'New Tune', action: () => open({ song: undefined }) }, { label: 'Open…', action: () => openPath(fs.HOME + '/Music') }, ...Object.keys(SONGS).map(n => ({ label: `Listen to “${n}”`, action: () => { const w = open({ song: n }); w.play(); } })), '-', { label: 'Save', key: 'Ctrl S', action: () => doc.save() }, { label: 'Save As…', action: () => doc.saveAs() }, { label: 'Send to Your Real Computer', action: sendOut }] },
      { title: 'Edit', items: [{ label: 'Undo', key: 'Ctrl Z', disabled: !past.length, action: undo }, { label: 'Redo', key: 'Ctrl Y', disabled: !future.length, action: redo }, '-', ...barItems()] },
      { title: 'Tune', items: [{ label: player?.playing ? 'Stop' : 'Play', key: 'Space', action: toggle }, { label: 'Surprise Me', action: lucky }, { label: 'Start Again', action: () => act(() => { Object.assign(song, blank()); bar = 0; whole = false; }) }] },
      isPhone() && { title: 'Mood', items: scaleItems() }, isPhone() && { title: 'Key', items: keyItems() }, isPhone() && { title: 'Swing', items: swingItems() }].filter(Boolean),
  });
  win.focusTarget = () => canvas;
  win.play = () => { if (!player?.playing) toggle(); };
  const doc = documentFor({ win, path, art: 'ditty', folder: 'Music', untitled: 'Untitled.tune', ending: '.tune', make: () => write(song), loaded: t => swap(t) });

  // The middle row of letters plays the layer you are on.
  const keys = e => {
    if (front() !== win || document.querySelector('.dialog-shade, .menu, .finder-shade') || e.altKey) return;
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ') e.shiftKey ? redo() : undo(); else if (e.code === 'KeyY') redo(); else return; return e.preventDefault(); }
    const r = KEYROW.indexOf(e.code);
    if (e.code === 'Space' && !e.target.closest?.('button:focus-visible')) { e.preventDefault(); if (!e.repeat) toggle(); }
    else if (/^Digit[1-4]$/.test(e.code)) { layer = LAYERS[e.code[5] - 1]; drawAll(); }
    else if (r >= 0 && r < rows() && !e.repeat) {
      tap(r);
      if (layer !== 'beat' && hearKey(r) && player?.playing) toggle();
      if (taking && player?.playing && head >= 0) {
        // Whichever step is nearer: this one, or the next.
        const late = (player.audio.ctx.currentTime - (player.here?.t || 0)) / tickOf(song), s = (head + (late > .55 ? 1 : 0)) % STEPS;
        if (!covers(s, r)) { bump(); const n = layer === 'beat' ? [s, r] : [s, r, 1]; notes().push(n); lit.set(n, performance.now()); doc.mark(); controls(); }
      }
      const [x, y, w, hh] = rect(Math.max(0, head), r); rings.push({ x: x + w / 2, y: y + hh / 2, t: performance.now(), l: layer, big: 60 }); soon();
    }
  };
  addEventListener('keydown', keys);
  const watch = new ResizeObserver(fit);
  watch.observe(box);
  const offs = [on('setting', k => { if (['theme', 'mute', 'volume'].includes(k)) { controls(); soon(); } }), on('phone', drawAll), on('bank', controls)];
  win.onclose = () => { player?.stop(); setTimeout(() => board?.shut(), 500); doc.off(); watch.disconnect(); cancelAnimationFrame(raf); removeEventListener('keydown', keys); offs.forEach(f => f()); };
  // Leaving the app on a phone stops the music, as there is nothing left on the screen to stop it with.
  offs.push(on('windows', () => { if (isPhone() && front() !== win && player?.playing) toggle(); }));
  win.test = { get state() { return { layer, bar, whole, head, place, playing: !!player?.playing, song, taking, past: past.length }; }, rect: (s, r, l) => { measure(); return rect(s, r, l); } };
  drawAll();
  return win;
}
register({ id: 'ditty', name: 'Ditty', icon: 'ditty', open });
