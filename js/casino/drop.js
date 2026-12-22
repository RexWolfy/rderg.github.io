// Pebble Drop: let go of a pebble and see where it lands.
import { h, store } from '../core/util.js';
import { note, splash } from '../core/sound.js';
import { ROWS, SEAS, BETS, cups, fall, returns } from './drop-rules.js';
import { stake, collect, pebbles, count } from './bank.js';
import { board, water, shower, sprite, stepper, pebblePic } from './scene.js';

const HOP = .185, HUES = ['#ff3f7f', '#ff5f6d', '#ff8a4c', '#f0a92e', '#4fae6a', '#2f8fd8', '#5566e8'];

export function dropRoom({ tell, broke }) {
  const v = board('sea', 'A board of pearl pegs with cups along the bottom'), sea = water(v), bits = shower(v);
  let bet = store.get('dropBet', 10), waters = store.get('dropSea', 'choppy'), going = [], pops = [], pegs = {}, jolt = {}, last = [], pic = null;
  if (!SEAS[waters]) waters = 'choppy';
  const status = h('div', { class: 'sr', 'aria-live': 'polite' });
  const go = h('button', { class: 'pull', onclick: press, onkeydown: e => { if (e.repeat) e.preventDefault(); } }, h('b', null, 'Drop'), h('small'));
  const side = h('div', { class: 'deck' }), recent = h('div', { class: 'recent', 'aria-hidden': 'true' });
  function refresh() {
    go.lastChild.textContent = `${bet} pebbles`;
    side.replaceChildren(
      h('div', { class: 'seas', role: 'radiogroup', 'aria-label': 'How rough the water is' }, Object.entries(SEAS).map(([id, [name]]) => h('button', { role: 'radio', 'aria-checked': String(waters === id), class: waters === id ? 'on' : '', disabled: going.length > 0, onclick: () => { waters = id; store.set('dropSea', id); refresh(); } }, name))),
      stepper(h, 'Bet', BETS, bet, n => { bet = n; store.set('dropBet', n); go.lastChild.textContent = `${n} pebbles`; }), go, status);
  }
  function press() {
    if (going.length >= 10) return;
    if (pebbles() < bet) { note(196, { len: .2, type: 'triangle', vol: .2 }); if (pebbles() < BETS[0]) { if (!going.length) broke(); } else tell('You haven’t got that many. Try a smaller bet.'); return; }
    const path = room.next || fall(), k = path.reduce((a, b) => a + b, 0), win = Math.floor(cups(waters)[k] * bet);
    room.next = null;
    if (!stake(bet, win)) return;
    going.push({ path, k, win, bet, t: -.18, row: -1, spin: Math.random() * 6 });
    note(420, { to: 300, len: .08, vol: .14 });
    if (going.length === 1) side.querySelectorAll('.seas button').forEach(b => { b.disabled = true; });
  }
  function draw(dt) {
    if (v.fit()) pic = null;
    const { g, w, h: H, d } = v;
    if (!w) return;
    sea.draw(dt, 0);
    const list = cups(waters), dy = Math.min((H - 104) / 12.6, 56), dx = Math.min((w - 16) / 13, dy * 1.5), cx = w / 2, top = Math.max(46, (H - dy * 12.6 - 50) / 2 + 26), bottom = top + dy * 11.75, ball = Math.max(6, dx * .27);
    pic ||= sprite(pebblePic, ball * 2.6, d);
    const round = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); };
    // The spout.
    let f = g.createLinearGradient(0, top - 46, 0, top - 14); f.addColorStop(0, '#ffe3a1'); f.addColorStop(1, '#a4622a'); g.fillStyle = f; g.beginPath(); g.moveTo(cx - ball * 2.6, top - 46); g.lineTo(cx + ball * 2.6, top - 46); g.lineTo(cx + ball * 1.5, top - 16); g.lineTo(cx - ball * 1.5, top - 16); g.fill();
    for (let i = 0; i < ROWS; i++) for (let j = -1; j <= i + 1; j++) {
      const x = cx + (j - i / 2) * dx, y = top + i * dy, key = i + ':' + j, on = pegs[key] = Math.max(0, (pegs[key] || 0) - dt * 3), r = Math.max(2.6, dx * .1) * (1 + on * .5);
      if (on) { g.fillStyle = `rgba(150,225,255,${on * .5})`; g.beginPath(); g.arc(x, y, r * 2.8, 0, 7); g.fill(); }
      const s = g.createRadialGradient(x - r * .35, y - r * .4, 0, x, y, r); s.addColorStop(0, '#fff'); s.addColorStop(1, on ? '#c9f3ff' : '#9fa8dd'); g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    list.forEach((n, k) => {
      const kick = jolt[k] = Math.max(0, (jolt[k] || 0) - dt * 3.4), x = cx + (k - 6) * dx, y = bottom + Math.sin(kick * Math.PI) * 7, hh = Math.min(38, dy * 1.05);
      g.save(); g.shadowColor = HUES[Math.min(k, 12 - k)]; g.shadowBlur = 5 + kick * 22;
      g.fillStyle = HUES[Math.min(k, 12 - k)]; g.beginPath(); g.roundRect(x - dx / 2 + 1.5, y, dx - 3, hh, [4, 4, 12, 12]); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.3)'; round(x - dx / 2 + 4, y + 3, dx - 8, hh * .22, 4); g.fill();
      g.fillStyle = '#12082f'; g.font = `800 ${Math.max(10.5, Math.min(17, dx * .34))}px "Open Sans", sans-serif`; g.fillText(String(n), x, y + hh * .58);
    });
    for (const b of [...going]) {
      b.t += dt;
      const row = Math.floor(b.t / HOP), u = Math.max(0, b.t / HOP - row), place = i => { let x = 0; for (let j = 0; j < Math.min(i, ROWS); j++) x += b.path[j] ? .5 : -.5; return cx + x * dx; };
      let x, y;
      if (b.t < 0) { x = cx; y = top - ball - dy * .5 * (-b.t / .18) ** 2 * 1.4; }
      else if (row < ROWS) { x = place(row) + (place(row + 1) - place(row)) * u; const end = row === ROWS - 1 ? bottom + 6 : top + (row + 1) * dy, gap = end - (top + row * dy), up = dy * .75; y = top + row * dy - ball - up * u + (gap + up) * u * u; }
      else {
        going.splice(going.indexOf(b), 1); jolt[b.k] = 1; collect(b.win);
        const n = list[b.k];
        pops.push({ x: cx + (b.k - 6) * dx, y: bottom - 8, text: '+' + count(b.win), t: 0, good: n > 1 });
        last = [n, ...last].slice(0, 9); recent.replaceChildren(...last.map(q => h('span', { class: q > 1 ? 'up' : '' }, '×' + q)));
        status.textContent = `Landed on ${n}. ${b.win} pebbles`;
        if (n >= 3) { for (let i = 0; i < Math.min(9, 3 + n / 4); i++) note([523, 659, 784, 1047, 1319][i % 5] * (i > 4 ? 2 : 1), { at: i * .07, len: .25, vol: .15, type: 'triangle' }); bits.go(Math.min(60, 6 + n), cx + (b.k - 6) * dx, bottom); if (n >= 24) splash(.9, .5, { pitch: 600 }); }
        else note(n >= 1 ? 440 : 247, { len: .14, vol: .15, type: 'triangle' });
        if (!going.length) { refresh(); if (pebbles() < BETS[0]) setTimeout(() => { if (!going.length && pebbles() < BETS[0]) broke(); }, 900); }
        continue;
      }
      if (row !== b.row && row >= 0) { b.row = row; const right = b.path.slice(0, row).reduce((a, q) => a + q, 0); pegs[row + ':' + right] = 1; note([392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760][row], { len: .07, vol: .06 }); }
      g.save(); g.translate(x, y); g.rotate(b.spin + b.t * 5); g.drawImage(pic, -ball * 1.3, -ball * 1.3, ball * 2.6, ball * 2.6); g.restore();
    }
    pops = pops.filter(p => (p.t += dt) < 1.1);
    for (const p of pops) { g.globalAlpha = Math.min(1, (1.1 - p.t) * 2); g.font = '800 19px "Open Sans", sans-serif'; g.lineWidth = 5; g.strokeStyle = '#170b3f'; const x = Math.max(34, Math.min(w - 34, p.x)); g.strokeText(p.text, x, p.y - p.t * 34); g.fillStyle = p.good ? '#ffe39a' : '#dbe4ff'; g.fillText(p.text, x, p.y - p.t * 34); g.globalAlpha = 1; }
    bits.draw(dt);
  }
  const room = { el: h('div', { class: 'machine' }, v.el, recent, side), draw, refresh, focus: () => go, press, get busy() { return going.length > 0; }, get test() { return { going, last, waters }; },
    about: () => tell(null, { title: 'About the drop', body: h('div', { class: 'payout' }, h('p', null, 'At each of the twelve rows of pearls the pebble goes left or right, half and half. You get back what you dropped, times the number on the cup.'), h('p', null, `Over a very long night it gives back about ${Math.round(returns(waters) * 100)} pebbles in every 100, however rough the water. Rougher water only means longer waits and bigger splashes.`)) }) };
  refresh();
  return room;
}
