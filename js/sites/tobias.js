// Tobias's homepage. The GeoCities look: everything he likes, all at once.
import { esc, about } from './kit.js';
import { emit } from '../core/util.js';
import { W, is, essay as whole } from '../story/index.js';

export const fonts = ['400 16px "Comic Neue"', '700 16px "Comic Neue"'];
const ham = (hat = '', extra = '') => `<svg class="ham" viewBox="0 0 120 96" aria-hidden="true"><g stroke="#5a2d0c" stroke-width="3" stroke-linejoin="round"><circle cx="32" cy="26" r="11" fill="#e79a4c"/><circle cx="88" cy="26" r="11" fill="#e79a4c"/><circle cx="32" cy="26" r="5" fill="#ffb9c4" stroke="none"/><circle cx="88" cy="26" r="5" fill="#ffb9c4" stroke="none"/><path d="M60 14c32 0 47 24 47 46S88 90 60 90 13 82 13 60s15-46 47-46z" fill="#f0a95c"/><path d="M60 50c22 0 35 9 35 22S80 88 60 88 25 85 25 72s13-22 35-22z" fill="#fff6e6" stroke="none"/></g><circle cx="41" cy="44" r="5.500" fill="#201008"/><circle cx="79" cy="44" r="5.500" fill="#201008"/><circle cx="43" cy="42" r="2" fill="#fff"/><circle cx="81" cy="42" r="2" fill="#fff"/><path d="M55 54h10l-5 6zM60 60v4q-6 6-11 1M60 64q6 6 11 1" fill="#ff7d92" stroke="#5a2d0c" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M57 67h6v6h-6z" fill="#fff" stroke="#5a2d0c" stroke-width="1.500"/>${hat}${extra}</svg>`.replaceAll('.500', '.5');
const HAT = '<path d="M44 16L60-6l16 22q-16 6-32 0z" fill="#ff2ea6" stroke="#5a2d0c" stroke-width="3"/><circle cx="60" cy="-6" r="5" fill="#ffe600"/>';
const WORKS = `<div class="works"><svg viewBox="0 0 60 54" width="52" aria-hidden="true"><path d="M30 3L57 50H3z" fill="#ffd800" stroke="#000" stroke-width="4" stroke-linejoin="round"/><path d="M30 18v16M30 41v.1" stroke="#000" stroke-width="6" stroke-linecap="round"/></svg><b>UNDER CONSTRUCTION</b></div>`;
const NOTE = about('best viewed in Paddle at 800x600!!', `<p>About this design: the personal homepages of the late 1990s, as found on GeoCities.</p><p>Nobody was a designer and nothing matched, and that was the point. The background is a small picture repeated for ever. Text is centred, bright and in Comic Sans (this is Comic Neue, its tidier cousin). Tables hold the page together, everything that can move does, and there is a counter, a guestbook and a web ring because visitors were rare and welcome.</p>`);
const wrap = (inner, back = true) => `<div class="box">${inner}${back ? '<p class="mid"><a href="/">&lt;-- back to my homepage</a></p>' : ''}</div>`;
// A cheerful tune for the music button. Each letter is a note; a dot is a rest.
const SCALE = { c: 261.6, d: 293.7, e: 329.6, f: 349.2, g: 392, a: 440, b: 493.9, C: 523.3, D: 587.3, E: 659.3, '.': 0 };
const SONG = 'c.e.g.C.a.g.e.c.d.f.a.D.C.a.g...e.g.C.E.D.C.a.g.f.a.g.e.d.b.c...'.split('').map((k, i) => [SCALE[k], i * .115, .19, 1]).filter(n => n[0]).concat('cgcgfcfcegegfgcg'.split('').map((k, i) => [SCALE[k] / 2, i * .46, .3, .8]));

export default function (ctx) {
  const page = { '/': home, '/disk2': disk2, '/essay': essay, '/links': links }[ctx.path];
  page ? page(ctx) : ctx.missing();
}

