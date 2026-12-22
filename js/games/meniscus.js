// Meniscus: tilt a glass tray until every colour is one drop.
import { h, button, clamp, dayKey, daySeed, dailyDone, finishDaily, theme, mix } from './kit.js';
import { DIRS, CORK, parse, tilt, done as finished, solve, make } from './meniscus-rules.js';
import { CHAPTERS } from './meniscus-levels.js';
import { random } from './tidewater-rules.js';

export const INKS = [
  { a: '#1573ea', b: '#7cc6ff', d: '#0b479f' }, { a: '#f03e62', b: '#ffa3b0', d: '#a3173a' },
  { a: '#f79a0c', b: '#ffe08a', d: '#a85a00' }, { a: '#1aa765', b: '#96eebd', d: '#0a6a3d' },
];
const TIPS = [
  { 0: 'Swipe, drag, or press an arrow key. Everything slides until it hits something.', 1: 'Two drops of the same colour join when one slides into the other.', 2: 'Different colours just get in each other’s way.', 3: 'You’re done when each colour is a single drop.' },
  { 0: 'Corks slide too. They never join anything, but they make good doorstops.' },
  { 0: 'Mind the drains. A drop that slides over one is gone.' },
  { 0: 'Honey is sticky. Whatever slides onto it stops there until the next tilt.' },
  { 0: 'A film only lets its own colour through. To everything else it’s a wall.' },
  { 0: 'A dye pool changes the colour of any drop that crosses it.' },
];
const NEED = 5; // trays to finish before the next chapter opens
const ACCEL = 120;

