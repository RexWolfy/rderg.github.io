// BRICK. A shop with one brick in it. Neo-brutalism: raw, thick and honest.
import { about } from './kit.js';

export const fonts = ['400 16px "Archivo Black"', '500 16px "JetBrains Mono"'];
const brick = (cls = '') => `<svg class="${cls}" viewBox="0 0 220 130" aria-hidden="true"><g stroke="#000" stroke-width="5" stroke-linejoin="round"><path d="M10 48L70 12H210L150 48z" fill="#ff8a65"/><path d="M150 48L210 12V80L150 118z" fill="#b8391b"/><path d="M10 48H150V118H10z" fill="#f0562f"/></g><g fill="#000"><ellipse cx="80" cy="30" rx="13" ry="6"/><ellipse cx="112" cy="30" rx="13" ry="6"/><ellipse cx="144" cy="30" rx="13" ry="6"/></g><path d="M26 66h20M96 96h34M34 102h8" stroke="#b8391b" stroke-width="5" stroke-linecap="round"/></svg>`;
const NOTE = about('ABOUT THIS DESIGN (IT’S FINE)', `<p>This is neo-brutalism. It grew out of 1950s brutalist buildings, which left their concrete bare, and came to websites in the 2010s when people got tired of smooth ones.</p><p>Nothing is hidden or softened. Borders are thick and black, shadows are solid blocks with no blur, colours come straight from the tin, and buttons look like things you can shove. The layout is plain because the brick is plain.</p>`);

export default function (ctx) {
  if (ctx.path === '/') return shop(ctx);
  if (ctx.path === '/wall') return wall(ctx);
  ctx.missing();
}
const bricks = ctx => Math.max(0, Math.min(999, ctx.load('bricks', 0) | 0));
const top = n => `<nav><a class="logo" href="/">BRICK</a><a class="cart" href="/wall">${n} ${n === 1 ? 'BRICK' : 'BRICKS'}</a></nav>`;

function shop(ctx) {
  ctx.title('BRICK');
  let n = bricks(ctx);
  ctx.html(`${top(n)}<header><div><h1>IT’S<br>A&nbsp;BRICK.</h1><p>It is heavy. It is orange. It has never crashed.</p><div class="buy"><button class="add">GET BRICK</button><b>0.00</b></div></div><div class="stage">${brick('hero')}<span class="tag">NEW!<br>(FIRED IN 1904)</span></div></header>
  <section class="vs"><h2>BRICK vs PHONE</h2><table><thead><tr><th></th><th>BRICK</th><th>PHONE</th></tr></thead><tbody>${[['Battery life', 'Yes', '9 hours'], ['Dropped on foot', 'Foot breaks', 'Phone breaks'], ['Notifications', '0', '412'], ['Works underwater', 'Works', 'No'], ['Can hold a door open', 'Can', 'Once'], ['Updates', 'Finished', 'Tonight, while you sleep']].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></section>
  <section class="say"><blockquote class="q1">“I bought it as a joke. It is now load-bearing.”<cite>Pat, 41, under a shelf</cite></blockquote><blockquote class="q2">“Five stars. One corner missing. So four and a half stars.”<cite>Corner enthusiast</cite></blockquote><blockquote class="q3">“...”<cite>A wall</cite></blockquote></section>
  <section class="faq"><h2>QUESTIONS</h2>${[['What does it do?', 'It stays where you put it. Name one other thing you own that does that.'], ['Is there an app?', 'No. There is a brick.'], ['What if I don’t like it?', 'Send it back. Postage is 40 times the price of the brick. The brick is free. We think that’s still free. Our accountant is also a brick.'], ['Are there other colours?', 'Rain makes it a bit darker.'], ['Is it smart?', 'It has never said anything stupid.']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <footer><a class="more" href="/wall">LOOK AT YOUR BRICKS</a>${NOTE}</footer>`);
  const cart = ctx.$('.cart');
  const WORDS = ['GET BRICK', 'ANOTHER?', 'OK. ANOTHER.', 'THAT’S A LOT', 'IS IT A SHED?', 'BRICK', 'BRICK!!', 'NO REFUNDS'];
  ctx.$('.add').addEventListener('click', e => {
    n = Math.min(999, n + 1); ctx.save('bricks', n);
    cart.textContent = `${n} ${n === 1 ? 'BRICK' : 'BRICKS'}`;
    e.target.textContent = WORDS[n % WORDS.length];
    ctx.play('honk');
    const b = document.createElement('div');
    b.className = 'fall'; b.innerHTML = brick();
    b.style.left = 10 + Math.random() * 60 + '%'; b.style.setProperty('--r', (Math.random() * 60 - 30) + 'deg');
    ctx.$('.stage').append(b);
    ctx.later(1100, () => b.remove());
    cart.classList.remove('hit'); void cart.offsetWidth; cart.classList.add('hit');
  });
}

function wall(ctx) {
  ctx.title('Your wall');
  let n = bricks(ctx);
  const word = n => n === 0 ? 'NOTHING. YOU HAVE NOTHING.' : n < 4 ? 'THAT IS A STEP.' : n < 12 ? 'THAT IS A KERB.' : n < 30 ? 'THAT’S A WALL.' : n < 80 ? 'WHO ARE YOU KEEPING OUT?' : n < 200 ? 'PLANNING PERMISSION?' : 'WE HAVE NO MORE BRICKS. WHAT HAVE YOU DONE?';
  ctx.html(`${top(n)}<main class="wall"><h1></h1><p class="sum"></p><div class="pile"></div><div class="buy"><button class="add">ADD ONE</button><button class="kick">KICK IT</button><a class="more" href="/">BACK TO THE SHOP</a></div></main><footer>${NOTE}</footer>`);
  function draw(fresh) {
    ctx.$('h1').textContent = word(n);
    ctx.$('.sum').textContent = `${n} × brick. Subtotal 0.00. Delivery: we lob it. Total 0.00.`;
    ctx.$('.cart').textContent = `${n} ${n === 1 ? 'BRICK' : 'BRICKS'}`;
    const w = ctx.$('.pile').clientWidth, per = Math.max(3, Math.floor(w / (n > 160 ? 34 : 74))), shown = Math.min(n, per * 26);
    let out = '', left = shown, row = 0;
    while (left > 0) { const k = Math.min(per, left); out += `<div class="row${row % 2 ? ' odd' : ''}" style="--per:${per}">${'<i></i>'.repeat(k)}</div>`; left -= k; row++; }
    ctx.$('.pile').innerHTML = out;
    if (fresh) ctx.$('.pile').lastChild?.lastChild?.classList.add('new');
    ctx.$('.kick').disabled = !n;
  }
  ctx.$('.add').addEventListener('click', () => { n = Math.min(999, n + 1); ctx.save('bricks', n); ctx.play('honk'); draw(true); });
  ctx.$('.kick').addEventListener('click', () => {
    ctx.$$('.pile i').forEach(i => { i.style.setProperty('--x', (Math.random() * 500 - 100) + 'px'); i.style.setProperty('--r', (Math.random() * 500 - 250) + 'deg'); i.className = 'gone'; });
    ctx.play('empty'); n = 0; ctx.save('bricks', 0);
    ctx.later(ctx.calm ? 0 : 800, () => draw());
  });
  draw();
}
