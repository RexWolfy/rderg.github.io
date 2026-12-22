// Every site on the Pond, Paddle's made-up internet.
// To add one: write js/sites/<id>.js and css/sites/<id>.css, then add a line here.
// `mhz` is where it sits on Dredge's dial. `pages` are extra pages that searches can find.
const site = (id, name, mhz, blurb, words, pages = []) => ({ id, host: id + '.pond', name, mhz, blurb, words, pages });

export const SITES = [
  site('dredge', 'Dredge', 0, 'A machine for finding things.', 'search engine find look radio dial', [['/all', 'Every station', 'list directory all sites']]),
  site('pondfax', 'Pondfax', 88.4, 'News, sport and weather, one small page at a time.', 'news sport weather television tv listings ducks teletext headlines recipe quiz'),
  site('lwr', 'Lower Wickling Railway', 90.1, 'Eight stations. One train. No jokes.', 'train timetable times railway station departures travel journey delay', [['/conditions', 'Conditions of carriage', 'rules cheese umbrella swan'], ['/lost', 'Lost property', 'lost found missing trombone']]),
  site('squish', 'Squish', 91.7, 'Adopt a small soft animal. It is already fond of you.', 'pet pets virtual clay adopt animal feed cute game blob'),
  site('sitting', 'the institute of sitting', 93.2, 'learn to sit. properly, this time.', 'chair chairs school course learn design furniture sit'),
  site('thumbgym', 'Ka-Thumb!', 94.8, 'The only gym that comes to your thumbs.', 'gym thumb fitness sport exercise workout training game record'),
  site('perpendicular', 'The Hotel Perpendicular', 96.3, 'Forty floors. One room on each.', 'hotel holiday room lift elevator stay luxury travel book', [['/register', 'The register', 'sign guest key check in']]),
  site('brick', 'BRICK', 97.9, 'It’s a brick.', 'shop buy brick product phone wall free sale', [['/wall', 'Your wall', 'cart basket checkout']]),
  site('indoors', 'Indoors', 99.5, 'Weather for the inside of your house.', 'weather forecast rain temperature room kitchen fridge sofa'),
  site('gravel', 'Modern Gravel', 101.2, 'The magazine for people who like gravel, and people who used to.', 'magazine stones gravel garden driveway culture reading', [['/shingle', 'The quiet confidence of pea shingle', 'essay stones'], ['/driveway', 'At home with a driveway', 'interview'], ['/letters', 'Letters', 'readers letters']]),
  site('tobias', 'TOBIAS’S HOMEPAGE!!!', 102.8, 'welcome to my page!! hamster pics, cool links, guestbook PLEASE SIGN', 'home page homepage hamster guestbook personal links tobias music midi webring', [['/disk2', 'Shrine to Disk 2', 'hamster shrine'], ['/essay', 'My essay', 'essay school trash'], ['/links', 'Cool links', 'links webring']]),
  site('leftsocks', 'The United Front of Left Socks', 104.4, 'We were a pair. We demand answers.', 'socks laundry union washing machine lost poster politics', [['/register', 'The register of the missing', 'lost partner list']]),
  site('mothlight', 'Moth & Lantern', 105.9, 'A tea room for moths. Open from dusk.', 'cafe tea food moth restaurant menu wool jumper night lamp'),
  site('damptowels', 'The Damp Towels', 107.5, 'A band. Loud. Slightly wet.', 'music band songs punk gig garage loud zine listen'),
];
export const siteAt = host => SITES.find(s => s.host === host);
export const HOME_PAGE = 'dredge.pond/';

// Splits what someone typed into a place on the Pond, or a search when it isn't an address.
export function address(text) {
  const t = text.trim().replace(/^(\w+:)?\/\//, '').replace(/^www\./, '');
  const m = /^([a-z0-9-]+\.pond)(\/[^\s?#]*)?(\?[^\s#]*)?$/i.exec(t) || (siteAt(t.toLowerCase() + '.pond') && [, t + '.pond']);
  if (m) return { host: m[1].toLowerCase(), path: m[2] || '/', query: m[3] || '' };
  if (!t) return address(HOME_PAGE);
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) return { host: t.split('/')[0].toLowerCase(), path: '/', query: '' }; // a real address, which the Pond doesn't have
  return { host: 'dredge.pond', path: '/search', query: '?q=' + encodeURIComponent(t) };
}
export const urlOf = a => a.host + a.path + a.query;

// Finds pages by words. Better matches come first.
export function search(text) {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}’'-]+/u).filter(Boolean);
  if (!words.length) return [];
  const all = SITES.flatMap(s => [{ url: s.host + '/', title: s.name, blurb: s.blurb, words: s.words + ' ' + s.id }, ...s.pages.map(([p, t, w]) => ({ url: s.host + p, title: t, blurb: 'From ' + s.name, words: w }))]);
  return all.map(p => {
    const title = p.title.toLowerCase(), rest = (p.blurb + ' ' + p.words).toLowerCase();
    const score = words.reduce((n, w) => n + (title.includes(w) ? 5 : 0) + (new RegExp('(^|[^\\p{L}])' + w.replace(/[^\p{L}\p{N}]/gu, '.'), 'u').test(rest) ? 3 : w.length > 3 && rest.includes(w) ? 1 : 0), 0);
    return { ...p, score };
  }).filter(p => p.score).sort((a, b) => b.score - a.score);
}
