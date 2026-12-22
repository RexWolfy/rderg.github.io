// Moths: carry a lantern through the garden at night. Moths follow it, and so does everything else.
import { h, button, clamp, mix, isPhone } from './kit.js';

// `from` is the first night a kind turns up. `odds` is how common it is.
export const KINDS = [
  { id: 'porridge', name: 'Common Porridge', note: 'There is always more of it than you expected.', a: '#f4e4bf', b: '#c9ad77', size: 1, from: 1, odds: 30 },
  { id: 'envelope', name: 'Small Envelope', note: 'Folds up neatly. Never says who sent it.', a: '#fff7ea', b: '#e2715d', size: .86, from: 1, odds: 20 },
  { id: 'cardigan', name: 'Drab Cardigan', note: 'You know what it has been eating.', a: '#c2b6d9', b: '#7f6fa6', size: 1.05, from: 1, odds: 18 },
  { id: 'toast', name: 'Burnt Toast', note: 'Only the edges.', a: '#e0a25c', b: '#4a2a1c', size: .95, from: 2, odds: 14 },
  { id: 'biro', name: 'Blue Biro', note: 'Leaks slightly when startled.', a: '#8fc4ff', b: '#2b5fd6', size: .82, from: 2, odds: 12 },
  { id: 'lampshade', name: 'Great Lampshade', note: 'Thinks the lantern is a relative.', a: '#ffd36e', b: '#d9791c', size: 1.35, from: 2, odds: 9 },
  { id: 'mint', name: 'After Dinner Mint', note: 'Arrives late. Leaves you feeling a bit full.', a: '#b9f5cf', b: '#2f9a6c', size: .9, from: 3, odds: 9 },
  { id: 'regret', name: 'Lesser Regret', note: 'Comes back round at three in the morning.', a: '#ffb3c8', b: '#a93b69', size: .92, from: 3, odds: 8 },
  { id: 'sofa', name: 'Velvet Sofa', note: 'Very soft. Hard to get past a corner.', a: '#d1487a', b: '#5c1540', size: 1.4, from: 4, odds: 6 },
  { id: 'static', name: 'Television Static', note: 'Look away and it’s a different moth.', a: '#e9edf5', b: '#5d6680', size: 1, from: 4, odds: 5 },
  { id: 'ghost', name: 'Probably a Moth', note: 'Nobody has got close enough to check.', a: '#cfe9ff', b: '#ffffff', size: 1.15, from: 5, odds: 4, faint: true },
  { id: 'moon', name: 'The Night Manager', note: 'There is only one. It would like a word.', a: '#fff3b0', b: '#8d7bff', size: 1.7, from: 5, odds: 2.5 },
];
const CAP = 44, W0 = 420;

