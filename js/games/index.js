// Every game in the Arcade.
// To add one: write js/games/<id>.js, add its icon to js/core/icons.js, then add an entry here.
// `night` gives the window light text, for games with dark scenes. `live` games pause when you look away.
// A badge with `secret` keeps its name to itself until it is found.
const badge = (id, name, how, secret) => ({ id, name, how, secret });

export const GAMES = [
  { id: 'skim', name: 'Skim', kind: 'One button', blurb: 'Throw a stone. Tap just as it touches the water. See how far it goes.',
    width: 860, height: 500, minW: 360, minH: 320, night: true, live: true, load: () => import('./skim.js'),
    score: s => s.best ? `Best throw ${Math.floor(s.best)} m` : 'Not thrown yet',
    badges: [badge('jetty', 'Clear of the jetty', 'Throw a stone 100 m'), badge('ten', 'Ten clean ones', 'Skip perfectly ten times in a row'), badge('duck', 'So sorry', 'Bounce off a duck'), badge('far', 'Out of earshot', 'Throw a stone 500 m'), badge('wall', 'It’s just a wall', 'Something is standing in the way, a long way out', true)] },
  { id: 'moths', name: 'Moths', kind: 'Keep moving', blurb: 'You hold the lantern and they follow it. Get them to the moonflower.',
    width: 520, height: 680, minW: 340, minH: 440, night: true, live: true, load: () => import('./moths.js'),
    score: s => s.best ? `Best score ${s.best}` : 'No moths yet',
    badges: [badge('dark', 'Lights out', 'Shake off a bat by putting out your lantern'), badge('forty', 'A full jumper', 'Lead thirty moths at once'), badge('five', 'Night shift', 'Reach the fifth night'), badge('book', 'Every last one', 'Find all twelve kinds of moth'), badge('alone', 'Down to one', 'Reach a moonflower with a single moth', true)] },
  { id: 'meniscus', name: 'Meniscus', kind: 'Puzzle', blurb: 'Tilt the tray and everything slides at once. Join every colour into one drop.',
    width: 560, height: 680, minW: 340, minH: 460, load: () => import('./meniscus.js'),
    score: s => { const n = Object.keys(s.done || {}).length; return n ? `${n} of 60 trays` : '60 trays'; },
    badges: [badge('tray', 'Steady hands', 'Finish the first ten trays'), badge('par', 'No spare tilts', 'Finish ten trays in the fewest tilts'), badge('daily', 'Drop of the day', 'Finish the daily tray'), badge('all', 'Every last drop', 'Finish all sixty trays'), badge('drain', 'There goes another', 'Some things are easier to lose than others', true)] },
  { id: 'lilypads', name: 'Lilypads', kind: 'Puzzle', blurb: 'Frogs are hiding under the lily pads. Work out where. You never have to guess.',
    width: 700, height: 680, minW: 340, minH: 460, load: () => import('./lilypads.js'),
    score: s => s.wins ? `${s.wins} ${s.wins === 1 ? 'pond' : 'ponds'} finished` : 'No ponds yet',
    badges: [badge('quiet', 'Not a ripple', 'Finish a pond without startling a frog'), badge('lake', 'The whole lake', 'Finish a Lake'), badge('quick', 'Quick tongue', 'Finish a Puddle in under a minute'), badge('daily', 'Pond of the day', 'Finish the daily pond'), badge('loud', 'Good morning, everyone', 'Frogs dislike being woken. Some people don’t learn', true)] },
  { id: 'tidewater', name: 'Tidewater', kind: 'Cards', blurb: 'A patience where the tide keeps turning, and the rules turn with it.',
    width: 780, height: 620, minW: 340, minH: 460, load: () => import('./tidewater.js'),
    score: s => s.wins ? `Won ${s.wins} of ${s.played}` : 'Not won yet',
    badges: [badge('win', 'High and dry', 'Win a game'), badge('own', 'All my own work', 'Win without undoing or asking for a hint'), badge('one', 'One rock', 'Win with a single rock'), badge('ten', 'Regular tides', 'Win ten games'), badge('run', 'Everything at once', 'Send a lot of cards home in one go', true)] },
];
export const gameById = id => GAMES.find(g => g.id === id);
