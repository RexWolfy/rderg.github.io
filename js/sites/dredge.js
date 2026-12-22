// Dredge, the search engine. Functionalism, after Dieter Rams: a radio you tune to find websites.
import { SITES, search } from './index.js';
import { esc, about, pick } from './kit.js';

export const fonts = ['400 16px "Hanken Grotesk"'];
const stations = SITES.filter(s => s.mhz);
const LOW = 88, HIGH = 108;
const at = mhz => (mhz - LOW) / (HIGH - LOW) * 100;

const NOTE = about('model d1', `<p><b>About this design.</b> Functionalism, as practised by Dieter Rams at Braun in the 1960s. Every part does a job, and what doesn’t do a job was taken away.</p>
<p>So there is one typeface, in small grey letters that only label things. Everything lines up on one grid. The case is off-white and stays out of the way, and the single orange part is the one you came to press.</p>`);

export default function (ctx) {
  const q = ctx.query.get('q') || '';
  if (ctx.path === '/') return front(ctx);
  if (ctx.path === '/search' && q) return results(ctx, q, search(q), `“${esc(q)}”`);
  if (ctx.path === '/search' || ctx.path === '/all') return results(ctx, '', SITES.filter(s => s.mhz).map(s => ({ title: s.name, blurb: s.blurb, url: s.host + '/' })), 'every station');
  ctx.missing();
}
const slot = q => `<form class="slot"><label for="q">words or address</label><input id="q" type="text" value="${esc(q)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="key">search</button></form>`;
function wire(ctx) {
  ctx.$('.slot').addEventListener('submit', e => { e.preventDefault(); ctx.go(ctx.$('#q').value.trim() || 'dredge.pond/all'); });
}

function front(ctx) {
  ctx.title('Dredge');
  ctx.html(`<main class="case">
    <div class="grille" aria-hidden="true"></div>
    <section class="face">
      <header><h1>dredge</h1><p>finds things at the bottom of the pond</p></header>
      <output class="glass"><span class="mhz"></span><b class="name"></b><span class="blurb"></span></output>
      <div class="scale">
        <div class="ticks" aria-hidden="true">${Array.from({ length: 41 }, (_, i) => `<i style="left:${i * 2.5}%"${i % 4 ? '' : ' class="big"'}></i>`).join('')}${[88, 92, 96, 100, 104, 108].map(n => `<span style="left:${at(n)}%">${n}</span>`).join('')}${stations.map(s => `<em style="left:${at(s.mhz)}%"></em>`).join('')}</div>
        <input class="tune" type="range" min="${LOW}" max="${HIGH}" step="0.1" aria-label="Tune to a website">
      </div>
      <div class="controls"><button class="go"><span class="sr">Open this website</span></button><p class="lab">open</p><button class="key random">anything</button><a class="key" href="/all">list all</a></div>
      ${slot('')}
    </section>
    <footer>${NOTE}<span>made for finding</span></footer>
  </main>`);
  wire(ctx);
  const dial = ctx.$('.tune'), face = ctx.$('.glass');
  let now = null;
  function tune(mhz, snap) {
    const near = stations.reduce((a, b) => Math.abs(b.mhz - mhz) < Math.abs(a.mhz - mhz) ? b : a);
    const heard = Math.abs(near.mhz - mhz) < .45;
    if (snap) mhz = near.mhz;
    now = heard || snap ? near : null;
    ctx.$('.mhz').textContent = mhz.toFixed(1);
    ctx.$('.name').textContent = now ? now.name : 'mud';
    ctx.$('.blurb').textContent = now ? now.blurb : 'nothing on this frequency. keep turning.';
    face.classList.toggle('on', !!now);
    ctx.$('.go').disabled = !now;
    ctx.$$('.ticks em').forEach((e, i) => e.classList.toggle('on', stations[i] === now));
    dial.setAttribute('aria-valuetext', now ? now.name : 'nothing here');
    dial.value = mhz;
    ctx.save('dial', mhz);
  }
  dial.addEventListener('input', () => { const was = now; tune(+dial.value); if (now && now !== was) ctx.play('click'); });
  dial.addEventListener('change', () => tune(+dial.value, true));
  dial.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    tune(stations[(stations.indexOf(now) + d + stations.length) % stations.length].mhz);
    ctx.play('click');
  });
  ctx.$('.go').addEventListener('click', () => now && ctx.go(now.host + '/'));
  // Sweeps along the scale, then settles.
  ctx.$('.random').addEventListener('click', () => {
    const from = +dial.value, to = pick(stations.filter(s => s !== now)).mhz, start = performance.now();
    const turn = () => {
      const t = ctx.calm ? 1 : Math.min(1, (performance.now() - start) / 700), k = 1 - (1 - t) ** 3;
      const was = now;
      tune(from + (to - from) * k, t === 1);
      if (now !== was) ctx.play('click');
      if (t < 1) ctx.later(16, turn);
    };
    turn();
  });
  tune(ctx.load('dial', 91.7), true);
}

function results(ctx, q, found, heading) {
  ctx.title(q ? 'Dredge: ' + q : 'Dredge: every station');
  const n = found.length;
  ctx.html(`<main class="case sheet">
    <section class="face"><header><h1><a href="/">dredge</a></h1><p>${heading}</p></header>${slot(q)}
    ${n ? `<p class="count">${n} ${n === 1 ? 'thing' : 'things'} found</p><ol>${found.map((r, i) => `<li><span>${i + 1}</span><a href="//${r.url}"><b>${esc(r.title)}</b><small>${esc(r.blurb)}</small></a><code>${r.url.replace(/\/$/, '')}</code></li>`).join('')}</ol>`
      : `<p class="count">0 things found</p><p class="none">We dragged the whole bottom and brought up a boot. Try fewer words, or <a href="/all">see every station</a>.</p><svg class="boot" viewBox="0 0 120 90" aria-hidden="true"><path d="M38 10h30v38q4 8 22 11 14 3 14 14v5H38z" fill="none" stroke="#55534d" stroke-width="2.500" stroke-linejoin="round"/><path d="M38 70h66M68 24h-9M68 33h-9M69 42h-9" stroke="#55534d" stroke-width="2.500"/><circle cx="51" cy="60" r="3" fill="#e8590c"/></svg>`}
    </section><footer>${NOTE}<span>made for finding</span></footer></main>`.replace(/2\.500/g, '2.5'));
  wire(ctx);
}
