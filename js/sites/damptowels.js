// The Damp Towels, a band. A punk zine: scissors, glue and somebody else's photocopier.
import { about, dice } from './kit.js';

export const fonts = ['400 16px Anton', '400 16px "Archivo Black"', '700 16px "Courier Prime"', '500 16px "Bodoni Moda"', '700 16px "Comic Neue"'];
const FACES = ['Anton', '"Archivo Black"', '"Bodoni Moda"', '"Courier Prime"', 'Oswald', '"Comic Neue"', 'Unbounded'];
// Letters cut out of different newspapers.
const ransom = (text, seed) => { const r = dice(seed); return `<span class="ransom" aria-label="${text}">${text.split(' ').map(w => `<span class="word" aria-hidden="true">${[...w].map(c => { const k = Math.floor(r() * 4); return `<i class="k${k}" style="font-family:${FACES[Math.floor(r() * FACES.length)].replace(/"/g, "'")};rotate:${(r() * 16 - 8).toFixed(1)}deg;font-size:${(.86 + r() * .32).toFixed(2)}em;translate:0 ${(r() * 10 - 5).toFixed(0)}%">${r() > .72 ? c.toLowerCase() : c.toUpperCase()}</i>`; }).join('')}</span>`).join(' ')}</span>`; };
const towel = (x, y, w, h, tone, face, tilt) => `<g class="towel" style="--d:${(x % 7) * -.13}s"><g transform="translate(${x} ${y}) rotate(${tilt})"><path d="M0 0H${w}Q${w - 6} ${h / 2} ${w + 4} ${h}Q${w / 2} ${h + 14} -4 ${h}Q6 ${h / 2} 0 0z" fill="${tone}"/><path d="M2 ${h - 34}Q${w / 2} ${h - 22} ${w} ${h - 34}V${h - 24}Q${w / 2} ${h - 12} 0 ${h - 24}z" fill="#fff" opacity=".7"/><path d="M8-14h9V12H8zM${w - 18}-14h9V12h-9z" fill="#ddd" stroke="#000" stroke-width="2"/><g transform="translate(${w / 2} ${h * .34})">${face}</g></g></g>`;
const eyes = (a, b, m) => `<ellipse cx="-19" cy="0" rx="13" ry="${a}" fill="#fff"/><ellipse cx="19" cy="0" rx="13" ry="${b}" fill="#fff"/><circle cx="-16" cy="2" r="5"/><circle cx="16" cy="2" r="5"/>${m}`;
const BAND = `<svg viewBox="0 0 640 400" aria-hidden="true"><defs><radialGradient id="spot"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#aaa"/></radialGradient></defs><rect width="640" height="400" fill="url(#spot)"/><path d="M-10 60Q320 96 650 50" fill="none" stroke="#000" stroke-width="5"/>
  ${towel(48, 72, 116, 196, '#4a4a4a', eyes(13, 6, '<path d="M-20 34q20-14 40 0" fill="none" stroke="#000" stroke-width="7"/>'), 3)}${towel(204, 82, 124, 226, '#1c1c1c', eyes(15, 15, '<ellipse cy="38" rx="25" ry="19"/><path d="M-12 30h24" stroke="#fff" stroke-width="6"/>'), -2)}${towel(366, 80, 110, 188, '#5c5c5c', eyes(5, 5, '<path d="M-16 34h32" stroke="#000" stroke-width="7"/>'), 2)}${towel(506, 66, 104, 172, '#333', eyes(14, 9, '<path d="M-20 28q20 24 40 0z"/>'), -5)}
  <g transform="translate(150 246) rotate(-24)"><path d="M0 0q-44-14-52 24t30 42q30 6 44-10 34-2 34-32T0 0z" fill="#111"/><path d="M34 14L196-2v18L36 32z" fill="#222"/><path d="M190-12h36v36h-36z" fill="#000"/><circle cx="8" cy="30" r="12" fill="#fff"/></g><g transform="translate(330 330)"><ellipse cx="180" cy="26" rx="74" ry="50" fill="#222"/><ellipse cx="180" cy="26" rx="56" ry="37" fill="#eee"/><text x="180" y="34" text-anchor="middle" font-family="Anton" font-size="27">DAMP</text><path d="M80-34l74 14M246-28l70-16" stroke="#000" stroke-width="8"/></g></svg>`;
