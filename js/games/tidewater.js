// Tidewater: a patience where the rule for building changes with the tide.
import { h, button, clamp, theme, mix, isPhone } from './kit.js';
import { COLS, TURN, suit, rank, deal, high, left, cardAt, allowed, move, moves, won, solve } from './tidewater-rules.js';

// Suns and shells are warm. Waves and moons are cool. Each is drawn in a box 40 across.
const SUITS = ['Suns', 'Shells', 'Waves', 'Moons'];
const PIPS = [
  '<circle r="8.5"/><path d="M0-17v4M0 13v4M-17 0h4M13 0h4M-12-12l3 3M9 9l3 3M12-12L9-9M-9 9l-3 3" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
  '<path d="M0-15c11 0 16 8 16 15 0 5-4 6-5 11h-22c-1-5-5-6-5-11 0-7 5-15 16-15z"/><path d="M0-13v23M-9-10l4 20M9-10l-4 20" fill="none" stroke="var(--face)" stroke-width="2.4" stroke-linecap="round"/><path d="M-7 14h14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M-17-7q5.7-7 11.4 0t11.4 0 11.4 0M-17 2.500q5.7-7 11.4 0t11.4 0 11.4 0M-17 12q5.7-7 11.4 0t11.4 0 11.4 0" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/>',
  '<path d="M9.5 11.500A16 16 0 1 1 1-16.5 13.5 13.5 0 1 0 9.5 11.500z"/>',
];
const pip = (s, cls) => `<svg viewBox="-20 -20 40 40" class="${cls}" fill="currentColor" aria-hidden="true">${PIPS[s]}</svg>`;
const LEVELS = { 3: ['Calm', 'three rocks'], 2: ['Choppy', 'two rocks'], 1: ['Rough', 'one rock'] };