export default function (ctx) {
  const { stage } = ctx;
  const g = ctx.canvas(() => layout());
  let level, pieces, history = [], tilts = 0, helped = false, over = false, hintDir = null, lost = false;
  let at = null; // { c, i } for a numbered tray, { daily: key } for today's
  let bodies = new Map(), bits = [], lean = { x: 0, y: 0, vx: 0, vy: 0 }, clock = 0, queue = [], drains = 0;
  let cell = 60, ox = 0, oy = 0;

  const where = h('span', { class: 'pill cap' }), count = h('span', { class: 'pill cap' });
  const tip = h('p', { class: 'tip-line' });
  const undoB = button('Undo', () => undo()), hintB = button('Hint', () => hint());
  stage.append(h('div', { class: 'pills' }, where, count), tip,
    h('div', { class: 'bar' }, undoB, button('Restart', () => restart()), hintB, button('Trays', () => pick())),
    h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' }));
  const say = t => { stage.querySelector('.sr').textContent = t; };

  // ---- trays ----
  const s0 = () => ({ done: {}, ...ctx.load() });
  const isOpen = c => c === 0 || Object.keys(s0().done).filter(k => k.startsWith(c - 1 + '-')).length >= NEED;
  let today = null;
  function daily() {
    const key = dayKey();
    if (today?.key !== key) {
      const rnd = random(daySeed(key)), day = new Date().getDay(), hard = [7, 4, 5, 5, 6, 7, 8][day];
      const bitsToday = [['cork'], [], ['drain'], ['honey'], ['film'], ['dye'], ['cork', 'honey']][day];
      let l = null;
      for (let k = 0; !l && k < 6; k++) l = make(rnd, { size: [[6, 6], [5, 6], [6, 7]], colours: [2, 3], each: [2, 2, 3], walls: [3, 7], bits: k < 3 ? bitsToday : [], want: [hard - (k > 1 ? 1 : 0), hard + 2 + k], tries: 900 });
      today = { key, tray: l ? [l.text, l.par] : CHAPTERS[day % 6].trays[9] };
    }
    return today;
  }
  function start(where2, path = []) {
    at = where2;
    const [text, par] = at.daily ? daily().tray : CHAPTERS[at.c].trays[at.i];
    level = { ...parse(text), par };
    history = []; helped = false;
    set(level.pieces);
    for (const d of path) { const t = tilt(level, pieces, d); if (!t.moved) break; history.push({ pieces, dir: d }); set(t.pieces); }
    tilts = history.length;
    fresh();
    keep();
  }
  function set(p) {
    pieces = p;
    bodies = new Map(p.map(q => [q.id, { ...q, x: q.p % level.W, y: Math.floor(q.p / level.W), s: 1, vs: 0, sq: 0, vq: 0, ax: 'x', size: size(q.n), wob: q.id * 1.7 }]));
    queue = [];
  }
  function fresh() {
    over = lost = false; hintDir = null; bits = [];
    ctx.clear();
    layout(); hud();
    tip.textContent = at.daily ? 'Everybody gets this same tray today.' : TIPS[at.c][at.i] || '';
  }
  const keep = () => { if (!at.daily) ctx.save({ at, path: history.map(x => x.dir) }); };
  function hud() {
    where.textContent = at.daily ? 'Today’s tray' : `${CHAPTERS[at.c].name} ${at.i + 1}`;
    count.textContent = `${tilts} ${tilts === 1 ? 'tilt' : 'tilts'}, best is ${level.par}`;
    undoB.disabled = !history.length;
  }
  function restart() { if (history.length || over) start(at); }
  function undo() {
    if (!history.length || (over && !lost)) return;
    set(history.pop().pieces);
    tilts = history.length;
    ctx.note(420, { to: 300, len: .09, vol: .16 });
    fresh(); keep();
  }
  function hint() {
    if (over || lost) return;
    settle();
    const way = solve(level, pieces);
    helped = true;
    if (!way) { tip.textContent = 'This can’t be finished from here. Undo a tilt or two.'; say(tip.textContent); return; }
    hintDir = { dir: way[0], t: 0 };
    tip.textContent = way.length === 1 ? 'One tilt to go.' : `${way.length} tilts to go from here.`;
    say(`Try ${way[0]}. ${tip.textContent}`);
  }

  // ---- playing ----
  function go(dir) {
    if (over || lost || !level || ctx.up) return;
    settle();
    hintDir = null;
    const t = tilt(level, pieces, dir), [dx, dy] = DIRS[dir];
    lean.vx += dx * 130; lean.vy += dy * 130;
    if (!t.moved) { ctx.note(150, { len: .08, vol: .16 }); return; }
    history.push({ pieces, dir });
    pieces = t.pieces; tilts++;
    ctx.splash(.18, .07, { pitch: 500 });
    for (const m of t.moves) {
      const b = bodies.get(m.id), dist = Math.abs(m.to - m.from) / (dy ? level.W : 1);
      Object.assign(b, { from: [b.x, b.y], dir: [dx, dy], dist, t: 0, T: Math.sqrt(2 * dist / ACCEL), ax: dx ? 'x' : 'y', move: m, dyes: m.dyed.map(([p, c]) => [Math.abs(p - m.from) / (dy ? level.W : 1), c]) });
      if (dist) queue.push(b);
    }
    if (t.lost) lost = true;
    hud(); keep();
    if (finished(pieces) && !lost) { over = true; }
    if (!queue.length) after();
  }
  // Ends every slide now, for quick fingers.
  function settle() { for (const b of queue) { b.t = 99; } step(0); }
  function step(dt) {
    const busy = queue.length > 0;
    for (const b of [...queue].sort((a, c) => a.T - c.T)) {
      b.t += dt;
      const d = Math.min(b.dist, .5 * ACCEL * b.t * b.t);
      b.x = b.from[0] + b.dir[0] * d; b.y = b.from[1] + b.dir[1] * d;
      while (b.dyes[0] && d >= b.dyes[0][0] - .3) { b.c = b.dyes.shift()[1]; spray(b.x, b.y, b.c, 7); ctx.note(700, { to: 1100, len: .12, vol: .14 }); }
      if (b.t < b.T) continue;
      queue.splice(queue.indexOf(b), 1);
      land(b);
    }
    if (busy && !queue.length) after();
  }
  function land(b) {
    const m = b.move, hard = Math.min(1, b.dist / 5);
    if (m.lost) { b.gone = 1; b.into = null; ctx.note(500, { to: 90, len: .4, vol: .22 }); return; }
    if (m.into != null) {
      const o = bodies.get(m.into);
      bodies.delete(b.id);
      o.n += b.n; o.size = size(o.n); o.vs += 5;
      o.ax = b.ax; o.vq += 6;
      spray(o.x, o.y, o.c, 9);
      ctx.note(330 * 1.122 ** Math.min(14, o.n * 2), { to: 660 * 1.122 ** Math.min(14, o.n * 2), len: .16, vol: .28 });
      return;
    }
    b.vq += 4 + hard * 7;
    if (b.c === CORK) ctx.note(210, { to: 160, len: .06, vol: .2, type: 'triangle' }); else ctx.note(260 + b.c * 40, { to: 200, len: .07, vol: .1 + hard * .08 });
  }
  function after() {
    if (lost) {
      say('A drop went down the drain.');
      ctx.save({ drains: drains = (ctx.load().drains || 0) + 1 });
      if (drains >= 10) ctx.award('drain');
      ctx.later(() => { if (lost) ctx.card({ title: 'Down the drain', body: h('p', null, 'You need every drop to finish.'), buttons: [{ label: 'Restart', value: 'restart' }, { label: 'Undo', value: 'undo' }] }).then(v => { if (v === 'undo') undo(); else if (v) restart(); }); }, 650);
    } else if (over) win();
  }
  function win() {
    const best = tilts <= level.par && !helped;
    [0, 4, 7, 12].forEach((n, i) => ctx.note(392 * 2 ** (n / 12), { at: .1 + i * .08, len: .4, vol: .2, type: 'triangle' }));
    for (const b of bodies.values()) { b.vs += 4; if (b.c !== CORK) spray(b.x, b.y, b.c, 16); }
    let next = null;
    if (at.daily) {
      if (at.daily === dayKey()) finishDaily('meniscus');
      ctx.award('daily');
    } else {
      const d = s0().done, k = at.c + '-' + at.i, stars = { ...(ctx.load().stars || {}) };
      const done = { ...d, [k]: Math.min(d[k] || 1e9, tilts) };
      if (best) stars[k] = 1;
      next = at.i < 9 ? { c: at.c, i: at.i + 1 } : at.c < 5 ? { c: at.c + 1, i: 0 } : null;
      ctx.save({ done, stars, at: next || at, path: [] });
      if (next && !isOpen(next.c)) next = null;
      if (Object.keys(done).filter(x => x.startsWith('0-')).length === 10) ctx.award('tray');
      if (Object.keys(stars).length >= 10) ctx.award('par');
      if (Object.keys(done).length === 60) ctx.award('all');
    }
    const words = best ? 'That’s the fewest it can be done in.' : tilts <= level.par ? 'As few as it takes, with a little help.' : `It can be done in ${level.par}.`;
    say(`Done in ${tilts} tilts. ${words}`);
    const run = ctx.load().streak;
    ctx.later(() => ctx.card({ title: at.daily ? 'Today’s tray, done' : 'All together now', cls: 'low',
      body: h('p', null, `${tilts} ${tilts === 1 ? 'tilt' : 'tilts'}. ${words}`, at.daily && run > 1 && ` That’s ${run} days running.`),
      buttons: [{ label: 'Again', value: 'again' }, next ? { label: 'Next tray', value: 'next' } : { label: 'Choose a tray', value: 'pick' }] })
      .then(v => { if (v === 'again') start(at); else if (v === 'next') start(next); else if (v === 'pick') pick(); }), 700);
  }

  // ---- choosing ----
  function pick() {
    const s = s0(), stars = s.stars || {};
    const body = h('div', { class: 'trays' },
      h('button', { class: 'btn tray-day', onclick: () => { start({ daily: dayKey() }); } }, dailyDone('meniscus') ? 'Today’s tray (done)' : 'Today’s tray'),
      CHAPTERS.map((ch, c) => h('section', null, h('h3', null, ch.name, !isOpen(c) && h('small', null, `finish ${NEED} trays above`)),
        h('div', null, ch.trays.map((t, i) => { const k = c + '-' + i; return h('button', { class: 'tray' + (s.done[k] ? ' done' : '') + (stars[k] ? ' best' : '') + (at.c === c && at.i === i ? ' here' : ''), disabled: !isOpen(c), 'aria-label': `${ch.name} ${i + 1}${stars[k] ? ', fewest tilts' : s.done[k] ? ', done' : ''}`, onclick: () => { start({ c, i }); } }, String(i + 1)); })))));
    ctx.card({ title: 'Trays', body, cls: 'over wide', buttons: [{ label: 'Close' }] });
    body.querySelector('.here')?.scrollIntoView({ block: 'center' });
  }
  ctx.help = () => ctx.card({ title: 'How to play', cls: 'over', art: 'meniscus', body: h('div', null, h('p', null, 'Tilt the tray by swiping, dragging, or with the arrow keys. Everything on it slides at once, until something stops it.'), h('p', null, 'Drops of the same colour join when one slides into the other. Get each colour down to one drop.'), h('p', { class: 'soft' }, 'U undoes and R starts the tray again. There’s no limit on either.')), buttons: [{ label: 'Got it' }] });
  ctx.menus = () => [{ title: 'Tray', items: [{ label: 'Undo', key: 'U', disabled: !history.length, action: undo }, { label: 'Restart', key: 'R', action: restart }, { label: 'Hint', key: 'H', action: hint }, '-', { label: 'Today’s Tray', action: () => start({ daily: dayKey() }) }, { label: 'Choose a Tray…', action: pick }] }];
  ctx.wake = a => { if (a.daily && !at?.daily) start({ daily: dayKey() }); };

  // ---- hands ----
  let grab = null;
  ctx.listen(stage, 'pointerdown', e => { if (!e.target.closest('button, .game-shade')) grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  ctx.listen(window, 'pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    grab = null;
    go(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up');
  });
  ctx.listen(window, 'pointerup', () => { grab = null; });
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
  ctx.keys(e => {
    if (ctx.up) { if (e.key === 'Escape') ctx.clear(); return; }
    if (KEYS[e.code]) { go(KEYS[e.code]); return true; }
    if (e.code === 'KeyU' || e.code === 'KeyZ' || e.code === 'Backspace') { undo(); return true; }
    if (e.code === 'KeyR') { restart(); return true; }
    if (e.code === 'KeyH') { hint(); return true; }
  });

  // ---- drawing ----
  const size = n => Math.min(.46, .33 + .035 * Math.log2(n) * 1.3);
  function layout() {
    if (!level || !ctx.W) return;
    const low = 66, high = ctx.top + 40, room = ctx.H - low - high - (ctx.W < 460 ? 58 : 38);
    cell = Math.min((ctx.W - 44) / level.W, room / (level.H + .4), 86);
    ox = (ctx.W - cell * level.W) / 2; oy = high + (room - cell * level.H) / 2;
    tip.style.top = oy + cell * (level.H + .2) + 10 + 'px';
    paint();
  }
  function spray(x, y, c, n) {
    if (ctx.calm()) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 1 + Math.random() * 4; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .03 + Math.random() * .06, c, t: 0 }); }
  }
  const round = (x, y, w, hh, r) => { g.beginPath(); g.roundRect(x, y, w, hh, r); };
  const oval = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7); };

  function drawCell(ch, x, y, dark) {
    const p = cell * .045, w = cell - p * 2, r = cell * .2, X = x + p, Y = y + p, cx = x + cell / 2, cy = y + cell / 2;
    if (ch === '#') {
      const gr = g.createLinearGradient(0, Y, 0, Y + w);
      gr.addColorStop(0, dark ? '#566a94' : '#8fb0d4'); gr.addColorStop(1, dark ? '#36456b' : '#6188b5');
      g.fillStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(30,70,120,.25)'; round(X, Y + cell * .06, w, w, r); g.fill();
      g.fillStyle = gr; round(X, Y, w, w, r); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; round(X + w * .09, Y + w * .07, w * .82, w * .2, r * .6); g.fill();
      return;
    }
    round(X, Y, w, w, r); g.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)'; g.fill();
    if (ch === 'o') {
      const gr = g.createRadialGradient(cx, cy + cell * .05, 0, cx, cy, cell * .34);
      gr.addColorStop(0, '#050b18'); gr.addColorStop(.8, '#1b2f4e'); gr.addColorStop(1, '#46658d');
      oval(cx, cy, cell * .34, cell * .34); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = cell * .03; g.stroke();
      g.strokeStyle = 'rgba(160,200,240,.4)'; g.lineWidth = cell * .025; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const a = clock * 1.4 + k * 2.09; g.beginPath(); g.arc(cx, cy, cell * (.12 + .05 * k), a, a + 1.6); g.stroke(); }
    } else if (ch === '~') {
      const gr = g.createLinearGradient(0, Y, 0, Y + w);
      gr.addColorStop(0, '#ffd667'); gr.addColorStop(1, '#e8960f');
      g.fillStyle = gr; g.globalAlpha = .82; g.beginPath();
      for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * cell * .42, cy + Math.sin(a) * cell * .42); }
      g.lineJoin = 'round'; g.lineWidth = cell * .08; g.strokeStyle = gr; g.stroke(); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = cell * .045; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, cell * .31, 3.5, 4.5); g.stroke();
    } else if ('abcd'.includes(ch)) {
      const k = INKS['abcd'.indexOf(ch)];
      round(X + 1, Y + 1, w - 2, w - 2, r); g.globalAlpha = .26; g.fillStyle = k.a; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = k.a; g.lineWidth = cell * .055; g.setLineDash([cell * .1, cell * .1]); g.lineDashOffset = -clock * cell * .1; g.stroke(); g.setLineDash([]);
      mark('abcd'.indexOf(ch), cx, cy, cell * .15, k.a);
    } else if ('wxyz'.includes(ch)) {
      const i = 'wxyz'.indexOf(ch), k = INKS[i], b = Math.sin(clock * 2) * cell * .012;
      g.fillStyle = k.a; g.globalAlpha = .85; oval(cx, cy, cell * .37 + b, cell * .33 - b); g.fill(); g.globalAlpha = 1;
      g.fillStyle = k.b; g.globalAlpha = .55; oval(cx, cy + cell * .06, cell * .28, cell * .2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,.75)'; oval(cx - cell * .15, cy - cell * .16, cell * .09, cell * .045, -.5); g.fill();
      mark(i, cx, cy + cell * .02, cell * .11, '#fff');
    }
  }
  // Each colour has its own mark as well, so nobody has to rely on colour.
  function mark(i, x, y, r, color) {
    g.strokeStyle = g.fillStyle = color; g.lineWidth = r * .55; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (i === 0) { g.arc(x, y, r * .52, 0, 7); g.fill(); return; }
    if (i === 1) { g.moveTo(x - r * .8, y); g.lineTo(x + r * .8, y); }
    else if (i === 2) { g.moveTo(x, y - r * .8); g.lineTo(x + r * .85, y + r * .65); g.lineTo(x - r * .85, y + r * .65); g.closePath(); }
    else { g.moveTo(x - r * .7, y); g.lineTo(x + r * .7, y); g.moveTo(x, y - r * .7); g.lineTo(x, y + r * .7); }
    g.stroke();
  }
  function drawBody(b) {
    const x = ox + (b.x + .5) * cell, y = oy + (b.y + .5) * cell, s = b.gone ? Math.max(0, b.gone) : 1;
    const wob = ctx.calm() || b.c === CORK ? 0 : Math.sin(clock * 2.2 + b.wob) * .016;
    const R = b.size * cell * (b.s + 0) * s, sq = clamp(b.sq, -.35, .35) + wob;
    let rx = R * (1 + (b.ax === 'x' ? -sq : sq)), ry = R * (1 + (b.ax === 'x' ? sq : -sq));
    // Stretch along the way it is going.
    if (b.dist && queue.includes(b) && b.c !== CORK) { const v = Math.min(.3, b.t * ACCEL / 60); if (b.ax === 'x') { rx *= 1 + v; ry *= 1 - v * .5; } else { ry *= 1 + v; rx *= 1 - v * .5; } }
    if (b.c === CORK) {
      const c = cell * .37;
      g.fillStyle = 'rgba(20,40,80,.25)'; oval(x, y + cell * .07, c, c); g.fill();
      const gr = g.createLinearGradient(0, y - c, 0, y + c); gr.addColorStop(0, '#e9c08c'); gr.addColorStop(1, '#b97d45');
      g.fillStyle = gr; oval(x, y, c, c); g.fill();
      g.fillStyle = '#f2d3a6'; oval(x, y - cell * .02, c * .78, c * .78); g.fill();
      g.fillStyle = 'rgba(140,88,40,.55)';
      for (const [a, d, r] of [[.3, .5, .07], [1.7, .35, .05], [2.6, .55, .08], [4, .4, .06], [5.2, .55, .05], [3.4, .1, .06]]) { oval(x + Math.cos(a) * c * d, y + Math.sin(a) * c * d, c * r * 1.5, c * r, a); g.fill(); }
      return;
    }
    const k = INKS[b.c];
    g.fillStyle = k.d; g.globalAlpha = .28; oval(x, y + R * .24, rx * .98, ry * .94); g.fill(); g.globalAlpha = 1;
    // The neck that forms as two drops touch.
    if (b.move?.into != null && queue.includes(b)) {
      const o = bodies.get(b.move.into), dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy), R2 = o.size * cell;
      if (d > .05 && d < 1.15) {
        const nx = -dy / d, ny = dx / d, X = ox + (o.x + .5) * cell, Y = oy + (o.y + .5) * cell, m = clamp(1.3 - d, 0, .9) * R;
        g.fillStyle = k.a; g.beginPath(); g.moveTo(x + nx * ry * .8, y + ny * ry * .8);
        g.quadraticCurveTo((x + X) / 2 + nx * m, (y + Y) / 2 + ny * m, X + nx * R2 * .8, Y + ny * R2 * .8);
        g.lineTo(X - nx * R2 * .8, Y - ny * R2 * .8); g.quadraticCurveTo((x + X) / 2 - nx * m, (y + Y) / 2 - ny * m, x - nx * ry * .8, y - ny * ry * .8); g.fill();
      }
    }
    const gr = g.createRadialGradient(x, y + ry * .55, R * .1, x, y, Math.max(rx, ry) * 1.05);
    gr.addColorStop(0, k.b); gr.addColorStop(.42, k.a); gr.addColorStop(.86, k.a); gr.addColorStop(1, k.d);
    g.fillStyle = gr; oval(x, y, rx, ry); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = Math.max(1, R * .045); oval(x, y, rx * .95, ry * .95); g.stroke();
    mark(b.c, x, y + ry * .12, R * .32, 'rgba(255,255,255,.92)');
    const lx = clamp(lean.x, -8, 8) * .6, ly = clamp(lean.y, -8, 8) * .6;
    g.fillStyle = 'rgba(255,255,255,.9)'; oval(x - rx * .3 - lx, y - ry * .55 - ly * .5, rx * .4, ry * .2, -.42); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; oval(x + rx * .42 - lx, y - ry * .5 - ly * .5, rx * .08, ry * .07); g.fill();
  }
  function paint() {
    const { W, H } = ctx, dark = theme() === 'dark';
    const bg = g.createLinearGradient(0, 0, W * .3, H);
    (dark ? ['#0d1a35', '#14305a', '#0c1c3c'] : ['#f0f9ff', '#c4e4fb', '#93c9f1']).forEach((c, i) => bg.addColorStop(i / 2, c));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // Pools of light drifting over the table.
    for (let k = 0; k < 5; k++) {
      const x = W * (.5 + .55 * Math.sin(k * 2.4 + clock * .07)), y = H * (.5 + .5 * Math.cos(k * 1.7 + clock * .05)), r = Math.max(W, H) * (.24 + .07 * (k % 3));
      const gl = g.createRadialGradient(x, y, 0, x, y, r), c = dark ? '96,150,255' : '255,255,255';
      gl.addColorStop(0, `rgba(${c},${dark ? .16 : .6})`); gl.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gl; g.fillRect(0, 0, W, H);
    }
    if (!level) return;
    g.save();
    g.translate(lean.x, lean.y);
    const p = cell * .16, bw = cell * level.W + p * 2, bh = cell * level.H + p * 2;
    g.shadowColor = dark ? 'rgba(0,0,0,.5)' : 'rgba(20,70,130,.32)'; g.shadowBlur = 34; g.shadowOffsetY = 14 + lean.y * .5; g.shadowOffsetX = lean.x * .8;
    g.fillStyle = dark ? 'rgba(52,84,138,.55)' : 'rgba(226,242,255,.86)'; round(ox - p, oy - p, bw, bh, cell * .34); g.fill();
    g.shadowColor = 'transparent';
    const rim = g.createLinearGradient(ox, oy, ox + bw, oy + bh); rim.addColorStop(0, dark ? 'rgba(255,255,255,.6)' : '#fff'); rim.addColorStop(.4, 'rgba(255,255,255,.12)'); rim.addColorStop(1, dark ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.95)');
    g.strokeStyle = rim; g.lineWidth = 2; g.stroke();
    level.cells.forEach((ch, i) => drawCell(ch, ox + i % level.W * cell, oy + Math.floor(i / level.W) * cell, dark));
    for (const b of [...bodies.values()].sort((a, c) => a.y - c.y)) drawBody(b);
    for (const b of bits) { g.fillStyle = INKS[b.c]?.a || '#c89058'; g.globalAlpha = 1 - b.t; oval(ox + (b.x + .5) * cell, oy + (b.y + .5) * cell, b.r * cell * (1 - b.t * .5), b.r * cell * (1 - b.t * .5)); g.fill(); }
    g.globalAlpha = 1;
    if (hintDir) {
      const [dx, dy] = DIRS[hintDir.dir], cx = ox + cell * level.W / 2, cy = oy + cell * level.H / 2, k = ctx.calm() ? .5 : hintDir.t % 1, d = (k - .5) * cell * 1.4;
      g.save(); g.translate(cx + dx * d, cy + dy * d); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = Math.sin(k * Math.PI);
      const a = cell * .5; g.lineCap = g.lineJoin = 'round';
      for (const [c, w] of [['rgba(10,30,70,.45)', .34], ['#fff', .2]]) { g.strokeStyle = c; g.lineWidth = a * w * 1.4; g.beginPath(); g.moveTo(-a, 0); g.lineTo(a, 0); g.moveTo(a * .35, -a * .6); g.lineTo(a, 0); g.lineTo(a * .35, a * .6); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  ctx.frames(dt => {
    clock += ctx.calm() ? 0 : dt;
    if (ctx.calm() && queue.length) for (const b of queue) b.t = 99;
    step(dt);
    for (const b of bodies.values()) {
      b.vs += ((1 - b.s) * 260 - b.vs * 15) * dt; b.s += b.vs * dt;
      b.vq += (-b.sq * 420 - b.vq * 17) * dt; b.sq += b.vq * dt * .6;
      if (b.gone) { b.gone -= dt * 2.6; if (b.gone <= 0) bodies.delete(b.id); }
    }
    for (const k of ['x', 'y']) { lean['v' + k] += (-lean[k] * 300 - lean['v' + k] * 18) * dt; lean[k] += ctx.calm() ? 0 : lean['v' + k] * dt; }
    bits = bits.filter(b => (b.t += dt * 1.8) < 1);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .95; b.vy *= .95; }
    if (hintDir) hintDir.t += dt * 1.1;
    paint();
  });
  ctx.on('setting', k => k === 'theme' && paint());

  const s = s0();
  if (ctx.args.daily) start({ daily: dayKey() });
  else if (s.at && CHAPTERS[s.at.c]?.trays[s.at.i]) start(s.at, s.path);
  else start({ c: 0, i: 0 });
  // For the tests.
  Object.assign(ctx, { go, state: () => ({ at, pieces, over, lost, tilts, level, busy: queue.length }), start });
}
