// Every icon is drawn here as SVG. They load as images, so gradient ids never clash.
import { h } from './util.js';
import { kind } from './fs.js';

const lg = (id, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([color, alpha = 1], i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</linearGradient>`;

// Shared by every icon: a frosted layer, the light along an edge, and a soft shadow.
const KIT = lg('glass', ['#fff', .96], ['#fff', .62]) + lg('mist', ['#fff', .5], ['#fff', .2]) + lg('rim', ['#fff', .85], ['#fff', .08], ['#fff', .4])
  + `<filter id="lift" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.5" flood-color="#04102c" flood-opacity=".3"/></filter>`;

// The rounded square that apps sit on.
const SQUARE = 'M20.5 3.5h23c11.5 0 17 5.5 17 17v23c0 11.5-5.5 17-17 17h-23c-11.5 0-17-5.5-17-17v-23c0-11.5 5.5-17 17-17z';
const tile = (a, b, art) => `<defs>${lg('g', [a], [b])}${KIT}</defs><path d="${SQUARE}" fill="url(#g)"/>${art}
<path d="M20.5 4.1h23c11.1 0 16.4 5.3 16.4 16.4v23c0 11.1-5.3 16.4-16.4 16.4h-23c-11.1 0-16.4-5.3-16.4-16.4v-23c0-11.1 5.3-16.4 16.4-16.4z" fill="none" stroke="url(#rim)" stroke-width="1.2"/>`;
// Settings sections: the same square with one white shape on it.
const badge = (a, b, art) => tile(a, b, `<g filter="url(#lift)" fill="#fff" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="0">${art}</g>`);

const DROP = 'M32 4C40 18 52 27 52 41a20 20 0 0 1-40 0C12 27 24 18 32 4z';
const logo = `<defs><radialGradient id="g" cx=".5" cy=".88" r=".85"><stop offset="0" stop-color="#a9ecff"/><stop offset=".5" stop-color="#2f8fe6"/><stop offset="1" stop-color="#1148ae"/></radialGradient>${lg('sh', ['#fff', .9], ['#fff', .08])}${lg('rim', ['#fff', .75], ['#fff', .1], ['#fff', .55])}</defs>
<path d="${DROP}" fill="url(#g)"/><path d="M31 11c-5 9-14 17-15 27 3-7 9-9 15-10 5-1 9-3 9-5-2-4-6-7-9-12z" fill="url(#sh)" opacity=".8"/><ellipse cx="32" cy="54" rx="11" ry="3.6" fill="#fff" opacity=".4"/>
<path d="M32 5.5C39.7 18.5 51.2 27.5 51.2 41a19.2 19.2 0 0 1-38.4 0C12.8 27.5 24.3 18.5 32 5.5z" fill="none" stroke="url(#rim)" stroke-width="1.3"/>`;

const paper = art => `<defs>${lg('p', ['#ffffff'], ['#e9eef6'])}${lg('fold', ['#c9d6e8'], ['#f4f8fd'])}${KIT}</defs>
<g filter="url(#lift)"><path d="M18 4h20l14 14v34a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V10a6 6 0 0 1 6-6z" fill="url(#p)"/></g>${art}
<path d="M38 4v9a5 5 0 0 0 5 5h9z" fill="url(#fold)"/><path d="M18 4.5h19.8L51.5 18.2V52a7.5 7.5 0 0 1-7.5 7.5H20a7.5 7.5 0 0 1-7.5-7.5V10A5.5 5.5 0 0 1 18 4.5z" fill="none" stroke="#5a6f8e" stroke-opacity=".28"/>`;

// Up at the back, a see-through can at the front.
const bin = junk => `<defs>${lg('g', ['#ffffff', .82], ['#c3d0e0', .72])}${lg('d', ['#8496ac', .85], ['#5b6d84', .85])}${KIT}</defs>
<ellipse cx="32" cy="14" rx="20" ry="5" fill="url(#d)"/>${junk}
<g filter="url(#lift)"><path d="M12 14l3.6 39.5C16 58 21 60.5 32 60.5S48 58 48.4 53.5L52 14c-1 6.5-39 6.5-40 0z" fill="url(#g)"/></g>
<path d="M22.5 27l1.8 24M32 28v24M41.5 27l-1.8 24" stroke="#5f738c" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>
<path d="M16.5 23l2.6 29" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><ellipse cx="32" cy="14" rx="20" ry="5" fill="none" stroke="#fff" stroke-width="1.8"/>`;

const folder = `<defs>${lg('b', ['#4aa3f4'], ['#1f6fd6'])}${lg('f', ['#a5dcff', .96], ['#4ba6fa', .94])}${KIT}</defs>
<path d="M4 17a7 7 0 0 1 7-7h11.5a6 6 0 0 1 4.4 1.9l2.6 2.8a4 4 0 0 0 2.9 1.3H53a7 7 0 0 1 7 7v24H4z" fill="url(#b)"/>
<rect x="9" y="19" width="46" height="24" rx="4" fill="#fff" fill-opacity=".85"/>
<g filter="url(#lift)"><rect x="4" y="24" width="56" height="31" rx="7.5" fill="url(#f)"/></g><rect x="4.7" y="24.7" width="54.6" height="29.6" rx="6.9" fill="none" stroke="url(#rim)" stroke-width="1.3"/>`;

const knob = (y, x, color) => `<rect x="14" y="${y}" width="36" height="6" rx="3" fill="url(#mist)" stroke="#fff" stroke-opacity=".5" stroke-width=".6"/><rect x="14" y="${y}" width="${x - 14}" height="6" rx="3" fill="${color}"/><circle cx="${x}" cy="${y + 3}" r="5.6" fill="#fff" filter="url(#lift)"/>`;

const ART = {
  logo, folder,
  files: tile('#63c1ff', '#1458dd', `<rect x="18" y="12" width="28" height="22" rx="6" fill="url(#mist)"/><rect x="14.5" y="18.5" width="35" height="24" rx="7" fill="url(#mist)" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>
<g filter="url(#lift)"><path d="M11 33a5 5 0 0 1 5-5h32a5 5 0 0 1 5 5v11.5a7.5 7.5 0 0 1-7.5 7.5h-27a7.5 7.5 0 0 1-7.5-7.5z" fill="url(#glass)"/></g><rect x="25" y="36.5" width="14" height="5.5" rx="2.75" fill="#1f6fe0"/>`),
  paddle: tile('#6fe9d2', '#0a78b4', `<g fill="none" stroke="#fff" stroke-linecap="round"><ellipse cx="29" cy="43" rx="17" ry="7" stroke-width="2" stroke-opacity=".5"/><ellipse cx="29" cy="43" rx="10" ry="3.8" stroke-width="2.2" stroke-opacity=".8"/></g>
<g transform="rotate(38 32 32)" filter="url(#lift)"><rect x="29.8" y="11" width="4.4" height="26" rx="2.2" fill="#ffd9a0"/><rect x="26" y="8.5" width="12" height="4.6" rx="2.3" fill="#ff8a3d"/><path d="M32 33c8 0 8.5 21 0 21s-8-21 0-21z" fill="url(#glass)"/></g>`),
  scribble: tile('#ffd75e', '#ff7a3d', `<g filter="url(#lift)"><rect x="13" y="12" width="33" height="40" rx="7" fill="url(#glass)"/></g>
<g fill="none" stroke="#f0702c" stroke-width="2.6" stroke-linecap="round"><path d="M19 22q3-4.5 6 0t6 0 6 0"/><path d="M19 31q3-4.5 6 0t6 0"/><path d="M19 40q3-4.5 6 0"/></g>
<g transform="rotate(40 42 36)" filter="url(#lift)"><path d="M37.5 16a4.5 4.5 0 0 1 9 0v25l-3.2 8.2a1.4 1.4 0 0 1-2.6 0L37.5 41z" fill="#3c6df0"/><path d="M37.5 41h9l-3.2 8.2a1.4 1.4 0 0 1-2.6 0z" fill="#dbe7ff"/><path d="M39.7 17v23" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/><path d="M37.5 20.5h9" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/></g>`),
  terminal: tile('#465064', '#0d1119', `<rect x="10.5" y="12.5" width="43" height="39" rx="9" fill="url(#mist)" opacity=".34"/><rect x="11" y="13" width="42" height="38" rx="8.5" fill="none" stroke="#fff" stroke-opacity=".22"/>
<g fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#lift)"><path d="M19 23.5l8.5 8.5-8.5 8.5" stroke="#6ff0b4"/><path d="M32.5 41H44" stroke="#fff"/></g>`),
  arcade: tile('#ff9ac2', '#8b3df0', `<g filter="url(#lift)"><path d="M12 41a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7v4a7 7 0 0 1-7 7H19a7 7 0 0 1-7-7z" fill="url(#glass)"/></g><path d="M27 35V21" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/><g filter="url(#lift)"><circle cx="27" cy="17.5" r="7" fill="#ff4f6d"/></g><circle cx="24.6" cy="15" r="2.1" fill="#fff" opacity=".75"/><circle cx="40" cy="43" r="3.6" fill="#ffb02e"/><circle cx="21" cy="43" r="2.4" fill="#8b3df0" opacity=".45"/>`),
  skim: tile('#ffb98a', '#5a3b9e', `<path d="M3.5 38h57v5.5c0 11.5-5.5 17-17 17h-23c-11.5 0-17-5.5-17-17z" fill="#33307e" opacity=".75"/><circle cx="43" cy="26" r="8" fill="#fff1c9"/><g fill="none" stroke="#fff" stroke-linecap="round"><ellipse cx="16" cy="44" rx="7" ry="2.2" stroke-width="1.8" opacity=".6"/><ellipse cx="35" cy="47" rx="10" ry="3" stroke-width="2.2" opacity=".9"/><path d="M16 41q9-22 19 3" stroke-width="1.8" stroke-dasharray=".1 4.4" opacity=".9"/><path d="M36 43q5-11 12-11" stroke-width="1.8" stroke-dasharray=".1 4.4"/></g><g filter="url(#lift)"><ellipse cx="49.5" cy="33.5" rx="6.5" ry="3.6" transform="rotate(-12 49 33)" fill="url(#glass)"/></g>`),
  moths: tile('#3d4a94', '#0e1236', `<circle cx="32" cy="36" r="19" fill="#ffd98a" opacity=".16"/><circle cx="32" cy="36" r="12.5" fill="#ffd98a" opacity=".3"/><g filter="url(#lift)"><path d="M26 28h12l2 17a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3z" fill="#ffe7a8"/><path d="M25 28a7 7 0 0 1 14 0z" fill="#fff"/><path d="M29 20a3 3 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="2"/></g><path d="M32 43c-4-1-4-5 0-9 4 4 4 8 0 9z" fill="#ff9d3a"/><g fill="#fff"><path d="M14 21q-6-5-5 2 1 4 5 2 4 2 5-2 1-7-5-2z"/><path d="M50 16q-5-4-4 1.5 1 3.5 4 2 3 1.5 4-2 1-5.5-4-1.500z" opacity=".9"/><path d="M51 38q-4-3-3 1 .8 3 3 1.5 2.2 1.5 3-1.5 1-4-3-1z" opacity=".75"/></g>`),
  meniscus: tile('#e4f4ff', '#8cc4ee', `<rect x="11" y="11" width="42" height="42" rx="12" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="1.4"/><g filter="url(#lift)"><path d="M17 27c0-9 11-10 14-3 2 4 5 4 8 3 8-2 10 9 2 11-5 1-7-2-11 1-6 4-13-3-13-12z" fill="#1f7df0"/><circle cx="42" cy="21" r="5.5" fill="#ff5470"/><circle cx="21" cy="46" r="4.5" fill="#ffb020"/><circle cx="44" cy="46" r="5" fill="#ff5470"/></g><path d="M20.5 26c.3-4.5 5-6 7.5-3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/><circle cx="40.3" cy="19.3" r="1.5" fill="#fff"/><circle cx="42.5" cy="44.3" r="1.4" fill="#fff"/>`),
  lilypads: tile('#4fc9b4', '#0c6b78', `<g filter="url(#lift)"><path d="M32 14c12 0 20 7 20 16 0 10-9 17-20 17S12 40 12 30c0-3 1-6 3-8l15 8-8-13c3-2 6-3 10-3z" fill="#7bdc6a"/></g><path d="M30 30L18 38M30 30l4 15M30 30l16 6M30 30l15-7M30 30l3-14" stroke="#3fa552" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/><g filter="url(#lift)"><path d="M24 34c0-6 4-9 10-9s10 3 10 9-4 8-10 8-10-2-10-8z" fill="#2c8f4a"/><circle cx="28.5" cy="25" r="4.4" fill="#2c8f4a"/><circle cx="39.5" cy="25" r="4.4" fill="#2c8f4a"/></g><circle cx="28.5" cy="24.6" r="2.7" fill="#fff"/><circle cx="39.5" cy="24.6" r="2.7" fill="#fff"/><circle cx="29" cy="24.8" r="1.4" fill="#122"/><circle cx="39" cy="24.8" r="1.4" fill="#122"/><path d="M28.5 35.500q5.5 3.5 11 0" stroke="#0f4a28" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
  tidewater: tile('#ffe9bd', '#35b0c8', `<g filter="url(#lift)"><rect x="15" y="13" width="21" height="30" rx="4.5" transform="rotate(-11 25 28)" fill="#fff"/></g><g filter="url(#lift)"><rect x="27" y="13" width="21" height="30" rx="4.5" transform="rotate(9 38 28)" fill="#fff"/></g><path d="M38 20c5 0 8 4 8 8 0 2-2 3-3 5h-10c-1-2-3-3-3-5 0-4 3-8 8-8zM38 20v13M33 22l3 11M43 22l-3 11" transform="rotate(9 38 28)" fill="#ff7a59" stroke="#fff" stroke-width="1.3"/><path d="M3.5 41c5-4 9-4 14 0s9 4 14.5 0 9-4 14.5 0 9 3 14 0v2.500c0 11.5-5.5 17-17 17h-23c-11.5 0-17-5.5-17-17z" fill="#1690b0" opacity=".88"/><path d="M4 41c5-4 9-4 14 0s9 4 14.5 0 9-4 14.5 0 9 3 13 0" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>`),
  dabble: tile('#fff0d8', '#ff9fb8', `<g filter="url(#lift)"><path d="M32 11c13 0 22 8 22 19 0 8-6 11-12 10-5-1-8 2-6 6 2 5-1 7-5 7C19 53 10 44 10 32c0-12 9-21 22-21z" fill="url(#glass)"/></g><circle cx="22" cy="25" r="4.4" fill="#ee3d3d"/><circle cx="33.5" cy="20" r="4.4" fill="#ffb21e"/><circle cx="44" cy="27" r="4.4" fill="#2fae66"/><circle cx="19.5" cy="37" r="4.4" fill="#2f7af0"/><path d="M52 13L33 43" stroke="#8b4d2a" stroke-width="4.4" stroke-linecap="round"/><path d="M35.5 37.500l3 2c-1 6-5 9-11 9 3-2 3-8 8-11z" fill="#7a45dd"/>`),
  ditty: tile('#9b8cff', '#3a1fa8', `<g fill="#fff" fill-opacity=".22"><rect x="10" y="38" width="8" height="14" rx="4"/><rect x="21" y="30" width="8" height="22" rx="4"/><rect x="46" y="34" width="8" height="18" rx="4"/></g><g filter="url(#lift)"><path d="M26 17l22-5v28a7.5 6.5 0 1 1-5-6V22l-12 2.800V45a7.5 6.5 0 1 1-5-6z" fill="url(#glass)"/></g>`),
  deepend: tile('#2b6f8f', '#071a3c', `<circle cx="32" cy="32" r="22" fill="#5fe3ff" opacity=".12"/><g filter="url(#lift)"><rect x="11" y="18" width="42" height="28" rx="8" fill="url(#glass)"/></g><g><rect x="14.5" y="22" width="10" height="20" rx="4" fill="#0b2a55"/><rect x="27" y="22" width="10" height="20" rx="4" fill="#0b2a55"/><rect x="39.5" y="22" width="10" height="20" rx="4" fill="#0b2a55"/></g><g fill="#ffcf3f"><circle cx="19.5" cy="33" r="3.2"/><circle cx="32" cy="33" r="3.2"/><circle cx="44.5" cy="33" r="3.2"/><path d="M16.7 32l2.8-5.500L22.3 32zM29.2 32L32 26.500l2.8 5.500zM41.7 32l2.8-5.5 2.8 5.500z"/></g><circle cx="32" cy="11.5" r="4" fill="#ff6a86"/>`),
  tune: paper(`<path d="M27 30l14-3v14a4.5 4 0 1 1-3-3.700v-7l-8 1.700v12a4.5 4 0 1 1-3-3.700z" fill="#6a4fe0"/>`),
  settings: tile('#cfdae8', '#7487a3', knob(17, 39, '#2f86f6') + knob(29, 24, '#ff8a3d') + knob(41, 34, '#2fbf8f')),
  about: tile('#7fd6ff', '#2a5fe0', `<g filter="url(#lift)" transform="translate(12.5 9.5) scale(.61)"><path d="${DROP}" fill="url(#glass)"/></g>`),
  trash: bin(''),
  trashfull: bin(`<g filter="url(#lift)"><path d="M16 15l4-9.5 8 3 4.5-5.5 7 4.5 7-.5 2 8c-6 4.5-27 4.5-32.5 0z" fill="#fff"/><path d="M28 8.5l3 6M39.5 7.5l-3.5 7" stroke="#b9c6d6" stroke-width="1.2" fill="none"/></g>`),
  drive: `<defs>${lg('g', ['#ffffff'], ['#b9c6d8'])}${lg('d', ['#6fc6ff'], ['#1a5fd8'])}${KIT}</defs><g filter="url(#lift)"><rect x="5" y="11" width="54" height="42" rx="11" fill="url(#g)"/></g>
<rect x="9.5" y="15.5" width="45" height="26" rx="7" fill="#fff" fill-opacity=".6"/><path d="${DROP}" transform="translate(21.7 17) scale(.32)" fill="url(#d)" stroke="none"/>
<circle cx="49" cy="47.2" r="2" fill="#30c46c"/><path d="M12 47.2h15" stroke="#7a8ba3" stroke-width="2.2" stroke-linecap="round" opacity=".65"/><rect x="5.7" y="11.7" width="52.6" height="40.6" rx="10.3" fill="none" stroke="url(#rim)" stroke-width="1.4"/>`,
  text: paper(`<path d="M20 26h24M20 33h24M20 40h24M20 47h14" stroke="#8ea3bf" stroke-width="2.6" stroke-linecap="round"/>`),
  code: paper(`<path d="M27 29l-7 7.5 7 7.5M37 29l7 7.5-7 7.5" fill="none" stroke="#7a5be0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  'p-appearance': badge('#8a7bff', '#4b3fd0', `<circle cx="32" cy="32" r="14.5" stroke-width="3.5" fill="none"/><path d="M32 17.5a14.5 14.5 0 0 1 0 29z"/>`),
  'p-wallpaper': badge('#4fd0f0', '#1187c9', `<rect x="14.5" y="17.5" width="35" height="29" rx="6" fill="none" stroke-width="3.5"/><circle cx="40.5" cy="26.5" r="3.2"/><path d="M17 43l9.5-11 7 7.5 4-3.5 9 7.5q-1 1.5-4 1.5H21q-3 0-4-2z"/>`),
  'p-internet': badge('#5fdcc4', '#0b87a8', `<path d="M14.5 37q4.4-5 8.8 0t8.8 0 8.8 0 8.8 0M14.5 46q4.4-5 8.8 0t8.8 0 8.8 0 8.8 0" fill="none" stroke-width="3.5"/><circle cx="32" cy="22" r="5.5"/>`),
  'p-dock': badge('#56627a', '#1f2636', `<rect x="12.5" y="17" width="39" height="30" rx="7" fill="none" stroke-width="3.5"/><rect x="19" y="36.5" width="26" height="5.5" rx="2.7"/>`),
  'p-saver': badge('#5b7cff', '#2b2f9e', `<circle cx="25" cy="36" r="9.5" fill="none" stroke-width="3.5"/><circle cx="42" cy="24" r="5.5" fill="none" stroke-width="3.2"/><circle cx="43" cy="42" r="3"/>`),
  'p-sound': badge('#ff7d9c', '#e0315f', `<path d="M14 27.5h7l9.5-8.5v26L21 36.5h-7z" stroke-width="3"/><path d="M37 25.5q5 6.5 0 13M42.5 20.5q9 11.5 0 23" fill="none" stroke-width="3.5"/>`),
  'p-pointer': badge('#ffb547', '#ee7a12', `<path d="M22 15v30l7.8-7 5.2 11 5-2.3-5.2-10.8H45z" stroke-width="2"/>`),
  'p-time': badge('#54c7ec', '#1c6fd0', `<circle cx="32" cy="32" r="15" fill="none" stroke-width="3.5"/><path d="M32 23.5V32l6 4" fill="none" stroke-width="3.5"/>`),
  'p-startup': badge('#5fe08c', '#1b9e4c', `<path d="M23.5 23a13.5 13.5 0 1 0 17 0M32 15.5v14.5" fill="none" stroke-width="4"/>`),
  'p-account': badge('#ff9a76', '#e2502f', `<circle cx="32" cy="25" r="7.5"/><path d="M17 46.5C17 32 47 32 47 46.5q0 1.5-2 1.5H19q-2 0-2-1.5z"/>`),
  'p-access': badge('#4aa8ff', '#1560dc', `<circle cx="32" cy="18.5" r="4"/><path d="M19 27l13 2.5L45 27M32 30v7.5M32 37l-6 11M32 37l6 11" fill="none" stroke-width="4"/>`),
  'p-storage': badge('#a4b1c4', '#5f6e85', `<path d="M16 34h32v6.5a5.5 5.5 0 0 1-5.5 5.5h-21a5.5 5.5 0 0 1-5.5-5.5zM16 30l4-9.5a5 5 0 0 1 4.6-3h14.8a5 5 0 0 1 4.6 3L48 30z"/><circle cx="42" cy="40" r="2" fill="#5f6e85"/>`),
};

const face = (a, b, art) => `<defs>${lg('g', [a], [b])}</defs><rect width="64" height="64" fill="url(#g)"/>${art}`;
export const AVATARS = ['drop', 'moon', 'cactus', 'kite', 'boat', 'mug'];
Object.assign(ART, {
  'a-drop': face('#c9ecff', '#5aa6f5', `<path d="M32 11c7 13 15 19 15 29a15 15 0 0 1-30 0c0-10 8-16 15-29z" fill="#fff"/><path d="M24 40a8.5 8.5 0 0 0 8 8.5" fill="none" stroke="#5aa6f5" stroke-width="3" stroke-linecap="round"/>`),
  'a-moon': face('#6672d8', '#1f2360', `<path d="M42 45A17 17 0 1 1 35 16a14 14 0 1 0 7 29z" fill="#ffe89a"/><circle cx="46" cy="22" r="2" fill="#fff"/><circle cx="50" cy="34" r="1.5" fill="#fff"/>`),
  'a-cactus': face('#ffe7b8', '#f7a05c', `<path d="M32 58V17M32 40H21V29M32 34h11V24" fill="none" stroke="#2f9a55" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 56h64v8H0z" fill="#c8703a"/>`),
  'a-kite': face('#bfe8ff', '#4d9fe6', `<path d="M36 12l12 15-18 18-10-21z" fill="#ff5a4e"/><path d="M36 12l-6 33M20 24l28 3" stroke="#fff" stroke-width="2"/><path d="M30 45q-8 2-6 7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
  'a-boat': face('#dff5ff', '#7ccbe8', `<path d="M31 14v25H16zM35 19v20h12z" fill="#fff"/><path d="M13 42h39l-6 10H19z" fill="#f0573f"/><path d="M0 51q8-4 16 0t16 0 16 0 16 0v13H0z" fill="#2b83c8"/>`),
  'a-mug': face('#f3dfc8', '#c08a5c', `<path d="M42 30h3a6 6 0 0 1 0 13h-4" fill="none" stroke="#fff" stroke-width="4.5"/><path d="M17 25h26v18a8 8 0 0 1-8 8H25a8 8 0 0 1-8-8z" fill="#fff"/><path d="M25 19q-3.5-3.5 0-7M34 19q-3.5-3.5 0-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
});

const cache = {};
export const iconUrl = name => cache[name] ||= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64">${ART[name] || ART.text}</svg>`);
// A picture file is its own icon.
export const icon = (name, cls = 'ico') => h('img', { src: name.startsWith('data:') ? name : iconUrl(name), class: cls + (name.startsWith('data:') ? ' photo' : ''), alt: '', draggable: false });

// Small line drawings for buttons. They take the colour of the text around them.
const GLYPHS = {
  back: 'M10 3L5 8l5 5', forward: 'M6 3l5 5-5 5', up: 'M8 13V3.5M3.5 8L8 3.5 12.5 8', updown: 'M5 6l3-3 3 3M5 10l3 3 3-3', tick: 'M3 8.5l3.5 3.5L13 4.5',
  icons: 'M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z', list: 'M2.5 4h11M2.5 8h11M2.5 12h11',
  newFolder: 'M7.5 13H3.2A1.7 1.7 0 0 1 1.5 11.3V4.2A1.7 1.7 0 0 1 3.2 2.5H6l1.6 1.8h5.2A1.7 1.7 0 0 1 14.5 6v2M12 10v5M9.5 12.5h5',
  search: 'M7 2.5a4.5 4.5 0 1 1 0 9a4.5 4.5 0 0 1 0-9zM10.4 10.4l3.3 3.3',
  star: 'M8 1.9l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.7l-3.8 2 .7-4.3-3.1-3 4.3-.6z', home: 'M2.5 7.5L8 2.7l5.5 4.8M4 6.7v6.6h8V6.7',
  undo: 'M5.5 3L2.5 6l3 3M3 6h6.5a4 4 0 0 1 0 8H7', redo: 'M10.5 3l3 3-3 3M13 6H6.5a4 4 0 0 0 0 8H9', mirror: 'M8 2v12M5.5 4.5L2 11.5h3.5zM10.5 4.5l3.5 7h-3.5z', dropper: 'M9 4.5l2.5 2.5M8 5.5l2.5 2.5-5.5 5.5H2.5V11zM9.5 4l1.7-1.7a1.6 1.6 0 0 1 2.5 2.5L12 6.5',
  play: 'M5 3l8 5-8 5z', stop: 'M4 4h8v8H4z', plus: 'M8 3v10M3 8h10', dice: 'M3 3h10v10H3zM6 6h.01M10 10h.01M10 6h.01M6 10h.01', rec: 'M8 4a4 4 0 1 1 0 8a4 4 0 0 1 0-8z',
  close: 'M5 5l6 6M11 5l-6 6', min: 'M4.5 8h7', zoom: 'M8 4.5v7M4.5 8h7', more: 'M3 8h.01M8 8h.01M13 8h.01',
  quiet: 'M2 6.2h2.3L7.7 3v10L4.3 9.8H2zM10.5 6.5q1.3 1.5 0 3M12.7 4.5q3 3.5 0 7', silent: 'M2 6.2h2.3L7.7 3v10L4.3 9.8H2zM10.8 6.2l3.6 3.6M14.4 6.2l-3.6 3.6',
};
export function glyph(name, size = 16) {
  const el = h('span', { class: 'glyph glyph-' + name, 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPHS[name]}"/></svg>`;
  return el;
}

// Which icon a file gets.
export function iconFor(path, node) {
  if (path === '/') return 'drive';
  if (node.dir) return path.endsWith('/.Trash') ? 'trash' : 'folder';
  if (node.app) return node.app;
  const k = kind(path, node);
  if (k === 'picture') return node.text;
  if (k === 'tune') return 'tune';
  return /\.(js|css|html?|sh|json)$|^\/.*\/\.[^/]+$/.test(path) ? 'code' : 'text';
}