export default function (ctx) {
  const { stage } = ctx, g = ctx.canvas(() => size());
  let mode = 'ready', night = 1, score = 0, clock = 0, U = 1, WW = W0, HH = 560, ox = 0;
  let moths = [], sleepers = [], webs = [], flames = [], bats = [], puffs = [], words = [], leaves = [];
  let lamp = { x: 210, y: 380, tx: 210, ty: 380, lit: 1 }, dark = false, fingers = false, down = 0, goal = 0, nextRow = 0, nextBat = 0, flower = null, lost = 0, wind = 0, fresh = [], startCount = 0, most = 0, dimmed = 0;
  const keys = new Set();
  const nightP = h('span', { class: 'pill cap' }), mothP = h('span', { class: 'pill cap' }), scoreP = h('span', { class: 'pill cap' });
  const pills = h('div', { class: 'pills', hidden: true }, nightP, mothP, scoreP), sr = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' }), way = h('div', { class: 'way', hidden: true }, h('i'));
  stage.append(pills, way, sr);

  function size() {
    U = Math.min(ctx.W / W0, (ctx.H - ctx.top * .3) / 540);
    WW = clamp(ctx.W / U, W0, 620); HH = ctx.H / U; ox = (ctx.W - WW * U) / 2;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const say = (text, x, y, color = '#fff') => words.push({ text, x, y, t: 0, color });
  const book = () => ctx.load().book || {};

  // ---- a night out ----
  function moth(kind, x, y) { return { kind, x, y, vx: rnd(-40, 40), vy: rnd(-40, 40), f: rnd(0, 9), seed: rnd(0, 99), far: 0, s: kind.size, r: rnd(24, 62), dir: Math.random() < .5 ? 1 : -1 }; }
  function begin() {
    ctx.clear();
    size();
    mode = 'night'; night = 1; score = 0; lost = 0; fresh = []; most = 0;
    lamp = { x: WW / 2, y: HH * .68, tx: WW / 2, ty: HH * .68, lit: 1 };
    moths = Array.from({ length: 6 }, (_, i) => moth(KINDS[i % 3], WW / 2 + rnd(-50, 50), HH * .68 + rnd(-50, 50)));
    sleepers = []; webs = []; flames = []; bats = []; puffs = []; words = []; flower = null;
    moths.forEach(m => meet(m.kind, false));
    pills.hidden = way.hidden = false;
    dawn();
  }
  function dawn() {
    mode = 'night'; down = 0; goal = 1250 + night * 170; nextRow = 60; nextBat = night === 1 ? 700 : 380; flower = null; startCount = moths.length; wind = 0;
    say(`Night ${night}`, WW / 2, HH * .32, '#ffe9a8');
    if (night === 2) say('Watch for bats. Put the light out.', WW / 2, HH * .32 + 34, '#cfe0ff');
    sr.textContent = `Night ${night}`;
    if (night >= 5) ctx.award('five');
  }
  function meet(kind, tell = true) {
    const b = book();
    if (b[kind.id]) return;
    ctx.save({ book: { ...b, [kind.id]: 1 } });
    if (tell) { fresh.push(kind); say(`New: ${kind.name}`, clamp(lamp.x, 110, WW - 110), lamp.y - 70, '#ffe28a'); [659, 880, 1109].forEach((f, i) => ctx.note(f, { at: i * .07, len: .3, vol: .17, type: 'triangle' })); score += 25; }
    if (Object.keys(b).length + 1 >= KINDS.length) ctx.award('book');
  }
  const speed = () => 46 + night * 4;

  // What comes down the garden, a row at a time.
  function row() {
    const y = -70, n = night, side = Math.random() < .5, r = Math.random();
    const nap = (x, yy) => { const pool = KINDS.filter(k => k.from <= n), total = pool.reduce((a, k) => a + k.odds, 0); let q = Math.random() * total; const kind = pool.find(k => (q -= k.odds) <= 0) || pool[0]; sleepers.push({ kind, x, y: yy, wake: 0, f: rnd(0, 9) }); };
    if (r < .36) { nap(rnd(50, WW - 50), y); if (Math.random() < .5) nap(rnd(50, WW - 50), y - 50); }
    else if (r < .7) { const R = rnd(38, 44 + Math.min(22, n * 4)), x = side ? rnd(R * .7, WW * .36) : rnd(WW * .64, WW - R * .7); webs.push({ x, y, R, a: rnd(0, 1), caught: [], shake: 0 }); if (Math.random() < .6) nap(side ? rnd(WW * .66, WW - 40) : rnd(40, WW * .34), y); }
    else if (r < .7 + Math.min(.2, n * .07)) { const x = side ? rnd(45, WW * .33) : rnd(WW * .67, WW - 45); flames.push({ x, y, f: rnd(0, 9) }); if (Math.random() < .5) nap(WW - x, y - 30); }
    else nap(rnd(60, WW - 60), y);
  }
  function bat() {
    const left = Math.random() < .5;
    bats.push({ x: left ? -30 : WW + 30, y: rnd(HH * .12, HH * .4), vx: 0, vy: 0, warn: .95, hunting: true, f: 0, ate: 0, saw: false });
    ctx.note(2400, { to: 3400, len: .06, vol: .1 }); ctx.note(2700, { at: .1, to: 3700, len: .06, vol: .1 });
  }
  function puff(x, y, color, n = 8) { if (!ctx.calm()) for (let i = 0; i < n; i++) { const a = rnd(0, 7), v = rnd(10, 60); puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, color, r: rnd(1, 2.6) }); } }
  function lose(m, why) {
    moths.splice(moths.indexOf(m), 1);
    lost++;
    if (why) puff(m.x, m.y, why, 9);
    ctx.note(520, { to: 260, len: .16, vol: .14 });
    if (!moths.length) finish();
  }
  function finish() {
    if (mode === 'over') return;
    mode = 'over';
    const l = ctx.load(), best = Math.max(l.best || 0, score);
    ctx.save({ best, nights: Math.max(l.nights || 0, night) });
    [440, 392, 330, 262].forEach((f, i) => ctx.note(f, { at: i * .14, len: .35, vol: .17, type: 'triangle' }));
    sr.textContent = `Your last moth has gone. ${score} points.`;
    ctx.later(() => {
      pills.hidden = way.hidden = true;
      ctx.card({ title: 'Just you and the lantern', body: h('div', { class: 'left-less' }, h('div', { class: 'big-num' }, String(score)), h('p', null, score > (l.best || 0) && l.best ? 'Your best yet. ' : `Best ${best}. `, `You got to night ${night} with ${most} ${most === 1 ? 'moth' : 'moths'} at most.`),
        fresh.length > 0 && h('div', { class: 'new-moths' }, fresh.map(k => h('span', null, portrait(k, 44), h('small', null, k.name))))), buttons: [{ label: 'Moth book', value: 'book' }, { label: 'Try again', value: 'go' }] }).then(v => { if (v === 'go') begin(); else if (v) showBook(title); else if (!ctx.win.gone) title(); });
    }, 1100);
  }
  function title() {
    mode = 'ready'; pills.hidden = way.hidden = true;
    moths = Array.from({ length: 9 }, (_, i) => moth(KINDS[i % KINDS.length], WW / 2 + rnd(-60, 60), HH * .3 + rnd(-60, 60)));
    sleepers = []; webs = []; flames = []; bats = []; words = []; flower = null; dark = false;
    const l = ctx.load(), n = Object.keys(l.book || {}).length;
    ctx.card({ title: 'Moths', cls: 'low', body: h('div', null, h('p', null, isPhone() ? 'Drag to carry the lantern. Lift your finger to put it out.' : 'Move the mouse to carry the lantern. Hold the button to put it out.'), l.best > 0 && h('p', { class: 'soft' }, `Best ${l.best}, night ${l.nights}`)),
      buttons: [{ label: n ? `Moth book, ${n} of 12` : 'Moth book', value: 'book' }, { label: 'Light the lantern', value: 'go' }] }).then(v => { if (v === 'go') begin(); else if (v) showBook(title); else if (!ctx.win.gone && mode === 'ready') ctx.later(() => { if (mode === 'ready' && !ctx.up) title(); }, 0); });
  }
  function showBook(back) {
    const b = book();
    ctx.card({ title: 'Moth book', cls: 'over wide', body: h('div', { class: 'moth-book' }, KINDS.map(k => h('div', { class: b[k.id] ? '' : 'unmet' }, portrait(k, 60, !b[k.id]), h('b', null, b[k.id] ? k.name : 'Not met yet'), h('small', null, b[k.id] ? k.note : k.from > 1 ? `Out from night ${k.from}` : 'Out most nights')))), buttons: [{ label: 'Close' }] }).then(() => { if (!ctx.win.gone) back?.(); });
  }
  function portrait(k, px, hidden) {
    const c = h('canvas', { width: px * 2, height: px * 2, style: { width: px + 'px', height: px + 'px' } }), q = c.getContext('2d');
    q.translate(px, px * 1.04); q.scale(px / 17, px / 17);
    wings(q, hidden ? { ...k, a: '#6d7390', b: '#565c7a' } : { ...k, faint: false }, 1, Math.min(1.1, k.size) * .78, hidden);
    return c;
  }

  // ---- time ----
  function step(dt) {
    clock += dt;
    if (mode === 'ready') { lamp.tx = WW / 2 + Math.sin(clock * .7) * WW * .2; lamp.ty = HH * .33 + Math.sin(clock * 1.1) * 26; }
    const kx = keys.has('ArrowRight') - keys.has('ArrowLeft'), ky = keys.has('ArrowDown') - keys.has('ArrowUp');
    if (kx || ky) { lamp.tx = clamp(lamp.x + kx * 60, 12, WW - 12); lamp.ty = clamp(lamp.y + ky * 60, 60, HH - 20); }
    const lx = lamp.tx - lamp.x, ly = lamp.ty - lamp.y, ld = Math.hypot(lx, ly) || 1, lv = Math.min(ld * 9, 430) * dt;
    lamp.x += lx / ld * Math.min(ld, lv); lamp.y += ly / ld * Math.min(ld, lv);
    const on = mode === 'over' ? 0 : dark ? 0 : 1;
    lamp.lit += (on - lamp.lit) * Math.min(1, dt * 11);
    dimmed = dark ? dimmed + dt : 0;

    const moving = mode === 'night' ? speed() * dt : 0;
    if (mode === 'night') {
      down += moving;
      nextRow -= moving; nextBat -= moving;
      if (nextRow <= 0 && down < goal - 200) { row(); nextRow = rnd(92, 138) - Math.min(24, night * 3); }
      if (night >= 2 && nextBat <= 0 && down < goal - 260) { bat(); if (night >= 5 && Math.random() < .4) ctx.later(() => mode === 'night' && bat(), 500); nextBat = rnd(330, 520) - Math.min(170, night * 22); }
      if (night >= 3) wind = Math.sin(clock * .33) ** 3 * Math.min(46, 14 + night * 5);
      if (down >= goal && !flower) flower = { x: WW / 2, y: -110, open: 0, t: 0, got: 0 };
    }
    for (const list of [sleepers, webs, flames]) for (const o of list) o.y += moving;
    sleepers = sleepers.filter(o => o.y < HH + 40 && !o.gone); flames = flames.filter(o => o.y < HH + 40);
    webs = webs.filter(w => { if (w.y < HH + 60) return true; w.caught.forEach(m => lose(m)); return false; });

    if (flower) {
      const rest = HH * .36;
      if (flower.y < rest) { flower.y += Math.max(moving, 60 * dt); if (flower.y >= rest) mode = 'flower'; }
      flower.open = Math.min(1, flower.open + dt * .5);
      if (mode === 'flower') bloom(dt);
    }

    // Moths: go to the light, keep off each other, never quite fly straight.
    for (const m of [...moths]) {
      m.f += dt * (m.stuck ? 30 : 17);
      if (m.stuck) { m.x = m.stuck.x + m.sx + Math.sin(clock * 40 + m.seed) * 1.2; m.y = m.stuck.y + m.sy; continue; }
      if (m.sat) { m.x += (flower.x + m.px - m.x) * dt * 5; m.y += (flower.y + m.py - m.y) * dt * 5; continue; }
      let ax = Math.sin(clock * 2.3 + m.seed * 7) * 95 + Math.cos(clock * 3.7 + m.seed * 3) * 75, ay = Math.cos(clock * 2.9 + m.seed * 5) * 95 + Math.sin(clock * 4.1 + m.seed) * 60;
      const dx = lamp.x - m.x, dy = lamp.y - m.y, d = Math.hypot(dx, dy) || 1, lit = lamp.lit;
      const pull = d > m.r ? Math.min(560, 130 + d * 3.1) : -110;
      ax += dx / d * pull * lit - dy / d * 120 * lit * m.dir; ay += dy / d * pull * lit + dx / d * 120 * lit * m.dir;
      for (const o of moths) if (o !== m && !o.stuck) { const ex = m.x - o.x, ey = m.y - o.y, e = ex * ex + ey * ey; if (e < 260 && e > 0) { ax += ex / e * 900; ay += ey / e * 900; } }
      for (const f of flames) { const ex = f.x - m.x, ey = f.y - m.y, e = Math.hypot(ex, ey) || 1; if (e < 105) { const k = (1 - e / 105) * 620 + 60; ax += ex / e * k; ay += ey / e * k; if (e < 11) { m.hot = true; } } }
      ax += wind * 5;
      m.vx += ax * dt; m.vy += ay * dt;
      const v = Math.hypot(m.vx, m.vy), top = mix(72, 205, lit); if (v > top) { m.vx *= top / v; m.vy *= top / v; }
      m.vx *= .985; m.vy *= .985;
      m.x += m.vx * dt; m.y += m.vy * dt + moving * (1 - lit) * .6;
      if (mode === 'ready' || mode === 'over') continue;
      if (m.hot) { lose(m, '#ffb347'); ctx.splash(.12, .12, { pitch: 3000 }); continue; }
      const web = webs.find(w => Math.hypot(w.x - m.x, w.y - m.y) < w.R * .8);
      if (web) { m.stuck = web; m.sx = m.x - web.x; m.sy = m.y - web.y; web.caught.push(m); web.shake = 1; ctx.note(180, { to: 130, len: .12, vol: .17, type: 'triangle' }); if (moths.every(x => x.stuck)) { finish(); break; } continue; }
      m.far = d > 235 || m.x < -20 || m.x > WW + 20 || m.y > HH + 20 || m.y < -40 ? m.far + dt : 0;
      if (m.far > 2.6) lose(m);
    }
    for (const w of webs) w.shake = Math.max(0, w.shake - dt * .8);

    // Sleeping moths wake when the light stays near.
    for (const s of sleepers) {
      const near = Math.hypot(s.x - lamp.x, s.y - lamp.y) < 74 && lamp.lit > .6;
      s.wake = clamp(s.wake + (near ? dt * 2.5 : -dt * .5), 0, 1);
      if (s.wake >= 1 && mode === 'night' && moths.length < CAP) {
        s.gone = true;
        const m = moth(s.kind, s.x, s.y); moths.push(m); score += 1;
        puff(s.x, s.y, s.kind.a, 6); meet(s.kind);
        const n = moths.length; most = Math.max(most, n);
        ctx.note(523 * 1.0595 ** [0, 2, 4, 7, 9, 12, 14][n % 7], { len: .2, vol: .17, type: 'triangle' });
        if (n >= 30) ctx.award('forty');
      }
    }
    most = Math.max(most, moths.length);

    // Bats come for the light. Without one, they fly straight on.
    for (const b of bats) {
      b.f += dt * 15;
      if (b.warn > 0) { b.warn -= dt; if (b.warn <= 0) { const d = Math.hypot(lamp.x - b.x, lamp.y - b.y) || 1; b.vx = (lamp.x - b.x) / d * 200; b.vy = (lamp.y - b.y) / d * 200; ctx.splash(.3, .12, { pitch: 1300 }); } continue; }
      if (b.hunting && lamp.lit > .5) { const dx = lamp.x - b.x, dy = lamp.y - b.y, d = Math.hypot(dx, dy) || 1, k = 520 + night * 18; b.vx += dx / d * k * dt; b.vy += dy / d * k * dt; b.saw = true; if (d < 24) b.hunting = false; }
      else if (b.hunting && lamp.lit < .3) { b.lostIt = true; b.hunting = false; if (b.saw && Math.hypot(lamp.x - b.x, lamp.y - b.y) < 260) { say('Lost you', b.x, b.y - 18, '#cfe0ff'); ctx.award('dark'); score += 5; } }
      const v = Math.hypot(b.vx, b.vy), top = 235 + night * 6; if (v > top) { b.vx *= top / v; b.vy *= top / v; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.ate < 3) for (const m of [...moths]) if (!m.stuck && !m.sat && Math.hypot(m.x - b.x, m.y - b.y) < 15) { b.ate++; lose(m, m.kind.a); ctx.note(300, { to: 140, len: .07, vol: .2, type: 'square' }); if (b.ate >= 3) break; }
    }
    bats = bats.filter(b => b.warn > 0 || (b.x > -80 && b.x < WW + 80 && b.y > -90 && b.y < HH + 90));

    puffs = puffs.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; return (p.t += dt * 1.7) < 1; });
    words = words.filter(w => (w.t += dt * .55) < 1);
    if (!pills.hidden) { const free = moths.length; nightP.textContent = `Night ${night}`; mothP.textContent = `${free} ${free === 1 ? 'moth' : 'moths'}`; scoreP.textContent = `${score}`; way.firstChild.style.width = clamp(down / goal, 0, 1) * 100 + '%'; }
  }
  // At the moonflower every moth that reaches it is counted.
  function bloom(dt) {
    const f = flower, free = moths.filter(m => !m.stuck);
    f.t += dt;
    for (const m of free) if (!m.sat && Math.hypot(m.x - f.x, m.y - f.y) < 86) {
      const i = f.got++, a = i * 2.4, r = 14 + Math.sqrt(i) * 13;
      m.sat = true; m.px = Math.cos(a) * r; m.py = Math.sin(a) * r;
      score += 10 * night; if (i % 4 === 0) say(`+${10 * night}`, m.x, m.y - 12, '#fff3c0');
      ctx.note(392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.min(2, Math.floor(i / 5))), { len: .3, vol: .15, type: 'triangle' });
    }
    if (f.got && !f.leave && (f.t > 9 || free.every(m => m.sat))) {
      f.leave = f.t + 1.5;
      if (f.got === 1) ctx.award('alone');
      const all = f.got >= startCount && !webs.some(w => w.caught.length);
      if (all && f.got > 6) { score += f.got * 5; say(`Nobody left behind, +${f.got * 5}`, WW / 2, f.y + 105, '#ffe28a'); }
    }
    if (!f.got && f.t > 25) finish();
    if (f.leave && f.t > f.leave) { moths.forEach(m => { m.sat = false; m.far = 0; }); f.gone = true; flower = null; night++; dawn(); }
  }

  // ---- drawing ----
  const oval = (x, y, a, b, r = 0, q = g) => { q.beginPath(); q.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7); };
  function wings(q, k, open, s, flat) {
    q.save(); q.scale(s, s);
    if (k.faint) q.globalAlpha *= .55 + .2 * Math.sin(clock * 2);
    for (const side of [-1, 1]) {
      q.save(); q.scale(side * (.25 + .75 * open), 1);
      q.fillStyle = k.b; q.beginPath(); q.moveTo(0, 1); q.bezierCurveTo(4, 3, 9, 6, 7, 9.5); q.bezierCurveTo(5, 11.5, 1, 8, 0, 4); q.fill();
      q.fillStyle = k.a; q.beginPath(); q.moveTo(0, 2); q.bezierCurveTo(3, -4, 9, -9.5, 13, -7.5); q.bezierCurveTo(15.5, -5.5, 12, 3, 7.5, 4.4); q.bezierCurveTo(4, 5, 1, 4, 0, 2); q.fill();
      if (!flat) {
        q.fillStyle = k.b;
        if (k.id === 'envelope') { q.strokeStyle = k.b; q.lineWidth = 1; q.beginPath(); q.moveTo(12, -6.5); q.lineTo(5, 0); q.lineTo(8, 4); q.stroke(); }
        else if (k.id === 'static') for (let i = 0; i < 7; i++) q.fillRect(3 + (i * 3.7 + Math.floor(clock * 9) * 1.3) % 8, -5 + (i * 2.9 + Math.floor(clock * 9)) % 8, 1.6, 1);
        else if (k.id === 'moon') { oval(8.4, -2.6, 2.6, 2.6, 0, q); q.fill(); q.fillStyle = k.a; oval(9.4, -3.1, 2.1, 2.1, 0, q); q.fill(); }
        else { oval(8.2, -2.4, 2, 1.7, .4, q); q.fill(); q.fillStyle = 'rgba(255,255,255,.75)'; oval(8.2, -2.6, .8, .7, 0, q); q.fill(); }
      }
      q.restore();
    }
    q.fillStyle = flat ? '#4a5070' : k.id === 'ghost' ? '#fff' : '#5a4636'; oval(0, 1.6, 1.5, 4.6, 0, q); q.fill();
    q.strokeStyle = q.fillStyle; q.lineWidth = .7; q.beginPath(); q.moveTo(-.3, -2.4); q.quadraticCurveTo(-1, -6, -3.4, -7); q.moveTo(.3, -2.4); q.quadraticCurveTo(1, -6, 3.4, -7); q.stroke();
    q.restore();
  }
  // Leaves down each side, repeating as they scroll.
  const plants = Array.from({ length: 26 }, (_, i) => ({ side: i % 2, y: i * 58 + rnd(-14, 14), len: rnd(60, 124), tilt: rnd(-.5, .5), n: 3 + Math.floor(rnd(0, 4)), deep: i % 3 === 0 }));
  let travel = 0;
  function paint(dt) {
    const { W, H } = ctx, sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1036'); sky.addColorStop(.6, '#18235a'); sky.addColorStop(1, '#1f2f63');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    travel += mode === 'night' ? speed() * dt : mode === 'ready' ? 16 * dt : 0;
    for (let i = 0; i < 60; i++) { const x = (Math.sin(i * 91.7) * .5 + .5) * W, y = ((Math.sin(i * 37.3) * .5 + .5) * H + travel * .12) % H; g.fillStyle = `rgba(220,230,255,${.18 + .4 * Math.abs(Math.sin(clock * .7 + i * 2))})`; oval(x, y, .8 + i % 3 * .4, .8 + i % 3 * .4); g.fill(); }
    g.save(); g.translate(ox, 0); g.scale(U, U);
    g.fillStyle = 'rgba(226,234,255,.9)'; g.beginPath(); g.arc(WW * .8, 96, 23, -2.1, 1.3); g.quadraticCurveTo(WW * .8 + 13, 92, WW * .8 - 11.6, 76.1); g.fill();
    const span = plants.length * 58;
    for (const deep of [true, false]) for (const p of plants) if (p.deep === deep) {
      const y = ((p.y + travel * (deep ? .5 : 1)) % span + span) % span - 90; if (y > HH + 130) continue;
      const near = clamp(1 - Math.hypot((p.side ? WW - 20 : 20) - lamp.x, y - lamp.y) / 230, 0, 1) * lamp.lit;
      g.save(); g.translate(p.side ? WW + (W / U - WW) / 2 + 8 : -(W / U - WW) / 2 - 8, y); g.scale(p.side ? -1 : 1, 1); g.rotate(p.tilt + Math.sin(clock * .8 + p.y) * .03);
      for (let k = 0; k < p.n; k++) { const a = (k / (p.n - 1) - .5) * 1.7; g.save(); g.rotate(a); g.fillStyle = deep ? '#131c4c' : `rgb(${mix(9, 72, near * .8)},${mix(16, 84, near * .8)},${mix(48, 62, near)})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(p.len * .45, -p.len * .2, p.len, 0); g.quadraticCurveTo(p.len * .45, p.len * .2, 0, 0); g.fill(); g.restore(); }
      g.restore();
    }
    // The light itself.
    if (lamp.lit > .02) { const R = 178 + Math.sin(clock * 9) * 3, gl = g.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, R); gl.addColorStop(0, `rgba(255,214,130,${.62 * lamp.lit})`); gl.addColorStop(.35, `rgba(255,176,84,${.24 * lamp.lit})`); gl.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gl; oval(lamp.x, lamp.y, R, R); g.fill(); }
    if (flower) drawFlower(flower);
    for (const w of webs) drawWeb(w);
    for (const f of flames) {
      const gl = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 105); gl.addColorStop(0, 'rgba(255,140,60,.5)'); gl.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = gl; oval(f.x, f.y, 105, 105); g.fill();
      g.fillStyle = '#efe6d6'; g.beginPath(); g.roundRect(f.x - 7, f.y + 9, 14, 30, 3); g.fill(); g.fillStyle = '#cdbfa6'; g.fillRect(f.x + 2, f.y + 11, 5, 27); g.fillStyle = '#8f7f98'; oval(f.x, f.y + 40, 17, 4.5); g.fill();
      const q = Math.sin(clock * 11 + f.f) * 1.6; g.fillStyle = '#ff7a2c'; g.beginPath(); g.moveTo(f.x + q, f.y - 17); g.bezierCurveTo(f.x + 9, f.y - 3, f.x + 8, f.y + 9, f.x, f.y + 9); g.bezierCurveTo(f.x - 8, f.y + 9, f.x - 9, f.y - 3, f.x + q, f.y - 17); g.fill(); g.fillStyle = '#ffe694'; oval(f.x + q * .3, f.y + 3, 3.4, 5.6); g.fill();
    }
    for (const s of sleepers) {
      g.fillStyle = '#27408a'; oval(s.x + 6, s.y + 7, 21, 7.5, -.25); g.fill(); g.strokeStyle = '#3d5cb0'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(s.x - 13, s.y + 12); g.lineTo(s.x + 24, s.y + 2); g.stroke();
      g.save(); g.translate(s.x, s.y); g.globalAlpha = .82 + s.wake * .18; wings(g, s.kind, .34 + s.wake * .5 * Math.abs(Math.sin(clock * 18)), s.kind.size * 1.02); g.restore();
      if (s.wake > 0) { g.strokeStyle = 'rgba(255,236,170,.95)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(s.x, s.y, 21, -1.57, -1.57 + s.wake * 6.28); g.stroke(); }
      else { g.fillStyle = 'rgba(210,222,255,.75)'; g.font = '700 10px "Open Sans", sans-serif'; const z = (clock * .5 + s.f) % 1; g.globalAlpha = 1 - z; g.fillText('z', s.x + 11 + z * 5, s.y - 9 - z * 12); g.globalAlpha = 1; }
    }
    for (const m of moths) { const spin = m.stuck || m.sat ? Math.sin(m.seed) * .5 : clamp(m.vx / 260, -.6, .6); g.save(); g.translate(m.x, m.y); g.rotate(spin); wings(g, m.kind, m.sat ? .9 + .1 * Math.sin(clock * 3 + m.seed) : .3 + .7 * Math.abs(Math.sin(m.f)), m.s * .8); g.restore(); }
    drawLamp();
    for (const b of bats) drawBat(b);
    for (const p of puffs) { g.globalAlpha = 1 - p.t; g.fillStyle = p.color; oval(p.x, p.y, p.r, p.r); g.fill(); } g.globalAlpha = 1;
    if (Math.abs(wind) > 9) for (let i = 0; i < 9; i++) { const x = ((i * 71 + clock * wind * 6) % (WW + 80) + WW + 80) % (WW + 80) - 40, y = (i * 83.7) % HH + Math.sin(clock * 2 + i) * 9; g.fillStyle = 'rgba(150,190,130,.5)'; oval(x, y, 5, 2, Math.sin(clock * 5 + i)); g.fill(); }
    g.textAlign = 'center'; g.lineJoin = 'round';
    for (const w of words) { const big = /^Night/.test(w.text); g.globalAlpha = Math.min(1, (1 - w.t) * 2.4); g.font = `700 ${big ? 38 : /^\+/.test(w.text) ? 14 : 17}px "Open Sans", sans-serif`; g.strokeStyle = 'rgba(8,12,40,.75)'; g.lineWidth = 4; const y = w.y - w.t * (big ? 6 : 24); g.strokeText(w.text, w.x, y); g.fillStyle = w.color; g.fillText(w.text, w.x, y); } g.globalAlpha = 1; g.textAlign = 'left';
    g.restore();
  }
  function drawLamp() {
    const l = lamp.lit, x = lamp.x, y = lamp.y; g.save(); g.translate(x, y); g.rotate(clamp((lamp.tx - x) / 260, -.3, .3));
    g.strokeStyle = '#d9c79a'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -15, 6, Math.PI, 0); g.stroke();
    g.fillStyle = '#c69a4a'; g.beginPath(); g.moveTo(-9, -10); g.quadraticCurveTo(0, -20, 9, -10); g.fill(); g.beginPath(); g.roundRect(-10, 11, 20, 5, 2); g.fill();
    g.fillStyle = `rgba(${mix(90, 255, l)},${mix(100, 236, l)},${mix(140, 180, l)},${mix(.5, .95, l)})`; g.beginPath(); g.roundRect(-8, -10, 16, 21, 4); g.fill();
    if (l > .1) { const q = Math.sin(clock * 13) * .8; g.fillStyle = '#ff8b2b'; g.globalAlpha = l; g.beginPath(); g.moveTo(q, -7); g.bezierCurveTo(6, 1, 5, 9, 0, 9); g.bezierCurveTo(-5, 9, -6, 1, q, -7); g.fill(); g.fillStyle = '#fff0b8'; oval(0, 5, 2, 3.4); g.fill(); g.globalAlpha = 1; }
    else { g.strokeStyle = 'rgba(200,210,240,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(5, -26, 0, -32 - Math.sin(clock * 3) * 2); g.stroke(); }
    g.strokeStyle = '#a67c33'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, -10); g.lineTo(-8, 11); g.moveTo(8, -10); g.lineTo(8, 11); g.stroke(); g.restore();
  }
  function drawWeb(w) {
    const near = clamp(1.25 - Math.hypot(w.x - lamp.x, w.y - lamp.y) / 210, 0, 1) * lamp.lit, sh = w.shake ? Math.sin(clock * 45) * w.shake * 2 : 0;
    g.save(); g.translate(w.x + sh, w.y); g.rotate(w.a); g.strokeStyle = `rgba(226,236,255,${.5 + near * .45})`; g.lineWidth = 1.1;
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 6.283 / 9; g.moveTo(0, 0); g.lineTo(Math.cos(a) * w.R * 1.12, Math.sin(a) * w.R * 1.12); }
    for (let r = 1; r <= 5; r++) for (let i = 0; i < 9; i++) { const a = i * 6.283 / 9, b = a + 6.283 / 9, R = w.R * r / 5; g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.quadraticCurveTo(Math.cos((a + b) / 2) * R * .82, Math.sin((a + b) / 2) * R * .82, Math.cos(b) * R, Math.sin(b) * R); } g.stroke();
    const t = w.caught[0], sx = t ? mix(w.R * .3, t.sx, clamp(clock % 9, 0, .6)) : w.R * .28, sy = w.R * .22; g.rotate(-w.a); g.fillStyle = '#1a1430'; g.strokeStyle = '#1a1430'; g.lineWidth = 1.5; g.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.moveTo(sx, sy); g.quadraticCurveTo(sx + s * 8, sy - 9 + i * 5, sx + s * 12, sy - 3 + i * 4); } g.stroke(); oval(sx, sy, 5.4, 6); g.fill(); g.fillStyle = '#fff'; oval(sx - 2, sy - 2, 1.5, 1.5); g.fill(); oval(sx + 2, sy - 2, 1.5, 1.5); g.fill();
    g.restore();
  }
  function drawBat(b) {
    if (b.warn > 0) { const x = clamp(b.x, 22, WW - 22); if (Math.sin(clock * 26) > -.4) { g.fillStyle = '#ff5d54'; oval(x - 6, b.y, 4, 5.4, .3); g.fill(); oval(x + 6, b.y, 4, 5.4, -.3); g.fill(); g.fillStyle = '#ffe3a0'; oval(x - 5.5, b.y, 1.4, 2.6); g.fill(); oval(x + 5.5, b.y, 1.4, 2.6); g.fill(); } g.strokeStyle = 'rgba(255,110,96,.6)'; g.lineWidth = 2; oval(x, b.y, 24 * b.warn + 14, 24 * b.warn + 14); g.stroke(); return; }
    const f = Math.sin(b.f); g.save(); g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, Math.abs(b.vx) + 60) * Math.sign(b.vx || 1) * .4);
    g.fillStyle = '#54407f'; g.strokeStyle = 'rgba(205,190,245,.8)'; g.lineWidth = 1;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(s * 15, -15 - f * 11, s * 33, -4 - f * 15); g.quadraticCurveTo(s * 27, 2 - f * 6, s * 24, 7 - f * 7); g.quadraticCurveTo(s * 18, 0, s * 14, 8 - f * 3); g.quadraticCurveTo(s * 9, 2, 0, 9); g.fill(); g.stroke(); }
    g.fillStyle = '#6c549c'; oval(0, 1, 7, 9.5); g.fill(); g.beginPath(); g.moveTo(-7, -4); g.lineTo(-7.5, -15); g.lineTo(-1, -8); g.lineTo(1, -8); g.lineTo(7.5, -15); g.lineTo(7, -4); g.fill();
    g.fillStyle = b.lostIt ? '#cfe0ff' : '#ff8a72'; oval(-3, -3, 1.9, 1.9); g.fill(); oval(3, -3, 1.9, 1.9); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-2.5, 3); g.lineTo(-1.2, 6); g.lineTo(0, 3); g.lineTo(1.2, 6); g.lineTo(2.5, 3); g.fill();
    if (b.lostIt) { g.fillStyle = '#cfe0ff'; g.font = '700 15px "Open Sans", sans-serif'; g.fillText('?', 9, -14); }
    g.restore();
  }
  function drawFlower(f) {
    const k = f.open, gl = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 170); gl.addColorStop(0, `rgba(226,232,255,${.55 * k})`); gl.addColorStop(1, 'rgba(200,214,255,0)'); g.fillStyle = gl; oval(f.x, f.y, 170, 170); g.fill();
    g.save(); g.translate(f.x, f.y); g.strokeStyle = '#2c5a5a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, HH * .4, -14, HH); g.stroke();
    for (const [n, R, c] of [[8, 88, '#aebcf5'], [8, 72, '#dbe3ff'], [6, 46, '#fff']]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 6.283 / n + R * .013 + Math.sin(clock * .8) * .03); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .3, -R * .42 * k, R * .9, -R * .34 * k, R * mix(.7, 1, k), 0); g.bezierCurveTo(R * .9, R * .34 * k, R * .3, R * .42 * k, 0, 0); g.fill(); g.restore(); }
    g.fillStyle = '#ffe28a'; oval(0, 0, 13, 13); g.fill(); g.restore();
  }

  // ---- hands ----
  const place = e => { const r = stage.getBoundingClientRect(); lamp.tx = clamp((e.clientX - r.x - ox) / U, 8, WW - 8); lamp.ty = clamp((e.clientY - r.y) / U - (e.pointerType === 'touch' ? 58 : 0), 50, HH - 16); };
  const playing = () => mode === 'night' || mode === 'flower';
  ctx.listen(stage, 'pointermove', e => { if (playing() && !ctx.up && (e.pointerType !== 'touch' || fingers)) place(e); });
  ctx.listen(stage, 'pointerdown', e => {
    if (!playing() || e.target.closest('button, .game-shade')) return;
    if (e.pointerType === 'touch') { fingers = true; dark = false; place(e); } else if (!e.button) { dark = true; out(); }
  });
  const lift = e => { if (e.pointerType === 'touch') { if (fingers && playing()) { dark = true; out(); } fingers = false; } else { if (dark && playing()) relight(); dark = false; } };
  ctx.listen(window, 'pointerup', lift);
  ctx.listen(window, 'pointercancel', lift);
  const out = () => ctx.splash(.2, .1, { pitch: 1800 }), relight = () => ctx.note(300, { to: 700, len: .1, vol: .1 });
  ctx.keys(e => {
    if (ctx.up) return;
    if (/^Arrow/.test(e.key)) { keys.add(e.key); return true; }
    if (e.key === ' ' && playing()) { if (!dark) out(); dark = true; return true; }
  }, e => { keys.delete(e.key); if (e.key === ' ') dark = false; });

  ctx.help = () => ctx.card({ title: 'How to play', cls: 'over', body: h('div', { class: 'left' }, h('p', null, 'Moths follow your lantern. Hold it near a sleeping moth to wake it, then lead everyone up the garden to the moonflower.'), h('p', null, h('b', null, 'Keep them away from '), 'webs, and from candles, which they like as much as they like you.'), h('p', null, h('b', null, 'Bats hunt the light. '), isPhone() ? 'Lift your finger to put it out, and they fly straight past.' : 'Hold the mouse button (or Space) to put it out, and they fly straight past.', ' Don’t leave it out for long, or your moths wander off.')), buttons: [{ label: 'Got it' }] }).then(() => { if (mode === 'ready' && !ctx.win.gone) title(); });
  ctx.menus = () => [{ title: 'Garden', items: [{ label: 'Start Again', action: begin }, { label: 'Moth Book', action: () => showBook(mode === 'ready' ? title : null) }] }];
  size();
  title();
  // A card over the game holds everything still, except on the title.
  ctx.frames(dt => { const still = ctx.up && mode !== 'ready' && mode !== 'over'; if (!still) step(dt); paint(still ? 0 : dt); });
  Object.assign(ctx, { begin, state: () => ({ mode, night, score, moths, sleepers, webs, flames, bats, lamp, flower, WW, HH, U, ox, lost, down, goal }), aim: (x, y, d) => { lamp.tx = x; lamp.ty = y; dark = d; }, give: n => { while (n--) moths.push(moth(KINDS[Math.floor(Math.random() * 12)], lamp.x, lamp.y)); }, skip: () => { down = goal; } });
}
