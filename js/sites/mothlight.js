// Moth & Lantern, a tea room for moths. Art Nouveau: long curling stems, and nothing straight.
import { about } from './kit.js';
import { W, is } from '../story/index.js';
import { scrap } from '../story/scrap.js';
import { findMoon } from '../story/moon.js';

export const fonts = ['400 16px Federo', '400 16px Newsreader'];
const wing = (a, b, spot, line) => `<path d="M2 2C14-46 66-74 96-52C108-42 98-8 72 6C48 18 18 16 2 8z" fill="${a}"/><path d="M2 8C30 12 62 18 64 44C66 66 44 78 28 66C14 56 4 32 2 14z" fill="${b}"/><g fill="none" stroke="${line}" stroke-width="1.6" stroke-linecap="round"><path d="M8 0C28-26 62-44 92-46M8 2C32-12 66-22 94-26M8 4C32 2 56 0 80-4M8 14C24 26 40 42 42 66M6 14C22 20 46 32 60 48"/></g><circle cx="64" cy="-28" r="10" fill="${spot}"/><circle cx="64" cy="-28" r="4.5" fill="${line}"/><circle cx="42" cy="42" r="7" fill="${spot}"/><circle cx="42" cy="42" r="3" fill="${line}"/>`;
const half = '<path d="M2-20C8-44 22-58 40-62M8-38l9 1M14-47l9 3M21-54l8 4M5-28l8 2" fill="none" stroke="#3b2340" stroke-width="2" stroke-linecap="round"/>';
const moth = (a = '#d9b06a', b = '#b57f45', spot = '#f6e7bd', line = '#3b2340') => `<svg class="moth" viewBox="-108 -80 216 160" aria-hidden="true"><g class="r">${wing(a, b, spot, line)}</g><g class="l"><g transform="scale(-1 1)">${wing(a, b, spot, line)}</g></g>${half}<g transform="scale(-1 1)">${half}</g><path d="M0-24C8-24 9-10 8 4C7 26 4 44 0 52C-4 44-7 26-8 4C-9-10-8-24 0-24z" fill="#efd9a8" stroke="${line}" stroke-width="2"/><path d="M-7 8Q0 13 7 8M-6 20Q0 25 6 20M-4 32Q0 36 4 32" fill="none" stroke="${line}" stroke-width="2"/></svg>`;
// One side of the border: a stem that whips back on itself, with leaves and lantern flowers. It is mirrored for the other side.
const stem = `<g fill="none" stroke-linecap="round"><path d="M0 700C60 700 190 690 236 610C286 520 196 440 214 330C228 240 292 190 280 96C272 30 206 8 176 46C152 78 180 116 208 102C228 92 222 66 206 68" stroke="#7f8b4a" stroke-width="9"/><path d="M0 716C90 716 220 712 262 620C304 526 222 440 236 336C248 254 306 210 296 112" stroke="#b9a75a" stroke-width="4"/><path d="M218 330C170 300 150 250 172 206C184 182 212 190 206 212C202 226 188 224 188 214M234 612C190 588 150 590 122 620C104 640 120 662 138 652C150 645 146 630 136 632" stroke="#7f8b4a" stroke-width="5"/></g>
  <g fill="#6d7a3d"><path d="M214 440C176 432 150 456 138 496C178 500 210 480 214 440z"/><path d="M244 520C286 500 296 460 286 420C254 440 236 474 244 520z"/><path d="M232 262C262 250 292 262 306 292C276 302 246 294 232 262z"/><path d="M150 690C120 664 84 664 52 684C82 704 118 710 150 690z"/></g><g fill="none" stroke="#c3c98a" stroke-width="1.6"><path d="M214 440Q180 462 142 494M244 520Q270 474 285 424M232 262Q266 272 302 290M150 690Q104 682 58 684"/></g>
  <g class="bloom"><path d="M172 206C140 200 112 214 104 240C122 236 132 244 134 260C158 252 174 232 172 206z" fill="#e9a23b"/><path d="M172 206C146 214 126 226 112 238M172 206C160 224 148 238 138 252" fill="none" stroke="#8a3f2a" stroke-width="2"/></g>`;
