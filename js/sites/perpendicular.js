// The Hotel Perpendicular. Art Deco: symmetry, gold, and everything pointing up.
import { esc, about } from './kit.js';
import { W, is } from '../story/index.js';
import { scrap } from '../story/scrap.js';

export const fonts = ['400 16px Limelight', '400 16px "Josefin Sans"'];
const G = '#d9b461';
const fan = (n, r, a = 0) => Array.from({ length: n }, (_, i) => { const t = Math.PI * (i + a) / (n - 1 + a * 2); return `M100 100L${(100 - Math.cos(t) * r).toFixed(1)} ${(100 - Math.sin(t) * r).toFixed(1)}`; }).join('');
const ROOMS = [
  [1, 'The Lobby', 'Our lobby has been called “long, but the other way”. The concierge is on a ladder. He will be down.', `<path d="M60 170V60L100 30L140 60V170" /><path d="M80 170V80M100 170V50M120 170V80"/><circle cx="100" cy="110" r="12"/>`],
  [4, 'The Breakfast Shaft', 'Toast is lowered at eight. Jam follows at five past. Guests who miss the toast may wave.', `<path d="M100 20V96"/><rect x="62" y="96" width="76" height="52" rx="14"/><path d="M50 148H150M76 112H124M76 126H124"/>`],
  [9, 'The Tall Room', 'The bed stands up. So do you, strapped in, gently. Most guests report no dreams and excellent posture.', `<rect x="74" y="26" width="52" height="140"/><rect x="82" y="34" width="36" height="26"/><path d="M74 70H126"/><path d="M100 78V158"/>`],
  [13, 'The floor we do not have', 'There is no thirteenth floor. You have not seen it. Please stop pressing the button, it is only warm because the others are cold.', `<path d="M60 50L140 150M140 50L60 150"/><circle cx="100" cy="100" r="70"/>`],
  [22, 'The Ballroom', 'Dancing is up and down only. The orchestra is on four floors and mostly agrees.', `<circle cx="100" cy="60" r="26"/><path d="M100 20V34M78 46H122M74 60H126M78 74H122M100 34V86M88 37Q74 60 88 83M112 37Q126 60 112 83"/><path d="M50 170Q100 120 150 170"/>`],
  [31, 'The Swimming Column', 'One metre across, thirty metres deep. Lengths are swum downwards. Towels at the top, courage at the bottom.', `<path d="M70 24V170H130V24"/><path d="M70 60Q85 50 100 60T130 60"/><path d="M100 84V140M90 128L100 142L110 128"/>`],
  [40, 'The Roof', 'Hats must be held. On a clear day you can see all fourteen websites.', `<path d="M100 20V60M84 60H116L124 90H76zM66 90H134L142 126H58zM48 126H152V170H48z"/>`],
];
const NOTE = about('Decorated by the management', `<p>About this design: Art Deco, the style of cinemas, ocean liners and skyscrapers from the 1920s and 1930s, such as the Chrysler Building.</p><p>Everything is arranged around one line down the middle. Shapes step inwards as they rise, like a tower, and sunbursts and tall thin lines pull the eye upwards. Black, gold and deep green stand for lacquer, brass and marble. The letters are high-contrast, like a cinema sign.</p>`);
const frame = inner => `<div class="gate"><header><a href="/" aria-label="The Hotel Perpendicular"><svg class="sun" viewBox="0 0 200 104" aria-hidden="true"><path d="${fan(19, 96)}" stroke="${G}" stroke-width="1.600"/><path d="M52 100a48 48 0 0 1 96 0M66 100a34 34 0 0 1 68 0z" fill="#0b0d0c" stroke="${G}" stroke-width="2"/><path d="M82 100V80H90V68H96V56H104V68H110V80H118V100z" fill="${G}"/></svg></a><p class="the">The Hotel</p><h1>Perpendicular</h1><p class="motto"><span>Forty floors</span><i></i><span>One room on each</span></p></header>${inner}<footer><nav><a href="/">The lift</a><i></i><a href="/register">The register</a></nav>${NOTE}</footer></div>`.replace('1.600', '1.6');

export default function (ctx) {
  if (ctx.path === '/') return lift(ctx);
  if (ctx.path === '/register') return register(ctx);
  if (ctx.path === W.hotel.path) return corridor(ctx);
  ctx.missing();
}

