// Indoors, a weather service for the inside of a house. Glassmorphism.
import { about } from './kit.js';

export const fonts = ['200 16px Outfit', '400 16px Outfit'];
// Each room: name, temperature, what it's like, colours for the sky behind the glass, readings, and warnings.
const ROOMS = {
  kitchen: ['Kitchen', 23, 'Steamy, with a kettle later', ['#ff9a5a', '#ff5e7e', '#ffd36e', '#b04bd8'], [['Crumbs', '80%'], ['Wind', 'From the oven'], ['Visibility', 'Poor. Onions'], ['Pressure', 'High. Guests at 7']], 'Yellow warning of toast. Smoke is expected in the hallway by breakfast.', ['Kettle', 'Steam', 'Toast', 'Smoke', 'Calm', 'Dishes']],
  living: ['Living room', 20, 'Mostly sofa', ['#4f8cff', '#7a5cff', '#38d1e0', '#f08bd8'], [['Cushions', '4, scattered'], ['Wind', 'From the dog'], ['Visibility', 'Good, except the remote'], ['Pressure', 'Someone wants to talk']], 'A blanket front is moving in from the armchair. It may take your feet.', ['Bright', 'Telly', 'Telly', 'Nap', 'Telly', 'Snoring']],
  bathroom: ['Bathroom', 28, 'Tropical, then freezing', ['#1fc8b0', '#2b86e8', '#a8f0d0', '#4f5be0'], [['Rain', '100%, from above'], ['Wind', 'No comment'], ['Mirror', 'Fog until noon'], ['Floor', 'A shock']], 'Someone turned on a tap downstairs. Ice for four seconds.', ['Mist', 'Rain', 'ICE', 'Rain', 'Fog', 'Drip']],
  hallway: ['Hallway', 14, 'Draughty', ['#6b7fd0', '#3a4a9a', '#9fc4e8', '#7a63b8'], [['Post', 'Light, mostly bills'], ['Wind', 'Under the door'], ['Shoes', 'Drifting to 30 cm'], ['Umbrellas', 'None when needed']], 'Socks may be lost between here and the laundry. Travel in pairs.', ['Draught', 'Post', 'Draught', 'Keys?', 'Draught', 'Creak']],
  fridge: ['The fridge', 4, 'Dark, unless you look', ['#5cc4ff', '#2a62d8', '#c8f2ff', '#6f8cff'], [['Light', 'Allegedly'], ['Milk', 'Turning'], ['Cheese', 'Ageing well'], ['That tub', 'Unknown']], 'The tub at the back has formed its own weather. Do not name it.', ['Dark', 'Light!', 'Dark', 'Dark', 'Light!', 'Dark']],
  undersofa: ['Under the sofa', 17, 'Heavy dust, scattered coins', ['#8a6a5c', '#4d3b63', '#c79a72', '#3a4766'], [['Coins', '2 or 3'], ['Dust', '7 bunnies'], ['Light', 'A rumour'], ['Remote', 'Here. All along']], 'Something down here has a pulse. It is probably a toy.', ['Dark', 'Dust', 'A foot', 'Dust', 'Broom', 'Dark']],
};
const SKY = { Steam: 'c', Smoke: 'c', Mist: 'c', Fog: 'c', Dust: 'c', Rain: 'r', Drip: 'r', Dishes: 'r', Kettle: 's', Bright: 's', Toast: 's', 'Light!': 's', Telly: 's' };
const sign = w => ({ s: '<circle cx="16" cy="16" r="6"/><path d="M16 4v3M16 25v3M4 16h3M25 16h3M7.5 7.5l2 2M22.500 22.500l2 2M24.500 7.500l-2 2M9.500 22.500l-2 2"/>', r: '<path d="M10 17a5 5 0 0 1 1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8zM12 21l-1 4M17 21l-1 4M22 21l-1 4"/>', c: '<path d="M10 22a5 5 0 0 1 1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z"/>', m: '<path d="M21 19a8 8 0 1 1-7-12 7 7 0 0 0 7 12z"/>' })[SKY[w] || 'm'].replace(/\.500/g, '.5');
const NOTE = about('Look through', `<p>About this design: glassmorphism, which spread around 2020. Panels are frosted glass floating over something colourful.</p><p>It only works when there is something behind to blur, so the background is always bright and slowly moving. Panels are pale and see-through, with a thin light edge where glass would catch the lamp. Layers show what is in front. Text stays white and large, because glass is hard to read on.</p>`);

export default function (ctx) {
  if (ctx.path !== '/') return ctx.missing();
  ctx.html(`<div class="sky" aria-hidden="true"><i></i><i></i><i></i><i></i></div><main><header><p class="brand">Indoors</p><p class="when"></p></header>
    <section class="big glass"><p class="room"></p><p class="deg"></p><p class="like"></p></section>
    <nav class="rooms glass" aria-label="Rooms">${Object.entries(ROOMS).map(([k, r]) => `<button data-room="${k}"><span>${r[0]}</span><b>${r[1]}°</b></button>`).join('')}</nav>
    <section class="warn glass"><svg viewBox="0 0 32 32" width="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 5L29 27H3zM16 13v7M16 23.500v.1"/></svg><p></p></section>
    <section class="hours glass"><h2>Next six hours</h2><ol></ol></section>
    <section class="facts"></section>
    <footer><p>Forecasts are made by standing in the doorway for a minute. Outside is not covered.</p>${NOTE}</footer></main>`.replace('23.500', '23.5'));
  const day = new Date().toLocaleDateString('en-GB', { weekday: 'long' });
  ctx.$('.when').textContent = day;
  function show(k) {
    const [name, deg, like, sky, facts, warn, next] = ROOMS[k];
    ctx.save('room', k);
    ctx.title('Indoors: ' + name);
    sky.forEach((c, i) => ctx.page.style.setProperty('--s' + i, c));
    ctx.$('.room').textContent = name; ctx.$('.deg').textContent = deg + '°'; ctx.$('.like').textContent = like; ctx.$('.warn p').textContent = warn;
    ctx.$('.facts').innerHTML = facts.map(([a, b]) => `<article class="glass"><h3>${a}</h3><p>${b}</p></article>`).join('');
    const h = new Date().getHours();
    ctx.$('.hours ol').innerHTML = next.map((w, i) => `<li><span>${i ? String((h + i) % 24).padStart(2, '0') + ':00' : 'Now'}</span><svg viewBox="0 0 32 32" width="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sign(w)}</svg><b>${w}</b></li>`).join('');
    ctx.$$('[data-room]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.room === k)));
  }
  ctx.$$('[data-room]').forEach(b => b.addEventListener('click', () => { ctx.play('drip'); show(b.dataset.room); }));
  const last = ctx.load('room', 'living');
  show(ROOMS[last] ? last : 'living');
}
