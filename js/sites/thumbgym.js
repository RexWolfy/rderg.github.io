// Ka-Thumb! A gym for thumbs. Memphis: loud, clashing, and proud of it.
import { about, pick } from './kit.js';

export const fonts = ['800 16px Unbounded', '400 16px Outfit'];
const squiggle = (c, w = 120) => `<svg class="squig" viewBox="0 0 120 30" width="${w}" aria-hidden="true"><path d="M5 20L20 8L35 22L50 8L65 22L80 8L95 22L114 8" fill="none" stroke="${c}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const thumb = (skin = '#ffb38a') => `<svg viewBox="0 0 200 260" aria-hidden="true"><path d="M52 250V120q0-30 10-58Q74 14 108 16q38 3 38 52 0 30 2 62v120z" fill="${skin}" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><path d="M84 52q4-26 25-25 20 1 21 28 1 24-3 36-19 8-40 0-5-16-3-39z" fill="#fff3ea" stroke="#141414" stroke-width="6"/><path d="M48 142q50-20 106 0l-2 34q-48-20-101 0z" fill="#ff3d8b" stroke="#141414" stroke-width="6"/><circle cx="85" cy="112" r="6" fill="#141414"/><circle cx="122" cy="112" r="6" fill="#141414"/><path d="M92 122q12 10 22 0" fill="none" stroke="#141414" stroke-width="5" stroke-linecap="round"/><path d="M70 212h22M108 226h24" stroke="#141414" stroke-width="5" stroke-linecap="round" opacity=".6"/></svg>`;
const RANKS = [[0, 'Warm toast', 'Did you press it? You have to press it.'], [15, 'Remote control', 'A solid thumb. Good for channels.'], [35, 'Jar opener', 'People will bring you jars.'], [55, 'Hitchhiker', 'Lorries stop out of respect.'], [75, 'Emperor', 'Your thumb now decides things.'], [100, 'KA-THUMB!', 'We are putting your thumb on the wall. A picture of it.']];
const rank = n => RANKS.findLast(r => n >= r[0]);
const NOTE = about('why does it look like this', `<p><b>About this design:</b> Memphis, after the group Ettore Sottsass started in Milan in 1980. They were bored of tasteful furniture, so they made shelves that looked like robots.</p><p>The rules here are the ones they broke. Colours are chosen because they clash. Shapes float about and hold nothing up. Patterns are drawn like cheap laminate, with squiggles and scattered bits, and every outline is thick. It is meant to be a bit much.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.title('Ka-Thumb!');
  let best = ctx.load('best', 0);
  ctx.html(`<header><div class="deco" aria-hidden="true"><i class="d1"></i><i class="d2"></i><i class="d3"></i>${squiggle('#141414', 190)}</div><h1><span>KA-</span><span>THUMB!</span></h1><p class="tag">Eight fingers get all the attention. We are here for the other two.</p><div class="hero">${thumb()}</div></header>
  <section class="work"><div class="panel"><h2>Ten second blast</h2><p class="how">Press the button as many times as you can before it shouts.</p>
    <div class="meter"><b class="n">0</b><span class="t">10.0</span></div><button class="push"><span>PUSH</span></button></div>
    <aside><h3>Your best</h3><b class="best"></b><p class="rank"></p><p class="why"></p></aside></section>
  <section class="crew"><h2>Your trainers</h2><ul><li class="c1"><div>${thumb('#c98256')}</div><b>Big Nina</b><p>Once held down a doorbell for a whole weekend.</p></li><li class="c2"><div>${thumb('#ffd9bd')}</div><b>Sir Opposable</b><p>Old money. Teaches grip and manners.</p></li><li class="c3"><div>${thumb('#8a5636')}</div><b>Left Thumb Lou</b><p>Twice the effort. Smudges everything.</p></li></ul></section>
  <section class="join"><h2>Join up</h2><div class="deals"><article><h3>Pinky</h3><b>Free</b><p>You may look at the equipment.</p></article><article><h3>Double thumb</h3><b>Two buttons a month</b><p>Shirt buttons. We are short of them.</p></article><article><h3>Under the thumb</h3><b>Ask your mum</b><p>Includes sauna. It is a teacup.</p></article></div></section>
  <footer>${squiggle('#ff3d8b', 90)}<p>Ka-Thumb! accepts no liability for doorbells.</p>${NOTE}</footer>`);
  const push = ctx.$('.push'), n = ctx.$('.n'), t = ctx.$('.t');
  let count = 0, end = 0, rest = 0;
  const score = () => { const r = rank(best); ctx.$('.best').textContent = best; ctx.$('.rank').textContent = r[1]; ctx.$('.why').textContent = r[2]; };
  const hit = () => {
    const now = performance.now();
    if (now < rest) return;
    if (!end) { end = now + 10000; count = 0; push.classList.add('on'); ctx.$('.how').textContent = 'GO GO GO GO GO'; }
    count++;
    n.textContent = count;
    n.style.rotate = (count % 2 ? 1 : -1) * Math.min(14, 2 + count / 6) + 'deg';
    push.style.setProperty('--c', ['#ffd400', '#00c8b4', '#ff6a3d', '#6b4dff', '#ff3d8b'][count % 5]);
    const bit = document.createElement('i');
    bit.className = 'bit b' + count % 3;
    bit.style.setProperty('--x', (Math.random() * 2 - 1).toFixed(2)); bit.style.setProperty('--r', Math.random() * 360 + 'deg');
    push.append(bit); ctx.later(600, () => bit.remove());
    ctx.play('click');
  };
  push.addEventListener('pointerdown', e => { e.preventDefault(); push.focus({ preventScroll: true }); hit(); });
  push.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hit(); } });
  ctx.every(50, () => {
    if (!end) return;
    const left = Math.max(0, end - performance.now());
    t.textContent = (left / 1000).toFixed(1);
    if (left) return;
    end = 0; rest = performance.now() + 1200;
    push.classList.remove('on');
    ctx.play('honk');
    const r = rank(count), record = count > best;
    if (record) { best = count; ctx.save('best', best); score(); }
    ctx.$('.how').textContent = `${count}! ${record ? 'A new record.' : pick(['Shake it out.', 'Your other thumb is laughing.', 'Rest it on something cold.'])} That makes you a ${r[1].toLowerCase().replace('ka-thumb!', 'legend')}.`;
    ctx.later(1200, () => { t.textContent = '10.0'; });
  });
  score();
}