function lift(ctx) {
  ctx.title('The Hotel Perpendicular');
  ctx.html(frame(`<main><div class="lift"><svg class="dial" viewBox="0 0 200 112" aria-hidden="true"><path d="M8 104a92 92 0 0 1 184 0z" fill="#101a16" stroke="${G}" stroke-width="3"/>${ROOMS.map(([n], i) => { const t = Math.PI * (i + .6) / (ROOMS.length + .2); return `<text x="${(100 - Math.cos(t) * 74).toFixed(1)}" y="${(108 - Math.sin(t) * 74).toFixed(1)}">${n}</text>`; }).join('')}<g class="hand"><path d="M100 104L97 50L100 40L103 50z" fill="${G}"/></g><circle cx="100" cy="104" r="8" fill="${G}"/></svg>
    <div class="car"><div class="scene"></div><div class="door l"><i></i></div><div class="door r"><i></i></div></div></div>
    <div class="panel"><div class="room" aria-live="polite"><p class="num"></p><h2></h2><p class="text"></p></div><div class="knobs" role="group" aria-label="Choose a floor">${[...ROOMS].map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div></div></main>`));
  let at = 0, busy = false;
  const car = ctx.$('.car');
  const put = i => {
    const [n, name, text, art] = ROOMS[i];
    ctx.$('.scene').innerHTML = `<svg viewBox="0 0 200 190" fill="none" stroke="${G}" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="${fan(13, 210).replaceAll('100 100', '100 190')}" stroke-width=".6" opacity=".5"/><g class="art">${art}</g></svg>`;
    ctx.$('.num').textContent = n === 13 ? 'Floor' : `Floor ${n}`; ctx.$('.room h2').textContent = name; ctx.$('.text').textContent = text;
  };
  const aim = i => { ctx.$('.hand').style.transform = `rotate(${-90 + 180 * (i + .6) / (ROOMS.length + .2)}deg)`; ctx.$$('[data-i]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
  let asked = 0;
  function again() {
    const say = ctx.load('been', false) ? W.hotel.press.at(-1) : W.hotel.press[asked++];
    ctx.$('.text').textContent = say;
    ctx.play(say === W.hotel.press.at(-1) ? 'glass' : 'click');
    if (say !== W.hotel.press.at(-1)) return;
    busy = true; car.classList.remove('open');
    ctx.later(1700, () => ctx.go('//perpendicular.pond' + W.hotel.path));
  }
  function ride(i) {
    if (i !== at) asked = 0;
    if (busy) return;
    if (i === at) { if (ROOMS[i][0] === 13) again(); return; }
    busy = true;
    const far = Math.abs(i - at), wait = ctx.calm ? 0 : 500 + far * 260;
    car.classList.remove('open');
    ctx.play('minimize');
    ctx.later(ctx.calm ? 0 : 480, () => { ctx.$('.hand').style.transitionDuration = wait + 'ms'; aim(i); ctx.$('.room').classList.add('dim'); });
    ctx.later((ctx.calm ? 0 : 480) + wait, () => { at = i; ctx.save('floor', i); put(i); ctx.$('.room').classList.remove('dim'); car.classList.add('open'); ctx.play('glass'); busy = false; });
  }
  ctx.$$('[data-i]').forEach(b => b.addEventListener('click', () => ride(+b.dataset.i)));
  at = Math.min(ctx.load('floor', 0), ROOMS.length - 1);
  put(at); aim(at);
  ctx.later(350, () => car.classList.add('open'));
}

const regulars = () => [['A. Heron', 31, 'Came for the fish. There are no fish.'], ['Maureen', 1, 'Looking for my train.'], ['T. and Disk 2', 9, 'my hamster LOVED the vertical bed!!'], ['Signed with a sock', 22, 'Danced alone.'], ['(no name)', 13, 'How did I get here'], ...(is('done') ? [W.hotelGuest] : [])];
function register(ctx) {
  ctx.title('The register');
  const mine = ctx.load('stay', null);
  ctx.html(frame(`<main class="reg"><h2>The Register</h2><table><thead><tr><th>Guest</th><th>Floor</th><th>Remarks</th></tr></thead><tbody></tbody></table>${mine ? `<p class="key">Your key is on hook ${mine.floor}. The hook is quite high up.</p>` : `<form><label>Name<input name="who" maxlength="24" required autocomplete="off"></label><label>Remarks<input name="note" maxlength="60" autocomplete="off"></label><button>Sign</button></form>`}</main>`));
  ctx.$('tbody').innerHTML = [...regulars(), ...(mine ? [[mine.who, mine.floor, mine.note || 'Said nothing, beautifully.']] : [])].map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  ctx.$('form')?.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.elements;
    if (!f.who.value.trim()) return;
    ctx.save('stay', { who: f.who.value.trim(), note: f.note.value.trim(), floor: 14 + Math.floor(Math.random() * 7) });
    ctx.play('glass');
    register(ctx);
  });
}

// Every lamp also changes the ones next to it.
function corridor(ctx) {
  const T = W.hotel;
  ctx.title(T.title);
  ctx.save('been', true);
  let on = is('b') ? Array(9).fill(true) : ctx.load('lamps', Array(9).fill(false));
  ctx.html(frame(`<main class="hall"><h2>${T.head}</h2><p class="text"></p><div class="lamps" role="group" aria-label="${T.head}">${on.map((_, i) => `<button data-lamp="${i}" aria-label="Lamp ${i + 1}"><svg viewBox="0 0 80 96" aria-hidden="true"><path class="ray" d="M40 38V2M40 38L14 10M40 38L66 10M40 38L2 30M40 38L78 30" stroke="${G}" stroke-width="2"/><path class="glassy" d="M18 22H62L52 62H28z" stroke="${G}" stroke-width="3" stroke-linejoin="round"/><path d="M34 22L37 62M46 22L43 62" stroke="${G}" stroke-width="1.5"/><path d="M26 62H54V70H46V86L40 94L34 86V70H26z" fill="${G}"/></svg></button>`).join('')}</div><div class="wall"></div><p><a href="/">${T.back}</a></p></main>`));
  const lit = () => on.every(Boolean);
  const show = () => { ctx.$$('[data-lamp]').forEach((b, i) => b.setAttribute('aria-pressed', String(on[i]))); ctx.$('.hall').classList.toggle('lit', lit()); ctx.$('.text').textContent = lit() ? T.lit : T.text; };
  ctx.$$('[data-lamp]').forEach((b, i) => b.addEventListener('click', () => {
    if (lit()) return;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i % 3 + dx, y = Math.floor(i / 3) + dy; if (x >= 0 && x < 3 && y >= 0 && y < 3) on[y * 3 + x] = !on[y * 3 + x]; }
    ctx.save('lamps', on); ctx.play(lit() ? 'glass' : 'click'); show();
    if (lit()) hang(true);
  }));
  const hang = move => { const el = scrap(ctx, 'b', ctx.$('.wall')); if (move) el?.scrollIntoView({ block: 'nearest', behavior: ctx.calm ? 'auto' : 'smooth' }); };
  show();
  if (lit()) hang();
}
