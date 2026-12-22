// The United Front of Left Socks. Constructivism: red, black, cream, and everything on a slant.
import { esc, about, pick } from './kit.js';

export const fonts = ['400 16px Anton', '500 16px Oswald'];
const sock = (fill, band = '#f2e6cf', cls = '') => `<svg class="sock ${cls}" viewBox="0 0 120 150" aria-hidden="true"><path d="M34 6H86V78Q86 88 78 96L46 132Q34 146 18 138T10 108L34 78z" fill="${fill}"/><path d="M34 22H86V34H34z" fill="${band}"/><path d="M84 82L70 104Q66 82 84 82zM17 107L42 126Q30 144 18 138T17 107z" fill="${band}"/></svg>`;
const NOTE = about('Printed by the workers of the drum', `<p>About this design: Constructivism, from the Soviet Union in the 1910s and 1920s. Artists such as El Lissitzky and Alexander Rodchenko gave up painting to make posters that told people to do something.</p><p>There are three colours, red, black and paper, because that was the cheap way to print. Everything leans, since a diagonal looks like it is on the move. Plain shapes carry the meaning: here a red wedge breaks into a washing machine. The letters are narrow capitals, as large as will fit.</p>`);
const foot = `<footer><nav><a href="/">The cause</a><a href="/register">The missing</a></nav>${NOTE}</footer>`;

export default function (ctx) {
  if (ctx.path === '/') return cause(ctx);
  if (ctx.path === '/register') return register(ctx);
  ctx.missing();
}

function cause(ctx) {
  ctx.title('The United Front of Left Socks');
  ctx.html(`<header><svg class="art" viewBox="0 0 900 640" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><path d="M0 640V380L900 60V640z" fill="#16120f"/><circle cx="640" cy="330" r="196" fill="#f2e6cf" stroke="#16120f" stroke-width="26"/><g class="drum"><circle cx="640" cy="330" r="142" fill="#16120f"/><path d="M640 330L640 188A142 142 0 0 1 763 259z" fill="#f2e6cf" opacity=".16"/><path d="M640 330L517 401A142 142 0 0 1 498 330z" fill="#f2e6cf" opacity=".16"/></g><path d="M-20 190L640 336L-20 590z" fill="#cf1f1a"/><path d="M700 60L880 0V40L712 96zM742 560L900 500V524L750 580z" fill="#cf1f1a"/><path d="M40 620L330 508" stroke="#f2e6cf" stroke-width="9"/><g class="rider"><path d="M614 262H666V334Q666 344 658 352L626 388Q614 402 598 394T590 364L614 334z" fill="#f2e6cf"/><path d="M614 278H666V290H614zM664 338L650 360Q646 338 664 338zM597 363L622 382Q610 400 598 394T597 363z" fill="#16120f"/></g><g transform="rotate(12.4 40 190)"><text x="34" y="116" font-size="112" fill="#16120f">WHERE</text><text x="42" y="186" font-size="62" fill="#16120f">IS THE</text></g><g transform="rotate(-4.4 24 452)" fill="#f2e6cf"><text x="24" y="452" font-size="150">RIGHT</text><text x="346" y="418" font-size="72">SOCK?</text></g></svg><h1 class="sr">Where is the right sock?</h1></header>
  <main><section class="call"><h2>We went in together. One of us came out.</h2><div><p>Every wash, a pair goes into the machine. Every wash, somebody is alone on the radiator, being told to wait.</p><p>They say “it will turn up”. They say “check the duvet cover”. We have checked the duvet cover. There were eleven of us in there and we formed a committee.</p></div></section>
  <section class="want"><h2>We demand</h2><ol><li><b>Glass doors</b><p>On every machine. We will watch.</p></li><li><b>A roll call</b><p>Before the spin, and after.</p></li><li><b>No odd drawer</b><p>There is nothing odd about us.</p></li><li><b>Equal feet</b><p>We were always on the left. We had views.</p></li></ol></section>
  <section class="make"><div class="sheet"></div><div class="desk"><h2>Make a poster</h2><label>Say it loudly<input maxlength="26" value="Turn out the dryer" autocomplete="off"></label><button class="go">Print another</button><p>Every slogan here was passed by a show of toes.</p></div></section></main>${foot}`);
  const SLOGANS = ['Turn out the dryer', 'No more lint', 'One foot at a time', 'Darn them all', 'We will not be folded', 'Heels of the world', 'Pair or despair'];
  let kind = 0, slogan = SLOGANS[0];
  // Four layouts. The words are squeezed to fit whatever room the shapes leave.
  function print() {
    const words = slogan.toUpperCase().split(/\s+/).filter(Boolean), lines = [];
    for (const w of words) { if (lines.length && (lines.at(-1) + ' ' + w).length <= 9) lines[lines.length - 1] += ' ' + w; else lines.push(w); }
    const R = '#cf1f1a', K = '#16120f', P = '#f2e6cf';
    const [bg, ink, art, turn] = [
      [P, K, `<path d="M0 0H300L0 300z" fill="${R}"/><circle cx="292" cy="150" r="74" fill="${K}"/><path d="M0 560L420 400V560z" fill="${R}"/>`, -9],
      [R, P, `<path d="M0 130L420 0V90L0 220z" fill="${K}"/><path d="M420 330V560H190z" fill="${P}"/><circle cx="90" cy="92" r="52" fill="${P}"/>`, -17],
      [K, P, `<path d="M210 210L-20 60V-20H140zM210 210L330-20H440V120z" fill="${R}"/><circle cx="210" cy="180" r="62" fill="${P}"/><path d="M0 520L420 470V560H0z" fill="${R}"/>`, 0],
      [P, R, `<path d="M0 560V90L190 560z" fill="${K}"/><path d="M250 0H420V190z" fill="${K}"/><path d="M60 0L120 0L420 400V480z" fill="${R}" opacity=".95"/>`, 12],
    ][kind % 4];
    const size = Math.min(120, 330 / Math.max(1, lines.length)), y0 = kind % 4 === 2 ? 280 : 210, room = Math.min(size, (490 - y0) / Math.max(1, lines.length));
    const spots = [[262, 78, .62, 14], [40, 36, .6, -20], [176, 128, .58, 8], [300, 18, .56, 24]][kind % 4], dark = kind % 4 === 1 || kind % 4 === 2;
    ctx.$('.sheet').innerHTML = `<svg viewBox="0 0 420 560" role="img" aria-label="Poster: ${esc(slogan)}"><rect width="420" height="560" fill="${bg}"/>${art}<g transform="translate(${spots[0]} ${spots[1]}) rotate(${spots[3]} 40 50) scale(${spots[2]})"><path d="M34 6H86V78Q86 88 78 96L46 132Q34 146 18 138T10 108L34 78z" fill="${dark ? R : P}" stroke="${dark ? K : 'none'}" stroke-width="5"/><path d="M34 22H86V34H34z" fill="${dark ? K : R}"/></g><g transform="rotate(${turn} 210 ${y0 + 100})">${lines.map((l, i) => `<text x="210" y="${(y0 + room * (i + .86)).toFixed(1)}" text-anchor="middle" font-size="${(room * .98).toFixed(1)}" textLength="${Math.min(340, l.length * room * .52).toFixed(0)}" lengthAdjust="spacingAndGlyphs" fill="${ink}" stroke="${bg}" stroke-width="${ink === P ? 0 : 7}" paint-order="stroke">${esc(l)}</text>`).join('')}</g><text x="210" y="546" text-anchor="middle" class="tiny" fill="${kind % 4 === 1 ? K : kind % 4 === 2 ? P : kind % 4 === 0 ? P : K}">United Front of Left Socks</text></svg>`;
  }
  ctx.$('.make input').addEventListener('input', e => { slogan = e.target.value; print(); });
  ctx.$('.go').addEventListener('click', () => {
    kind++;
    if (SLOGANS.includes(slogan)) { slogan = pick(SLOGANS.filter(s => s !== slogan)); ctx.$('.make input').value = slogan; }
    ctx.play('minimize'); print();
    const s = ctx.$('.sheet svg'); s.classList.add('out');
  });
  print();
}

