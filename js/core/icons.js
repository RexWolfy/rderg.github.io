// Every icon is drawn here as SVG. They load as images, so gradient ids never clash.
import { h } from './util.js';

const lg = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const shine = `<linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>`;
const floor = (y = 60, rx = 22) => `<ellipse cx="32" cy="${y}" rx="${rx}" ry="2.6" fill="#000" opacity=".22"/>`;
// A glossy tile for the Settings panes.
const gel = (a, b, art) => `<defs>${lg('g', a, b)}${shine}</defs>${floor(60, 20)}
<rect x="7" y="6" width="50" height="50" rx="12" fill="url(#g)" stroke="#000" stroke-opacity=".35"/>${art}
<path d="M10 28V17a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v11q-22 7-44 0z" fill="url(#sh)" opacity=".5"/>`;

const gear = (cx, cy, r, teeth, fill, hole) => {
  let d = '';
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i - .5) / (teeth * 4) * Math.PI * 2, R = i % 4 < 2 ? r : r * .78;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * R).toFixed(1) + ' ' + (cy + Math.sin(a) * R).toFixed(1);
  }
  return `<path d="${d}z" fill="${fill}" stroke="#2c333b" stroke-width="1" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${r * .52}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${hole}" fill="#39424c" stroke="#20262c"/>`;
};

const drop = (a, b, c) => `<defs><radialGradient id="g" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>${shine}</defs>
<path d="M32 4C40 18 52 27 52 41a20 20 0 0 1-40 0C12 27 24 18 32 4z" fill="url(#g)" stroke="${c}"/>
<path d="M31 11c-5 9-14 17-15 27 3-7 9-9 15-10 5-1 9-3 9-5-2-4-6-7-9-12z" fill="url(#sh)" opacity=".85"/>
<ellipse cx="32" cy="54" rx="11" ry="4" fill="#fff" opacity=".35"/>`;

const paper = extra => `<defs>${lg('p', '#ffffff', '#e4e9ef')}</defs>${floor(61, 18)}<path d="M13 4h27l11 11v45H13z" fill="url(#p)" stroke="#8a949f"/><path d="M40 4v11h11z" fill="#cfd8e2" stroke="#8a949f" stroke-linejoin="round"/>${extra}`;
const lines = (from, to, color = '#a9b7c6') => { let s = ''; for (let y = from; y <= to; y += 5) s += `<path d="M19 ${y}h${y === to ? 16 : 26}" stroke="${color}" stroke-width="1.8"/>`; return s; };

const bin = junk => `<defs>${lg('g', '#f7fafc', '#a9b6c3')}${lg('d', '#6f7f8f', '#3f4c59')}</defs>${floor(61, 17)}
<ellipse cx="32" cy="14" rx="20" ry="5.5" fill="url(#d)" stroke="#5b6875"/>${junk}
<path d="M12 14l5 42c0 5 30 5 30 0l5-42c0 7-40 7-40 0z" fill="url(#g)" fill-opacity=".82" stroke="#6b7885"/>
<g stroke="#6b7885" stroke-width="1.3" fill="none" opacity=".75"><path d="M20 20l4 38M28 21l2 38M36 21l-2 38M44 20l-4 38"/><path d="M14 27c6 4 30 4 36 0M15 36c6 4 28 4 34 0M16 45c6 4 26 4 32 0"/></g>
<path d="M12 14c0 7 40 7 40 0" fill="none" stroke="#fff" stroke-width="1.6"/>`;

