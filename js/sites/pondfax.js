// Pondfax. Teletext: 40 letters across, 24 down, eight colours, and a number for every page.
import { about } from './kit.js';
import { W, is } from '../story/index.js';
import { scrap } from '../story/scrap.js';

export const fonts = ['16px VT323'];
// Text markup: ^r ^g ^y ^b ^m ^c ^w ^k change the letter colour, and ^R ^G and so on change the colour behind it.
// A line that starts with # is double height and takes two rows. Any three-figure number that has a page becomes a link.
const COL = { r: '#ff3030', g: '#30f030', y: '#ffff40', b: '#4a6bff', m: '#ff50ff', c: '#40ffff', w: '#fff', k: '#000' };
// Pictures are drawn in chunky blocks: a list of strings, one letter per block.
const DUCK = ['......yyyy..........', '.....yyyyyy.........', '.....ykyyyyrr.......', '.....yyyyyyrrr......', '......yyyyy.........', 'y.....yyyy..........', 'yy...yyyyyyyy.......', 'yyyyyyyyyyyyyy......', 'yyyyyoooooyyyy......', '.yyyyyooooyyy.......', '..yyyyyyyyyy........', 'bbbbbbbbbbbbbbbbbbbb', '.bb..bbb..bb...bbb..'].map(r => r.replaceAll('o', 'w'));
const MAP = ['..........gg............', '........ggggg...........', '.......gggggggg.........', '......ggggggggg.........', '......gggggggggg........', '.....ggggbbgggggg.......', '....ggggbbbbgggggg......', '....gggggbbggggggggg....', '...ggggggggggggggggg....', '...gggggggggggggggg.....', '..ggggggggggggggggg.....', '..gggggggggggggggg......', '...gggggggggggggg.......', '....ggggggggggg.........', '......ggggggg...........', '.......ggg..............'];
const PAN = ['...c...c...c........', '..c...c...c.........', '...c...c...c........', '....................', 'rrrrrrrrrrrrrr......', 'rrrrrrrrrrrrrrwwwwww', '.rrrrrrrrrrrr.......', '..rrrrrrrrrr........'];
const PAGES = {
  100: [{ art: DUCK, x: 29, y: 3.2, w: 10 }, '#^yPONDFAX', '^cThe news, one small page at a time', '', '^gHeadlines ^w..........^y 101', '^gLost duck latest ^w...^y 102', '^gPolitics ^w...........^y 103', '^gDuck League ^w........^y 200', '^gWeather map ^w........................^y 300', '^gOn television tonight ^w..............^y 400', '^gRecipe ^w.............................^y 500', '^gQuiz ^w...............................^y 600', '^gSmall ads ^w..........................^y 700', '^gSubtitles for real life ^w............^y 888', '', '^wType a number on the keys below.', '^wOr tap one. We will not tell.', '', '', '', '^M^k Now on 400: a man looks at a shelf   '],
  101: ['#^rHEADLINES', '', '^wDuck still missing. Second duck now   ', '^wlooking for first duck              ^y102', '', '^wMayor opens door                    ^y103', '', '^wUpper Wickling loses to wind        ^y200', '', '^wSun expected to go down tonight     ^y300', '', '^wLocal man finishes shampoo and', '^wconditioner at same time. “I feel', '^wnothing,” he says', '', '^wLeft socks block road, all facing', '^wthe same way', '', '^gWeb: ^wleftsocks.pond'],
  102: ['#^yDUCK STILL MISSING', '', '^cA duck last seen on Monday has still', '^cnot been seen on Tuesday.', '', '^wThe duck, a duck, is brown and answers', '^wto bread.', '', '^wA second duck went out to look for it', '^wand is having “a lovely time”, says a', '^wthird duck.', '', '^wPeople are asked to check sheds, baths', '^wand under any large hats.', '', '^gUpdate, 4 minutes ago:', '^wThe duck has been found. It was behind', '^wthe other duck.', '', '^yMore ducks 200          Headlines 101'],
  103: ['#^mMAYOR OPENS DOOR', '', '^cThe mayor has opened a door at the', '^ctown hall after a four-year delay.', '', '^wIt cost more than planned because it', '^wsaid PULL.', '', '^w“This is a door for everyone,” the', '^wmayor told a crowd of six, who then', '^wwent through it one at a time.', '', '^wThe door will now be closed for', '^wrepairs.', '', '^gThe opposition says it would have used', '^gthe window.', '', '', '^yHeadlines 101'],
  200: ['#^gDUCK LEAGUE', '^c                       P  W  D  Bread', '^w1  Nether Gasp Mallards ^y5  5  0   41', '^w2  Weir Wanderers       ^y5  3  1   30', '^w3  Reedbed Rovers       ^y5  3  0   28', '^w4  Lower Wickling       ^y5  1  2   12', '^w5  One Swan             ^y5  1  0  ALL', '^w6  Upper Wickling       ^y4  0  1    2', '', '^gLatest', '^wUpper Wickling 0        Wind 3', '^wOne Swan       1        Referee 0', '^wReedbed        2        Reedbed 2', '', '^cUpper Wickling have asked for the wind', '^cto be tested.', '', '^wThe swan was not available for comment.', '^wNobody asked it twice.', '', '^yThe other sport 201     Index 100'],
  201: ['#^gTHE OTHER SPORT', '', '^cThumbs', '^wBig Nina holds the doorbell for a 41st', '^whour. The people inside are pretending', '^wto be out.', '', '^cSitting', '^wQualifying went on until everyone had', '^wgot up. The winner has not been told.', '', '^cSnail racing', '^wLive. The race began in May.', '', '^cHide and seek', '^wThe 2019 final continues.', '', '', '', '^yDuck League 200         Index 100'],
  300: [{ art: MAP, x: 1, y: 3, w: 21 }, '#^cWEATHER MAP', { at: [26, 4], t: '^wNorth ^y9' }, { at: [26, 5], t: '^wHill, on top' }, { at: [26, 8], t: '^wThe lake ^c4' }, { at: [26, 9], t: '^wWet all day,' }, { at: [26, 10], t: '^was usual' }, { at: [26, 13], t: '^wSouth ^y12' }, { at: [26, 14], t: '^wSun, seen' }, { at: [26, 15], t: '^wby Pat' }, { at: [0, 19], t: '^gOutlook: ^wmore of it, then less.' }, { at: [0, 20], t: '^wPack a coat you do not mind.' }, { at: [0, 21], t: '^yFor weather in your house: ^windoors.pond' }],
  400: ['#^yTONIGHT', '', '^c18.00 ^wA Man Looks at a Shelf', '^g      Live. He may move the vase.', '^c18.30 ^wNews, but calmly', '^c19.00 ^wCooking for One and a Half', '^g      This week, who is the half?', '^c19.30 ^wAntiques You Broke', '^c20.00 ^wDetective Loaf', '^g      The butler did it. Loaf is the', '^g      butler. Part 1 of 9', '^c21.00 ^wBird or Bag?', '^c21.30 ^wFilm: The Long Queue', '^g      A queue. Some strong looks.', '^c23.40 ^wThe shelf again, by moonlight', '^c00.10 ^wClosedown. Please go to bed.', '', '^mSubtitles on 888', '', '^yIndex 100'],
  500: [{ art: PAN, x: 23, y: 2, w: 15 }, '#^rTOAST SOUP', '', '^cYou need', '^w1 toast', '^w1 soup', '^wSome bravery', '', '', '^cHow', '^w1 ^gMake the soup. Use a different', '^g  recipe for this. We have not got one.', '^w2 ^gMake the toast.', '^w3 ^gIntroduce them slowly.', '^w4 ^gWait. ^wDo not lift the lid. There is', '^w  no lid. You should have had a lid.', '', '^mServes 4 people or 1 evening.', '', '^cNext week: soup toast', '^yIndex 100'],
  700: ['#^mSMALL ADS', '', '^yFOR SALE ^wHat. Barely used. Tel. Gasp 4', '', '^yWANTED ^wRight sock, red. Long story.', '^w  See leftsocks.pond', '', '^ySWAP ^wMy brother’s drum kit for quiet.', '', '^yFREE ^wBricks. We keep finding more.', '^w  See brick.pond', '', '^yLESSONS ^wLearn to whistle by post.', '^w  Send breath.', '', '^yHELLO ^wMum. It is Rowan. I am on page', '^w  700.', '', '', '^yIndex 100'],
  404: ['#^wPAGE NOT FOUND', '', '^cYou found it, though.', '', '^wThis is the page about the page that is', '^wnot here. It is quite proud of itself.', '', '^wIt gets about four visitors a year and', '^wthey all say the same thing.', '', '^gGo on. Say it.', '', '', '', '', '', '', '', '^yBack to the index 100'],
};
PAGES[W.pondfax.n] = W.pondfax.lines;
const QUIZ = [['How many ducks make a crowd?', ['Three', 'Two and a goose', 'Any, if you have bread', 'Eleven'], 2, 'Correct. We have seen it happen.'], ['What is a brick’s favourite time?', ['Noon', 'It has no favourite', 'Four', 'Load o’clock'], 1, 'Correct. A brick is above that.'], ['Which floor does the Hotel Perpendicular not have?', ['Thirteen', 'Twelve', 'A wooden one', 'Forty-one'], 0, 'Correct. Please do not press it.'], ['Where is the remote?', ['Kitchen', 'In your hand', 'Fridge', 'Under the sofa'], 3, 'Correct. It always was.']];
const SUBS = ['[A CHAIR IS SAT IN]', '[YOU BREATHE, FAIRLY WELL]', '[SOMEBODY ELSE’S FRIDGE]', '[TENSE MUSIC, NEXT DOOR]', '[THE COMPUTER HUMS, OFF KEY]', '[A THOUGHT, INTERRUPTED]', '[DISTANT DUCK]', '[NOTHING, BUT LOUDER]', '[THEY KNOW YOU ARE READING THIS]', '[SHOE NOISES]'];
const NOTE = about('?', `<p>About this design: Teletext, the text pages hidden in television signals from the 1970s until the 2010s.</p><p>A page is 40 letters wide and 24 lines tall, and that is the whole budget. There are eight pure colours, on black, and pictures are built from the same blocks as the letters. With so little room, colour does the work of a layout: yellow for numbers, cyan for the opening line, white for the rest. You ask for pages by number and wait for them to come round.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.title('Pondfax');
  ctx.html(`<div class="set"><div class="tube"><p class="bar"><span class="p"></span><span class="name"> PONDFAX </span><span class="n"></span><span class="t"></span></p><div class="body"></div><div class="fast"></div></div></div><div class="glued"></div>
    <div class="pad"><div class="keys" role="group" aria-label="Page number">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>${NOTE}</div>`);
  const body = ctx.$('.body');
  let page = 100, typed = '', spin = 0, quiz = 0, right = 0, told = null, sub = 0;
  const exists = n => PAGES[n] || n === 600 || n === 888;
  // Turns the colour codes into coloured letters.
  const ink = text => {
    let out = '', fg = 'w', bg = '';
    for (const bit of text.split(/(\^[a-zA-Z])/)) {
      const m = /^\^([a-zA-Z])$/.exec(bit);
      if (m) { if (COL[m[1]]) fg = m[1]; else bg = m[1].toLowerCase(); continue; }
      if (bit) out += `<span style="color:${COL[fg]}${bg ? ';background:' + COL[bg] : ''}">${bit.replace(/\b[1-8]\d\d\b/g, n => exists(+n) ? `<a href="#" data-page="${n}">${n}</a>` : n)}</span>`;
    }
    return out;
  };
  const picture = o => { const w = o.art[0].length, h = o.art.length; return `<svg class="art" style="--x:${o.x};--y:${o.y};--w:${o.w};--h:${(o.w * h / w).toFixed(2)}" preserveAspectRatio="none" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${o.art.flatMap((r, y) => [...r].map((c, x) => c === '.' ? '' : `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${COL[c]}"/>`)).join('')}</svg>`; };
  const link = t => /<a href="#" data-page="(\d+)"/.exec(t)?.[1];
  function paint(list) {
    let row = 0;
    body.innerHTML = list.map(l => {
      if (l.art) return picture(l);
      if (l.t) return `<p class="ln" style="--y:${l.at[1]};--x:${l.at[0]}">${ink(l.t)}</p>`;
      const big = l[0] === '#', y = row; row += big ? 2 : 1;
      const html = ink(big ? l.slice(1) : l), to = link(html), only = to && html.match(/data-page/g).length === 1;
      return `<p class="ln${big ? ' big' : ''}"${only ? ` data-page="${to}"` : ''} style="--y:${y}">${html || '&nbsp;'}</p>`;
    }).join('');
  }
  function fast(list) { ctx.$('.fast').innerHTML = list.map(([label, to], i) => `<button class="f${i}" ${typeof to === 'number' ? `data-page="${to}"` : `data-do="${to}"`}>${label}</button>`).join(''); }
  const WRAP = (s, n = 38) => s.split(' ').reduce((a, w) => { if ((a.at(-1) + ' ' + w).length > n) a.push(w); else a[a.length - 1] = (a.at(-1) + ' ' + w).trim(); return a; }, ['']);
  function showQuiz() {
    if (quiz >= QUIZ.length) { paint(['#^mQUIZ', '', `^wYou scored ^y${right}^w out of ^y${QUIZ.length}^w.`, '', '^c' + ['We are not angry.', 'One is still a number.', 'Half. Half of a triumph.', 'Very good. Sit down.', 'Perfect. Are you the duck?'][right], '', '^gThe prize is this page.']); fast([['Again', 'q'], ['News', 101], ['Ducks', 200], ['Index', 100]]); return; }
    const [q, a, ok, yes] = QUIZ[quiz];
    paint(['#^mQUIZ', `^cQuestion ${quiz + 1} of ${QUIZ.length}`, '', ...WRAP(q).map(l => '^w' + l), '', ...a.map((t, i) => `^${'rgyc'[i]}${'ABCD'[i]}  ^w${t}`), '', ...(told === null ? ['^gPress a coloured key.'] : told === ok ? ['^y' + yes] : [`^rNo. It was ${'ABCD'[ok]}. `, '^wDo not feel bad. Feel ' + ['wet', 'taller', 'near'][quiz % 3] + '.'])]);
    fast(told === null ? a.map((_, i) => ['ABCD'[i], 'a' + i]) : [['Next', 'n'], ['', 'z'], ['', 'z'], ['Index', 100]]);
  }
  function caption() { paint([{ at: [0, 1], t: '^gSubtitles for real life' }, { at: [0, 3], t: '^wLook around you. We will do the words.' }, { at: [Math.max(0, Math.floor((40 - SUBS[sub].length) / 2)), 17], t: '^y' + SUBS[sub] }]); }
  function show(n) {
    page = n; typed = ''; ctx.save('page', n);
    ctx.$('.scrap')?.remove();
    ctx.$('.n').textContent = n; ctx.$('.p').textContent = 'P' + n; ctx.$('.set').classList.remove('hunt');
    ctx.view.scrollTop = 0;
    if (n === 600) { quiz = right = 0; told = null; return showQuiz(); }
    fast([['News', 101], ['Ducks', 200], ['TV', 400], ['Index', 100]]);
    n === 888 ? caption() : paint(PAGES[n]);
    if (n === W.pondfax.n && !is('a')) scrap(ctx, 'a', ctx.$('.glued'), W.pondfax.small);
  }
  // The counter rolls round until it meets the page you asked for.
  function hunt(n) {
    clearInterval(spin);
    if (n === page && !ctx.$('.hunt')) return show(n);
    ctx.$('.p').textContent = 'P' + n; ctx.$('.set').classList.add('hunt'); typed = '';
    if (ctx.calm && exists(n)) return show(n);
    let i = 0, at = page;
    const steps = 14 + Math.floor(Math.random() * 10);
    spin = setInterval(() => {
      i++; at = 100 + (at - 100 + 37) % 800; ctx.$('.n').textContent = at;
      if (exists(n) && i > steps) { clearInterval(spin); ctx.play('click'); show(n); }
      if (!exists(n) && i === 60) { clearInterval(spin); page = n; ctx.$('.n').textContent = n; paint(['', '', '', '', `^wPage ^y${n}^w has been round twice and`, '^wthere is nothing on it.', '', '^cTry the index on 100.']); ctx.$('.set').classList.remove('hunt'); }
    }, 60);
  }
  ctx.off(() => clearInterval(spin));
  const press = d => {
    if (!typed && (d === '0' || d === '9')) return ctx.play('honk'); // pages run from 100 to 899
    typed += d; ctx.play('click');
    ctx.$('.p').textContent = 'P' + typed.padEnd(3, '-');
    if (typed.length === 3) hunt(+typed);
  };
  ctx.page.addEventListener('click', e => {
    const b = e.target.closest('[data-n], [data-do], [data-page]');
    if (!b) return;
    e.preventDefault();
    if (b.dataset.n) return press(b.dataset.n);
    if (b.dataset.page) { ctx.play('click'); return hunt(+b.dataset.page); }
    const d = b.dataset.do;
    if (d === 'q') { quiz = right = 0; told = null; }
    else if (d === 'n') { quiz++; told = null; }
    else if (d[0] === 'a') { told = +d[1]; const ok = told === QUIZ[quiz][2]; right += ok; ctx.play(ok ? 'glass' : 'honk'); }
    showQuiz();
  });
  const keys = e => { if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); press(e.key); } };
  ctx.view.addEventListener('keydown', keys); ctx.off(() => ctx.view.removeEventListener('keydown', keys));
  const clock = () => { const d = new Date(); ctx.$('.t').textContent = d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }).replace(',', '') + ' ' + d.toLocaleTimeString('en-GB'); };
  clock(); ctx.every(1000, clock);
  ctx.every(3800, () => { if (page === 888) { sub = (sub + 1 + Math.floor(Math.random() * (SUBS.length - 1))) % SUBS.length; caption(); } });
  const first = +ctx.query.get('page') || ctx.load('page', 100);
  show(exists(first) ? first : 100);
}
