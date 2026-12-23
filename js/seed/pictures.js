// Pictures for the guest's Pictures folder, drawn in SVG to keep them small.
import { at } from './leaf.js';
const pic = (body, w = 960, h = 680) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`.replace(/\n\s*/g, ''));
const down = (id, ...c) => `<linearGradient id="${id}" x2="0" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const round = (id, ...c) => `<radialGradient id="${id}">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</radialGradient>`;
const soft = (id, n) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n}"/></filter>`;
const all = f => `<rect width="960" height="680" fill="${f}"/>`;
const reed = (x, y, h, lean, top = 1) => `<path d="M${x} ${y}q${lean * .2} ${-h * .6} ${lean} ${-h}" stroke="#3d6b52" stroke-width="5" fill="none" stroke-linecap="round"/>${top ? `<path d="M${x + lean} ${y - h}l${lean * .12} -46" stroke="#6d4426" stroke-width="15" stroke-linecap="round"/>` : ''}`;
const duck = (x, y, k = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})"><path d="M-46 0c0-16 8-20 20-16 12 3 26 0 28-12 0-20 30-24 32-2 1 14-6 18-4 26 3 16-14 24-38 24s-38-6-38-20z" fill="#f7d774"/><path d="M-26 4c12-8 28-6 34 2-6 12-28 14-34-2z" fill="#e3b341"/><path d="M33-32q14-1 17 5-6 6-17 4z" fill="#ef8a36"/><circle cx="21" cy="-33" r="3" fill="#2a2a35"/></g>`;

const morning = pic(`<defs>${down('s', '#7fa8d8', '#f5c6b4', '#ffe3b8')}${down('w', '#f7d2b4', '#8fb4cf', '#4d7ea6')}${round('g', '#fffbe4', '#ffe9b499', '#ffe9b400')}${soft('b', 16)}</defs>
${all('url(#s)')}<circle cx="610" cy="300" r="230" fill="url(#g)"/><circle cx="610" cy="300" r="44" fill="#fffbe9"/>
<path d="M0 330C110 262 210 250 320 300c90-54 190-66 300-12 120-60 240-44 340 6v90H0z" fill="#8ea6c4"/><path d="M0 352c140-46 250-40 370-4 170-50 380-50 590 0v60H0z" fill="#62849f"/>
<rect y="372" width="960" height="308" fill="url(#w)"/><path d="M566 372h88l70 308H470z" fill="#fff3cf" opacity=".42" filter="url(#b)"/>
<g filter="url(#b)" fill="#fff" opacity=".75"><ellipse cx="190" cy="376" rx="230" ry="17"/><ellipse cx="760" cy="384" rx="260" ry="15"/><ellipse cx="450" cy="400" rx="160" ry="9"/></g>
<path d="M392 530q-70 10-150 44M392 536q-40 24-84 66" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>${duck(438, 518, 1.1)}
${reed(820, 690, 330, 34)}${reed(862, 690, 260, -16)}${reed(900, 690, 380, 20)}${reed(780, 690, 190, -30, 0)}${reed(938, 690, 230, 26, 0)}${reed(44, 690, 200, 24)}${reed(84, 690, 130, -18, 0)}`);