// Songs: a chord on every beat, two notes thick, with drums. Each verse is one line of words per bar.
const N = { E: 82.4, G: 98, A: 110, B: 123.5, C: 130.8, D: 146.8 };
function song(chords, bpm, lead) {
  const beat = 60 / bpm, out = [];
  [...chords].forEach((c, i) => {
    const t = i * beat, f = N[c];
    if (f) for (const h of [0, .5]) { out.push([f, t + h * beat, beat * .46, 1], [f * 1.5, t + h * beat, beat * .46, .8], [f * 2, t + h * beat, beat * .4, .5]); }
    out.push(i % 2 ? ['hat', t, .16, 1.6] : ['drum', t, .14, 1.3], ['hat', t + beat / 2, .04, .7]);
    const l = lead?.[i % lead.length];
    if (l && l !== '.') out.push([N[l] * 4, t, beat * .8, .55]);
  });
  return { notes: out, long: chords.length * beat, bar: beat * 4 };
}
const SONGS = [
  ['Hang Me Out', '0:12', song('EEGAEEGAEEGAEEDDAACCAACCEEGAEEEE', 158, 'B..D..B.'), ['HANG ME OUT', 'I DON’T CARE', 'DRIP DRIP DRIP', 'ON YOUR STAIR', 'WET! WET!', 'NOT DRY YET!', 'HANG ME OUT', '(peg solo)']],
  ['Cold Floor', '0:10', song('AAAAGGGGAAAACCDDAAAAGGGGCCDDAAAA', 184), ['one foot OUT', 'one foot IN', 'WHO DESIGNED', 'THIS BATHROOM', 'COLD', 'FLOOR', 'COLD FLOOR', 'ow']],
  ['Who Used My Towel', '0:14', song('E.E.E.E.GGAAE.E.E.E.GGAABBBBAAAAEEEE', 152, 'E.G.A.G.'), ['who', 'who', 'WHO USED IT', 'who', 'who', 'IT WAS DRY AT NINE', 'BARRY', 'IT WAS BARRY', 'BARRY!!!']],
];
const NOTE = about('who made this rubbish', `<p>About this design: the punk zine, from about 1976. Fans made their own magazines with scissors, glue, a typewriter and a photocopier at work.</p><p>So it is black and white plus one colour, since that is all the copier had. Letters are cut from newspapers, photographs are blown up until you can see the dots, and nothing is level because nobody owned a ruler. The mess is a point: anybody could make one, including you.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.title('THE DAMP TOWELS');
  ctx.html(`<header><p class="strip s1">issue 3. or 4. free if you take it</p><h1>${ransom('The Damp Towels', 77)}</h1><div class="photo"><div class="dots">${BAND}</div><b class="tape t1"></b><b class="tape t2"></b></div><p class="strip s2">left to right: Barry, Flannel, The Other One, Hand Towel (drums)</p><p class="shout">LOUD. SLIGHTLY WET.</p></header>
  <section class="play"><h2>${ransom('Songs', 12)}</h2><p class="strip">we know three. here they are</p><ul>${SONGS.map((s, i) => `<li><button data-song="${i}"><span class="go">PLAY</span><b>${s[0]}</b><i>${s[1]}</i></button></li>`).join('')}</ul><p class="words" aria-live="off"><span>(silence)</span></p></section>
  <section class="talk"><h2>${ransom('We asked them', 31)}</h2><div class="cut c1"><p>Q. How did the band start?</p><p>FLANNEL: On a line. There was nothing else to do. You hang about.</p></div><div class="cut c2"><p>Q. Who are you angry with?</p><p>BARRY: Radiators.</p></div><div class="cut c3"><p>Q. Would you ever go soft?</p><p>THE OTHER ONE: We did a photo shoot for a hotel once. A tall one. We were folded. I don’t want to talk about it.</p></div></section>
  <section class="gigs"><h2>${ransom('Gigs', 5)}</h2><ol><li><b>TUES</b> The bathroom. With support from the extractor fan</li><li><b>FRI</b> Platform 1, Lower Wickling. <a href="//lwr.pond/">There is one train</a></li><li><b>SAT</b> <s>The library</s> asked to leave</li><li><b>SUN</b> Benefit night for <a href="//leftsocks.pond/">the socks</a>. Bring one</li></ol></section>
  <section class="diy"><div><svg viewBox="0 0 60 120" aria-hidden="true"><path d="M14 4h12l3 58-6 54H9zM46 4H34l-3 58 6 54h14z" fill="none" stroke="#000" stroke-width="4" stroke-linejoin="round"/><path d="M8 44h44" stroke="#000" stroke-width="6"/></svg><p>this is a peg</p></div><div><svg viewBox="0 0 60 120" aria-hidden="true"><path d="M14 4h12l3 58-6 54H9zM46 4H34l-3 58 6 54h14z" fill="none" stroke="#000" stroke-width="4" stroke-linejoin="round" transform="rotate(12 30 60)"/><path d="M8 38l44 12" stroke="#000" stroke-width="6"/></svg><p>this is a different peg</p></div><div class="now">NOW GO AND GET WET</div></section><footer>${NOTE}</footer>`);
  let stop = null, on = -1, turn = 0;
  const halt = () => { stop?.(); stop = null; on = -1; turn++; ctx.page.classList.remove('live'); ctx.$$('[data-song]').forEach(b => { b.removeAttribute('data-on'); b.querySelector('.go').textContent = 'PLAY'; }); };
  const word = w => { const el = ctx.$('.words'); el.innerHTML = ''; const s = document.createElement('span'); s.textContent = w; s.style.rotate = (Math.random() * 8 - 4) + 'deg'; el.append(s); };
  ctx.$$('[data-song]').forEach((b, i) => b.addEventListener('click', () => {
    const again = on === i;
    halt();
    if (again) return word('(you stopped it. fair)');
    const [, , s, lines] = SONGS[i], mine = turn;
    on = i; stop = ctx.tune(s.notes, { type: 'sawtooth', vol: .055 });
    b.dataset.on = ''; b.querySelector('.go').textContent = 'STOP'; ctx.page.classList.add('live');
    ctx.page.style.setProperty('--beat', s.bar / 4 + 's');
    lines.forEach((l, k) => ctx.later(k * s.bar * 1000, () => { if (mine === turn) word(l); }));
    ctx.later(s.long * 1000 + 300, () => { if (mine === turn) { halt(); word('THANK YOU GOODNIGHT'); } });
  }));
}
