// Modern Gravel, a glossy magazine. Editorial design: a strict page, big serif type, and room to breathe.
import { about, dice } from './kit.js';

export const fonts = ['500 16px "Bodoni Moda"', 'italic 400 16px Newsreader', '400 16px Newsreader'];
// Draws a photograph of pebbles. Every stone is a lumpy circle lit from the upper left.
function stones(seed, w, h, size, tones, bed = '#8d8880') {
  const r = dice(seed), out = [];
  for (let i = 0; i < w * h / (size * size) * 2.1; i++) {
    const x = r() * w, y = r() * h, s = size * (.45 + r() * .7), t = r() * Math.PI, n = 9, pts = [];
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, q = s * (.86 + r() * .2); pts.push([Math.cos(a) * q, Math.sin(a) * q * (.62 + r() * .12)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = p => p.map(v => v.toFixed(1)).join(' ');
    let d = 'M' + f(mid(pts[n - 1], pts[0]));
    pts.forEach((p, k) => { d += 'Q' + f(p) + ' ' + f(mid(p, pts[(k + 1) % n])); });
    out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 57).toFixed()})"><path d="${d}z" fill="#1d1a17" opacity=".38" transform="translate(${s * .1} ${s * .13})"/><path d="${d}z" fill="${tones[Math.floor(r() * tones.length)]}"/><path d="${d}z" fill="url(#lit)"/></g>`);
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="lit" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#0d0a06" stop-opacity=".5"/></radialGradient></defs><rect width="${w}" height="${h}" fill="${bed}"/>${out.join('')}</svg>`;
}
const GREY = ['#a7a29a', '#8b8780', '#c4beb3', '#75726d', '#b3a797', '#d6cfc2'], WARM = ['#d9b38c', '#c99a70', '#ead4b4', '#b98660', '#e3c39d', '#a5795a'], BLUE = ['#8496a3', '#66798a', '#aab8c0', '#55636f', '#c5ccce', '#947f78'];
const one = seed => stones(seed, 300, 300, 420, ['#b9b0a3'], '#e9e5dd');
const NOTE = about('Colophon', `<p>About this design: editorial layout, as made by magazine art directors from Alexey Brodovitch at Harper’s Bazaar in the 1930s to today’s glossies.</p><p>A grid of columns holds everything, and pictures and headlines are allowed to break it on purpose. Headlines are set in a high-contrast Bodoni, text in a quieter serif made for reading. Drop capitals, standfirsts, pull quotes and wide white margins set the pace, so you always know where to look next.</p>`);
const head = (small = true) => `<header class="${small ? 'slim' : ''}"><a href="/">Modern Gravel</a>${small ? '<span>Issue 41</span>' : ''}</header>`;
const foot = n => `<footer><p>Modern Gravel is published when there is enough.</p>${NOTE}<b>${n}</b></footer>`;

export default function (ctx) {
  const page = { '/': cover, '/shingle': shingle, '/driveway': driveway, '/letters': letters }[ctx.path];
  page ? page(ctx) : ctx.missing();
}