const heron = pic(`<defs>${down('s', '#cfe3df', '#9cc4c4')}${down('n', '#8fa5bb', '#6b829b')}${down('w', '#7fb0b4', '#437a86')}</defs>${all('url(#s)')}
<path d="M0 470c200-26 380 14 560-6 160-16 280 4 400-8v224H0z" fill="url(#w)"/>
<path d="M472 420l-14 190M518 420l6 118q0 16-16 22l-40 12" stroke="#c89b52" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="458" cy="612" rx="70" ry="10" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>
<path d="M330 452c20-110 120-166 220-134 40 12 52 48 34 82-34 60-150 74-254 52z" fill="url(#n)"/><path d="M322 462c50-50 130-94 210-92-20 56-110 104-210 92z" fill="#52687f"/>
<path d="M556 372c50-40 14-90-14-126-30-40-22-92 26-104" stroke="url(#n)" stroke-width="42" fill="none" stroke-linecap="round"/><path d="M572 366c44-40 8-84-18-120-24-34-20-72 10-90" stroke="#eef3f6" stroke-width="13" fill="none" stroke-linecap="round"/>
<path d="M534 146c4-36 48-50 84-32 14 8 18 22 14 34-26 16-74 22-98-2z" fill="#eef3f6"/><path d="M536 128c24-26 60-28 86-10-26 4-60 6-122 34 8-10 22-18 36-24z" fill="#2f3f55"/>
<path d="M626 120l170 40-172 6z" fill="#e6b04c"/><path d="M628 146l168 14" stroke="#a8752a" stroke-width="3"/><circle cx="604" cy="134" r="11" fill="#ffd84d"/><circle cx="607" cy="136" r="5" fill="#1c2430"/><path d="M590 126h30" stroke="#2f3f55" stroke-width="9" stroke-linecap="round"/>
${reed(150, 690, 330, 20)}${reed(196, 690, 240, -22)}${reed(110, 690, 200, -14, 0)}${reed(850, 690, 260, -18)}${reed(890, 690, 170, 16, 0)}`);

const thumb = pic(`<defs>${down('s', '#8cc8f4', '#d8effc')}${down('w', '#5fa8d0', '#2c6f9e')}<radialGradient id="t" cx=".36" cy=".34" r=".8"><stop stop-color="#ffcfb4"/><stop offset=".6" stop-color="#f0a685"/><stop offset="1" stop-color="#c9704f"/></radialGradient>${soft('b', 15)}${soft('c', 6)}</defs>${all('url(#s)')}
<path d="M0 300c180-50 320-40 480-10 180-40 340-30 480 10v90H0z" fill="#6f9f6d"/><rect y="372" width="960" height="308" fill="url(#w)"/>${duck(170, 470, .9)}<circle cx="120" cy="110" r="46" fill="#fff6cf"/>
<g transform="rotate(-38 640 420)"><g filter="url(#b)"><path d="M400 1100V400c0-150 90-250 240-250s240 100 240 250v700z" fill="url(#t)"/><path d="M486 330c0-80 60-124 154-124s154 44 154 124v70c0 60-40 84-154 84s-154-24-154-84z" fill="#ffe3d6" opacity=".85"/></g>
<g filter="url(#c)" fill="none" stroke="#b9603f" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"><path d="M480 600q160 40 320 0M490 640q150 36 300 0"/></g></g>`);

const cloud = pic(`<defs>${down('s', '#3f8fe0', '#a8dcff')}${soft('b', 5)}${down('c', '#ffffff', '#dbe9f7')}</defs>${all('url(#s)')}
<g filter="url(#b)" fill="url(#c)"><g><circle cx="590" cy="250" r="82"/><circle cx="640" cy="236" r="56"/><circle cx="560" cy="330" r="80"/><circle cx="470" cy="392" r="104"/><circle cx="360" cy="380" r="86"/><circle cx="280" cy="350" r="52"/><circle cx="236" cy="318" r="30"/><circle cx="580" cy="410" r="82"/><circle cx="400" cy="440" r="70"/><circle cx="520" cy="450" r="66"/></g><path d="M668 226q70-6 92 24-34 28-96 14z"/></g>
<circle cx="622" cy="226" r="12" fill="#6fb2ec" filter="url(#b)"/><g filter="url(#b)" fill="#fff" opacity=".8"><ellipse cx="140" cy="560" rx="130" ry="26"/><ellipse cx="210" cy="542" rx="70" ry="26"/><ellipse cx="840" cy="110" rx="100" ry="20"/><ellipse cx="800" cy="98" rx="50" ry="20"/></g>
<path d="M0 680v-50q120-40 250-14 170-40 330 0 190-36 380 6v58z" fill="#3f8a5a"/>`);

