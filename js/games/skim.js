// Skim: throw a stone across the lake and keep it going by tapping as it touches the water.
import { h, button, clamp, mix, blend, isPhone } from './kit.js';

// `at` is how far you must have thrown to find each stone. The rest is how it flies.
export const STONES = [
  { id: 'slate', name: 'Slate', at: 0, about: 'Flat, dark, dependable.', power: 1, hop: 1, keep: 1, fall: 1, wide: 1, a: '#b8b4d6', b: '#3a3458', rx: .5, ry: .21 },
  { id: 'biscuit', name: 'Biscuit', at: 100, about: 'Bounces high. Doesn’t last.', power: .96, hop: 1.28, keep: .985, fall: 1, wide: 1.1, a: '#ffe0a3', b: '#c98a3c', rx: .46, ry: .24 },
  { id: 'flint', name: 'Flint', at: 200, about: 'Fast and low. Quick taps.', power: 1.16, hop: .8, keep: 1.004, fall: 1, wide: .9, a: '#dfe7ea', b: '#5b6a72', rx: .52, ry: .17 },
  { id: 'glass', name: 'Lake glass', at: 350, about: 'Easy to time, and it glides for longer.', power: 1, hop: 1.02, keep: .995, fall: 1, wide: 1.4, a: '#d6fff0', b: '#2fae93', rx: .46, ry: .22, glide: 1.6 },
  { id: 'moon', name: 'Moon rock', at: 500, about: 'It hasn’t got used to the gravity here.', power: .98, hop: 1.02, keep: 1, fall: .62, wide: 1.1, a: '#ffffff', b: '#a3a8c4', rx: .46, ry: .27 },
];
const G = 11, SINK = 3.2, WALL = 600;
// The sky, by distance. You throw at sunset, and it gets later the further the stone goes.
const SKIES = [
  [0, '#3a2f80', '#c4588c', '#ffb277', '#ee9078', '#2a2358', '#5d3a78', '#844580'], [260, '#1d2159', '#5a4798', '#dc7f9c', '#8f6aa6', '#191d4c', '#372f6b', '#44387c'],
  [520, '#070b26', '#141b4a', '#2b3a7c', '#24356f', '#070c28', '#10173c', '#121941'], [900, '#182a5c', '#4a5fae', '#f0a893', '#8c86bd', '#152350', '#2b3a75', '#37488b'], [1300, '#4aa3ea', '#92d3f8', '#fff0cf', '#86d0ea', '#1c6ba0', '#4b86b0', '#66a3cb'],
];
const hills = Array.from({ length: 40 }, (_, i) => .4 + .6 * Math.abs(Math.sin(i * 2.37) * Math.cos(i * 1.13)));

const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.545; return v - Math.floor(v); };