function cover(ctx) {
  ctx.title('Modern Gravel');
  ctx.html(`<div class="cover">${stones(7, 960, 640, 58, WARM, '#7d6450')}<h1>Modern Gravel</h1><p class="date">Winter 2026</p><div class="lines"><a href="/shingle"><b>Pea shingle</b><i>grows up</i></a><a href="/driveway"><b>At home</b><i>with a driveway</i></a><a href="/letters"><b>Your letters</b><i>We read both</i></a></div></div>
  <section class="contents"><h2>In this issue</h2><ol><li><b>12</b><a href="/shingle"><h3>The quiet confidence of pea shingle</h3><p>For years it was the stone you got by default. Now it is the stone people mean.</p></a></li><li><b>26</b><a href="/driveway"><h3>At home with a driveway</h3><p>Twenty metres long, forty years old, and still surprised by post.</p></a></li><li><b>58</b><a href="/letters"><h3>Letters</h3><p>A reader finds a stone in his shoe and asks the right question.</p></a></li></ol></section>
  <section class="editor"><div class="round">${one(11)}</div><div><h2>From the editor</h2><p>People ask me when gravel became modern. I tell them it was always modern. It was waiting on the ground while we were looking at tiles.</p><p>In this issue we slow down. We crunch. We ask what lies beneath, and it is a thin fabric sheet that stops the weeds.</p><p class="sig">Cornelia Pebblewick</p></div></section>${foot(1)}`);
}
function shingle(ctx) {
  ctx.title('The quiet confidence of pea shingle');
  ctx.html(`${head()}<article><div class="opening"><h1>The quiet confidence of <i>pea shingle</i></h1><p class="stand">For years it was the stone you got by default. Now it is the stone people mean.</p><p class="by">Words by Rowan Tarmack</p></div><div class="wide">${stones(23, 1200, 460, 34, WARM, '#8a6f58')}</div><p class="cap">Pea shingle, resting. Photographed from above, standing on a chair.</p>
  <div class="text"><p class="drop">There is a sound a garden path makes when it is glad you came. It is not a creak or a click. It is a crunch, but a small one, like a horse eating a very good biscuit. That sound is pea shingle, and in 2026 it is everywhere.</p><p>“I used to be a slate person,” says Imelda, 52, who asked us not to print her postcode, then told us twice. “Slate is all edges. You feel judged. With shingle you just arrive.”</p><p>The stones are between six and ten millimetres across, which experts call “about a pea”. They were made by rivers, slowly, for no money. A river will take a sharp rock and simply wear it down with patience until it is pleasant. Most of us have a relative like this.</p><blockquote>Slate is all edges. With shingle, you just arrive.</blockquote><p>It isn’t for everyone. Cats distrust it. Prams sink. A man in Nether Gasp has been raking the same circle since spring and says he is “close”. But walk across it at dusk with a cup of something hot, and you will hear yourself being expected.</p><p>I asked Imelda what she would say to someone still on the fence. She thought for a long time. “What’s the fence standing in?” she said. We both looked down.</p></div></article><nav class="next"><span>Next</span><a href="/driveway">At home with a driveway</a></nav>${foot(12)}`);
}
function driveway(ctx) {
  ctx.title('At home with a driveway');
  const qa = [['You’ve been in the same place for forty years.', 'I have. People come and go. Mostly up me, then down me. You learn not to take it personally.'], ['What is a normal day like?', 'Car leaves at eight. Then it’s my time. A blackbird, usually. The post at eleven, which I still find exciting. Car comes back at six and we don’t talk about it.'], ['How do you stay in shape?', 'I don’t. Nobody tells you this, but gravel migrates. A third of me is on the lawn. I have stones in the kitchen. I’m told there is some of me in Portugal, in a boot.'], ['Were you ever tempted by tarmac?', '(A long silence.) My brother is tarmac. We send cards.'], ['What would you tell a younger driveway?', 'Drain.']];
  ctx.html(`${head()}<article class="talk"><div class="split"><div class="tall">${stones(31, 520, 760, 44, GREY, '#5d5a55')}</div><div class="opening"><h1>At home with <i>a driveway</i></h1><p class="stand">Twenty metres long, forty years old, and still surprised by post. We sat down with one of the great surfaces.</p><p class="by">Interview by Cornelia Pebblewick</p></div></div><dl>${qa.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl></article><nav class="next"><span>Next</span><a href="/letters">Letters</a></nav>${foot(26)}`);
}
function letters(ctx) {
  ctx.title('Letters to Modern Gravel');
  const l = [['A stone in my shoe', 'Sir, I found a stone in my shoe on Tuesday. I was annoyed, then curious, then moved. It was a flint. I have put it on the windowsill. My question is: whose shoe am I in?', 'G. Lacey, Upper Wickling'], ['Wrong magazine', 'I ordered “Modern Travel”. I have now read four issues of yours. Please do not fix this.', 'Name withheld, happily'], ['Sand', 'When will you cover sand? It is only gravel that kept going.', 'P. Dunes'], ['The colour of issue 40', 'The grey on your last cover was not the grey of real granite. My wife says I should let it go. I have enclosed the granite.', 'H. Boulding. (It has arrived. Our letterbox has not recovered. Ed.)']];
  ctx.html(`${head()}<article class="post"><h1><i>Letters</i></h1><div class="cols">${l.map(([t, b, n]) => `<section><h2>${t}</h2><p>${b}</p><p class="from">${n}</p></section>`).join('')}</div><div class="wide low">${stones(44, 1200, 260, 30, BLUE, '#4b5259')}</div><p class="cap">Letter of the issue wins a handful.</p></article><nav class="next"><span>Back to</span><a href="/">The cover</a></nav>${foot(58)}`);
}
