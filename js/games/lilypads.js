// Lilypads: work out which pads have frogs under them. There is always a way to know.
import { h, button, clamp, dayKey, daySeed, dailyDone, finishDaily, theme, time, isPhone } from './kit.js';
import { SIZES, WAYS, makePond, openFrom, deduce, sees } from './lilypads-rules.js';

const NS = 'http://www.w3.org/2000/svg', LIVES = 3, S = 50, W3 = Math.sqrt(3);
const leaf = r => { const a = -.62, b = -.12; return `M${.12 * r} ${-.06 * r}L${Math.cos(a) * r} ${Math.sin(a) * r}A${r} ${r} 0 1 0 ${Math.cos(b) * r} ${Math.sin(b) * r}Z`; };
const VEINS = [0.5, 1.2, 1.9, 2.6, 3.3, 4, 4.75].map(a => `M0 0L${Math.cos(a) * 30} ${Math.sin(a) * 30}`).join('');
const FROG = `<g class="frog"><ellipse cx="0" cy="13" rx="25" ry="9" fill="#04303a" opacity=".25"/><path d="M-24 6c-9 2-9 11 0 9zM24 6c9 2 9 11 0 9z" fill="#2f8c42"/><ellipse cx="0" cy="3" rx="23" ry="16" class="f-body"/><circle cx="-11" cy="-12" r="9" class="f-body"/><circle cx="11" cy="-12" r="9" class="f-body"/><ellipse cx="0" cy="9" rx="15" ry="8" fill="#e6f7b9" opacity=".6"/>
<g class="eyes"><circle cx="-11" cy="-13" r="6" fill="#fff"/><circle cx="11" cy="-13" r="6" fill="#fff"/><circle cx="-10" cy="-13" r="3.200" fill="#10241a"/><circle cx="10" cy="-13" r="3.200" fill="#10241a"/></g><path class="smile" d="M-9 4q9 6 18 0" fill="none" stroke="#124a24" stroke-width="2.600" stroke-linecap="round"/><circle class="gasp" cx="0" cy="6" r="4.500" fill="#124a24"/></g>`;
const flyArt = `<g class="fly"><path d="M6 0C-3-17 13-19 11 0zM6 0C-3 17 13 19 11 0zM14 0c-1-14 13-13 5 0zM14 0c-1 14 13 13 5 0z" class="wing"/><path d="M-9 0H23" stroke="#ff7a4d" stroke-width="4.500" stroke-linecap="round"/><circle cx="25" cy="0" r="4.600" fill="#ff7a4d"/></g>`;