export default function (ctx) {
  const { stage } = ctx, g = ctx.canvas(() => paint());
  let mode = 'ready', stone = STONES[0], t = 0, power = 0, charge = 0, cam = 0, shake = 0;
  let x = 0, y = 0, vx = 0, vy = 0, spin = 0, turn = 0, holding = false, best = ctx.load().best || 0, hops = 0, streak = 0, clean = 0, top = 0;
  let pending = null, last = null, things = [], made = 0, rings = [], drops = [], words = [], bricks = null, passed = false, gone = 0, trail = [];
  const dist = h('div', { class: 'dist', hidden: true }, h('b'), h('small')), spinner = h('div', { class: 'spin cap', hidden: true, title: 'Glide' }, h('i'));
  const start = h('div', { class: 'skim-start' }), sr = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
  stage.append(dist, spinner, start, sr);

  // ---- before the throw ----
  function ready() {
    mode = 'ready'; t = 0; cam = 0; x = 0; y = 1.4; vx = vy = 0; spin = 0; hops = streak = clean = top = 0; pending = last = null; things = []; made = 26; rings = []; drops = []; words = []; bricks = null; passed = false; trail = []; holding = false;
    const l = ctx.load();
    best = l.best || 0;
    stone = STONES.find(s => s.id === l.stone && best >= s.at) || STONES[0];
    dist.hidden = spinner.hidden = true;
    pickers();
    start.hidden = false;
  }
  function pickers() {
    const about = h('p', null, h('b', null, stone.name + '. '), stone.about);
    start.replaceChildren(...[h('h2', null, best ? `Best: ${Math.floor(best)} m` : 'Skim'), h('p', { class: 'skim-how' }, isPhone() ? 'Hold anywhere, then let go to throw.' : 'Hold the mouse or Space, then let go to throw.'),
      best >= 100 && h('div', { class: 'stones', role: 'radiogroup', 'aria-label': 'Stone' }, STONES.map(s => {
        const open = best >= s.at, b = h('button', { class: 'stone' + (s === stone ? ' on' : ''), role: 'radio', 'aria-checked': String(s === stone), disabled: !open, 'aria-label': open ? s.name : `Found at ${s.at} m`, title: open ? s.name : `Throw ${s.at} m to find this`, onclick: () => { stone = s; ctx.save({ stone: s.id }); pickers(); } });
        b.innerHTML = open ? `<svg viewBox="-30 -20 60 40"><ellipse cy="3" rx="${s.rx * 48}" ry="${s.ry * 56}" fill="#000" opacity=".25"/><ellipse rx="${s.rx * 48}" ry="${s.ry * 56}" fill="${s.b}"/><ellipse cx="-4" cy="${-s.ry * 20}" rx="${s.rx * 30}" ry="${s.ry * 24}" fill="${s.a}"/></svg>` : `<small>${s.at} m</small>`;
        return b;
      })), best >= 100 && about].filter(Boolean));
  }
  // Power swings up and down while you hold.
  const swing = c => { const k = (c * .92) % 2; return (k < 1 ? k : 2 - k) ** .8; };
  function down() {
    if (ctx.up) return;
    if (mode === 'ready') { mode = 'charge'; charge = 0; start.hidden = true; }
    else if (mode === 'fly') { holding = true; tap(); }
  }
  function up() {
    holding = false;
    if (mode !== 'charge') return;
    power = swing(charge);
    if (charge < .12) { mode = 'ready'; start.hidden = false; return; }
    mode = 'fly';
    const full = power > .93;
    vx = (13.5 + 14.5 * power + (full ? 1.5 : 0)) * stone.power; vy = 2.4; x = .6; y = 1.5;
    dist.hidden = spinner.hidden = false;
    ctx.save({ throws: (ctx.load().throws || 0) + 1 });
    ctx.splash(.25, .1, { pitch: 2200 });
    if (full) { say('Full power', 1); spin = .3; }
  }
  const say = (text, big = 0, color = '#fff') => { words = words.filter(w => w.t > .12); const v = view(); words.push({ text, x: clamp(v.sx(x), 90, ctx.W - 90), y: v.sy(Math.max(y, .3)) - 34, t: 0, big, color }); };

  // ---- skipping ----
  // Seconds until the stone reaches the water at its present speed.
  const toWater = () => { const f = G * stone.fall; return (vy + Math.sqrt(vy * vy + 2 * f * Math.max(0, y))) / f; };
  const windows = () => { const w = stone.wide * mix(1, .72, clamp(hops / 45, 0, 1)); return [.052 * w, .115 * w, .17 * w]; };
  function tap() {
    const [p, good, near] = windows();
    if (last && t - last.t < good * .85 && !last.graded) { regrade(t - last.t < p ? 'perfect' : 'good'); return; }
    const e = toWater();
    if (pending) return;
    if (e < near) pending = e < p ? 'perfect' : e < good ? 'good' : 'early';
    else if (e < .3) { pending = 'miss'; say('Too soon', 0, '#ffd0c4'); }
  }
  // A tap just after the touch still counts.
  function regrade(how) {
    Object.assign(last, { graded: true });
    vx = last.vx; hit(how);
  }
  function hit(how) {
    const keep = { perfect: .984, good: .9, early: .82, miss: .72 }[how] * stone.keep;
    vx *= keep;
    vy = (1.7 + vx * .13) * stone.hop * (how === 'perfect' ? 1.04 : how === 'miss' ? .86 : 1);
    if (how === 'perfect') {
      streak++; clean++; spin = Math.min(1, spin + .17);
      if (streak % 5 === 0) vx += 2.4; // five in a row picks up speed
      if (streak >= 10) ctx.award('ten');
      say(streak % 5 === 0 ? `${streak} in a row, faster!` : streak > 1 ? `Perfect × ${streak}` : 'Perfect', 1, '#ffe9a0');
      ctx.note(392 * 2 ** ([0, 2, 4, 7, 9][streak % 5] / 12 + Math.floor(Math.min(streak, 14) / 5)), { len: .24, vol: .26, type: 'triangle' });
    } else {
      streak = 0;
      if (how === 'good') { say('Good'); ctx.note(330, { len: .14, vol: .2, type: 'triangle' }); }
      else if (how === 'early') say('Early', 0, '#ffd0c4');
    }
  }
  function touch() {
    const spot = things.find(o => !o.hit && Math.abs(o.x - x) < o.w / 2 + .25 && (o.kind === 'reeds' || o.kind === 'pad'));
    hops++;
    y = .001;
    rings.push({ x, t: 0, s: 1 }, { x, t: -.12, s: .7 });
    spray(x, 6 + vx * .3);
    ctx.splash(.22, .16, { pitch: 700 + vx * 25 });
    last = { t, vx, graded: true };
    if (spot?.kind === 'pad') { spot.hit = true; spot.sink = 0; vx *= 1.01; vy = 6.3 * stone.hop; say('Boing', 1, '#c8ffb0'); ctx.note(180, { to: 620, len: .22, vol: .3 }); pending = null; return; }
    if (spot?.kind === 'reeds') { spot.hit = true; vx *= .72; vy = 2.2; streak = 0; say('Reeds', 0, '#ffd0c4'); ctx.splash(.35, .2, { pitch: 2600 }); pending = null; return; }
    if (pending) hit(pending); else { last.graded = false; hit('miss'); }
    pending = null;
  }
  function spray(at, n) { if (ctx.calm()) return; for (let i = 0; i < n; i++) drops.push({ x: at, y: .05, vx: vx * .25 + (Math.random() - .4) * 5, vy: 1.5 + Math.random() * 4, r: 1 + Math.random() * 2.2 }); }

  // ---- the lake ----
  function furnish() {
    while (made < x + 70) {
      made += 11 + Math.random() * 18;
      if (Math.abs(made - WALL) < 14) continue;
      const r = Math.random(), far = made;
      const kind = r < .2 ? 'pad' : r < .4 ? 'duck' : r < (far > 90 ? .66 : .46) ? 'reeds' : r < .82 ? 'fish' : far > 170 ? 'boat' : 'pad';
      things.push({ kind, x: made, w: { pad: 2.6, duck: 1.2, reeds: 3 + Math.random() * 2, fish: 1, boat: 4.4 }[kind], y: 0, r: Math.random() * 9, sink: 9 });
    }
    things = things.filter(o => o.x > cam - 16);
  }
  function bump(dt) {
    for (const o of things) {
      if (o.kind === 'fish') {
        // It jumps as the stone comes near.
        const near = o.x - x;
        if (!o.leap && near < vx * .5 && near > 0) { o.leap = 1; o.vy = 6.2; o.y = 0; ctx.splash(.15, .08); rings.push({ x: o.x, t: 0, s: .6 }); }
        if (o.leap === 1) { o.y += o.vy * dt; o.vy -= 13 * dt; if (o.y < 0) { o.leap = 2; rings.push({ x: o.x, t: 0, s: .6 }); } }
        if (o.leap === 1 && !o.hit && Math.hypot(o.x - x, o.y - y) < 1.1) { o.hit = true; vx += 3.5; vy = Math.max(vy, 3.5); say('Fish!', 1, '#a9f0ff'); ctx.note(500, { to: 1200, len: .16, vol: .26 }); shake = 4; }
      } else if (o.kind === 'duck' && !o.hit && Math.abs(o.x - x) < .95 && y < .95) {
        o.hit = true; o.flap = 0; vy = 6.8; vx *= .99; hops++;
        say('Quack!', 1, '#fff2a8'); quack(); ctx.award('duck'); shake = 5; pending = null;
      } else if (o.kind === 'boat' && !o.hit && Math.abs(o.x - x) < 2.3 && y < .95) {
        o.hit = true; vx *= .68; vy = 4.2; streak = 0; pending = null; shake = 8;
        say('Thud', 1, '#ffd0c4'); ctx.note(110, { to: 60, len: .22, vol: .4, type: 'triangle' });
      }
    }
    if (x > WALL - .6 && !bricks) {
      if (vx > 7.2) {
        bricks = Array.from({ length: 44 }, (_, i) => ({ x: WALL + (i % 4) * .5 - .75, y: Math.floor(i / 4) * .27, vx: vx * (.2 + Math.random() * .6), vy: 2 + Math.random() * 7, a: 0, va: (Math.random() - .5) * 14 }));
        vx *= .93; vy = 4.5; shake = 14; pending = null;
        say('Through the wall', 1, '#ffd23c'); ctx.award('wall');
        ctx.splash(.6, .5, { pitch: 300 }); ctx.note(90, { to: 40, len: .4, vol: .5, type: 'triangle' });
      } else { bricks = []; x = WALL - .7; vx = 0; say('It’s a wall', 1); ctx.note(130, { to: 60, len: .25, vol: .4, type: 'triangle' }); end(); }
    }
  }
  const quack = () => { [0, .13].forEach(d => { ctx.note(330, { at: d, to: 240, len: .1, vol: .22, type: 'sawtooth' }); ctx.note(495, { at: d, to: 350, len: .1, vol: .1, type: 'square' }); }); };

  function end() {
    if (mode === 'done') return;
    mode = 'done'; gone = 0;
    rings.push({ x, t: 0, s: 1.4 }, { x, t: -.2, s: 1.1 }, { x, t: -.4, s: .8 });
    spray(x, 10);
    ctx.note(260, { to: 90, len: .3, vol: .3 }); ctx.splash(.5, .2, { pitch: 400 });
    const d = x, before = best, found = STONES.filter(s => s.at > before && d >= s.at);
    if (d > best) { best = d; ctx.save({ best: Math.round(d * 10) / 10 }); }
    if (d >= 100) ctx.award('jetty');
    if (d >= 500) ctx.award('far');
    sr.textContent = `${Math.floor(d)} metres.`;
    ctx.later(() => {
      dist.hidden = spinner.hidden = true;
      ctx.card({ title: d > before && before ? 'Your best yet' : d >= 300 ? 'What a throw' : d >= 100 ? 'Nicely done' : 'Plop', body: h('div', { class: 'left-less' }, h('div', { class: 'big-num' }, String(Math.floor(d)), h('small', null, 'm')),
        h('p', null, `${hops} ${hops === 1 ? 'skip' : 'skips'}, ${clean} perfect`), found.length > 0 && h('p', { class: 'found' }, h('b', null, `You found a new stone: ${found.at(-1).name}`))), buttons: [{ label: 'Throw again', value: 1 }] }).then(() => { if (!ctx.win.gone) ready(); });
    }, 1100);
  }

  // ---- time ----
  function step(dt) {
    t += dt;
    shake *= .001 ** dt;
    if (mode === 'charge') charge += dt;
    if (mode === 'fly') {
      const gliding = holding && spin > 0 && y > .25 && (vy < 1.5);
      if (gliding) { spin = Math.max(0, spin - dt * .62 / (stone.glide || 1)); vy -= G * stone.fall * .3 * dt; vy = Math.max(vy, -1.7); } else vy -= G * stone.fall * dt;
      x += vx * dt; y += vy * dt; vx *= .994 ** (dt * 10); turn += vx * dt * 1.2;
      top = Math.max(top, y);
      furnish(); bump(dt);
      if (mode === 'fly' && y <= 0) { touch(); if (vx < SINK) end(); }
      if (best && !passed && x > best && best > 20) { passed = true; say('New best', 1, '#ffe9a0'); [0, 4, 7].forEach((n, i) => ctx.note(523 * 2 ** (n / 12), { at: i * .07, len: .2, vol: .2, type: 'triangle' })); }
      trail.push([x, y]); if (trail.length > 26) trail.shift();
      dist.firstChild.textContent = Math.floor(x); dist.lastChild.textContent = ' m';
      spinner.firstChild.style.width = spin * 100 + '%'; spinner.classList.toggle('on', gliding);
    }
    if (mode === 'done') { gone += dt; vx *= .02 ** dt; if (y > 0) { vy -= G * dt; y = Math.max(0, y + vy * dt); } }
    cam += (Math.max(0, x - 6) - cam) * Math.min(1, dt * 9);
    rings = rings.filter(r => (r.t += dt * .8) < 1);
    drops = drops.filter(d => { d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; return d.y > 0; });
    words = words.filter(w => (w.t += dt * .95) < 1);
    for (const o of things) { if (o.sink < 9) o.sink += dt * 5; if (o.flap != null) { o.flap += dt; o.y = Math.min(9, o.flap * 3.5); o.x += dt * 5; } }
    if (bricks) for (const b of bricks) { if (b.y < -.4) continue; b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y < 0 && !b.wet) { b.wet = true; rings.push({ x: b.x, t: 0, s: .4 }); } }
  }

  // ---- drawing ----
  function sky(d) {
    let i = 0;
    while (i < SKIES.length - 2 && d > SKIES[i + 1][0]) i++;
    const [a, b] = [SKIES[i], SKIES[i + 1]], k = clamp((d - a[0]) / (b[0] - a[0]), 0, 1);
    return a.slice(1).map((c, j) => blend(c, b[j + 1], k));
  }
  const oval = (a, b, c, d, r = 0) => { g.beginPath(); g.ellipse(a, b, Math.max(0, c), Math.max(0, d), r, 0, 7); };
  // How metres turn into pixels. A phone sees less of the lake, but everything on it is bigger.
  function view() {
    const { W, H } = ctx, tallScreen = H > W, m = tallScreen ? clamp(W / 27, 13, 30) : clamp(W / 33, 12, 30), line = H * (tallScreen ? .64 : .73), tall = tallScreen ? 2.3 : 1.7;
    return { m, line, tall, big: tallScreen ? 1.35 : 1, sx: v => (v - cam) * m + W * .1, sy: v => line - v * m * tall };
  }
  function paint() {
    const { W, H } = ctx, { m, line, sx, sy, tall, big } = view(), horizon = H * (H > W ? .46 : .5), d = Math.max(cam, 0), c = sky(d);
    const night = clamp((d - 260) / 240, 0, 1) * (1 - clamp((d - 760) / 200, 0, 1));
    g.save();
    if (shake > .3 && !ctx.calm()) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    let gr = g.createLinearGradient(0, 0, 0, horizon); gr.addColorStop(0, c[0]); gr.addColorStop(.6, c[1]); gr.addColorStop(1, c[2]);
    g.fillStyle = gr; g.fillRect(-20, -20, W + 40, horizon + 21);
    if (night > 0) for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${night * (.35 + .5 * Math.abs(Math.sin(t * .8 + i)))})`; oval(hash(i) * W, hash(i + 99) * horizon * .86, 1 + i % 3 * .4, 1 + i % 3 * .4); g.fill(); }
    // The sun goes down as the stone goes out, and later on it comes back up.
    const low = d < 500 ? horizon - m * 1.6 + d * m * .012 : horizon + m * 3 - clamp((d - 800) / 400, 0, 1) * m * 8, R = Math.min(m * 2, 46), sunX = W * .72;
    g.save(); g.beginPath(); g.rect(-20, -20, W + 40, horizon + 20); g.clip();
    gr = g.createRadialGradient(sunX, low, 0, sunX, low, R * 6); gr.addColorStop(0, 'rgba(255,226,170,.55)'); gr.addColorStop(1, 'rgba(255,190,140,0)'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, horizon + 20);
    g.fillStyle = '#ffeab8'; oval(sunX, low, R, R); g.fill();
    if (night > 0) { g.globalAlpha = night; g.fillStyle = '#eef2ff'; oval(W * .3, horizon * .4, R * .62, R * .62); g.fill(); g.fillStyle = 'rgba(180,190,225,.6)'; oval(W * .3 - R * .2, horizon * .4 - R * .1, R * .13, R * .13); g.fill(); oval(W * .3 + R * .18, horizon * .4 + R * .2, R * .18, R * .18); g.fill(); g.globalAlpha = 1; }
    // Two rows of hills, the far one slower.
    for (const [speed, steep, col, w] of [[.05, .3, 6, 190], [.13, .17, 5, 130]]) {
      g.fillStyle = c[col]; g.beginPath(); g.moveTo(-20, horizon + 1);
      const off = cam * m * speed, first = Math.floor(off / w) - 1;
      for (let i = first; i < first + W / w + 4; i++) { const X = i * w - off, a = hills[((i % 40) + 40) % 40] * H * steep; g.quadraticCurveTo(X + w * .25, horizon - a * 1.15, X + w * .5, horizon - a * .55); g.quadraticCurveTo(X + w * .75, horizon - a * .1, X + w, horizon - hills[((i + 1) % 40 + 40) % 40] * H * steep * .45); }
      g.lineTo(W + 20, horizon + 1); g.closePath(); g.fill();
    }
    // Things on the far shore: a lighthouse, and a rather tall hotel.
    const far = (at, f) => { const X = W * .5 + (at - cam) * m * .22; if (X > -120 && X < W + 120) { g.save(); g.translate(X, horizon); f(); g.restore(); } };
    far(230, () => { const L = Math.max(night, .25); g.fillStyle = '#f3e6e0'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-6, -62); g.lineTo(6, -62); g.lineTo(9, 0); g.fill(); g.fillStyle = '#d6483f'; g.fillRect(-8, -24, 16, 11); g.fillRect(-7, -48, 14, 10); g.fillStyle = '#2b2550'; g.fillRect(-8, -65, 16, 4); g.fillStyle = '#ffe9a0'; g.fillRect(-4, -74, 8, 9); g.fillStyle = '#d6483f'; g.beginPath(); g.moveTo(-7, -74); g.lineTo(0, -83); g.lineTo(7, -74); g.fill();
      const a = t * .9, k = Math.cos(a); g.fillStyle = `rgba(255,240,180,${.22 * L})`; g.beginPath(); g.moveTo(0, -70); g.lineTo(k * 330, -70 - 26); g.lineTo(k * 330, -70 + 26); g.fill(); });
    far(430, () => { g.fillStyle = '#141536'; g.fillRect(-16, -150, 32, 150); g.fillRect(-11, -164, 22, 14); g.fillRect(-6, -176, 12, 12); g.fillRect(-1.5, -196, 3, 20); g.fillStyle = '#ffd98a'; for (let r = 0; r < 20; r++) for (let q = 0; q < 3; q++) if ((r * 7 + q * 5) % 4) g.fillRect(-11 + q * 8.5, -144 + r * 7, 4, 3.5); });
    g.restore();
    // Water.
    gr = g.createLinearGradient(0, horizon, 0, H); gr.addColorStop(0, c[3]); gr.addColorStop(1, c[4]); g.fillStyle = gr; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    if (d < 420 || d > 900) { const a = d < 420 ? 1 - clamp((d - 200) / 220, 0, 1) : clamp((d - 900) / 200, 0, 1); for (let i = 0; i < 70; i++) { const k = hash(i + 5) ** .8, Y = horizon + 2 + k * k * (H - horizon), X = sunX + (hash(i + 40) - .5) * R * (1.2 + k * 3) + Math.sin(t * .8 + i) * 4; g.fillStyle = `rgba(255,232,180,${a * (.75 - k * .5) * Math.abs(Math.sin(t * 1.3 + i * 1.7))})`; oval(X, Y, 2.5 + k * 7, .9 + k * 1.5); g.fill(); } }
    for (let i = 0; i < 30; i++) { const k = (hash(i) * .97 + .02), Y = horizon + 5 + k * k * (H - horizon), par = .3 + k * 1.1, X = ((((hash(i + 60) * 3000 - cam * m * par) % (W + 120)) + W + 120) % (W + 120)) - 60; g.fillStyle = `rgba(255,255,255,${.07 + .13 * Math.abs(Math.sin(t * .9 + i))})`; oval(X, Y, 8 + k * 20, .7 + k * 1.3); g.fill(); }

    // Distance markers.
    for (let n = Math.max(1, Math.floor(cam / 50)); n * 50 < cam + W / m + 4; n++) { const X = sx(n * 50), big = n % 2 === 0; g.strokeStyle = 'rgba(20,14,50,.7)'; g.lineWidth = big ? 5 : 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, line - 9); g.lineTo(X, line - (big ? 66 : 38)); g.stroke(); if (big) { g.fillStyle = '#fff4dc'; g.beginPath(); g.roundRect(X - 27, line - 84, 54, 25, 6); g.fill(); g.fillStyle = '#3a2b63'; g.font = '700 15px "Open Sans", sans-serif'; g.textAlign = 'center'; g.fillText(n * 50 + ' m', X, line - 66); } else { g.fillStyle = '#ff7a59'; oval(X, line - 41, 6, 6); g.fill(); } }
    if (best > 20 && best < cam + W / m + 4) { const X = sx(best), f = Math.sin(t * 5) * 3; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, line); g.lineTo(X, line - 60); g.stroke(); g.fillStyle = '#ffd23c'; g.beginPath(); g.moveTo(X, line - 60); g.quadraticCurveTo(X + 14, line - 62 + f, X + 28, line - 52); g.quadraticCurveTo(X + 14, line - 44 + f, X, line - 40); g.fill(); }

    for (const r of rings) if (r.t > 0) { const X = sx(r.x), k = 1 - (1 - r.t) ** 2; for (const q of [1, .55]) { g.strokeStyle = `rgba(255,255,255,${(1 - r.t) * .75 * q})`; g.lineWidth = 2.2 * (1 - r.t) + .4; oval(X, line + 3, k * m * 2.7 * r.s * q, k * m * .62 * r.s * q); g.stroke(); } }
    for (const o of things) if (o.kind !== 'reeds') drawThing(o, sx(o.x), line, m, tall);
    if (!bricks && WALL < cam + W / m + 6) for (let r = 0; r < 11; r++) for (let q = 0; q < 4; q++) brick(sx(WALL + q * .5 - .75 + (r % 2 ? .22 : 0)), line - r * .27 * m * tall - m * .2, m, 0);
    if (bricks) for (const b of bricks) if (b.y > -.2) brick(sx(b.x), sy(b.y), m, b.a);
    // Where you stand.
    if (cam < 14) jetty(sx(0), line, m, sy);
    if (mode === 'fly' || mode === 'done') drawStone(sx, sy, m, line, big);
    for (const o of things) if (o.kind === 'reeds') drawThing(o, sx(o.x), line, m, tall);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (const p of drops) { oval(sx(p.x), sy(p.y), p.r, p.r); g.fill(); }
    for (const w of words) { const k = 1 - (1 - Math.min(1, w.t * 3)) ** 3; g.globalAlpha = 1 - w.t ** 3; g.font = `700 ${(w.big ? 25 : 18) * (.7 + .3 * k)}px "Open Sans", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,14,50,.65)'; g.lineWidth = 5; const X = w.x - w.t * 26, Y = w.y - k * 26; g.strokeText(w.text, X, Y); g.fillStyle = w.color; g.fillText(w.text, X, Y); g.globalAlpha = 1; }
    if (mode === 'charge') meter(sx(0), line, m);
    g.restore();
  }
  function drawStone(sx, sy, m, line, big) {
    const X = sx(x), sunk = mode === 'done' && y <= 0 ? Math.min(1, gone * 2) : 0, Y = sy(y) + sunk * m * .8, r = m * 1.1 * big;
    if (!ctx.calm()) trail.forEach(([a, b], i) => { g.fillStyle = `rgba(255,255,255,${i / trail.length * .3})`; oval(sx(a), sy(b), 1 + i * .1, 1 + i * .1); g.fill(); });
    if (sunk >= 1) return;
    g.fillStyle = `rgba(15,10,45,${.35 * (1 - clamp(y / 4, 0, .8))})`; oval(X, line + 4, r * stone.rx * (1 - clamp(y / 6, 0, .6)), r * .12); g.fill();
    g.save(); g.translate(X, Y); g.rotate(-.12 - clamp(vy, -5, 5) * .035); g.globalAlpha = 1 - sunk;
    if (streak >= 5) { g.fillStyle = `rgba(255,214,110,${.25 + .1 * Math.sin(t * 12)})`; oval(0, 0, r * .85, r * .5); g.fill(); }
    g.fillStyle = stone.b; oval(0, 0, r * stone.rx, r * stone.ry * 1.3); g.fill();
    g.fillStyle = stone.a; oval(Math.sin(turn) * r * .1, -r * stone.ry * .42, r * stone.rx * .66, r * stone.ry * .55); g.fill();
    if (stone.id === 'biscuit') { g.fillStyle = '#8a5520'; for (const a of [-.24, 0, .24]) { oval(a * r + Math.sin(turn) * 2, -r * .1, r * .035, r * .03); g.fill(); } }
    if (holding && spin > 0 && mode === 'fly') { g.strokeStyle = 'rgba(200,245,255,.9)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, r * .75, r * .32, 0, turn * 2, turn * 2 + 2); g.stroke(); g.beginPath(); g.ellipse(0, 0, r * .75, r * .32, 0, turn * 2 + 3.14, turn * 2 + 5.14); g.stroke(); }
    g.restore();
  }
  function brick(X, Y, m, a) { g.save(); g.translate(X, Y); g.rotate(a); g.fillStyle = '#c9402b'; g.strokeStyle = '#7e2013'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-m * .24, -m * .21, m * .48, m * .42, 2); g.fill(); g.stroke(); g.restore(); }
  function drawThing(o, X, line, m, tall) {
    if (X < -m * 6 || X > ctx.W + m * 6) return;
    const bob = Math.sin(t * 1.8 + o.r) * m * .05;
    g.save(); g.translate(X, line + bob);
    if (o.kind === 'pad') {
      const s = o.sink < 9 ? 1 + Math.sin(o.sink * 4) * Math.exp(-o.sink) * .25 : 1;
      g.fillStyle = 'rgba(10,40,40,.35)'; oval(0, m * .22, m * 1.4, m * .32); g.fill(); g.scale(s, 1 / s);
      g.fillStyle = '#4fae5c'; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, m * 1.35, m * .34, 0, .5, 6.05); g.closePath(); g.fill(); g.fillStyle = '#86d977'; g.beginPath(); g.moveTo(0, -m * .05); g.ellipse(0, -m * .06, m * 1.15, m * .25, 0, .5, 6.05); g.closePath(); g.fill();
      if (o.r > 5) { g.fillStyle = '#ffd3e6'; for (let i = -2; i <= 2; i++) { oval(-m * .5 + i * m * .09, -m * .3, m * .08, m * .24, i * .35); g.fill(); } g.fillStyle = '#fff'; oval(-m * .5, -m * .24, m * .07, m * .18); g.fill(); }
    } else if (o.kind === 'duck') {
      const up = o.flap != null; g.translate(0, -o.y * m * tall); const s = m * .9; g.scale(-1, 1);
      if (!up) { g.fillStyle = 'rgba(15,20,50,.3)'; oval(0, s * .18, s * .8, s * .14); g.fill(); }
      g.fillStyle = '#fff6da'; oval(0, -s * .22, s * .68, s * .38); g.fill(); g.beginPath(); g.moveTo(-s * .5, -s * .3); g.lineTo(-s * .92, -s * .56); g.lineTo(-s * .5, -s * .02); g.fill();
      g.fillStyle = '#2f8f5b'; oval(s * .5, -s * .78, s * .27, s * .27); g.fill(); g.fillRect(s * .3, -s * .7, s * .3, s * .4);
      g.fillStyle = '#ff9d2e'; g.beginPath(); if (up) { g.moveTo(s * .7, -s * .9); g.lineTo(s * 1.12, -s * .98); g.lineTo(s * .74, -s * .76); g.lineTo(s * 1.05, -s * .6); g.lineTo(s * .68, -s * .64); } else { g.moveTo(s * .72, -s * .86); g.lineTo(s * 1.1, -s * .7); g.lineTo(s * .72, -s * .64); } g.fill();
      g.fillStyle = '#fff'; oval(s * .57, -s * .85, s * .08, s * .08); g.fill(); g.fillStyle = '#111'; oval(s * .59, -s * .85, s * .045, s * .045); g.fill();
      g.fillStyle = '#d9c59a'; g.save(); g.translate(-s * .05, -s * .32); g.rotate(up ? Math.sin(t * 34) * 1.1 - .5 : -.12); oval(-s * .15, 0, s * .42, s * .2); g.fill(); g.restore();
    } else if (o.kind === 'reeds') {
      const n = Math.round(o.w * 5);
      for (let i = 0; i < n; i++) { const a = (i / n - .5) * o.w * m, up = m * (1.2 + .9 * Math.abs(Math.sin(i * 7.3 + o.r))), sway = Math.sin(t * 1.4 + i * .7 + o.r) * m * .12 + (o.hit ? m * .45 : 0); g.strokeStyle = i % 3 ? '#1f3f3c' : '#35604a'; g.lineWidth = m * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, m * .2); g.quadraticCurveTo(a, -up * .5, a + sway, -up); g.stroke(); if (i % 3 === 0) { g.strokeStyle = '#7a4a2a'; g.lineWidth = m * .2; g.beginPath(); g.moveTo(a + sway * .9, -up * .95); g.lineTo(a + sway, -up * 1.2); g.stroke(); } }
    } else if (o.kind === 'fish') {
      if (o.leap === 1) { g.translate(0, -o.y * m * tall); g.rotate(-Math.atan2(o.vy, 5)); g.fillStyle = '#ff8f5a'; oval(0, 0, m * .55, m * .24); g.fill(); g.beginPath(); g.moveTo(-m * .45, 0); g.lineTo(-m * .85, -m * .28); g.lineTo(-m * .85, m * .28); g.fill(); g.fillStyle = '#ffe0c8'; oval(m * .05, m * .08, m * .36, m * .11); g.fill(); g.fillStyle = '#fff'; oval(m * .32, -m * .06, m * .09, m * .09); g.fill(); g.fillStyle = '#111'; oval(m * .34, -m * .06, m * .05, m * .05); g.fill(); }
      else if (!o.leap) { g.fillStyle = 'rgba(255,143,90,.35)'; oval(Math.sin(t + o.r) * m * .3, m * .35, m * .5, m * .12); g.fill(); }
    } else if (o.kind === 'boat') {
      g.rotate(Math.sin(t * 1.3 + o.r) * .025 + (o.hit ? Math.sin(t * 9) * .05 : 0));
      g.fillStyle = 'rgba(15,10,40,.35)'; oval(0, m * .3, m * 2.4, m * .22); g.fill();
      // Somebody fishing, who would rather you didn't.
      g.fillStyle = '#33507e'; g.beginPath(); g.roundRect(-m * .62, -m * 1.9, m * .8, m * 1.5, m * .3); g.fill(); g.fillStyle = '#f0bd97'; oval(-m * .22, -m * 2.2, m * .34, m * .36); g.fill(); g.fillStyle = '#e8c04e'; oval(-m * .22, -m * 2.42, m * .56, m * .11); g.fill(); g.beginPath(); g.ellipse(-m * .22, -m * 2.42, m * .32, m * .3, 0, Math.PI, 0); g.fill();
      g.strokeStyle = '#2a1c3c'; g.lineWidth = 2; g.beginPath(); g.moveTo(m * .1, -m * 1.3); g.lineTo(m * 2, -m * 2.6); g.lineTo(m * 2.1, m * .2); g.stroke();
      g.fillStyle = '#8c3f2e'; g.beginPath(); g.moveTo(-m * 2.2, -m * .75); g.quadraticCurveTo(0, -m * .5, m * 2.3, -m * .8); g.quadraticCurveTo(m * 1.9, m * .35, m * 1.2, m * .35); g.lineTo(-m * 1.3, m * .35); g.quadraticCurveTo(-m * 2, m * .3, -m * 2.2, -m * .75); g.fill(); g.strokeStyle = '#e9b98a'; g.lineWidth = m * .11; g.beginPath(); g.moveTo(-m * 2.2, -m * .75); g.quadraticCurveTo(0, -m * .5, m * 2.3, -m * .8); g.stroke();
    }
    g.restore();
  }
  function jetty(X, line, m, sy) {
    g.fillStyle = '#2a1d44'; for (const a of [-7, -4, -1]) g.fillRect(X + a * m, line - m * .9, m * .34, m * 1.7);
    g.fillStyle = '#4a3164'; g.fillRect(X - m * 9, line - m * 1.15, m * 9, m * .42); g.fillStyle = '#7a5488'; g.fillRect(X - m * 9, line - m * 1.15, m * 9, m * .13);
    // The person throwing.
    const f = line - m * 1.15, P = X - m * 1.6, thrown = mode === 'fly' || mode === 'done', back = mode === 'charge' ? .4 + swing(charge) * .8 : thrown ? -1.5 : .1, lean = mode === 'charge' ? -.14 * swing(charge) : thrown ? .22 : 0;
    g.save(); g.translate(P, f); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#241a40'; g.lineWidth = m * .36; g.beginPath(); g.moveTo(0, -m * 1.1); g.lineTo(-m * .4, -m * .1); g.moveTo(0, -m * 1.1); g.lineTo(m * .45, -m * .1); g.stroke();
    g.translate(0, -m * 1.1); g.rotate(lean);
    const arm = (a, len, col) => { g.strokeStyle = col; g.lineWidth = m * .28; g.beginPath(); g.moveTo(0, -m * 1.1); const ax = Math.sin(a) * -len * m, ay = Math.cos(a) * len * m - m * 1.1; g.lineTo(ax, ay); g.stroke(); return [ax, ay]; };
    arm(-back * .6 - .3, .95, '#d9803a');
    g.fillStyle = '#ff9d4d'; g.beginPath(); g.roundRect(-m * .42, -m * 1.4, m * .84, m * 1.55, m * .32); g.fill();
    g.fillStyle = '#f2c3a0'; oval(m * .06, -m * 1.8, m * .4, m * .42); g.fill(); g.fillStyle = '#3a2352'; g.beginPath(); g.ellipse(0, -m * 1.92, m * .45, m * .38, -.2, Math.PI * .92, Math.PI * 2.02); g.fill(); g.fillStyle = '#c93f5e'; g.beginPath(); g.roundRect(-m * .4, -m * 1.48, m * .85, m * .26, m * .1); g.fill();
    const [hx, hy] = arm(back + .3, 1.15, '#ffb36b');
    if (!thrown) { g.fillStyle = stone.b; oval(hx, hy, m * .42, m * .2, back); g.fill(); g.fillStyle = stone.a; oval(hx, hy - m * .05, m * .27, m * .09, back); g.fill(); }
    g.restore();
  }
  function meter(X, line, m) {
    const p = swing(charge), w = Math.min(220, ctx.W * .56), hh = 18, x0 = clamp(X - m * 1.6 - w / 2, 18, ctx.W), y0 = line - m * 6.2;
    g.fillStyle = 'rgba(20,14,50,.55)'; g.beginPath(); g.roundRect(x0 - 5, y0 - 5, w + 10, hh + 10, 16); g.fill();
    g.fillStyle = 'rgba(255,210,60,.4)'; g.beginPath(); g.roundRect(x0 + w * .93, y0, w * .07, hh, 6); g.fill();
    const gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, '#7fd4ff'); gr.addColorStop(.7, '#ffd76b'); gr.addColorStop(1, '#ff6b5a');
    g.fillStyle = gr; g.beginPath(); g.roundRect(x0, y0, Math.max(hh, w * p), hh, 9); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(x0 + 6, y0 + 3, Math.max(4, w * p - 12), 4, 2); g.fill();
  }

  // ---- hands ----
  ctx.listen(stage, 'pointerdown', e => { if (e.button || e.target.closest('button, .game-shade')) return; down(); });
  ctx.listen(window, 'pointerup', up);
  ctx.listen(window, 'pointercancel', up);
  let keyDown = false;
  ctx.keys(e => {
    if (ctx.up) { if (e.key === 'Escape') ctx.clear(); return; }
    if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest?.('.stone')) return; if (!e.repeat) { keyDown = true; down(); } return true; }
  }, e => { if (keyDown && (e.key === ' ' || e.key === 'Enter')) { keyDown = false; up(); } });
  ctx.on('windows', () => { if (ctx.paused() && mode === 'charge') { mode = 'ready'; start.hidden = false; } });

  ctx.help = () => ctx.card({ title: 'How to play', cls: 'over', body: h('div', { class: 'left' }, h('p', null, h('b', null, 'Throw: '), `hold ${isPhone() ? 'anywhere' : 'the mouse or Space'} and let go when the bar is full.`), h('p', null, h('b', null, 'Skip: '), 'tap just as the stone touches the water. The closer you are, the less speed it loses.'), h('p', null, h('b', null, 'Glide: '), 'perfect skips fill the small bar. Hold while the stone is in the air to use it, and float past reeds and boats.'), h('p', { class: 'soft' }, 'Lily pads, fish and ducks all help, though the ducks don’t mean to. There are five stones to find.')), buttons: [{ label: 'Got it' }] });
  ctx.menus = () => [{ title: 'Stone', items: STONES.map(s => ({ label: best >= s.at ? s.name : `Found at ${s.at} m`, checked: s === stone, disabled: best < s.at || mode !== 'ready', action: () => { stone = s; ctx.save({ stone: s.id }); pickers(); } })) }];
  ready();
  ctx.frames(dt => { step(dt); paint(); });
  Object.assign(ctx, { state: () => ({ mode, x, y, vx, vy, hops, streak, spin, best, eta: mode === 'fly' ? toWater() : null, stone: stone.id }), down, up2: up, things: () => things, bot: null, boost: () => { vx = 22; } });
  // The tests can ask for a steady hand.
  ctx.frames(() => { if (ctx.bot && mode === 'fly' && !pending && toWater() < .034) { down(); up(); } });
}