const word = (x, y, t, size = 24, more = '') => `<text x="${x}" y="${y}" font-size="${size}" ${more}>${t}</text>`;
const map = pic(`<defs>${down('p', '#f7ecd0', '#ead8ae')}${down('l', '#8fcbe0', '#4f9dc0')}${soft('b', 3)}</defs>${all('url(#p)')}<path d="M0 0h960v680H0z" fill="none" stroke="#c9ad74" stroke-width="22" stroke-opacity=".5"/>
<path d="M214 330c-30-120 90-200 220-180 90 14 130-40 230-20 130 26 170 150 120 240-40 74 10 120-60 176-90 70-210 20-300 30-130 14-184-130-210-246z" fill="url(#l)" stroke="#3a7895" stroke-width="5"/>
<path d="M560 330c-6-34 60-46 78-18 18 30-10 52-38 48-22-2-36-10-40-30z" fill="#9cc274" stroke="#5c8445" stroke-width="4"/>${duck(420, 470, .62)}
<path d="M110 610C150 500 90 420 150 330 200 250 170 150 280 104c120-50 250-20 330-34 130-20 250 70 266 210 10 100-40 160-20 220" fill="none" stroke="#a2643a" stroke-width="6" stroke-dasharray="4 17" stroke-linecap="round"/>
<g fill="#c07a3e" stroke="#7a4822" stroke-width="3"><path d="M96 296h74v12H96zM104 308v22M162 308v22"/><path d="M838 330h74v12h-74zM846 342v22M904 342v22"/></g>
<path d="M690 484v-60q14-22 26-10" stroke="#5a7088" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M714 412l30 6" stroke="#dba445" stroke-width="6" stroke-linecap="round"/><path d="M300 232l10-34h18v26l22 8v12h-50z" fill="#3f7a5c"/><path d="M420 556l20 20M440 556l-20 20" stroke="#c33d2e" stroke-width="7" stroke-linecap="round"/>
<g font-family="Segoe Print, Bradley Hand, Chalkboard SE, Comic Sans MS, cursive" fill="#5a3c1e">${word(330, 366, 'the lake', 44, 'font-style="italic" fill="#1f5672"')}${word(568, 336, 'island', 22)}${word(40, 278, 'the bench', 26)}${word(938, 312, 'new bench', 24, 'text-anchor="end"')}${word(540, 528, 'heron (do not wave)', 24, 'fill="#1f5672"')}${word(362, 246, 'the boot', 24, 'fill="#1f5672"')}${word(350, 632, 'deep. do not ask', 24)}${word(64, 650, 'home, tea', 28)}${word(610, 48, 'trains, at some point', 24)}${word(560, 660, 'not to scale. nor is the lake', 22)}</g>
<g transform="translate(900 560)"><path d="M0-34l9 34-9 34-9-34z" fill="#a2643a"/><circle r="4" fill="#f7ecd0"/></g>`);