const SIGNED = [['rderg', 'nice page. the hamster is good. sorry again about the essay'], ['mum', 'Very good Tobias. Tea is at six.'], ['xX_moth_fan_Xx', 'love the lamp in the corner of your photo'], ['A Brick', '...']];
function home(ctx) {
  ctx.title('~*~ TOBIAS’S HOMEPAGE ~*~');
  const seen = ctx.load('seen', 0) + 1;
  ctx.save('seen', seen);
  ctx.html(wrap(`<div class="tick"><p>*** WELCOME TO MY HOMEPAGE!!! *** you are now on the INTERNET *** please sign the guestbook *** if you see a hamster in your house he is mine *** NEW: the hamster has a hat ***</p></div>
  <h1>${[...'Tobias’s Homepage'].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</h1>
  <p class="mid">${ham(HAT)}</p>
  <p class="mid big">Hi!!! My name is Tobias and this is my page!</p>
  <table><tbody><tr><td class="menu"><h2>MENU</h2><a href="/disk2">Shrine to Disk 2</a><a href="/essay">My essay</a><a href="/links">COOL LINKS</a><a href="#book">Guestbook</a><button class="midi">Play music</button></td>
  <td class="me"><h2>about me</h2><p>I like: hamsters, the lake, computers, soup</p><p>I dislike: when the Trash deletes your essay <b>FOREVER</b> and rderg says “it is working as designed”</p><p>My computer is a <b>rdergOS</b> one. The windows are see-through now. I walked into one.</p><p>My favourite website is this one.</p></td></tr></tbody></table>
  ${WORKS}<p class="mid small">(this bit has been under construction since I started it)</p>
  <div class="count"><p>You are visitor number</p><b>${[...String(41 + seen).padStart(6, '0')].map(d => `<i>${d}</i>`).join('')}</b><p class="small">(${seen} of them ${seen === 1 ? 'was' : 'were'} you)</p></div>
  <section class="book" id="book"><h2>~ guestbook ~</h2><ul></ul><form><label>name <input name="who" maxlength="24" required autocomplete="off"></label><label>say something nice <input name="say" maxlength="90" required autocomplete="off"></label><button>SIGN IT!!!</button></form></section>
  <div class="ring"><p>This site is part of the <b>RING OF THE POND</b></p><p><a href="//mothlight.pond/">&lt;&lt; prev</a> <a href="#" class="lucky">random</a> <a href="//leftsocks.pond/">next &gt;&gt;</a></p></div>
  ${NOTE}`, false) + `<div class="cursor" aria-hidden="true"></div>`);
  const book = () => { ctx.$('.book ul').innerHTML = [...SIGNED, ...(is('met') ? [W.tobias.w, W.tobias.reply] : []), ...(is('done') ? [W.tobias.wNow] : []), ...ctx.load('book', [])].reverse().map(([w, s]) => `<li><b>${esc(w)}</b> says: ${esc(s)}</li>`).join(''); };
  book();
  ctx.$('form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.elements;
    if (!f.who.value.trim() || !f.say.value.trim()) return;
    ctx.save('book', [...ctx.load('book', []), [f.who.value.trim(), f.say.value.trim()]].slice(-40));
    e.target.innerHTML = '<p class="mid big">THANK YOU!!! you are my friend now</p>';
    ctx.play('glass'); book();
  });
  ctx.$('.lucky').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); ctx.go('//' + ['squish', 'brick', 'pondfax', 'thumbgym', 'indoors', 'gravel', 'damptowels', 'lwr'][Math.floor(Math.random() * 8)] + '.pond/'); });
  let stop = null;
  const midi = ctx.$('.midi');
  midi.addEventListener('click', () => {
    if (stop) { stop(); stop = null; midi.textContent = 'Play music'; return; }
    const run = stop = ctx.tune(SONG, { type: 'triangle', vol: .16 });
    midi.textContent = 'STOP music';
    ctx.later(7600, () => { if (stop === run) { stop = null; midi.textContent = 'Play it AGAIN'; } });
  });
  // Stars that follow the pointer.
  if (!ctx.calm && !ctx.phone) {
    let last = 0;
    ctx.page.addEventListener('pointermove', e => {
      if (e.timeStamp - last < 45) return;
      last = e.timeStamp;
      const r = ctx.page.getBoundingClientRect(), k = r.width / ctx.page.offsetWidth || 1, s = document.createElement('i');
      s.style.cssText = `left:${(e.clientX - r.left) / k}px;top:${(e.clientY - r.top) / k}px;--c:${['#ff2ea6', '#ffe600', '#00f0ff', '#7dff3a'][Math.floor(Math.random() * 4)]}`;
      ctx.$('.cursor').append(s); ctx.later(700, () => s.remove());
    });
  }
  if (ctx.popups && !ctx.load('won', false)) ctx.later(6000, () => {
    const p = document.createElement('div');
    p.className = 'pop';
    p.innerHTML = `<div class="top"><b>CONGRATULATIONS!!!</b><button aria-label="Close">X</button></div><div class="in"><p class="big">You are the 1st visitor to see this box!</p><p>You have won: <b>this box</b></p><button class="claim">CLAIM IT</button></div>`;
    ctx.page.append(p); ctx.play('honk');
    p.querySelector('.top button').addEventListener('click', () => { ctx.save('won', true); p.remove(); });
    p.querySelector('.claim').addEventListener('click', e => { ctx.save('won', true); e.target.replaceWith('It is yours. You can close it now.'); });
  });
}
function disk2(ctx) {
  ctx.title('SHRINE TO DISK 2');
  let n = ctx.load('seeds', 0);
  ctx.html(wrap(`<h1 class="plain">Shrine to Disk 2</h1><p class="mid big">the best hamster</p><div class="stage"><button class="feed" aria-label="Give Disk 2 a seed">${ham(HAT)}</button><p class="bub" aria-live="polite">click him to give him a seed</p></div>
  <table class="facts"><tbody><tr><th>Name</th><td>Disk 2</td></tr><tr><th>Why</th><td>Disk 1 was a goldfish</td></tr><tr><th>Weight</th><td>1 bun</td></tr><tr><th>Speed</th><td>yes</td></tr><tr><th>Best trick</th><td>found the warm bit of the computer</td></tr><tr><th>Been to</th><td><a href="//perpendicular.pond/register">a hotel</a>, where he slept standing up</td></tr><tr><th>Seeds eaten</th><td class="n">${n}</td></tr></tbody></table>`));
  const SAY = ['crunch', 'thank', 'more', 'I put it in my face for later', 'crunch crunch', 'I have hidden one in your computer', 'you may stay', 'there is no such thing as too seed'];
  ctx.$('.feed').addEventListener('click', e => {
    ctx.save('seeds', ++n); ctx.$('.n').textContent = n; ctx.play('drip');
    const h = ctx.$('.feed .ham'); h.style.setProperty('--fat', Math.min(1.35, 1 + n * .012)); h.classList.remove('nom'); void h.getBoundingClientRect(); h.classList.add('nom');
    ctx.$('.bub').textContent = n === 50 ? 'that was the last seed. there were 50. how do you feel' : SAY[n % SAY.length];
  });
  ctx.$('.feed .ham').style.setProperty('--fat', Math.min(1.35, 1 + n * .012));
}
function essay(ctx) {
  const T = W.tobias;
  if (is('done')) {
    ctx.title(T.title);
    return ctx.html(wrap(`<h1 class="plain">${esc(T.title)}</h1><div class="paper"><p class="big">${esc(W.essay[0])}</p>${whole().slice(1).map(l => `<p>${esc(l)}</p>`).join('')}<p class="red">${esc(T.mark)}</p></div><p class="mid">${esc(T.after)}</p>`));
  }
  ctx.title('MY ESSAY (what I remember)');
  ctx.html(wrap(`<h1 class="plain">My Essay</h1><p class="mid">The real one was four pages and it was <b>brilliant</b>. Then I put it in the Trash for ONE SECOND to see what it looked like in there.</p><div class="paper"><p class="big">The Lake, by Tobias</p><p>The lake is a very important lake. It is wet for three reasons.</p><p>The first reason was really good.</p><p>In conclusion, that is why ducks.</p><p class="red">Tobias, where is the middle? 4/10</p></div><p class="mid">rderg wrote me a letter to say sorry. The Trash asks first now. So actually I fixed the computer, with my sadness.</p>${is('met') ? `<p class="mid">${esc(is('up') ? T.ask : T.note)}</p>` : ''}${is('up') ? `<p class="mid"><button class="give">${esc(T.give)}</button></p>` : ''}`));
  ctx.$('.give')?.addEventListener('click', () => { emit('story-given'); ctx.later(1200, () => essay(ctx)); });
}
function links(ctx) {
  ctx.title('COOL LINKS');
  const l = [['squish.pond', 'you can get a PET and it is made of clay. Disk 2 is jealous'], ['pondfax.pond', 'my dad says this is what the internet was like. there is a secret number, it is on the index, it is not very secret'], ['damptowels.pond', 'BEST BAND. I am in the front row at every gig because there is one row'], ['mothlight.pond', 'only open at night so I have never been. mum'], ['thumbgym.pond', 'my record is 61 and that is TRUE'], ['lwr.pond', 'my grandad likes this one']];
  ctx.html(wrap(`<h1 class="plain">Cool Links</h1><p class="mid">I have checked all of these myself</p><ul class="cool">${l.map(([u, t]) => `<li><a href="//${u}/">${u}</a><span>${t}</span></li>`).join('')}</ul>${WORKS}`));
}