const LOST = [['Red, wool', 'Since Tuesday', '#cf1f1a', 'Last seen going round'], ['Grey, thin', 'Two years', '#8b857c', 'He said he was just popping behind the drum'], ['Christmas, with a bell', 'December', '#2f6b3f', 'We still hear it'], ['White, was white', 'One wash', '#fffaf0', 'Ran off with a red one. Came back pink'], ['Hotel, thick', 'Never had a pair', '#16120f', 'Joined anyway']];
function register(ctx) {
  ctx.title('The register of the missing');
  ctx.html(`<header class="low"><h1><span>The</span><span>missing</span></h1></header><main><ul class="lost"></ul><section class="add"><h2>Report a loss</h2><form><label>What did it look like?<input name="what" maxlength="30" required autocomplete="off"></label><label>Its last words<input name="last" maxlength="60" autocomplete="off"></label><fieldset><legend>Colour</legend>${['#cf1f1a', '#2657a8', '#e0a100', '#2f6b3f', '#8b857c', '#16120f'].map((c, i) => `<label class="sw"><input type="radio" name="c" value="${c}"${i ? '' : ' checked'}><i style="background:${c}"></i><span class="sr">Colour ${i + 1}</span></label>`).join('')}</fieldset><button class="go">Add to the register</button></form></section></main>${foot}`);
  const draw = () => { ctx.$('.lost').innerHTML = [...LOST, ...ctx.load('lost', [])].map(([w, s, c, l]) => `<li>${sock(c, c === '#16120f' ? '#cf1f1a' : '#16120f')}<div><b>${esc(w)}</b><p>${esc(s)}. ${esc(l)}.</p></div></li>`).join(''); };
  draw();
  ctx.$('form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.elements;
    if (!f.what.value.trim()) return;
    ctx.save('lost', [...ctx.load('lost', []), [f.what.value.trim(), 'Since today', f.c.value, (f.last.value.trim() || 'It said nothing. It was a sock').replace(/\.$/, '')]].slice(-20));
    e.target.reset(); ctx.play('minimize'); draw();
    ctx.$('.lost').lastChild.scrollIntoView({ block: 'center', behavior: ctx.calm ? 'auto' : 'smooth' });
  });
}
