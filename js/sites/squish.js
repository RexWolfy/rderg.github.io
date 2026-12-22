// Squish, a pet shop. Claymorphism: everything is made of soft, fat, slightly shiny clay.
import { esc, about, pick } from './kit.js';

export const fonts = ['400 16px Fredoka', '600 16px Fredoka'];
const COLORS = { peach: ['#ffb59e', '#ff8f73'], mint: ['#a6ecc9', '#6fd0a2'], lilac: ['#cdb8ff', '#a488f0'], butter: ['#ffe08a', '#f7bf4a'], sky: ['#a8dcff', '#6cb7f2'] };
const KINDS = {
  bun: ['Bun', 'Two ears. Hears everything. Repeats nothing.'],
  bap: ['Bap', 'Round all the way round. Once rolled to France.'],
  nub: ['Nub', 'Has one horn and no idea why.'],
};
const NAMES = ['Dumpling', 'Mr. Soft', 'Pudge', 'Gravy', 'Little Steve', 'Biscuit', 'Moss', 'Beans'];

const ears = { bun: '<i class="ear l"></i><i class="ear r"></i>', bap: '<i class="nubbin l"></i><i class="nubbin r"></i>', nub: '<i class="horn"></i>' };
const squish = (kind, color, cls = '') => `<div class="squish ${cls} is-${kind}" style="--a:${COLORS[color][0]};--b:${COLORS[color][1]}">${ears[kind]}<div class="body"><i class="eye l"></i><i class="eye r"></i><i class="cheek l"></i><i class="cheek r"></i><i class="mouth"></i></div><i class="foot l"></i><i class="foot r"></i></div>`;
const NOTE = about('made of clay', `<p><b>About this design.</b> Claymorphism, a young style from the 2020s that borrows from plasticine and stop-motion films. Shapes are fat and round, as if someone rolled them in their hands.</p><p>Each piece has two inner shadows, a light one at the top left and a coloured one at the bottom right, and a wide soft shadow beneath. That is what makes it look thick enough to squeeze. The colours are pastel, nothing has a sharp corner, and everything bounces when you press it.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  const pet = ctx.load('pet', null);
  pet ? room(ctx, pet) : shop(ctx);
}

function shop(ctx) {
  ctx.title('Squish');
  let kind = 'bun', color = 'peach';
  ctx.html(`<header><b class="logo">squish</b></header>
  <main class="shop"><section class="hero"><h1>It is small, it is soft, and it picked you.</h1><p>Adopt a squish. They don’t bite. They don’t have anything to bite with.</p></section>
  <section class="stand blob"><div class="show"></div></section>
  <section class="make blob"><h2>Which one?</h2><div class="kinds">${Object.entries(KINDS).map(([k, [n]]) => `<button data-kind="${k}">${n}</button>`).join('')}</div><p class="said"></p>
    <h2>What colour?</h2><div class="colors">${Object.entries(COLORS).map(([k, [, b]]) => `<button data-color="${k}" aria-label="${k}" style="--b:${b}"></button>`).join('')}</div>
    <h2><label for="name">What’s it called?</label></h2><form class="naming"><input id="name" maxlength="16" autocomplete="off" value="${pick(NAMES)}"><button class="yes">Take it home</button></form></section></main>
  <section class="facts"><article class="blob f1"><h3>What do they eat?</h3><p>Soup. Praise. The corner of a towel, once.</p></article><article class="blob f2"><h3>Can they get ill?</h3><p>No. They can only get dramatic.</p></article><article class="blob f3"><h3>Do they grow?</h3><p>We measured one for a year and it asked us to stop.</p></article></section><footer>${NOTE}</footer>`);
  const draw = () => {
    ctx.$('.show').innerHTML = squish(kind, color, 'arrive');
    ctx.$('.said').textContent = KINDS[kind][1];
    ctx.$$('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
    ctx.$$('[data-color]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === color)));
  };
  ctx.$$('[data-kind]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; ctx.play('drip'); draw(); }));
  ctx.$$('[data-color]').forEach(b => b.addEventListener('click', () => { color = b.dataset.color; ctx.play('drip'); draw(); }));
  ctx.$('.naming').addEventListener('submit', e => {
    e.preventDefault();
    ctx.save('pet', { kind, color, name: ctx.$('#name').value.trim() || pick(NAMES), born: Date.now(), seen: Date.now(), soup: 60, joy: 70, clean: 80 });
    ctx.play('glass');
    ctx.view.scrollTop = 0;
    room(ctx, ctx.load('pet'));
  });
  draw();
  watch(ctx);
}

// Eyes follow the pointer.
function watch(ctx) {
  ctx.page.addEventListener('pointermove', e => ctx.$$('.squish').forEach(s => {
    const r = s.getBoundingClientRect(), dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
    s.style.setProperty('--x', (dx / d * k).toFixed(2)); s.style.setProperty('--y', (dy / d * k).toFixed(2));
  }));
}

function room(ctx, pet) {
  ctx.title(pet.name + ' at Squish');
  const gone = (Date.now() - pet.seen) / 36e5;
  for (const [k, n] of [['soup', 5], ['joy', 4], ['clean', 3]]) pet[k] = Math.max(8, pet[k] - gone * n);
  const days = Math.floor((Date.now() - pet.born) / 864e5);
  ctx.html(`<header><b class="logo">squish</b><button class="away">Send home</button></header>
  <main class="room"><div class="stand blob"><div class="hearts" aria-hidden="true"></div><button class="poke" aria-label="Squeeze ${esc(pet.name)}">${squish(pet.kind, pet.color, 'big arrive')}</button><div class="bowl" hidden></div></div>
  <section class="care blob"><h1>${esc(pet.name)}</h1><p class="says" aria-live="polite"></p>
    ${[['soup', 'Soup'], ['joy', 'Joy'], ['clean', 'Shine']].map(([k, n]) => `<div class="bar"><span>${n}</span><div role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" data-bar="${k}"><i></i></div></div>`).join('')}
    <div class="acts"><button data-do="soup">Give soup</button><button data-do="joy">Tell it a secret</button><button data-do="clean">Polish</button></div><small>${days < 1 ? 'Yours since today' : days === 1 ? 'Yours for 1 day' : `Yours for ${days} days`}</small></section></main><footer>${NOTE}</footer>`);
  const LINES = {
    soup: ['It drank the soup and then the bowl.', 'Leek and potato. It nods slowly.', 'It would like you to know there was a fly. It was delicious.', 'It is now slightly larger. Temporarily.'],
    joy: ['It gasps, then promises not to tell.', 'It already knew.', 'It laughs so hard it changes shape.', 'It tells you one back. It is mostly about soup.'],
    clean: ['You can see your face in it. It can see its face in yours.', 'It squeaks when it turns now.', 'So shiny. Unbearable, really.', 'It has never looked rounder.'],
    poke: ['Boing.', 'It goes in, then it comes out again.', 'It liked that.', 'Pffft.', 'It has forgotten what it was thinking.'],
    low: ['It sighs like a tiny opera.', 'It is lying down in a meaningful way.', 'It has written a poem about soup. It is a sad poem.'],
    ok: ['It is pleased to see you.', 'It has been standing here thinking about you.', 'It waves with its whole body.'],
  };
  const says = k => { ctx.$('.says').textContent = pick(LINES[k]); };
  const save = () => { pet.seen = Date.now(); ctx.save('pet', pet); };
  const bars = () => ctx.$$('[data-bar]').forEach(b => { const v = Math.round(pet[b.dataset.bar]); b.firstChild.style.width = v + '%'; b.setAttribute('aria-valuenow', v); });
  const mood = () => { const s = ctx.$('.squish'); s.classList.toggle('sad', Math.min(pet.soup, pet.joy, pet.clean) < 25); };
  const act = (cls, ms = 700) => { const s = ctx.$('.squish'); s.classList.remove('arrive', 'boing', 'yum', 'spin'); void s.offsetWidth; s.classList.add(cls); ctx.later(ms, () => s.classList.remove(cls)); };
  const love = n => { for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.left = 30 + Math.random() * 40 + '%'; e.style.animationDelay = i * .09 + 's'; ctx.$('.hearts').append(e); ctx.later(1700, () => e.remove()); } };
  ctx.$('.poke').addEventListener('click', () => { act('boing'); ctx.play('drip'); pet.joy = Math.min(100, pet.joy + 1.5); says('poke'); bars(); mood(); save(); });
  ctx.$$('[data-do]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.do;
    if (pet[k] > 97) { ctx.$('.says').textContent = { soup: 'It is full to the ears.', joy: 'Any more joy and it will float off.', clean: 'If you polish it again it will be a lens.' }[k]; act('boing'); return; }
    pet[k] = Math.min(100, pet[k] + 16);
    if (k === 'soup') { const bowl = ctx.$('.bowl'); bowl.hidden = false; ctx.later(900, () => { bowl.hidden = true; }); }
    act(k === 'clean' ? 'spin' : k === 'soup' ? 'yum' : 'boing', 900);
    ctx.play(k === 'clean' ? 'glass' : 'pluck');
    love(k === 'joy' ? 6 : 3); says(k); bars(); mood(); save();
  }));
  let sure = false;
  ctx.$('.away').addEventListener('click', e => {
    if (!sure) { sure = true; e.target.textContent = 'Really? It heard that'; ctx.later(3500, () => { sure = false; e.target.textContent = 'Send home'; }); return; }
    ctx.save('pet', null);
    shop(ctx);
  });
  bars(); mood(); says(Math.min(pet.soup, pet.joy, pet.clean) < 25 ? 'low' : 'ok'); save();
  watch(ctx);
}