const hat = pic(`<defs>${down('s', '#ffe2a6', '#ffc37a')}<radialGradient id="f" cx=".4" cy=".3" r=".8"><stop stop-color="#f6b877"/><stop offset="1" stop-color="#d98a48"/></radialGradient>${down('h', '#ec5b6b', '#b82f4b')}</defs>${all('url(#s)')}
<path d="M0 560q240-40 480-20t480-10v150H0z" fill="#e8b98a"/><ellipse cx="480" cy="592" rx="230" ry="26" fill="#a96a35" opacity=".35"/>
<circle cx="352" cy="282" r="46" fill="#d98a48"/><circle cx="608" cy="282" r="46" fill="#d98a48"/><circle cx="352" cy="286" r="26" fill="#ffc9b8"/><circle cx="608" cy="286" r="26" fill="#ffc9b8"/>
<path d="M480 214c120 0 200 100 206 214 6 110-80 172-206 172s-212-62-206-172c6-114 86-214 206-214z" fill="url(#f)"/><path d="M480 400c86 0 140 40 140 104 0 60-60 96-140 96s-140-36-140-96c0-64 54-104 140-104z" fill="#fff3e2"/>
<circle cx="350" cy="420" r="46" fill="#ffd9c0"/><circle cx="610" cy="420" r="46" fill="#ffd9c0"/><circle cx="408" cy="350" r="19" fill="#241a18"/><circle cx="552" cy="350" r="19" fill="#241a18"/><circle cx="415" cy="343" r="6" fill="#fff"/><circle cx="559" cy="343" r="6" fill="#fff"/>
<path d="M466 384h28l-14 15z" fill="#e8738a" stroke="#e8738a" stroke-width="6" stroke-linejoin="round"/><path d="M480 402v12q-18 18-34 4M480 414q18 18 34 4" stroke="#7a4326" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M340 392l-80-16M340 410l-84 6M620 392l80-16M620 410l84 6" stroke="#8a5530" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
<path d="M480 470q22 16 0 52-22-36 0-52z" fill="#4a4034"/><path d="M474 478v34" stroke="#fff" stroke-width="3" stroke-opacity=".8"/><circle cx="446" cy="506" r="22" fill="#f6c39a"/><circle cx="514" cy="506" r="22" fill="#f6c39a"/><ellipse cx="410" cy="602" rx="42" ry="17" fill="#f0a98f"/><ellipse cx="550" cy="602" rx="42" ry="17" fill="#f0a98f"/>
<g transform="rotate(-7 480 210)"><path d="M352 240c0-120 80-170 128-170s128 50 128 170z" fill="url(#h)"/><rect x="336" y="214" width="288" height="50" rx="25" fill="#fff"/><circle cx="480" cy="66" r="34" fill="#fff"/></g>`);

const asleep = pic(`<defs>${down('s', '#33406e', '#5b5f94')}<radialGradient id="f" cx=".4" cy=".3" r=".8"><stop stop-color="#e5a769"/><stop offset="1" stop-color="#b9743f"/></radialGradient>${soft('b', 12)}</defs>${all('url(#s)')}
<path d="M0 470q240-30 480-16t480-14v240H0z" fill="#2b3157"/><path d="M210 520c30-90 150-110 270-110s240 20 270 110c10 60-110 90-270 90s-280-30-270-90z" fill="#c9a86a"/>
<g stroke="#e8cd92" stroke-width="6" stroke-linecap="round" fill="none"><path d="M250 520l60-46M320 560l30-70M700 520l-50-50M640 566l-40-60M420 580l-20-50M540 590l30-60"/></g>
<path d="M310 470c0-90 80-140 176-140s170 60 170 140c0 60-80 90-172 90s-174-30-174-90z" fill="url(#f)"/><path d="M342 430c-30-10-36-50-6-60 26-8 44 16 40 40z" fill="#b9743f"/><path d="M356 480q20 14 40 0" stroke="#54301c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="318" cy="482" r="8" fill="#e8738a"/><ellipse cx="380" cy="524" rx="34" ry="16" fill="#f0bd93"/>
<path d="M590 380c40 20 66 60 62 100" stroke="#fff" stroke-opacity=".18" stroke-width="14" fill="none" stroke-linecap="round"/>
<g font-family="Segoe Print, Chalkboard SE, Comic Sans MS, cursive" fill="#cfd6ff" font-weight="700">${word(250, 350, 'z', 44)}${word(214, 290, 'z', 60)}${word(164, 216, 'z', 82)}</g>`);

