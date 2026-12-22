// The Arcade: every game, how you are doing at it, and today's puzzles.
import { h, on } from '../core/util.js';
import { register, openWindow, launch } from '../core/wm.js';
import { icon, glyph } from '../core/icons.js';
import { button } from '../core/ui.js';
import { GAMES } from '../games/index.js';
import { openGame, saved, badges, badgeRow, dailyDone } from '../games/kit.js';
import { SCENES } from '../games/scenes.js';

for (const g of GAMES) register({ id: g.id, name: g.name, icon: g.id, single: true, game: true, open: args => openGame(g.id, args) });

const DAILY = [['meniscus', 'Today’s tray'], ['lilypads', 'Today’s pond']];

function open() {
  const list = h('div', { class: 'arcade' });
  let shown = null; // the game whose badges are open
  function draw() {
    const have = badges(), got = GAMES.reduce((n, g) => n + g.badges.filter(b => have[g.id + '.' + b.id]).length, 0);
    const y = list.scrollTop;
    list.replaceChildren(
      h('div', { class: 'daily' }, DAILY.map(([id, label]) => {
        const s = saved(id), done = dailyDone(id);
        return h('button', { class: 'today today-' + id + (done ? ' done' : ''), onclick: () => launch(id, { daily: true }) }, icon(id),
          h('span', null, h('b', null, label), h('small', null, done ? s.streak > 1 ? `Done, ${s.streak} days running` : 'Done. A new one at midnight' : 'New today')), done && glyph('tick', 18));
      })),
      h('div', { class: 'games' }, GAMES.map(g => {
        const mine = g.badges.filter(b => have[g.id + '.' + b.id]).length, scene = h('button', { class: 'scene-art', 'aria-label': 'Play ' + g.name, onclick: () => launch(g.id) });
        scene.innerHTML = SCENES[g.id];
        return h('article', { class: 'g-card g-' + g.id }, scene,
          h('div', { class: 'g-words' }, h('h3', null, g.name), h('p', null, g.blurb),
            h('div', { class: 'g-foot' }, button('Play', () => launch(g.id), { class: 'primary' }), h('span', null, g.score(saved(g.id))),
              h('button', { class: 'g-badges', 'aria-expanded': String(shown === g.id), 'aria-label': `${g.name} badges: ${mine} of ${g.badges.length}`, onclick: () => { shown = shown === g.id ? null : g.id; draw(); } }, g.badges.map(b => h('i', { class: have[g.id + '.' + b.id] ? 'got' : '' }))))),
          shown === g.id && badgeRow(g.id));
      })),
      h('p', { class: 'tally' }, `${got} of ${GAMES.reduce((n, g) => n + g.badges.length, 0)} badges found`));
    list.scrollTop = y;
  }
  draw();
  const off = on('games', draw);
  const win = openWindow({ app: 'arcade', title: 'Arcade', width: 780, height: 600, minW: 340, minH: 300, body: list,
    menus: () => [{ title: 'Games', items: GAMES.map(g => ({ label: g.name, action: () => launch(g.id) })) }] });
  win.onclose = off;
  return win;
}
register({ id: 'arcade', name: 'Arcade', icon: 'arcade', single: true, open });