const MENU = [['Warm jumper, aged in a drawer', 'Lambswool, two winters. Served whole.'], ['Soup of the lamp', 'Light, mostly.'], ['Cardigan for two', 'Please say which sleeve is yours.'], ['House dust', 'From our own shelf.'], ['A very small scarf', 'For the caterpillar. Colouring-in included.'], ['Tea, in a thimble', 'You land in it. We fetch you out.'], ['The moon', 'We have been trying to get hold of one.']];
const REPLY = ['On its way. He is flying in circles.', 'Lovely choice. Please stop hitting the window.', 'Coming. The waiter has seen a candle.', 'We will bring it as soon as the light is off.', 'Yes. Yes. Sorry, what? I was looking at the lamp.'];
const NOTE = about('Of the decoration', `<p>About this design: Art Nouveau, from around 1890 to 1910. Think of Alphonse Mucha’s posters and the entrances to the Paris Metro.</p><p>It takes its lines from plants, so stems, wings and borders grow into one another and curl back at the end, in what is called a whiplash curve. A circle frames the main figure like a halo. The colours are muted, like old glass and olive leaves, and the letters are drawn to match the stems.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.title('Moth & Lantern');
  const h = new Date().getHours();
  let night = h >= 18 || h < 6, bill = 0;
  ctx.html(`<div class="flock" aria-hidden="true"></div><header><svg class="frame" viewBox="-320 0 640 740" aria-hidden="true"><defs><radialGradient id="glow"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f3c560"/><stop offset="1" stop-color="#d98f35"/></radialGradient></defs><circle class="halo2" cx="0" cy="250" r="206"/><circle class="halo" cx="0" cy="250" r="178" fill="url(#glow)"/><circle cx="0" cy="250" r="190" fill="none" stroke="#7f8b4a" stroke-width="5"/><g fill="none" stroke="#8a3f2a" stroke-width="2" opacity=".5">${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(c * 100).toFixed(1)} ${(250 + s * 100).toFixed(1)}Q${(c * 140 - s * 14).toFixed(1)} ${(250 + s * 140 + c * 14).toFixed(1)} ${(c * 176).toFixed(1)} ${(250 + s * 176).toFixed(1)}"/>`; }).join('')}</g>${stem}<g transform="scale(-1 1)">${stem}</g></svg><div class="big">${moth()}</div><div class="name"><h1>Moth <i>&amp;</i> Lantern</h1><p>A tea room for moths</p></div></header>
  <main><section class="shut"><h2>Closed until dusk</h2><p>It is daytime. Our guests are asleep in the curtains and must not be shaken.</p><button class="draw">Draw the curtains</button></section>
  <section class="card"><h2>This evening</h2><ul>${MENU.map(([n, d], i) => `<li><button data-i="${i}"><b>${n}</b><span>${d}</span></button></li>`).join('')}</ul><p class="say" aria-live="polite">Tap a dish to order it.</p><div class="till"></div></section>
  <section class="rules"><h2>House rules</h2><p>One moth to a lamp. No eating the curtains, the left one used to be longer. Butterflies are welcome, but will find it dark.</p><button class="dawn">Open the curtains</button></section></main><footer>${NOTE}</footer>`);
  const flock = ctx.$('.flock'), kinds = [['#c9a46a', '#9c7444'], ['#a8ac7c', '#7f8b4a'], ['#d8c9a6', '#b39f78'], ['#b9838a', '#8c5667']];
  const moths = Array.from({ length: ctx.phone ? 6 : 9 }, (_, i) => { const d = document.createElement('div'); d.innerHTML = moth(...kinds[i % 4]); flock.append(d); d.style.setProperty('--f', (.16 + i % 3 * .05) + 's'); return { d, x: 60 + i * 90, y: 200 + i % 3 * 90, vx: 0, vy: 0, a: i * 1.7, s: .7 + i % 3 * .22, far: 46 + i * 15 }; });
  let light = null;
  const lamp = () => { const b = ctx.$('.halo').getBoundingClientRect(), p = ctx.page.getBoundingClientRect(), k = p.width / ctx.page.offsetWidth || 1; return { x: (b.left + b.width / 2 - p.left) / k, y: (b.top + b.height / 2 - p.top) / k, r: 2.1 }; };
  const follow = e => { const p = ctx.page.getBoundingClientRect(), k = p.width / ctx.page.offsetWidth || 1; light = { x: (e.clientX - p.left) / k, y: (e.clientY - p.top) / k, r: 1, t: performance.now() }; };
  ctx.page.addEventListener('pointermove', follow); ctx.page.addEventListener('pointerdown', follow);
  const place = m => { m.d.style.transform = `translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) rotate(${(Math.atan2(m.vy, m.vx) * 57.3 + 90).toFixed(0)}deg) scale(${m.s})`; };
  function settle() { ctx.page.classList.toggle('night', night); const l = lamp(); const size = ctx.$('.frame').clientWidth; moths.forEach((m, i) => { const [ax, ay] = [[-.38, -.2], [.41, .12], [-.36, .3]][i % 3]; m.x = l.x + ax * size; m.y = l.y + ay * size; place(m); }); }
  let was = 0;
  if (!ctx.calm) ctx.frames(t => {
    const dt = Math.min(.05, (t - was) / 1000 || .016); was = t;
    if (!night) return;
    // They circle whatever is brightest: the pointer while it moves, and the lantern otherwise.
    const to = light && performance.now() - light.t < 4000 ? light : lamp();
    for (const m of moths) {
      m.a += dt * (1.1 + m.s) * (m.far > 110 ? -1 : 1);
      const gx = to.x + Math.cos(m.a) * m.far * to.r + Math.sin(t / 310 + m.far) * 20, gy = to.y + Math.sin(m.a * 1.3) * m.far * .8 * to.r + Math.cos(t / 270 + m.far) * 20;
      m.vx += (gx - m.x) * dt * 7 - m.vx * dt * 3; m.vy += (gy - m.y) * dt * 7 - m.vy * dt * 3;
      m.x += m.vx * dt; m.y += m.vy * dt; place(m);
    }
  });
  ctx.$('.draw').addEventListener('click', () => { night = true; ctx.play('minimize'); settle(); ctx.view.scrollTo({ top: 0, behavior: ctx.calm ? 'auto' : 'smooth' }); });
  ctx.$('.dawn').addEventListener('click', () => { night = false; ctx.play('minimize'); settle(); ctx.view.scrollTo({ top: 0 }); });
  // Puts a moon where the lantern was.
  const hang = src => {
    const box = ctx.$('.halo'), NS = 'http://www.w3.org/2000/svg', img = document.createElementNS(NS, 'image');
    ctx.$('.moon')?.remove();
    for (const [k, v] of Object.entries({ class: 'moon', href: src, x: -178, y: 72, width: 356, height: 356 })) img.setAttribute(k, v);
    box.after(img);
  };
  async function moon() {
    if (ctx.load('moon', '')) return void (ctx.$('.say').textContent = W.moth.again);
    if (is('c')) return void (ctx.$('.say').textContent = W.moth.again);
    ctx.$('.say').textContent = W.moth.ask;
    const got = await findMoon(), mine = ++looked;
    ctx.later(got.say === W.moth.none ? 2600 : 1500, () => {
      if (mine !== looked) return;
      ctx.$('.say').textContent = got.say;
      if (!got.moon) return;
      ctx.save('moon', got.moon); hang(got.moon); ctx.play('glass');
      ctx.view.scrollTo({ top: 0, behavior: ctx.calm ? 'auto' : 'smooth' });
      ctx.later(ctx.calm ? 600 : 3200, pay);
    });
  }
  let looked = 0;
  const pay = () => { if (ctx.$('.scrap')) return; const el = scrap(ctx, 'c', ctx.$('.till'), W.moth.keep); el?.scrollIntoView({ block: 'center', behavior: ctx.calm ? 'auto' : 'smooth' }); };
  if (ctx.load('moon', '')) { hang(ctx.load('moon', '')); if (!is('c')) scrap(ctx, 'c', ctx.$('.till'), W.moth.keep); }
  ctx.$$('[data-i]').forEach(b => b.addEventListener('click', () => {
    if (+b.dataset.i === 6) { ctx.play('glass'); return moon(); }
    looked++;
    bill++; ctx.play('glass');
    ctx.$('.say').textContent = bill % 6 === 0 ? 'That is a great deal for somebody your size.' : REPLY[(bill + +b.dataset.i) % REPLY.length];
  }));
  settle();
}