const train = pic(`<defs>${down('s', '#74bdf0', '#e4f5ff')}${down('w', '#4aa3cf', '#1f6d9f')}${down('r', '#e4574c', '#b93333')}</defs>${all('url(#s)')}<circle cx="800" cy="120" r="52" fill="#fff3bf"/>
<g fill="#fff"><circle cx="180" cy="150" r="40"/><circle cx="230" cy="130" r="52"/><circle cx="286" cy="154" r="38"/><rect x="150" y="150" width="166" height="42" rx="21"/></g>
<path d="M0 360h960v130H0z" fill="url(#w)"/><path d="M620 420l60-86v86zM690 420v-60l34 60z" fill="#fff"/><path d="M596 428h146l-22 26H620z" fill="#8a4b2c"/>
<path d="M0 470q240-30 480-8t480-6v224H0z" fill="#7fb069"/><path d="M0 590h960" stroke="#6b5a4a" stroke-width="12"/><g stroke="#8d7a66" stroke-width="12">${Array.from({ length: 17 }, (_, i) => `<path d="M${24 + i * 57} 584v24"/>`).join('')}</g>
<g><rect x="170" y="400" width="470" height="160" rx="34" fill="url(#r)"/><rect x="170" y="490" width="470" height="22" fill="#ffe9c4"/><path d="M190 400q20-30 60-30h310q40 0 60 30z" fill="#7f2424"/>${[210, 300, 390, 480].map(x => `<rect x="${x}" y="426" width="66" height="50" rx="12" fill="#d8f1ff"/>`).join('')}<path d="M572 426h40q22 6 24 50h-64z" fill="#d8f1ff"/><circle cx="244" cy="456" r="14" fill="#5a4632"/><path d="M230 448h28v-10h-28z" fill="#39424f"/><circle cx="424" cy="458" r="13" fill="#f0c19c"/><circle cx="628" cy="528" r="11" fill="#fff6c8"/>${[240, 320, 490, 570].map(x => `<circle cx="${x}" cy="566" r="25" fill="#39322f"/><circle cx="${x}" cy="566" r="10" fill="#b8aea4"/>`).join('')}</g>
<path d="M800 600V300" stroke="#39424f" stroke-width="12"/><circle cx="800" cy="270" r="66" fill="#39424f"/><circle cx="800" cy="270" r="55" fill="#fff"/><path d="M800 270l27 9M800 270l25 34" stroke="#1c2430" stroke-width="8" stroke-linecap="round"/><circle cx="800" cy="270" r="6" fill="#e4574c"/>
<path d="M700 350h200v46H700z" fill="#fff" stroke="#39424f" stroke-width="6"/><text x="800" y="382" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="26" fill="#1c2430">Little Thrum</text>`);

const soup = pic(`<defs><radialGradient id="t"><stop stop-color="#f07a3e"/><stop offset="1" stop-color="#d2491f"/></radialGradient>${down('b', '#ffffff', '#cfdbe8')}${down('w', '#d9a774', '#c08a54')}${soft('s', 14)}</defs>${all('url(#w)')}
<g stroke="#a87443" stroke-width="3" fill="none" opacity=".5"><path d="M210 0c20 200-20 420 10 680M520 0c-14 160 24 500 0 680M800 0c16 240-22 400 6 680"/><path d="M80 300c20-40 60-40 70 0s-50 60-70 0zM868 480c14-30 50-30 56 0s-40 46-56 0z"/></g>
<ellipse cx="452" cy="372" rx="262" ry="258" fill="#5a3616" opacity=".4" filter="url(#s)"/><circle cx="440" cy="340" r="256" fill="url(#b)"/><circle cx="440" cy="340" r="206" fill="#b9c8d8"/><circle cx="440" cy="344" r="200" fill="url(#t)"/>
<path d="M440 344c30-20 70 10 50 50s-100 40-120-10 10-120 90-116 120 90 80 150" fill="none" stroke="#fff3dd" stroke-width="13" stroke-linecap="round"/><g fill="#4f9a4c"><path d="M380 262c20-34 60-30 66-6-20 24-46 26-66 6z"/><path d="M448 250c6-36 44-46 62-24-10 30-38 38-62 24z"/></g><path d="M384 262q30-10 58-6M452 248q26-6 54-22" stroke="#2e6b33" stroke-width="3" fill="none"/>
<g transform="rotate(24 800 340)"><ellipse cx="800" cy="170" rx="42" ry="62" fill="url(#b)"/><rect x="789" y="220" width="22" height="300" rx="11" fill="#dfe8f1"/></g>
<g transform="rotate(-14 130 580)"><path d="M40 520q0-46 50-46h110q50 0 50 46v110q0 20-20 20H60q-20 0-20-20z" fill="#b9793a"/><path d="M58 522q0-32 36-32h102q36 0 36 32v94q0 16-16 16H74q-16 0-16-16z" fill="#f3d39a"/><path d="M96 540q50-20 96 6 6 40-30 52-60 10-66-58z" fill="#ffe98a"/></g>`);

