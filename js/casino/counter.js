// The prize counter. A prize is worked by whichever app it belongs to, which asks bank.has(id).
import { h, store, emit } from '../core/util.js';
import { thingUrl } from '../core/things.js';
import { set } from '../core/settings.js';
import { launch } from '../core/wm.js';
import { note } from '../core/sound.js';
import { dialog, complain } from '../core/ui.js';
import * as fs from '../core/fs.js';
import { AFTER_HOURS } from '../core/wallpaper.js';
import { bank, buy, has, change, give, count } from './bank.js';
import { PEBBLE } from './scene.js';

const art = s => { const e = h('span', { class: 'prize-art', 'aria-hidden': 'true' }); e.innerHTML = `<svg viewBox="0 0 64 64">${s}</svg>`; return e; };
const pic = id => h('img', { class: 'prize-art', src: thingUrl(id), alt: '' });
const GOOSE = '<path d="M14 45c-2-10 6-17 17-17 5 0 8-1 8-6V15c0-6 4-9 9-9s8 3 8 7l6 3c1 1 0 3-2 3l-8 .4c-1 2-1 5-1 9 0 14-8 24-21 24-9 0-15-2-16-7.4z" fill="#fff"/><path d="M14 45c-2-10 6-17 17-17-4 6-3 15 8 17-6 5-16 6-25 0z" fill="#c9d6ee"/><path d="M55.5 12.5l7 3c1 1 0 3-2 3l-7 .5z" fill="#ff9a2e"/><circle cx="50.5" cy="12" r="1.9" fill="#1a2140"/><path d="M27 52v6M36 52v6" stroke="#ff9a2e" stroke-width="3" stroke-linecap="round"/>';
const LEAF = '<path d="M10 12l30-5 14 12-4 30-26 8L8 40z" fill="#e8a91c"/><path d="M10 12l30-5-6 22z" fill="#fff0a8"/><path d="M40 7l14 12-20 10z" fill="#ffd34d"/><path d="M54 19l-4 30-16-20z" fill="#c98a0c"/><path d="M50 49l-26 8 10-28z" fill="#f5be30"/><path d="M24 57L8 40l26-11z" fill="#ffe27a"/><path d="M8 40l2-28 24 17z" fill="#f0b429"/>';
const BOX = '<path d="M6 22l26-10 26 10-26 11z" fill="#ffd9a6"/><path d="M6 22l26 11v25L6 46z" fill="#c98a52"/><path d="M58 22L32 33v25l26-12z" fill="#a8693a"/><path d="M18 17l27 10.5v8l-6 2.5v-8L12 19.5z" fill="#fff" opacity=".6"/>';

export const PRIZES = [
  { id: 'duck', name: 'Rubber duck', price: 1200, art: () => pic('duck'), text: 'Floats about on your desktop. Quacks if you poke it.',
    use: () => ({ label: store.get('duck', {}).away ? 'Put it out' : 'Put it away', go: () => { store.set('duck', { ...store.get('duck', {}), away: !store.get('duck', {}).away }); emit('bank'); } }) },
  { id: 'crown', name: 'Small crown', price: 4000, needs: 'duck', art: () => pic('crown'), text: 'For the duck. It has started to expect one.', missing: 'You’ll want a duck first.' },
  { id: 'gold', name: 'Gold leaf', price: 2500, art: () => art(LEAF), text: 'A brush for Dabble. Real gold, as far as the screen knows.', use: () => ({ label: 'Open Dabble', go: () => launch('dabble') }) },
  { id: 'goose', name: 'The goose', price: 2000, art: () => art(GOOSE), text: 'An instrument for Ditty. It only knows how to honk, but in tune.', use: () => ({ label: 'Open Ditty', go: () => launch('ditty') }) },
  { id: 'neon', name: 'After Hours', price: 3000, art: () => { const c = h('canvas', { class: 'prize-art wall', width: 220, height: 140 }); setTimeout(() => AFTER_HOURS[1](c.getContext('2d'), 220, 140), 30); return c; }, text: 'A wallpaper for people who should be in bed.', use: () => ({ label: 'Hang it up', go: () => set('wallpaper', 'afterhours') }) },
  { id: 'box', name: 'A large box of nothing', price: 10000, art: () => art(BOX), text: 'Guaranteed empty. No refunds.', use: () => ({ label: 'Open the box', go: openBox }) },
];