export default function (ctx) {
  const { stage } = ctx, g = ctx.canvas(() => lay());
  let s, number, rocks = 3, log = [], helped = false, over = false, sel = null, glowing = [], sea = 0, clock = 0, clean = true;
  let cw = 70, chh = 95, gap = 10, x0 = 0, y0 = 0, y1 = 0;
  const table = h('div', { class: 'table' });
  const cards = Array.from({ length: 40 }, (_, c) => {
    const el = h('button', { class: `pcard s${suit(c)}`, tabIndex: -1, 'aria-label': `${rank(c) + 1} of ${SUITS[suit(c)]}`, data: { card: c } });
    el.innerHTML = `<span class="corner">${rank(c) + 1}${pip(suit(c), 'mini')}</span>${pip(suit(c), 'big')}`;
    return el;
  });
  const slot = (id, cls, art = '') => { const el = h('div', { class: 'slot ' + cls, data: { at: id } }); el.innerHTML = art; return el; };
  const nestEls = SUITS.map((_, i) => slot('n' + i, `nest s${i}`, pip(i, 'big')));
  const colEls = Array.from({ length: COLS }, (_, i) => slot('c' + i, 'col'));
  let rockEls = [];
  const tide = h('div', { class: 'pill cap tide' }), info = h('span', { class: 'pill cap deal' }), tip = h('p', { class: 'tip-line' }), sr = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
  const undoB = button('Undo', () => undo()), homeB = button('Send home', () => home());
  stage.append(table, h('div', { class: 'pills' }, tide, info), tip, h('div', { class: 'bar' }, undoB, homeB, button('Hint', () => hint()), button('New deal', () => choose())), sr);
  const say = t => { tip.textContent = t; sr.textContent = t; };

  // ---- dealing ----
  function begin(n, r, path = [], back = {}) {
    number = n; rocks = r;
    s = deal(n, r); log = []; helped = !!back.helped; clean = back.clean !== false; over = false; sel = null; glowing = [];
    rockEls = Array.from({ length: r }, (_, i) => slot('r' + i, 'rock', '<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M3 52C2 40 14 31 30 30c17-1 28 7 28 20 0 12-11 18-29 18S4 63 3 52z" fill="#857c72"/><path d="M5 49C6 39 16 32 30 31c14-1 25 5 27 15-3 8-14 12-28 12S6 56 5 49z" fill="#a49a8d"/><path d="M13 43c4-5 11-7 18-7" fill="none" stroke="#d3cabd" stroke-width="3.4" stroke-linecap="round"/><path d="M19 66c-3-9-2-21 3-34" fill="none" stroke="#efe8dc" stroke-width="2" opacity=".55"/></svg>'));
    table.replaceChildren(...rockEls, ...nestEls, ...colEls, ...cards);
    for (const [f, t] of path) { if (!allowed(s, f, t)) break; log.push([s, f, t]); s = move(s, f, t); }
    ctx.clear();
    stage.classList.remove('washed');
    cards.forEach(c => c.getAnimations().forEach(a => a.cancel()));
    info.textContent = `${LEVELS[r][0]}, deal ${n}`;
    sea = high(s) ? 1 : 0;
    if (!path.length && !ctx.calm()) { cards.forEach(c => { c.style.transition = 'none'; c.style.transform = `translate(${ctx.W / 2 - cw / 2}px, ${ctx.H + 40}px)`; }); void table.offsetWidth; cards.forEach((c, i) => { c.style.transition = ''; c.style.transitionDelay = s.cols.flat().indexOf(i) * 14 + 'ms'; }); ctx.later(() => cards.forEach(c => { c.style.transitionDelay = ''; }), 900); for (let i = 0; i < 10; i++) ctx.note(900 + i * 20, { at: i * .05, len: .02, vol: .07, type: 'triangle' }); }
    show(); keep();
    tip.textContent = (ctx.load().wins || 0) < 2 && !path.length ? 'Drag a card, or tap it and then tap where it should go.' : '';
  }
  // Only hands out deals that can be won.
  function fresh(r = rocks) {
    let n, tries = 0;
    do n = 1 + Math.floor(Math.random() * 9999); while (!solve(deal(n, r), 5000) && tries++ < 12);
    begin(n, r);
  }
  const keep = () => ctx.save({ game: over ? null : { n: number, rocks, path: log.map(([, f, t]) => [f, t]), helped, clean } });

  // ---- laying out ----
  function lay() {
    if (!s || !ctx.W) return;
    const W = ctx.W, phone = W < 560, side = phone ? 6 : 24;
    gap = phone ? 4 : clamp(W * .016, 8, 16);
    cw = Math.min((W - side * 2 - gap * (COLS - 1)) / COLS, (ctx.H - ctx.top) * .155, 92);
    chh = cw * 1.36;
    x0 = (W - cw * COLS - gap * (COLS - 1)) / 2;
    y0 = ctx.top + 44; y1 = y0 + chh + (phone ? 14 : 20);
    stage.style.setProperty('--cw', cw + 'px'); stage.style.setProperty('--ch', chh + 'px');
    tip.style.top = ctx.H - (phone ? 118 : 88) + 'px';
    show();
  }
  const X = i => x0 + i * (cw + gap);
  const put = (el, x, y, z, lift) => { el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${lift ? ' scale(1.05)' : ''}`; if (z != null) el.style.zIndex = z; };
  function step(n) { return Math.min(chh * .4, (ctx.H - y1 - chh - (ctx.W < 560 ? 124 : 92)) / Math.max(1, n - 1)); }
  const top = c => (c[0] === 'c' ? s.cols[c[1]].at(-1) : c[0] === 'r' ? s.rocks[c[1]] : s.nests[c[1]] ? c[1] * 10 + s.nests[c[1]] - 1 : null);
  function show() {
    if (!ctx.W) return;
    rockEls.forEach((el, i) => put(el, X(i), y0)); nestEls.forEach((el, i) => put(el, X(COLS - 4 + i), y0)); colEls.forEach((el, i) => put(el, X(i), y1));
    const free = new Set([...s.cols.map(c => c.at(-1)), ...s.rocks].filter(c => c != null));
    const seat = (c, x, y, z) => { const el = cards[c]; el.dataset.at ||= ''; if (drag?.c !== c) put(el, x, y - (sel && cardAt(s, sel) === c ? cw * .12 : 0), z, sel && cardAt(s, sel) === c); el.classList.toggle('free', free.has(c)); el.classList.toggle('sel', !!sel && cardAt(s, sel) === c); };
    s.cols.forEach((col, i) => { const d = step(col.length); col.forEach((c, k) => { cards[c].style.setProperty('--f', Math.min(cw * .33, d * .78).toFixed(1) + 'px'); cards[c].dataset.at = 'c' + i; seat(c, X(i), y1 + k * d, 10 + k); }); });
    s.rocks.forEach((c, i) => { if (c != null) { cards[c].dataset.at = 'r' + i; cards[c].style.removeProperty('--f'); seat(c, X(i), y0 - cw * .06, 10); } });
    s.nests.forEach((n, i) => { for (let k = 0; k < n; k++) { const c = i * 10 + k; cards[c].dataset.at = 'n' + i; cards[c].style.removeProperty('--f'); seat(c, X(COLS - 4 + i), y0, 10 + k); cards[c].classList.toggle('under', k < n - 2); } });
    s.cols.flat().forEach(c => cards[c].classList.remove('under'));
    const ok = sel ? targets(sel) : glowing;
    for (const el of [...rockEls, ...nestEls, ...colEls]) el.classList.toggle('ok', ok.includes(el.dataset.at) && top(el.dataset.at) == null);
    cards.forEach((el, c) => { const at = el.dataset.at; el.classList.toggle('ok', ok.includes(at) && top(at) === c); });
    const up = high(s), n = left(s);
    tide.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${up ? 'M8 13V3M3.5 7.500L8 3l4.5 4.5' : 'M8 3v10M3.5 8.500L8 13l4.5-4.5'}"/></svg><b>${up ? 'High tide, build up' : 'Low tide, build down'}</b><span class="shells" aria-label="${n} moves until it turns">${Array.from({ length: TURN }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
    tide.classList.toggle('up', up);
    undoB.disabled = !log.length || over;
    homeB.disabled = over || !homeMove();
  }

  // ---- playing ----
  const places = () => [...s.rocks.map((_, i) => 'r' + i), ...s.nests.map((_, i) => 'n' + i), ...s.cols.map((_, i) => 'c' + i)];
  const targets = from => places().filter(t => allowed(s, from, t));
  function play(from, to, quiet) {
    if (over || !allowed(s, from, to)) return false;
    if (!log.length) ctx.save({ played: (ctx.load().played || 0) + 1 });
    const was = high(s), c = cardAt(s, from);
    log.push([s, from, to]); s = move(s, from, to); sel = null; glowing = [];
    if (to[0] === 'n') ctx.note(523 * 1.0595 ** rank(c), { len: .22, vol: .2, type: 'triangle' });
    else ctx.note(to[0] === 'r' ? 240 : 420, { to: to[0] === 'r' ? 150 : 300, len: .06, vol: .15, type: 'triangle' });
    if (!quiet) tip.textContent = '';
    if (high(s) !== was) {
      ctx.splash(1.1, .22, { pitch: high(s) ? 700 : 420 });
      tide.classList.remove('turned'); void tide.offsetWidth; tide.classList.add('turned');
      say(high(s) ? 'The tide is in. Build up: a 7 goes on a 6.' : 'The tide is out. Build down: a 6 goes on a 7.');
    }
    show(); keep();
    if (won(s)) win();
    else if (!moves(s).length) stuck();
    return true;
  }
  const homeMove = () => moves(s).find(m => m[1][0] === 'n');
  function home() {
    if (over) return;
    let n = 0;
    const next = () => { const m = homeMove(); if (!m || over) { if (n >= 12) ctx.award('run'); return; } n++; play(...m, true); ctx.later(next, ctx.calm() ? 0 : 85); };
    next();
  }
  function undo() {
    if (!log.length || over) return;
    clean = false; sel = null; glowing = [];
    s = log.pop()[0];
    ctx.note(320, { to: 420, len: .06, vol: .12 });
    tip.textContent = '';
    show(); keep();
  }
  function hint() {
    if (over || ctx.up) return;
    helped = true; clean = false; sel = null;
    const way = solve(s, 9000);
    if (!way) { glowing = []; show(); say('I can’t see a way to win from here. Try undoing a few moves.'); return; }
    const [f, t] = way[0], c = cardAt(s, f);
    glowing = [f, t];
    say(`Try the ${rank(c) + 1} of ${SUITS[suit(c)].toLowerCase()} ${t[0] === 'n' ? 'on its nest' : t[0] === 'r' ? 'on a rock' : s.cols[t[1]].length ? `on the ${rank(top(t)) + 1} of ${SUITS[suit(top(t))].toLowerCase()}` : 'in the empty column'}.`);
    show(); keep();
  }
  function stuck() {
    ctx.later(() => ctx.card({ title: 'No moves left', cls: 'low', body: h('p', null, 'Undo a few and try another way round.'), buttons: [{ label: 'Start again', value: 'again' }, { label: 'Undo', value: 'undo' }] }).then(v => { if (v === 'undo') undo(); else if (v) begin(number, rocks); }), 400);
  }
  function win() {
    over = true;
    const l = ctx.load(), wins = (l.wins || 0) + 1;
    ctx.save({ wins });
    keep();
    ctx.award('win');
    if (clean) ctx.later(() => ctx.award('own'), 1500);
    if (rocks === 1) ctx.later(() => ctx.award('one'), 3000);
    if (wins >= 10) ctx.later(() => ctx.award('ten'), 4500);
    sr.textContent = 'You won.';
    stage.classList.add('washed');
    ctx.splash(2, .3, { pitch: 500 });
    [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => ctx.note(262 * 2 ** (n / 12), { at: .15 + i * .11, len: .5, vol: .17, type: 'triangle' }));
    // The water comes up and the cards float off on it.
    if (!ctx.calm()) cards.forEach((el, c) => {
      const from = el.style.transform, way = suit(c) % 2 ? 1 : -1, y = ctx.H * (.34 + .13 * suit(c)), frames = [{ transform: from }];
      for (let k = 0; k <= 8; k++) frames.push({ transform: `translate(${mix(ctx.W / 2, way > 0 ? ctx.W + 120 : -160, k / 8) - cw / 2 + (k === 0 ? way * 0 : 0)}px, ${y + Math.sin(k * 1.6 + rank(c)) * 26}px) rotate(${Math.sin(k * 1.3 + c) * 16}deg)` });
      el.animate(frames, { duration: 3600, delay: (9 - rank(c)) * 130, easing: 'ease-in-out', fill: 'both' });
    });
    ctx.later(() => ctx.card({ title: 'All home', body: h('p', null, `${log.length} moves${clean ? ', and all your own work' : helped ? ', with a hint or two' : ''}.`), buttons: [{ label: 'Choose', value: 'choose' }, { label: 'Deal again', value: 'new' }] }).then(v => { if (v === 'new') fresh(); else if (v) choose(); }), ctx.calm() ? 600 : 3400);
  }
  function choose() {
    let r = rocks;
    const field = h('input', { class: 'field', type: 'text', inputmode: 'numeric', maxlength: '4', 'aria-label': 'Deal number', placeholder: 'Any' });
    const pickers = h('div', { class: 'sizes' }, [3, 2, 1].map(n => h('button', { class: 'size' + (n === r ? ' on' : ''), 'aria-pressed': String(n === r), onclick: e => { r = n; [...pickers.children].forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); } }, h('b', null, LEVELS[n][0]), h('small', null, LEVELS[n][1]))));
    ctx.card({ title: 'New deal', cls: 'over', body: h('div', { class: 'choose' }, pickers, h('label', { class: 'numbered' }, 'Deal number', field)), buttons: [{ label: 'Back', value: 0 }, { label: 'Deal', value: 1 }] })
      .then(v => { if (!v) { if (over) fresh(r); return; } const n = parseInt(field.value, 10); if (n > 0) begin(n, r); else fresh(r); });
  }
  ctx.help = () => ctx.card({ title: 'How to play', cls: 'over', body: h('div', { class: 'left' },
    h('p', null, 'Get every card onto its nest at the top, from 1 up to 10.'),
    h('p', null, h('b', null, 'At low tide, build down: '), 'a 6 goes on a 7. ', h('b', null, 'At high tide, build up: '), 'a 7 goes on a 6. The tide turns every seven moves. Moves to a nest are free.'),
    h('p', null, 'In a column, warm suits (suns and shells) and cool suits (waves and moons) have to take turns. An empty column takes any card, and a rock holds one card for later.'),
    h('p', { class: 'soft' }, isPhone() ? 'Tap a card twice to send it to its nest.' : 'Double-click a card to send it to its nest. Keys: 1 to 7 pick a column, Q W E a rock, Enter the nest.')), buttons: [{ label: 'Got it' }] });
  ctx.menus = () => [{ title: 'Deal', items: [{ label: 'New Deal…', action: choose }, { label: 'Start This One Again', disabled: !log.length, action: () => begin(number, rocks) }, '-', { label: 'Undo', key: 'U', disabled: !log.length || over, action: undo }, { label: 'Send Cards Home', key: 'Space', action: home }, { label: 'Hint', key: 'H', action: hint }] }];

  // ---- hands ----
  let drag = null, lastTap = { t: 0 };
  const movable = c => { const at = cards[c].dataset.at; return at && at[0] !== 'n' && cardAt(s, at) === c; };
  function pickUp(at) {
    if (over || ctx.up) return;
    if (sel && sel !== at) {
      if (play(sel, at)) return;
      // Pressing any rock or nest will do, when one of them fits.
      const t = targets(sel).find(x => x[0] === at[0] && at[0] !== 'c');
      if (t && play(sel, t)) return;
    }
    const free = at[0] !== 'n' && top(at) != null;
    if (sel === at) { const n = targets(at).find(t => t[0] === 'n'); sel = null; if (n) return play(at, n); }
    else { sel = free ? at : null; if (free && !targets(at).length) ctx.note(170, { len: .06, vol: .12 }); }
    glowing = [];
    show();
  }
  ctx.listen(table, 'pointerdown', e => {
    if (e.button || over || ctx.up) return;
    const card = e.target.closest('.pcard'), c = card ? +card.dataset.card : null;
    if (c != null && movable(c)) {
      const r = card.getBoundingClientRect();
      drag = { c, at: card.dataset.at, id: e.pointerId, x: e.clientX, y: e.clientY, dx: e.clientX - r.x, dy: e.clientY - r.y, moved: false };
      card.setPointerCapture(e.pointerId);
    } else { const at = card?.dataset.at || e.target.closest('.slot')?.dataset.at; if (at) pickUp(at); else if (sel) { sel = null; show(); } }
  });
  ctx.listen(table, 'pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; drag.moved = true; sel = drag.at; glowing = []; cards[drag.c].classList.add('held'); show(); }
    const r = table.getBoundingClientRect();
    put(cards[drag.c], e.clientX - r.x - drag.dx, e.clientY - r.y - drag.dy, 99, true);
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    cards[d.c].classList.remove('held');
    if (!d.moved) {
      const now = performance.now(), twice = lastTap.c === d.c && now - lastTap.t < 380;
      lastTap = { c: d.c, t: now };
      if (twice) { const n = targets(d.at).find(t => t[0] === 'n'); if (n) { play(d.at, n); return; } }
      return pickUp(d.at);
    }
    const r = table.getBoundingClientRect(), x = e.clientX - r.x - d.dx + cw / 2, y = e.clientY - r.y - d.dy + chh / 2;
    sel = null;
    let best = null;
    if (e.type === 'pointerup') for (const t of targets(d.at)) {
      const col = t[0] === 'c', cx = X((t[0] === 'n' ? COLS - 4 : 0) + +t[1]) + cw / 2, dx = Math.abs(cx - x), far = col ? (y > y1 - chh * .3 ? 0 : 999) : Math.abs(y0 + chh / 2 - y) * .8;
      if (dx < cw * .9 && far < chh * .75 && (!best || dx + far < best.d)) best = { t, d: dx + far };
    }
    if (!best || !play(d.at, best.t)) show();
  };
  ctx.listen(table, 'pointerup', drop);
  ctx.listen(table, 'pointercancel', drop);
  // Screen readers and switches press buttons without a pointer.
  ctx.listen(table, 'click', e => { const card = e.target.closest('.pcard'); if (card && e.detail === 0) pickUp(card.dataset.at); });
  ctx.keys(e => {
    if (ctx.up) { if (e.key === 'Escape') ctx.clear(); return; }
    if (e.target.closest?.('.bar') && (e.key === 'Enter' || e.key === ' ')) return;
    const at = e.key >= '1' && e.key <= '7' ? 'c' + (e.key - 1) : 'qwe'.includes(e.key) && e.key.length === 1 ? 'r' + 'qwe'.indexOf(e.key) : null;
    if (at) { if (at[0] === 'c' || +at[1] < rocks) pickUp(at); return true; }
    if (e.key === 'Enter' && sel) { const n = targets(sel).find(t => t[0] === 'n'); if (n) play(sel, n); return true; }
    if (e.key === ' ') { home(); return true; }
    if (e.key === 'Escape') { sel = null; glowing = []; show(); return true; }
    if (e.key === 'u' || e.key === 'Backspace') { undo(); return true; }
    if (e.key === 'h') { hint(); return true; }
  });

  // ---- the beach ----
  const grains = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);
  function paint() {
    const { W, H } = ctx, dark = theme() === 'dark', bg = g.createLinearGradient(0, 0, 0, H);
    (dark ? ['#3b3557', '#5a4663'] : ['#fff0cf', '#f6cf92']).forEach((c, i) => bg.addColorStop(i, c));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const [x, y, k] of grains) { g.fillStyle = dark ? `rgba(255,220,200,${.05 + k * .1})` : `rgba(176,116,48,${.1 + k * .22})`; g.beginPath(); g.ellipse(x * W, y * H, 1 + k * 2, .8 + k * 1.3, k * 3, 0, 7); g.fill(); }
    // The sea, and the wet sand it leaves behind.
    const line = H * mix(.9, over ? .12 : .4, sea) + Math.sin(clock * .6) * 7;
    const edge = (y, amp, k, sp) => { g.beginPath(); g.moveTo(-20, H + 20); for (let x = -20; x <= W + 30; x += 12) g.lineTo(x, y + Math.sin(x * k + clock * sp) * amp + Math.sin(x * k * 2.3 - clock * sp * .7) * amp * .45); g.lineTo(W + 30, H + 20); g.closePath(); };
    g.fillStyle = dark ? 'rgba(30,20,50,.28)' : 'rgba(170,110,50,.2)'; edge(line - 24 - Math.sin(clock * .6 - .9) * 9, 11, .011, .5); g.fill();
    const wet = g.createLinearGradient(0, line, 0, Math.max(line + 200, H));
    (dark ? ['rgba(36,110,140,.9)', 'rgba(10,48,86,.97)'] : ['rgba(92,210,215,.88)', 'rgba(16,138,172,.96)']).forEach((c, i) => wet.addColorStop(i, c));
    g.fillStyle = wet; edge(line, 10, .012, .7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.lineJoin = 'round'; edge(line, 10, .012, .7); g.save(); g.clip(); g.stroke(); g.restore();
    for (let k = 0; k < 14; k++) { const x = (k * 137.5 + Math.sin(clock * .3 + k) * 26) % W, y = line + 36 + (k * 53.1) % Math.max(60, H - line), a = .5 + .5 * Math.sin(clock + k * 1.9); if (y < H) { g.strokeStyle = `rgba(255,255,255,${.24 * a})`; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - 30, 34, 1.2, 1.94); g.stroke(); } }
  }
  ctx.frames(dt => {
    clock += ctx.calm() ? 0 : dt;
    const want = over || high(s) ? 1 : 0;
    sea = ctx.calm() ? want : sea + (want - sea) * Math.min(1, dt * 2.2);
    paint();
  });

  const l = ctx.load();
  if (l.game) begin(l.game.n, l.game.rocks, l.game.path, l.game); else fresh(3);
  lay();
  if (!l.met) { ctx.save({ met: true }); ctx.help(); }
  Object.assign(ctx, { begin, play, state: () => ({ s, over, log: log.length, clean }) });
}