const ART = {
  logo: drop('#a9ecff', '#2f8fe6', '#0d3f96'),
  files: `<defs>${lg('g', '#8fc6fb', '#3a86de', '#1c57ad')}${lg('w', '#ffffff', '#d5e2f0')}${shine}</defs>${floor()}
<rect x="9" y="4" width="46" height="55" rx="6" fill="url(#g)" stroke="#143f80"/>
<g stroke="#143f80" stroke-width="1"><rect x="13" y="9" width="38" height="21" rx="3" fill="#5ea4ee"/><rect x="13" y="34" width="38" height="21" rx="3" fill="#4a92e2"/></g>
<rect x="22" y="13" width="20" height="6.5" rx="1.5" fill="url(#w)" stroke="#143f80" stroke-width=".8"/><rect x="22" y="38" width="20" height="6.5" rx="1.5" fill="url(#w)" stroke="#143f80" stroke-width=".8"/>
<rect x="25" y="23" width="14" height="3.6" rx="1.8" fill="#eaf3fc" stroke="#143f80" stroke-width=".8"/><rect x="25" y="48" width="14" height="3.6" rx="1.8" fill="#eaf3fc" stroke="#143f80" stroke-width=".8"/>
<path d="M11 24V10a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v14q-21 7-42 0z" fill="url(#sh)" opacity=".45"/>`,
  scribble: `<defs>${lg('p', '#ffffff', '#e6ebf1')}${lg('y', '#ffe17a', '#f0a21c')}</defs>${floor()}
<rect x="9" y="7" width="40" height="52" rx="3" fill="url(#p)" stroke="#7d8791"/><path d="M9 15h40" stroke="#d3564d" stroke-width="1.5"/>
<g fill="none" stroke="#3c6fb5" stroke-width="1.8" stroke-linecap="round"><path d="M15 24q3-5 5 0t5 0 5 0 5 0"/><path d="M15 33q3-5 5 0t5 0 5 0"/><path d="M15 42q3-5 5 0t5 0"/></g>
<g transform="rotate(38 44 34)"><rect x="40" y="6" width="9" height="38" fill="url(#y)" stroke="#8a5a0c"/><path d="M43 9v35M46 9v35" stroke="#c98212" stroke-width=".9"/><path d="M40 44h9l-4.500 11z" fill="#f4d8ae" stroke="#8a5a0c" stroke-linejoin="round"/><path d="M43 51.500h3L44.500 55z" fill="#222"/><rect x="40" y="2" width="9" height="6" rx="2" fill="#e88a94" stroke="#93424c"/><rect x="40" y="7.500" width="9" height="3.500" fill="#c5ced7" stroke="#6b7681" stroke-width=".8"/></g>`,
  terminal: `<defs>${lg('g', '#f4f6f8', '#aab3bc')}${lg('s', '#2f3a44', '#07090b')}${shine}</defs>${floor()}
<rect x="5" y="7" width="54" height="45" rx="6" fill="url(#g)" stroke="#5f6a74"/><rect x="10" y="12" width="44" height="33" rx="3" fill="url(#s)" stroke="#333"/>
<path d="M15 20l6 5-6 5" fill="none" stroke="#8df58a" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 31h10" stroke="#8df58a" stroke-width="2.800" stroke-linecap="round"/>
<path d="M10 25V15a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v6q-20 1-44 4z" fill="url(#sh)" opacity=".32"/><circle cx="50" cy="48.500" r="1.500" fill="#63c84c"/><path d="M22 52h20l3 7H19z" fill="#bcc5cd" stroke="#5f6a74"/>`,
  settings: `<defs>${lg('g', '#f1f4f7', '#8d9aa7')}${lg('b', '#9cc9f7', '#2b6dc4')}</defs>${floor()}${gear(25, 27, 21, 10, 'url(#g)', 6)}${gear(46, 46, 13, 8, 'url(#b)', 4)}`,
  about: `<defs>${lg('g', '#8fc6fb', '#1c57ad')}${shine}</defs>${floor(60, 18)}<circle cx="32" cy="32" r="25" fill="url(#g)" stroke="#143f80"/><circle cx="32" cy="19" r="4" fill="#fff"/><path d="M26 28h8v17h5M26 45h8" stroke="#fff" stroke-width="5" fill="none"/><ellipse cx="32" cy="19" rx="19" ry="11" fill="url(#sh)" opacity=".5"/>`,
  trash: bin(''),
  trashfull: bin(`<path d="M17 14l3-9 7 3 5-6 6 5 8-1 1 8-6 4H22z" fill="#fff" stroke="#8a949f" stroke-linejoin="round"/><path d="M27 8l3 7M38 7l-3 8" stroke="#b4bec8"/>`),
  drive: `<defs>${lg('g', '#fbfcfd', '#b4bec8')}${lg('f', '#dfe5ea', '#8f9ba7')}${shine}</defs>${floor(56, 26)}
<path d="M12 12h40l7 27H5z" fill="url(#g)" stroke="#69747f" stroke-linejoin="round"/><path d="M5 39h54v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#f)" stroke="#69747f"/>
<circle cx="51" cy="47" r="2.200" fill="#62cf4b" stroke="#2f7a20" stroke-width=".7"/><path d="M11 47h20" stroke="#69747f" stroke-width="1.600" stroke-dasharray="1.500 2"/>
<g transform="translate(23.500 14.500) scale(.27 .33)">${drop('#a9ecff', '#2f8fe6', '#0d3f96').replace(/<defs>.*<\/defs>/s, '').replaceAll('url(#g)', '#3a8fe0')}</g>`,
  folder: `<defs>${lg('b', '#6fb2f0', '#3a7fcb')}${lg('g', '#b9dcfb', '#5a9fe6')}</defs>${floor(58, 25)}
<path d="M5 14a4 4 0 0 1 4-4h14l5 6h27a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="url(#b)" stroke="#285f9f"/>
<path d="M5 25a3 3 0 0 1 3-3h48a3 3 0 0 1 3 3v27a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="url(#g)" stroke="#285f9f"/><path d="M7 25h50" stroke="#fff" stroke-width="1.600" opacity=".8"/>`,
  text: paper(lines(22, 52)),
  code: paper(`<path d="M26 27l-7 7 7 7M37 27l7 7-7 7" fill="none" stroke="#5e7488" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
  'p-appearance': gel('#a7d3fb', '#2b6dc4', `<circle cx="24" cy="28" r="9" fill="#ff6a5e" stroke="#8f1f17"/><circle cx="40" cy="28" r="9" fill="#ffcf48" stroke="#96690a"/><circle cx="32" cy="41" r="9" fill="#6bd257" stroke="#22701a"/>`),
  'p-wallpaper': gel('#e9f5ff', '#7fb4e8', `<rect x="14" y="16" width="36" height="28" rx="2" fill="#bfe4ff" stroke="#23558f" stroke-width="2"/><circle cx="41" cy="24" r="4" fill="#ffd84d"/><path d="M15 43l11-14 8 9 5-5 10 10z" fill="#4fa53d"/>`),
  'p-dock': gel('#d9dee4', '#7f8b98', `<rect x="12" y="34" width="40" height="13" rx="3" fill="#fff" fill-opacity=".55" stroke="#444e59"/><rect x="15.500" y="31" width="9" height="12" rx="2" fill="#3a86de" stroke="#1c3f70"/><rect x="27.500" y="25" width="9" height="18" rx="2" fill="#f0a21c" stroke="#8a5a0c"/><rect x="39.500" y="31" width="9" height="12" rx="2" fill="#5fc34b" stroke="#22701a"/>`),
  'p-saver': gel('#4b5a86', '#0e1330', `<g fill="none" stroke="#a9dcff" stroke-width="1.800"><circle cx="24" cy="36" r="9"/><circle cx="41" cy="26" r="6"/><circle cx="41" cy="43" r="4"/></g><path d="M18 35a6 6 0 0 1 5-5M38 25a4 4 0 0 1 3-3" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`),
  'p-sound': gel('#f3c7ff', '#8a45b5', `<path d="M15 27h8l10-9v27l-10-9h-8z" fill="#fff" stroke="#4a1c69"/><path d="M38 25q5 6.500 0 13M43 20q9 11.500 0 23" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  'p-pointer': gel('#ffe3b0', '#e8871c', `<path d="M24 14v29l7.500-7 5 11 5-2-5-11H47z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`),
  'p-time': gel('#d9f3ff', '#4a93bf', `<circle cx="32" cy="32" r="16" fill="#fff" stroke="#1f4e6b" stroke-width="2"/><path d="M32 22v10l7 5" fill="none" stroke="#c4342b" stroke-width="2.600" stroke-linecap="round"/>`),
  'p-startup': gel('#c8f2ba', '#3c9a2e', `<path d="M24 22a14 14 0 1 0 16 0M32 15v17" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`),
  'p-account': gel('#ffd0c4', '#cf4a35', `<circle cx="32" cy="25" r="8" fill="#fff"/><path d="M16 48c0-18 32-18 32 0z" fill="#fff"/>`),
  'p-access': gel('#a7d3fb', '#1f5fb4', `<circle cx="32" cy="19" r="4" fill="#fff"/><path d="M18 27l14 3 14-3M32 30v8M32 37l-7 11M32 37l7 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
  'p-storage': gel('#eef1f4', '#96a2ae', `<g stroke="#444e59" fill="#dfe6ec"><path d="M17 40v7c0 5 30 5 30 0v-7z"/><path d="M17 29v8c0 5 30 5 30 0v-8z"/><path d="M17 20v7c0 5 30 5 30 0v-7z"/><ellipse cx="32" cy="20" rx="15" ry="4" fill="#fff"/></g>`),
};
const face = (a, b, art) => `<defs>${lg('g', a, b)}${shine}</defs><rect width="64" height="64" rx="8" fill="url(#g)"/>${art}<path d="M0 26V8a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v18q-32 10-64 0z" fill="url(#sh)" opacity=".3"/>`;
export const AVATARS = ['drop', 'moon', 'cactus', 'kite', 'boat', 'mug'];
Object.assign(ART, {
  'a-drop': face('#d8f0ff', '#6fb0ea', `<path d="M32 10c7 13 16 20 16 31a16 16 0 0 1-32 0c0-11 9-18 16-31z" fill="#2f7de1" stroke="#fff" stroke-width="2.500"/>`),
  'a-moon': face('#4d5a9c', '#1a1f4a', `<path d="M42 45A19 19 0 1 1 34 13a15 15 0 1 0 8 32z" fill="#ffe89a"/><circle cx="48" cy="20" r="2" fill="#fff"/><circle cx="53" cy="33" r="1.500" fill="#fff"/>`),
  'a-cactus': face('#ffe7b8', '#f0a45e', `<path d="M32 56V16M32 40H19V28M32 34h13V22" fill="none" stroke="#2f8a43" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 57h48" stroke="#a8632b" stroke-width="5" stroke-linecap="round"/>`),
  'a-kite': face('#bfe8ff', '#58a7dd', `<path d="M36 8l14 18-20 20L18 22z" fill="#e2483d" stroke="#fff" stroke-width="2"/><path d="M36 8l-6 38M18 22l32 4" stroke="#fff" stroke-width="2"/><path d="M30 46q-10 2-8 8t-10 4" fill="none" stroke="#fff" stroke-width="2.500"/>`),
  'a-boat': face('#dff5ff', '#7cc4de', `<path d="M31 10v30H13zM35 17v23h14z" fill="#fff" stroke="#3b6f8c" stroke-width="1.500"/><path d="M10 43h45l-7 11H17z" fill="#c4452f"/><path d="M0 55q8-5 16 0t16 0 16 0 16 0v9H0z" fill="#2a78b0"/>`),
  'a-mug': face('#e8dccb', '#b08d68', `<path d="M42 28h5a7 7 0 0 1 0 16h-5" fill="none" stroke="#fff" stroke-width="5"/><path d="M14 23h29v22a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#fff"/><path d="M23 17q-4-4 0-8M33 17q-4-4 0-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
});

const cache = {};
export const iconUrl = name => cache[name] ||= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64">${ART[name] || ART.text}</svg>`);
export const icon = (name, cls = 'ico') => h('img', { src: iconUrl(name), class: cls, alt: '', draggable: false });
export const logoSvg = ART.logo;

// Which icon a file gets.
export function iconFor(path, node) {
  if (path === '/') return 'drive';
  if (node.dir) return path.endsWith('/.Trash') ? 'trash' : 'folder';
  if (node.app) return node.app;
  return /\.(js|css|html?|sh|json)$|^\/.*\/\.[^/]+$/.test(path) ? 'code' : 'text';
}