export default function (ctx) {
  const { stage } = ctx, g = ctx.canvas(() => fit());
  let pond, size = 'puddle', seed = 1, day = null, open = new Set(), marks = new Set(), scared = new Set(), secs = 0, over = '', taps = 0, hinted = false;
  let marking = false, els = [], cur = -1, clock = 0, rings = [], shown = null;
  const koi = Array.from({ length: 4 }, (_, i) => ({ x: .2 + .2 * i, y: .3 + .15 * i, a: i * 1.7, v: 26, t: i * 3, hue: ['#ff7a3c', '#fff1e4', '#ffb23e', '#ff5a4a'][i] }));

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'grid'); svg.setAttribute('aria-label', 'The pond'); svg.setAttribute('tabindex', '0');
  svg.classList.add('pond');
  const left = h('span', { class: 'pill cap' }), scare = h('span', { class: 'pill cap' }), watch = h('span', { class: 'pill cap' });
  const tip = h('p', { class: 'tip-line' }), sr = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
  const modeB = h('div', { class: 'segments cap mode', role: 'radiogroup', 'aria-label': 'What a tap does' }, ['Open', 'Mark'].map((n, i) => h('button', { class: 'segment', role: 'radio', onclick: () => { marking = !!i; hud(); } }, n)));
  stage.append(svg, h('div', { class: 'pills' }, left, scare, watch), tip, h('div', { class: 'bar' }, modeB, button('Hint', () => hint()), button('New pond', () => choose())), sr);
  const say = (t, show = true) => { if (show) tip.textContent = t; sr.textContent = t; };

  // ---- ponds ----
  function begin(s, n, d, back) {
    size = s; seed = n; day = d;
    pond = makePond(seed, size);
    open = new Set(back?.open || []); marks = new Set(back?.marks || []); scared = new Set(back?.scared || []);
    secs = back?.secs || 0; hinted = back?.hinted || false; taps = back?.taps || 0;
    over = ''; cur = -1; shown = null; marking = false;
    if (!back) openFrom(pond.pads, open, pond.start);
    ctx.clear();
    draw(); hud(); fit(); keep();
    tip.textContent = back ? '' : (ctx.load().wins || 0) < 2 ? 'A number counts the frogs next to it. Tap a pad you know is clear.' : '';
  }
  const fresh = (s = size) => begin(s, Math.floor(Math.random() * 1e9), null);
  const daily = () => begin('pond', daySeed() ^ 0x51ab, dayKey());
  const keep = () => ctx.save({ game: over ? null : { size, seed, day, open: [...open], marks: [...marks], scared: [...scared], secs, hinted, taps } });

  function draw() {
    const { pads } = pond, xy = p => [S * W3 * (p.q + p.r / 2), S * 1.5 * p.r];
    const xs = pads.map(p => xy(p)[0]), ys = pads.map(p => xy(p)[1]);
    const box = [Math.min(...xs) - S * .92, Math.min(...ys) - S, 0, 0];
    box[2] = Math.max(...xs) + S * .92 - box[0]; box[3] = Math.max(...ys) + S - box[1];
    svg.setAttribute('viewBox', box.join(' '));
    svg.dataset.w = box[2]; svg.dataset.h = box[3];
    svg.innerHTML = pads.map((p, i) => {
      const [x, y] = xy(p), turn = (p.q * 97 + p.r * 61 + i * 137) % 360, tone = Math.abs(p.q * 3 + p.r * 5 + i) % 3;
      const way = p.fly == null ? null : WAYS[p.fly], a = way ? Math.atan2(1.5 * way[1], W3 * (way[0] + way[1] / 2)) : 0;
      const dx = Math.cos(a), dy = Math.sin(a);
      const clue = p.frog ? '' : way
        ? `<g transform="translate(${dx * 12} ${dy * 12}) rotate(${a * 180 / Math.PI}) scale(1.15)">${flyArt}</g><text x="${-dx * 18}" y="${-dy * 17 + 12}">${p.count}</text>`
        : p.count ? `<text y="13" class="n">${p.count}</text>` : '';
      return `<g class="pad t${tone}" data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="hit" r="${S * .9}"/><circle class="ring" r="33"/><g class="clue">${clue}</g><g class="leaf"><g transform="rotate(${turn})"><path d="${leaf(41)}" class="shade" transform="rotate(${-turn}) translate(3 6) rotate(${turn})"/><path d="${leaf(41)}" class="green"/><path d="${VEINS}" class="vein"/></g></g>${FROG}<circle class="halo" r="43"/></g>`;
    }).join('');
    els = [...svg.children];
    els.forEach((_, i) => look(i));
  }
  function look(i) {
    const p = pond.pads[i], c = els[i].classList, all = sees(p);
    c.toggle('open', open.has(i)); c.toggle('mark', marks.has(i)); c.toggle('scared', scared.has(i));
    c.toggle('full', open.has(i) && all.filter(x => marks.has(x) || scared.has(x)).length === p.count);
    c.toggle('cur', i === cur);
    els[i].setAttribute('role', 'gridcell');
    els[i].setAttribute('aria-label', open.has(i) ? p.fly != null ? `${p.count} in a line` : `${p.count} next to it` : marks.has(i) || scared.has(i) ? 'Frog' : 'Pad');
  }
  const refresh = () => els.forEach((_, i) => look(i));
  function hud() {
    const n = pond.frogs - marks.size - scared.size;
    left.textContent = `${n} ${n === 1 ? 'frog' : 'frogs'} to find`;
    scare.textContent = `${scared.size} of ${LIVES} startled`;
    scare.classList.toggle('worry', scared.size === LIVES - 1);
    watch.textContent = time(secs);
    [...modeB.children].forEach((b, i) => { b.classList.toggle('on', marking === !!i); b.setAttribute('aria-checked', String(marking === !!i)); });
  }
  function point(list = [], why = []) {
    els.forEach((e, i) => { e.classList.toggle('glow', list.includes(i)); e.classList.toggle('why', why.includes(i)); });
  }
  const spot = i => { const r = els[i].getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.x + r.width / 2 - s.x, r.y + r.height / 2 - s.y]; };

  // ---- playing ----
  function tap(i) {
    if (over || ctx.up) return;
    point();
    if (open.has(i)) return ask(i);
    if (marking) return mark(i);
    if (marks.has(i) || scared.has(i)) return;
    taps++;
    if (pond.pads[i].frog) return startle(i);
    reveal(openFrom(pond.pads, open, i));
  }
  function reveal(list) {
    if (!list.length) return;
    list.forEach((i, k) => {
      marks.delete(i);
      if (k < 14) ctx.note(420 * 1.06 ** (k * 2 + pond.pads[i].count * 2), { at: k * .035, to: 640 * 1.06 ** (k * 2), len: .09, vol: .13 });
      ctx.later(() => { if (els[i]) { look(i); const [x, y] = spot(i); rings.push({ x, y, t: 0 }); } }, ctx.calm() ? 0 : k * 28);
    });
    ctx.later(refresh, 30 + list.length * 28);
    tip.textContent = '';
    if (open.size === pond.pads.length - pond.frogs) win();
    hud(); keep();
  }
  function mark(i) {
    if (over || open.has(i) || scared.has(i)) return;
    if (marks.has(i)) { marks.delete(i); ctx.note(300, { to: 220, len: .07, vol: .15 }); }
    else { marks.add(i); croak(1); }
    refresh(); hud(); keep();
  }
  const croak = v => { ctx.note(150, { to: 95, len: .09, vol: .2 * v, type: 'sawtooth' }); ctx.note(170, { at: .11, to: 100, len: .13, vol: .22 * v, type: 'sawtooth' }); };
  function startle(i) {
    scared.add(i);
    marks.delete(i);
    look(i);
    ctx.splash(.4, .3); ctx.note(200, { to: 620, len: .18, vol: .22, type: 'triangle' });
    const [x, y] = spot(i);
    for (let k = 0; k < 3; k++) ctx.later(() => rings.push({ x, y, t: 0, big: true }), k * 130);
    koi.forEach(f => { f.v = 190; });
    refresh(); hud(); keep();
    if (scared.size >= LIVES) return lose();
    say(scared.size === 1 ? 'You startled a frog. Two more and they’ll all be off.' : 'That’s two. One more and they’ll all be off.');
  }
  // Pressing a clue shows what it can see. If all its frogs are marked, it opens the rest.
  function ask(i) {
    const p = pond.pads[i], all = sees(p), known = all.filter(x => marks.has(x) || scared.has(x)).length, rest = all.filter(x => !open.has(x) && !marks.has(x) && !scared.has(x));
    if (rest.length && known === p.count) {
      const bad = rest.find(x => pond.pads[x].frog);
      taps++;
      if (bad != null) return startle(bad);
      const list = [];
      for (const x of rest) list.push(...openFrom(pond.pads, open, x));
      return reveal(list);
    }
    point(all.filter(x => !open.has(x)), [i]);
    shown = clock;
    if (p.fly != null) say(p.count === 1 ? 'One frog somewhere in this line, all the way to the bank.' : `${p.count || 'No'} frogs in this line, all the way to the bank.`);
  }
  function hint() {
    if (over || ctx.up) return;
    hinted = true;
    const wrong = [...marks].filter(i => !pond.pads[i].frog);
    if (wrong.length) { point(wrong.slice(0, 1)); return say('There’s no frog here. This mark is wrong.'); }
    const d = deduce(pond.pads, open, new Set([...marks, ...scared]), pond.frogs);
    if (!d) return;
    const list = d.safe.length ? d.safe : d.frogs, one = list.length === 1, what = d.safe.length ? one ? 'the glowing pad is clear' : 'the glowing pads are clear' : one ? 'there’s a frog under the glowing pad' : 'there’s a frog under every glowing pad';
    point(list, d.because);
    say(d.last ? `Count the frogs you have left: ${what}.` : d.pair ? `Look at these two clues together: ${what}.` : d.safe.length ? `This clue has all its frogs, so ${what}.` : `This clue needs every pad it has left, so ${what}.`);
  }
  function win() {
    over = 'won';
    const s = ctx.load(), best = { ...(s.best || {}) }, first = !best[size] || secs < best[size];
    if (!hinted && first) best[size] = Math.round(secs);
    ctx.save({ wins: (s.wins || 0) + 1, best });
    pond.pads.forEach((p, i) => { if (p.frog && !scared.has(i)) marks.add(i); });
    ctx.later(refresh, 400);
    [0, 3, 7, 10, 12].forEach((n, i) => ctx.later(() => { ctx.note(262 * 2 ** (n / 12), { len: .3, vol: .2, type: 'triangle' }); croak(.35); }, 300 + i * 110));
    if (!scared.size) ctx.award('quiet');
    if (size === 'lake') ctx.award('lake');
    if (size === 'puddle' && secs < 60) ctx.award('quick');
    if (day) { ctx.award('daily'); if (day === dayKey()) finishDaily('lilypads'); }
    svg.classList.add('won');
    const run = ctx.load().streak;
    say('Pond finished.', false);
    ctx.later(() => ctx.card({ title: day ? 'Today’s pond, done' : 'Every frog found', cls: 'low', body: h('p', null, `${time(secs)}, ${scared.size ? `${scared.size} startled` : 'and nobody woke up'}.`, !hinted && first && s.best?.[size] && ' Your best time yet.', day && run > 1 && ` ${run} days running.`),
      buttons: [{ label: 'Choose', value: 'choose' }, { label: `Another ${SIZES[size].name.toLowerCase()}`, value: 'new' }] }).then(v => { if (v === 'new') fresh(); else if (v) choose(); }), 1300);
  }
  function lose() {
    over = 'lost';
    keep();
    if (taps <= LIVES) ctx.award('loud');
    pond.pads.forEach((p, i) => { if (p.frog && !scared.has(i)) ctx.later(() => { scared.add(i); look(i); const [x, y] = spot(i); rings.push({ x, y, t: 0, big: true }); ctx.splash(.2, .12); }, 250 + Math.random() * 900); });
    say('Three frogs startled. The pond has emptied.', false);
    ctx.later(() => ctx.card({ title: 'They’ve all gone', cls: 'low', body: h('p', null, 'Three startled frogs is enough to empty a pond.'), buttons: [{ label: 'New pond', value: 'new' }, { label: 'Try this one again', value: 'again' }] })
      .then(v => { if (v === 'again') begin(size, seed, day); else if (v) choose(); }), 1700);
  }
  function choose() {
    const best = ctx.load().best || {};
    ctx.card({ title: 'Choose a pond', cls: 'over', body: h('div', { class: 'sizes' },
      h('button', { class: 'size day', onclick: daily }, h('b', null, 'Today’s pond'), h('small', null, dailyDone('lilypads') ? 'Done' : 'The same one for everybody')),
      Object.entries(SIZES).map(([k, s]) => h('button', { class: 'size', onclick: () => fresh(k) }, h('b', null, s.name), h('small', null, `${s.frogs} frogs${best[k] ? `, best ${time(best[k])}` : ''}`)))), buttons: [{ label: 'Back to this one' }] });
  }
  ctx.help = () => {
    const pic = art => { const s = h('span'); s.innerHTML = `<svg viewBox="-45 -45 90 90" class="how-pad"><circle r="44"/>${art}</svg>`; return s; };
    ctx.card({ title: 'How to play', cls: 'over', body: h('ul', { class: 'how' },
      h('li', null, pic('<text y="14">2</text>'), h('span', null, 'Two frogs are hiding under the pads that touch this one.')),
      h('li', null, pic(`<g transform="translate(12 0)">${flyArt}</g><text x="-18" y="13">1</text>`), h('span', null, 'A dragonfly looks one way. One frog is hiding in that line, all the way to the bank.')),
      h('li', null, pic(FROG), h('span', null, isPhone() ? 'Tap a pad to open it. Hold one to mark a frog.' : 'Click a pad to open it. Right-click to mark a frog.')),
      h('li', null, pic('<path d="M-16 0l11 12L18-14" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'), h('span', null, 'You never have to guess. If you’re stuck, Hint shows you what to look at.'))), buttons: [{ label: 'Got it' }] });
  };
  ctx.menus = () => [{ title: 'Pond', items: [{ label: 'New Puddle', action: () => fresh('puddle') }, { label: 'New Pond', action: () => fresh('pond') }, { label: 'New Lake', action: () => fresh('lake') }, { label: 'Today’s Pond', action: daily }, '-', { label: 'Hint', key: 'H', action: hint }, { label: 'Start This One Again', action: () => begin(size, seed, day) }] }];
  ctx.wake = a => { if (a.daily && !day) daily(); };

  // ---- hands ----
  let press = null;
  const padAt = e => { const p = e.target.closest?.('.pad'); return p ? +p.dataset.i : -1; };
  ctx.listen(svg, 'contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
  ctx.listen(stage, 'pointerdown', e => {
    if (e.target.closest('button, .game-shade')) return;
    const i = padAt(e), s = stage.getBoundingClientRect();
    if (cur >= 0) { cur = -1; refresh(); }
    if (i < 0) { rings.push({ x: e.clientX - s.x, y: e.clientY - s.y, t: 0, big: true }); ctx.splash(.2, .08); koi.forEach(f => { f.v = 150; }); point(); return; }
    if (e.button === 2) return mark(i);
    if (e.button) return;
    press = { i, x: e.clientX, y: e.clientY, id: e.pointerId };
    if (e.pointerType === 'touch') press.timer = ctx.later(() => { if (press?.i === i && !open.has(i)) { press = null; navigator.vibrate?.(12); mark(i); } }, 380);
  });
  ctx.listen(window, 'pointerup', e => {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    clearTimeout(p.timer);
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14) tap(p.i);
  });
  ctx.listen(window, 'pointercancel', () => { clearTimeout(press?.timer); press = null; });
  ctx.keys(e => {
    if (ctx.up) { if (e.key === 'Escape') ctx.clear(); return; }
    if (e.target.closest?.('.bar')) return;
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) {
      const at = p => [W3 * (p.q + p.r / 2), 1.5 * p.r], c = cur < 0 ? null : at(pond.pads[cur]);
      if (!c) cur = pond.start;
      else {
        const next = pond.pads.map((p, i) => { const [x, y] = at(p), a = (x - c[0]) * d[0] + (y - c[1]) * d[1], b = Math.abs((x - c[0]) * d[1]) + Math.abs((y - c[1]) * d[0]); return [a > .1 ? a + b * 2.2 : 1e9, i]; }).sort((a, b) => a[0] - b[0])[0];
        if (next[0] < 1e8) cur = next[1];
      }
      refresh(); sr.textContent = els[cur].getAttribute('aria-label');
      return true;
    }
    if ((e.key === 'Enter' || e.key === ' ') && cur >= 0) { const m = marking; marking = false; tap(cur); marking = m; return true; }
    if ((e.code === 'KeyM' || e.code === 'KeyF') && cur >= 0) { mark(cur); return true; }
    if (e.code === 'KeyH') { hint(); return true; }
  });

  // ---- water ----
  function fit() {
    if (!pond || !ctx.W) return;
    const top = ctx.top + 38, low = isPhone() ? 122 : 108, w = ctx.W - 12, hh = ctx.H - top - low, k = Math.min(w / svg.dataset.w, hh / svg.dataset.h, .92);
    Object.assign(svg.style, { width: svg.dataset.w * k + 'px', height: svg.dataset.h * k + 'px', left: (ctx.W - svg.dataset.w * k) / 2 + 'px', top: top + (hh - svg.dataset.h * k) / 2 + 'px' });
    tip.style.top = ctx.H - low + 4 + 'px';
    paint();
  }
  function paint() {
    const { W, H } = ctx, dark = theme() === 'dark', bg = g.createRadialGradient(W * .4, H * .3, 0, W * .5, H * .5, Math.max(W, H) * .8);
    (dark ? ['#12505f', '#0a3145', '#051a2b'] : ['#57c9b8', '#1f9c9c', '#0f6f80']).forEach((c, i) => bg.addColorStop(i / 2, c));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const f of koi) {
      const x = f.x * W, y = f.y * H, n = 9, L = 58;
      g.save(); g.translate(x, y); g.rotate(f.a); g.globalAlpha = dark ? .34 : .42;
      g.fillStyle = f.hue; g.beginPath();
      const side = s => { for (let k = 0; k <= n; k++) { const u = s > 0 ? k / n : 1 - k / n, wag = Math.sin(clock * (3 + f.v / 30) - u * 3.4 + f.t) * 9 * u * u, w = 10 * Math.sin(Math.PI * Math.min(1, .16 + u * .84)) ** .7 * (1 - u * .35); g.lineTo(L * (.5 - u), wag + w * s); } };
      side(1); side(-1); g.fill();
      const wag = Math.sin(clock * (3 + f.v / 30) - 3.4 + f.t) * 9;
      g.beginPath(); g.moveTo(-L * .42, wag); g.quadraticCurveTo(-L * .72, wag * 1.5 - 13, -L * .8, wag * 2 - 11); g.quadraticCurveTo(-L * .62, wag * 1.5, -L * .8, wag * 2 + 11); g.quadraticCurveTo(-L * .7, wag * 1.5 + 12, -L * .42, wag); g.fill();
      g.beginPath(); g.ellipse(L * .16, 11, 9, 4, .6, 0, 7); g.ellipse(L * .16, -11, 9, 4, -.6, 0, 7); g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
    // Glints of light on the surface.
    for (let k = 0; k < 16; k++) { const x = (k * 97.3 + Math.sin(clock * .2 + k) * 14) % W, y = (k * 61.7 + 40) % H, a = .5 + .5 * Math.sin(clock * .9 + k * 2.1); g.fillStyle = `rgba(255,255,255,${.2 * a})`; g.beginPath(); g.ellipse(x, y, 16, 2.2, -.15, 0, 7); g.fill(); }
    for (const r of rings) { g.strokeStyle = `rgba(255,255,255,${(1 - r.t) * .6})`; g.lineWidth = 2 * (1 - r.t) + .5; g.beginPath(); g.ellipse(r.x, r.y, 10 + r.t * (r.big ? 110 : 42), 10 + r.t * (r.big ? 100 : 38), 0, 0, 7); g.stroke(); }
  }
  let beat = 0;
  ctx.frames(dt => {
    if (!ctx.calm()) {
      clock += dt;
      for (const f of koi) {
        f.v += (26 - f.v) * dt * .9;
        const out = f.x < -.02 || f.x > 1.02 || f.y < .02 || f.y > .98, home = Math.atan2(.5 - f.y, .5 - f.x), turn = Math.atan2(Math.sin(home - f.a), Math.cos(home - f.a));
        f.a += (out ? turn * 1.4 : Math.sin(clock * .4 + f.t) * .35) * dt;
        f.x += Math.cos(f.a) * f.v * dt / ctx.W; f.y += Math.sin(f.a) * f.v * dt / ctx.H;
      }
      rings = rings.filter(r => (r.t += dt * 1.1) < 1);
    } else { clock += dt; rings = []; }
    if (shown != null && clock - shown > 2.600) { shown = null; point(); }
    if (!over && !ctx.up && ctx.win.el.classList.contains('active')) { secs += dt; if ((beat += dt) > .25) { beat = 0; watch.textContent = time(secs); } }
    paint();
  });
  ctx.off(() => { if (!over) keep(); });

  const s = ctx.load();
  if (ctx.args.daily && !(s.game?.day === dayKey())) daily();
  else if (s.game && SIZES[s.game.size]) begin(s.game.size, s.game.seed, s.game.day, s.game);
  else fresh(s.wins ? 'pond' : 'puddle');
  if (!s.wins && !s.met) { ctx.save({ met: true }); ctx.help(); }
  Object.assign(ctx, { begin, state: () => ({ pond, open: [...open], marks: [...marks], scared: [...scared], over, secs, day, size }) });
}