function openBox() {
  const n = store.get('nothing', 0);
  store.set('nothing', n + 1);
  const said = ['There is nothing in it. It’s a very good nothing.', 'You check again. Still nothing. You feel a bit better about it.', 'You put your whole head in. It echoes.', 'The nothing has settled in the post. Shake it before use.', 'You shake it. It makes no sound, beautifully.', 'Fine. Some of the nothing is on your desktop now. Are you happy?'];
  if (n === 5) try { const at = fs.DESKTOP + '/Nothing'; if (!fs.stat(at)) fs.write(at, ''); } catch (e) { complain(e); }
  dialog({ title: n > 5 ? 'Nothing' : 'You open the box', text: said[n] || 'Still nothing. That’s what you paid for.', art: 'deepend' });
}

const WORTH = 250;
export function counterRoom({ tell }) {
  const el = h('div', { class: 'counter' });
  function draw() {
    const b = bank(), badges = Object.keys(store.get('badges', {})).length, fresh = Math.max(0, badges - b.cashed), scroll = el.scrollTop;
    el.replaceChildren(
      h('div', { class: 'desk' }, h('div', null, h('h2', null, 'Prizes'), h('p', null, 'Everything here is paid for in pebbles. Pebbles are free, and can’t be bought or sold.')),
        h('div', { class: 'swap' }, h('p', null, fresh ? `You have ${fresh} Arcade badge${fresh > 1 ? 's' : ''} we haven’t seen.` : badges ? 'We’ve seen all your Arcade badges. Win some more.' : 'Win a badge in the Arcade and we’ll give you pebbles for it.', h('small', null, `${WORTH} pebbles each, and you keep the badge.`)),
          h('button', { class: 'gold-btn', onclick: () => { if (!fresh) return launch('arcade'); change({ cashed: badges }); give(fresh * WORTH); [523, 659, 784, 1047].forEach((f, i) => note(f, { at: i * .07, len: .2, type: 'triangle', vol: .16 })); } }, fresh ? `Get ${count(fresh * WORTH)}` : 'Go to the Arcade'))),
      h('div', { class: 'prizes' }, PRIZES.map(p => {
        const mine = has(p.id), use = mine && p.use?.(), blocked = p.needs && !has(p.needs), short = b.pebbles < p.price;
        return h('div', { class: 'prize' + (mine ? ' mine' : '') }, p.art(), h('b', null, p.name), h('p', null, !mine && blocked ? p.missing : p.text),
          mine ? use ? h('button', { class: 'clear-btn', onclick: use.go }, use.label) : h('span', { class: 'yours' }, 'It’s wearing it')
            : h('button', { class: 'gold-btn', disabled: blocked || short, 'aria-label': `Take ${p.name} for ${p.price} pebbles`, onclick: () => { if (!buy(p.id, p.price)) return; [392, 523, 659, 784, 1047].forEach((f, i) => note(f, { at: i * .09, len: .35, type: 'triangle', vol: .18 })); tell(p.id === 'duck' ? 'It’s on your desktop.' : p.id === 'neon' ? 'It’s in Settings with the other wallpapers.' : p.id === 'crown' ? 'It fits.' : 'All yours.'); } }, icon(), count(p.price)));
      })),
      h('p', { class: 'tally' }, `${count(b.spins)} plays so far. ${count(b.lost)} pebbles in, ${count(b.won)} out. Best win ${count(b.best)}.`));
    el.scrollTop = scroll;
  }
  const icon = () => { const e = art(PEBBLE); e.className = 'peb'; return e; };
  return { el, refresh: draw, focus: () => el.querySelector('button') };
}
