// The institute of sitting. Bauhaus: circle, square, triangle, and no capital letters.
import { about } from './kit.js';

export const fonts = ['400 16px Jost', '700 16px Jost'];
const RED = '#d8352a', BLUE = '#1d4e9e', YELLOW = '#f2b91d', INK = '#17171a';
const COURSES = [
  ['down', 'week 1', 'the approach. bending. trust. most of our students have been sitting for years and have never once meant it.'],
  ['staying', 'weeks 2 to 5', 'you are down. now what. we practise not getting up, first for a minute, then for a lunch.'],
  ['materials', 'week 6', 'wood, steel, wool, wall. bring one thing you have sat on and be ready to defend it.'],
  ['leaning', 'week 7', 'back. to one side. on somebody. includes a field trip to a bus shelter.'],
  ['up', 'week 8', 'the final exam. we have not yet had a student pass, because they are comfortable.'],
];
const SHAPES = ['circle', 'square', 'triangle'], NAMES = { circle: 'round', square: 'square', triangle: 'pointed' };
const TINT = { circle: BLUE, square: RED, triangle: YELLOW };
const draw = (shape, x, y, w, hh, color) => shape === 'circle' ? `<ellipse cx="${x + w / 2}" cy="${y + hh / 2}" rx="${w / 2}" ry="${hh / 2}" fill="${color}"/>` : shape === 'square' ? `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${color}"/>` : `<path d="M${x} ${y + hh}L${x + w / 2} ${y}L${x + w} ${y + hh}z" fill="${color}"/>`;
const NOTE = about('form, function, footnote', `<p>about this design: bauhaus, after the german school that ran from 1919 to 1933. its teachers wanted art, craft and industry to share one plain language.</p><p>the page is built from a circle, a square and a triangle in red, yellow and blue, on a slanted, uneven balance instead of a centred one. the typeface is drawn with a compass, like paul renner’s futura. herbert bayer, who taught there, argued against capital letters: we say one sound, so why write it two ways. we agree, and we have sat down.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.title('the institute of sitting');
  ctx.html(`<header><div class="art" aria-hidden="true"><svg viewBox="0 0 520 520"><circle class="c" cx="330" cy="190" r="150" fill="${RED}"/><rect class="s" x="60" y="250" width="200" height="200" fill="${BLUE}"/><path class="t" d="M210 470L350 230L490 470z" fill="${YELLOW}"/><path d="M60 60V470H490" fill="none" stroke="${INK}" stroke-width="14"/><circle cx="330" cy="190" r="52" fill="#f1ece0"/><path d="M60 250H260M330 38V342" stroke="${INK}" stroke-width="3"/></svg></div>
    <h1>the<br>institute<br>of sitting</h1><p class="lead">to sit is to stop standing. everything else is decoration.</p></header>
  <section class="make"><div class="bench"><svg viewBox="0 0 300 330" role="img" aria-label="the chair you are designing"></svg></div>
    <div class="ask"><h2>design a chair</h2><p>one back, one seat, one leg. press a part to change it.</p><div class="parts">${['back', 'seat', 'leg'].map(p => `<button data-part="${p}"><span>${p}</span><b></b></button>`).join('')}</div><p class="verdict" aria-live="polite"></p></div></section>
  <section class="study"><h2>the course</h2><div class="wheel"><svg viewBox="-160 -160 320 320" role="group" aria-label="the five parts of the course">${COURSES.map(([n], i) => { const r = 156 - i * 27; return `<g class="ring" data-ring="${i}" role="button" tabindex="0" aria-label="${n}"><circle r="${r}"/><text y="${-r + 17.5}">${n}</text></g>`; }).join('')}</svg></div><div class="told"><h3></h3><p class="when"></p><p class="what"></p></div></section>
  <section class="staff"><h2>the masters</h2><ul><li><i class="k1"></i><b>prof. hilde stuhl</b>sat down in 1974. has notes.</li><li><i class="k2"></i><b>otto beine</b>teaches legs. stands for the whole lesson.</li><li><i class="k3"></i><b>the beanbag</b>visiting lecturer. shapeless, but well read.</li></ul></section>
  <footer><p>the institute is a building with four chairs. applications are open. please knock and remain standing.</p>${NOTE}</footer>`);

  const chair = ctx.load('chair', { back: 'square', seat: 'circle', leg: 'triangle' });
  const says = c => {
    const round = SHAPES.map(s => Object.values(c).filter(v => v === s).length);
    if (round[0] === 3) return 'this is three balls. it has already left the room.';
    if (round[1] === 3) return 'this is a cupboard. people will sit on it, and it will allow that.';
    if (round[2] === 3) return 'this is a warning.';
    if (c.seat === 'triangle') return 'form follows function. here, function has followed form out of the window. do not sit.';
    if (c.leg === 'circle') return c.back === 'square' ? 'a chair that arrives. excellent for people who are late.' : 'it rolls. the professor calls this “dynamic sitting” and won’t try it.';
    if (c.back === 'triangle') return 'sound, upright, a little judgemental. good for reading contracts.';
    return c.leg === 'triangle' ? 'balanced on one point. like all of us. grade: sit.' : 'stable, honest, slightly dull. it will outlive you. grade: sit.';
  };
  function build() {
    ctx.$('.bench svg').innerHTML = `<g class="p">${draw(chair.back, 178, 20, 90, 130, TINT[chair.back])}</g><g class="p">${draw(chair.seat, 50, 142, 200, 62, TINT[chair.seat] === TINT[chair.back] ? INK : TINT[chair.seat])}</g><g class="p">${chair.leg === 'triangle' ? `<path d="M95 204H205L150 310z" fill="${TINT.triangle}"/>` : draw(chair.leg, chair.leg === 'circle' ? 97 : 128, 204, chair.leg === 'circle' ? 106 : 44, 106, TINT[chair.leg])}</g><path d="M10 313H290" stroke="${INK}" stroke-width="6"/>`;
    ctx.$$('[data-part]').forEach(b => { b.lastChild.textContent = NAMES[chair[b.dataset.part]]; });
    ctx.$('.verdict').textContent = says(chair);
    ctx.save('chair', chair);
  }
  ctx.$$('[data-part]').forEach(b => b.addEventListener('click', () => { const p = b.dataset.part; chair[p] = SHAPES[(SHAPES.indexOf(chair[p]) + 1) % 3]; ctx.play('click'); build(); }));
  build();

  const ring = i => {
    ctx.$$('.ring').forEach((r, k) => { r.classList.toggle('on', k === i); r.setAttribute('aria-pressed', String(k === i)); });
    ctx.$('.told h3').textContent = COURSES[i][0]; ctx.$('.when').textContent = COURSES[i][1]; ctx.$('.what').textContent = COURSES[i][2];
  };
  ctx.$$('.ring').forEach((r, i) => { r.addEventListener('click', () => ring(i)); r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ring(i); } }); });
  ring(0);
}
