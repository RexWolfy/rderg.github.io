// Night Dive: the slot machine. The rules live in dive-rules.js; this shows them.
import { h, store } from '../core/util.js';
import { thingPic, thingUrl, thingsReady, THINGS } from '../core/things.js';
import { note, splash } from '../core/sound.js';
import { calm } from '../core/settings.js';
import { REELS, PAYS, WILD, BELL, DIVES, DEEPEST, BETS, LINES, STRIPS, at, stops, score } from './dive-rules.js';
import { stake, collect, pebbles, count } from './bank.js';
import { board, water, shower, sprite, stepper } from './scene.js';

const HUES = ['#ff5d8f', '#ffb52e', '#38d6ff', '#7dff9a', '#c58bff', '#ff8a5c', '#5c9dff', '#ffe75c', '#5cf2d6', '#ff7be5'];
const IDS = [...Object.keys(PAYS), BELL];

export function diveRoom({ tell, broke }) {
  const v = board('sea', 'A slot machine with five reels, at the bottom of the sea'), sea = water(v), bits = shower(v);
  let bet = store.get('diveBet', 10), art = null, geo = null, deep = 0, wantDeep = 0, t = 0;
  let reels = Array.from({ length: REELS }, (_, i) => ({ at: [7, 3, 11, 20, 26][i], v: 0, from: 0, far: 0, t: 1, len: 1 }));
  let run = null, shown = null, since = 0, line = 0, tally = 0, tallyTo = 0, says = 'Good evening', flash = 0, later = [];
  thingsReady(IDS).then(() => { art = null; });
  const wait = (s, fn) => later.push({ s, fn });
  const status = h('div', { class: 'sr', 'aria-live': 'polite' });
  const pull = h('button', { class: 'pull', onclick: press, onkeydown: e => { if (e.repeat) e.preventDefault(); } }, h('b', null, 'Spin'), h('small'));
  const stepBox = h('div'), controls = h('div', { class: 'deck' }, h('button', { class: 'odds', onclick: showOdds }, 'What it pays'), stepBox, pull, status);
  const refresh = () => {
    stepBox.replaceChildren(stepper(h, 'Bet', BETS, bet, n => { bet = n; store.set('diveBet', n); refresh(); }));
    if (run) stepBox.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const dive = run?.at > 0;
    pull.firstChild.textContent = dive ? 'Free' : run ? 'Stop' : 'Spin';
    pull.lastChild.textContent = dive ? `${run.rounds.length - run.at} left` : `${bet} pebbles`;
    pull.classList.toggle('busy', !!run);
  };

  // Works out everything that will happen, free dives and all, before a reel moves.
  function deal(first) {
    const rounds = [{ stop: first, ...score(first), times: 1 }];
    let left = rounds[0].dives, times = 1;
    while (left > 0) {
      left--;
      const stop = stops(), r = { stop, ...score(stop), times };
      rounds.push(r);
      left += r.dives;
      if (r.pays) times = Math.min(DEEPEST, times + 1);
    }
    for (const r of rounds) r.win = r.pays * bet / 10 * r.times;
    return { rounds, at: 0, total: rounds.reduce((a, r) => a + r.win, 0) };
  }
  function press() {
    if (run) { if (reels.some(r => r.t < 1)) for (const r of reels) if (r.t < 1) r.hurry = true; return; }
    if (pebbles() < bet) { note(196, { len: .2, type: 'triangle', vol: .2 }); if (pebbles() < BETS[0]) return broke(); tell('You haven’t got that many. Try a smaller bet.'); return; }
    const next = deal(room.next || stops()); // room.next is for tests
    room.next = null;
    if (!stake(bet, next.total)) return;
    run = next; tally = tallyTo = 0;
    refresh();
    spin();
  }
  function spin() {
    const r = run.rounds[run.at];
    shown = null; flash = 0;
    says = run.at ? `Free dive ${run.at} of ${run.rounds.length - 1}` : 'Down it goes';
    note(180, { to: 90, len: .16, type: 'triangle', vol: .25 });
    reels.forEach((q, i) => {
      const n = STRIPS[i].length, back = ((q.at - r.stop[i]) % n + n) % n;
      Object.assign(q, { from: q.at, far: back + n * (calm() ? 0 : 1 + (i > 2 ? 1 : 0)), t: 0, len: calm() ? .25 + i * .06 : .85 + i * .24, hurry: false });
      if (calm() && !q.far) q.t = 1;
    });
    if (reels.every(q => q.t >= 1)) land();
  }
  function land() {
    const r = run.rounds[run.at], first = run.at === 0;
    shown = r; since = 0; line = -1;
    if (r.win) {
      tallyTo += r.win; collect(r.win);
      const size = r.win / bet;
      says = r.times > 1 ? `Won ${count(r.win / r.times)} ×${r.times}` : `Won ${count(r.win)}`;
      flash = Math.min(3, .8 + size / 12);
      const steps = Math.min(12, 3 + Math.floor(Math.log2(1 + size) * 2));
      for (let i = 0; i < steps; i++) note([523, 587, 659, 784, 880][i % 5] * 2 ** Math.floor(i / 5), { at: i * .07, len: .22, vol: .16, type: 'triangle' });
      if (size >= 5) bits.go(Math.min(70, 8 + size * 1.5), v.w / 2, geo.y + geo.cell * 1.5);
      if (size >= 25) { says = size >= 100 ? `The whole lake! ${count(r.win)}` : `Big splash! ${count(r.win)}`; splash(.9, .5, { pitch: 500 }); }
    } else says = first ? 'Nothing that time' : says;
    status.textContent = r.win ? `Won ${r.win} pebbles` : 'Nothing that time';
    if (r.dives) {
      for (let i = 0; i < 3; i++) { note(330, { at: i * .34, len: 1, vol: .22 }); note(664, { at: i * .34, len: .7, vol: .12 }); }
      says = first ? `The bell! ${r.dives} free dives` : `${r.dives} more dives`;
      status.textContent += `. ${r.dives} free dives`;
    }
    const more = run.at < run.rounds.length - 1;
    if (more) { wantDeep = 1; wait(r.dives ? 1.9 : r.win ? 1.15 : .45, () => { run.at++; refresh(); spin(); }); }
    else {
      const total = run.total, was = run.at > 0;
      wait(was ? .9 : .05, () => {
        run = null; wantDeep = 0; refresh();
        if (was) { says = `You came up with ${count(total)}`; status.textContent = says; if (total) { bits.go(40, v.w / 2, geo.y + geo.cell); splash(.7, .35, { pitch: 1100 }); } }
        if (pebbles() < BETS[0]) wait(.9, broke);
      });
    }
    refresh();
  }

  function draw(dt) {
    if (v.fit()) art = null;
    const { g, w, h: H, d } = v;
    if (!w) return;
    t += dt; since += dt; flash = Math.max(0, flash - dt);
    deep += (wantDeep - deep) * Math.min(1, dt * 1.6);
    for (const l of [...later]) if ((l.s -= dt) <= 0) { later.splice(later.indexOf(l), 1); l.fn(); }
    const rim = Math.max(13, Math.min(24, w * .026)), sign = H > 330 ? Math.min(66, H * .14) : 38, strip = 40;
    const cell = Math.min((w - rim * 2 - 20) / 5, (H - sign - strip - rim * 2 - 22) / 3, 132), W5 = cell * 5, H3 = cell * 3;
    const x0 = (w - W5) / 2, y0 = Math.max(sign + rim + 8, (H - H3 - strip) / 2 + sign * .32);
    geo = { x: x0, y: y0, cell };
    if (!art || art.cell !== cell) { art = { cell }; for (const id of IDS) art[id] = sprite(thingPic(id), cell * .8, d); }
    sea.draw(dt, deep);

    // The cabinet.
    const cx = x0 - rim, cy = y0 - rim, cw = W5 + rim * 2, ch = H3 + rim * 2 + strip;
    const round = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
    let f = g.createLinearGradient(0, cy, 0, cy + ch); f.addColorStop(0, '#ffe3a1'); f.addColorStop(.12, '#d99b3d'); f.addColorStop(.5, '#a4622a'); f.addColorStop(.9, '#e6b25a'); f.addColorStop(1, '#7c4520');
    g.fillStyle = f; round(cx, cy, cw, ch, 30); g.fill(); g.restore();
    g.fillStyle = '#1a1046'; round(cx + rim * .55, cy + rim * .55, cw - rim * 1.1, ch - rim * 1.1, 22); g.fill();
    // Bulbs run round the edge.
    const lamps = Math.round((cw + ch) / 26), per = 2 * (cw + ch);
    for (let i = 0; i < lamps * 2; i++) {
      let p = i / (lamps * 2) * per, x, y; const q = rim * .28;
      if (p < cw) { x = cx + p; y = cy + q; } else if ((p -= cw) < ch) { x = cx + cw - q; y = cy + p; } else if ((p -= ch) < cw) { x = cx + cw - p; y = cy + ch - q; } else { x = cx + q; y = cy + ch - (p - cw); }
      x = Math.max(cx + 11, Math.min(cx + cw - 11, x)); y = Math.max(cy + 11, Math.min(cy + ch - 11, y));
      if ((x < cx + 16 || x > cx + cw - 16) && (y < cy + 16 || y > cy + ch - 16)) continue;
      const lit = calm() ? i % 2 : flash ? (Math.floor(t * 9) + i) % 2 : (Math.floor(t * (run ? 7 : 2)) + i) % 4 === 0;
      if (x < cx + 12) x = cx + q; if (x > cx + cw - 12) x = cx + cw - q; if (y < cy + 12) y = cy + q; if (y > cy + ch - 12) y = cy + ch - q;
      g.fillStyle = lit ? '#fff7d6' : '#7a4a1c'; if (lit) { g.shadowColor = deep > .5 ? '#6ff' : '#ffd257'; g.shadowBlur = 9; }
      g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.shadowBlur = 0;
    }
    // The sign.
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const size = Math.min(sign * .62, w * .085), sy = cy - sign * .42, glow = deep > .5 ? '#3df5e1' : '#ff5cc0';
    g.font = `800 ${size}px "Open Sans", sans-serif`; g.shadowColor = glow; g.shadowBlur = 20; g.fillStyle = '#fff';
    const sig = deep > .5 && run ? `Wins ×${run.rounds[run.at].times}` : 'Night Dive';
    g.fillText(sig, w / 2, sy); g.fillText(sig, w / 2, sy); g.shadowBlur = 0;

    // Reels.
    g.save(); round(x0, y0, W5, H3, 12); g.clip();
    const wins = shown?.wins || [], cycle = wins.length ? since < 1 ? -1 : Math.floor((since - 1) / .9) % wins.length : -1;
    if (cycle !== line) line = cycle;
    const hot = new Set();
    wins.forEach((q, i) => { if (line < 0 || line === i) for (let r = 0; r < q.count; r++) hot.add(r + ':' + LINES[q.line][r]); });
    if (shown?.dives) shown.bells.forEach(([r, k]) => hot.add(r + ':' + k));
    const any = hot.size > 0;
    let moving = false;
    reels.forEach((q, i) => {
      const x = x0 + i * cell;
      if (q.t < 1) {
        moving = true;
        q.t = Math.min(1, q.t + dt / q.len * (q.hurry ? 5 : 1));
        const u = q.t, e = u < .9 ? 1.012 * (1 - (1 - u / .9) ** 2.3) : 1 + .012 * (1 - (u - .9) / .1), was = q.at;
        q.at = q.from - q.far * e; q.v = (was - q.at) / Math.max(dt, .001);
        if (q.t >= 1) { const n = STRIPS[i].length; q.at = ((Math.round(q.at) % n) + n) % n; q.v = 0; note(150 + i * 14, { len: .07, type: 'triangle', vol: .3 }); if (run?.rounds[run.at].bells.some(b => b[0] === i)) note(664, { len: .5, vol: .14 }); }
      }
      f = g.createLinearGradient(0, y0, 0, y0 + H3); const dim = deep > .5 ? ['#5e6ea8', '#dfe9ff', '#fff'] : ['#a99ab8', '#f3ecf6', '#fff'];
      f.addColorStop(0, dim[0]); f.addColorStop(.2, dim[1]); f.addColorStop(.5, dim[2]); f.addColorStop(.8, dim[1]); f.addColorStop(1, dim[0]);
      g.fillStyle = f; g.fillRect(x + 1.5, y0, cell - 3, H3);
      const base = Math.floor(q.at), part = q.at - base, fast = Math.min(1, Math.abs(q.v) / 26);
      for (let k = -1; k <= 3; k++) {
        const id = at(i, base + k), y = y0 + (k - part) * cell, on = hot.has(i + ':' + k) && !moving;
        if (id === WILD || id === BELL) { const r = g.createRadialGradient(x + cell / 2, y + cell / 2, 2, x + cell / 2, y + cell / 2, cell * .52); r.addColorStop(0, id === WILD ? 'rgba(255,196,40,.75)' : 'rgba(70,170,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(x + 2, y, cell - 4, cell); }
        const grow = on ? 1 + Math.sin(since * 7) * (calm() ? 0 : .07) + .06 : 1, s = cell * .8 * grow;
        g.globalAlpha = any && !on ? .38 : 1;
        if (fast > .25) { g.globalAlpha = .3; for (const o of [-.3, -.15, 0, .15, .3]) g.drawImage(art[id], x + cell / 2 - s / 2, y + cell / 2 - s / 2 + o * cell * fast, s, s); }
        else g.drawImage(art[id], x + cell / 2 - s / 2, y + cell / 2 - s / 2, s, s);
        g.globalAlpha = 1;
      }
    });
    f = g.createLinearGradient(0, y0, 0, y0 + H3); f.addColorStop(0, 'rgba(20,8,60,.42)'); f.addColorStop(.12, 'rgba(20,8,60,0)'); f.addColorStop(.88, 'rgba(20,8,60,0)'); f.addColorStop(1, 'rgba(20,8,60,.42)'); g.fillStyle = f; g.fillRect(x0, y0, W5, H3);
    // Winning lines.
    if (!moving) wins.forEach((q, i) => {
      if (line >= 0 && line !== i) return;
      const pts = LINES[q.line].map((r, k) => [x0 + (k + .5) * cell, y0 + (r + .5) * cell]), off = line < 0 ? (i - (wins.length - 1) / 2) * 5 : 0;
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [c, wide, blur] of [[HUES[q.line], 7, 14], ['#fff', 2, 0]]) { g.strokeStyle = c; g.lineWidth = wide; g.shadowColor = HUES[q.line]; g.shadowBlur = blur; g.beginPath(); g.moveTo(x0, pts[0][1] + off); pts.forEach(p => g.lineTo(p[0], p[1] + off)); g.lineTo(x0 + W5, pts[4][1] + off); g.stroke(); }
      g.shadowBlur = 0;
      if (line === i) { const [x, y] = pts[Math.min(q.count - 1, 4)], text = '+' + count(q.pays * bet / 10 * shown.times); g.font = `800 ${Math.max(15, cell * .2)}px "Open Sans", sans-serif`; const tw = g.measureText(text).width + 22, tx = Math.min(x0 + W5 - tw / 2 - 6, x); g.fillStyle = '#170b3f'; round(tx - tw / 2, y - cell * .17, tw, cell * .34, 99); g.fill(); g.fillStyle = '#fff'; g.fillText(text, tx, y + 1); }
    });
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.09)'; round(x0 + 4, y0 + 4, W5 - 8, H3 * .3, 10); g.fill();
    // The little screen underneath.
    tally += (tallyTo - tally) * Math.min(1, dt * 5); if (tallyTo - tally < .5) tally = tallyTo;
    const yy = y0 + H3 + strip / 2 + rim * .15;
    g.font = `700 ${Math.min(19, w * .044)}px "Open Sans", sans-serif`; g.fillStyle = deep > .5 ? '#8ffcec' : '#ffe39a';
    if (run?.at > 0 && w > 520) { g.textAlign = 'left'; g.fillText(says, x0 + 10, yy); g.textAlign = 'right'; g.fillText('So far ' + count(Math.round(tally)), x0 + W5 - 10, yy); } else g.fillText(says, w / 2, yy);
    bits.draw(dt);
    if (run && !shown && !moving) land();
  }

  function showOdds() {
    const pic = id => h('img', { src: thingUrl(id), alt: '', width: 44, height: 44 });
    tell(null, { title: 'What it pays', body: h('div', { class: 'payout' },
      h('p', null, `Three or more in a row from the left, along any of ten lines. These are the pebbles you’d get for a bet of ${bet}.`),
      h('div', { class: 'pay-table' }, Object.entries(PAYS).map(([id, p]) => h('div', null, pic(id), h('span', null, h('b', null, THINGS[id][0]), ...p.map((n, i) => h('small', null, `${i + 3}: ${count(n * bet / 10)}`)))))),
      h('p', { class: 'rule' }, pic(WILD), h('span', null, 'The golden duck stands in for anything but the bell.')),
      h('p', { class: 'rule' }, pic(BELL), h('span', null, `Three bells anywhere give ${DIVES[3]} free dives, four give ${DIVES[4]} and five give ${DIVES[5]}. Each win on the way down adds one to what every win is multiplied by, up to ×${DEEPEST}.`)),
      h('div', { class: 'line-table', 'aria-hidden': 'true' }, LINES.map((l, i) => h('i', { style: { '--c': HUES[i] } }, l.map((r, k) => h('b', { style: { left: k * 20 + '%', top: r * 33.34 + '%' } }))))),
      h('h3', null, 'The honest bit'),
      h('p', null, 'Every spin is picked at random with nothing rigged. Over a very long night it gives back about 97 pebbles for every 100 you put in, about one spin in three wins something, and the bells come round about once in 59. So the machine wins, slowly. They all do.')) });
  }
  const room = { el: h('div', { class: 'machine' }, v.el, controls), draw, refresh, focus: () => pull, press, get busy() { return !!run; }, get test() { return { run, reels, shown, deep, geo }; } };
  refresh();
  return room;
}