const drip = pic(`<rect width="960" height="680" fill="#6f8f93"/><rect x="150" y="96" width="660" height="440" fill="#fff" stroke="#111" stroke-width="5"/><rect x="150" y="96" width="660" height="50" fill="#111"/>
<g font-family="Courier New, monospace" font-weight="700">${word(480, 130, 'WINDOW', 28, 'text-anchor="middle" fill="#fff"')}<g font-size="26" fill="#111">${word(184, 200, 'Hello.', 26)}${word(184, 262, 'This is the window.', 26)}${word(184, 324, 'It can\'t be closed yet.', 26)}${word(184, 386, 'I know. I KNOW.', 26)}${word(184, 500, '9 March 2026, 23:41', 20, 'fill="#777"')}</g></g>
<path d="M612 330v150l36-34 26 58 26-12-26-56h50z" fill="#111" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`);

const top = (id, c, d) => `<g id="${id}"><circle r="62" fill="${c}"/><path d="M-62 0H62M0-62V62M-44-44L44 44M-44 44L44-44" stroke="${d}" stroke-width="3"/><path d="M0 0H62A62 62 0 0 1 44 44z" fill="#fff" opacity=".12"/><circle r="5" fill="${d}"/></g>`;
const brollies = pic(`<defs>${top('a', '#2a2d36', '#545966')}${top('b', '#1f2229', '#4a4f5b')}${top('c', '#353843', '#60656f')}${top('y', '#ffd23e', '#c98f00')}</defs>${all('#cfd6dc')}` + [...Array(62).keys(), 62].map(n => {
  const i = n === 62 ? 40 : n < 40 ? n : n + 1; // the yellow one goes on top
  return `<use href="#${n === 62 ? 'y' : 'abc'[i % 3]}" transform="translate(${58 + (i % 9) * 105 + ((i * 37) % 17) - 8} ${52 + (i / 9 | 0) * 96 + ((i * 53) % 19) - 9}) rotate(${(i * 71) % 90})"/>`;
}).join(''));

export const pebble = pic(`<defs><radialGradient id="p" cx=".38" cy=".3" r=".85"><stop stop-color="#b9c1ca"/><stop offset=".6" stop-color="#8b95a1"/><stop offset="1" stop-color="#5c6672"/></radialGradient>${soft('b', 16)}${down('s', '#3a4454', '#232a36')}</defs><rect width="640" height="480" fill="url(#s)"/><path d="M0 330q160-30 320-10t320-16v176H0z" fill="#4a5566"/><ellipse cx="330" cy="358" rx="170" ry="26" fill="#0d1118" opacity=".6" filter="url(#b)"/>
<path id="o" d="M150 260c0-80 84-130 180-124 100 6 166 64 160 134-6 66-80 96-170 94-96-2-170-34-170-104z" fill="url(#p)"/><path d="M196 178c60 60 90 120 88 182" stroke="#f3f5f7" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/><path d="M196 214q40-46 110-48" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".35"/>`, 640, 480);

export const pictures = {
  'The lake': {
    'Seven in the morning.png': at('2026-06-14 07:02', morning), 'The heron, not impressed.png': at('2026-09-13 17:35', heron), 'My thumb.png': at('2026-06-14 07:05', thumb),
    'Cloud that looks like a duck.png': at('2026-07-18 14:20', cloud), 'Map.png': at('2026-11-15 18:30', map),
  },
  'Disk 2': { 'In the hat.png': at('2026-12-14 16:10', hat), 'Asleep.png': at('2026-11-28 11:25', asleep) },
  'The train, on time.png': at('2026-08-16 14:24', train), 'Soup.png': at('2026-01-25 18:55', soup), 'Lost property.png': at('2026-12-19 17:00', brollies), 'Drip, the first screen.png': at('2026-03-09 23:41', drip),
};
