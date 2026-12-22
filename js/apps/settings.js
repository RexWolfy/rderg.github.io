import { h, on, emit, store, bytes, isPhone } from '../core/util.js';
import { get, set, ACCENTS, DEFAULTS } from '../core/settings.js';
import { register, openWindow, stopSaving } from '../core/wm.js';
import { icon, glyph, AVATARS } from '../core/icons.js';
import { WALLPAPERS, SOLIDS, paint, current, matching } from '../core/wallpaper.js';
import { POSITIONS } from '../core/dock.js';
import { SAVERS, runSaver, startSaver } from '../core/saver.js';
import { ALERTS, play } from '../core/sound.js';
import { button, item, check, slider, select, radios, segments, dialog, confirmBox } from '../core/ui.js';
import { emptyTrash } from '../core/fileview.js';
import * as fs from '../core/fs.js';
import { visited, forget, SITES } from './paddle.js';

const note = t => h('p', { class: 'note' }, t);
// A titled card of lines. Anything after the lines that isn't in the card, such as a note, goes under it.
const card = (title, lines, ...under) => h('section', { class: 'block' }, title && h('h2', null, title), h('div', { class: 'card' }, lines), under);
const wide = (...kids) => h('div', { class: 'item wide' }, kids);
const toggle = (label, key) => check(label, get(key), v => set(key, v));
const range = (label, key, lo, hi, step, ends) => item(label, slider(label, get(key), lo, hi, step, v => set(key, v), ends));
const either = (label, key, options) => item(label, segments(label, get(key), options, v => set(key, v)));
const pick = (cls, key, options, draw, label) => h('div', { class: 'picks ' + cls, role: 'radiogroup', 'aria-label': label }, options.map(([v, name]) => {
  const b = h('button', { class: 'pick' + (get(key) === v ? ' on' : ''), role: 'radio', 'aria-checked': String(get(key) === v), title: name || null, 'aria-label': name || v, onclick: () => {
    play('click');
    set(key, v);
    b.closest('.card').querySelectorAll(`[data-key="${key}"]`).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
  }, data: { key } }, draw(v), name && h('span', { class: 'pick-name' }, name));
  return b;
}));
const thumb = id => { const c = h('canvas', { class: 'thumb', 'aria-hidden': 'true' }); paint(c, id, 132, 84, 2); return c; };
// A tiny drawing of the desktop, for choosing a look or a place for the Dock.
const scene = (cls, wall, ...bits) => h('span', { class: 'scene ' + cls }, thumb(wall), bits.map(b => h('i', { class: b })));

const PANES = {
  appearance: ['Appearance', 'p-appearance', () => [
    card('Look', wide(pick('looks', 'theme', [['light', 'Light'], ['dark', 'Dark']], v => scene(v, v === 'dark' ? 'undertow' : 'confluence', 'scene-win', 'scene-dock'), 'Look'))),
    card(null, item('Colour', pick('dots', 'accent', Object.entries(ACCENTS).map(([k, v]) => [k, v[0]]), v => h('i', { class: 'dot', style: { '--accent': ACCENTS[v][1] } }), 'Colour')), note('Used for buttons, menus and anything selected.'))]],

  wallpaper: ['Wallpaper', 'p-wallpaper', pane => {
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { if (file.files[0]) loadPicture(file.files[0], pane.redraw); } });
    const mine = get('picture');
    return [
      card(null, [
        wide(pick('walls', 'wallpaper', [['auto', 'Match the look'], ...Object.entries(WALLPAPERS).map(([k, v]) => [k, v[0]])], v => thumb(v === 'auto' ? matching() : v), 'Wallpaper')),
        item('Plain colours', pick('plain', 'wallpaper', SOLIDS.map(c => [c, '']), c => h('span', { class: 'swatch', style: { background: c } }), 'Plain colours'))]),
      card('Your own picture', [
        mine && wide(h('button', { class: 'own' + (current() === 'picture' ? ' on' : ''), 'aria-label': 'Use my picture', onclick: () => { set('wallpaper', 'picture'); pane.redraw(); } }, h('img', { src: mine, alt: '' }))),
        mine && item('Fit', select('Fit', get('pictureFit'), [['fill', 'Fill the screen'], ['fit', 'Show all of it'], ['center', 'Centre'], ['tile', 'Tile']], v => set('pictureFit', v))),
        wide(h('div', { class: 'line-up' }, button(mine ? 'Choose another…' : 'Choose a picture…', () => file.click()),
          mine && button('Remove', () => { if (get('wallpaper') === 'picture') set('wallpaper', 'auto'); set('picture', null); pane.redraw(); }), file))].filter(Boolean),
        note('The picture stays in this browser. It is never uploaded.'))];
  }],

  dock: ['Dock', 'p-dock', () => [
    card('Position', wide(pick('spots', 'dockPos', Object.entries(POSITIONS), v => scene('at-' + v, current().startsWith('#') || current() === 'picture' ? matching() : current(), 'scene-dock'), 'Position')),
      isPhone() && note('Phones always keep the Dock at the bottom. This applies on bigger screens.')),
    card(null, [range('Size', 'dockSize', 32, 80, 2, ['Small', 'Large']), range('Magnify', 'dockZoom', 1, 2.2, .1, ['Off', 'A lot'])]),
    card(null, [either('Minimise with', 'dockEffect', [['funnel', 'Funnel'], ['scale', 'Shrink']]), toggle('Hide the Dock until I go to that edge', 'dockHide')])]],

  saver: ['Screen Saver', 'p-saver', pane => {
    const c = h('canvas', { class: 'saver-view', 'aria-hidden': 'true' });
    let stop = runSaver(c, get('saver'));
    pane.cleanup = () => stop();
    return [
      card(null, [wide(c), item('Saver', h('div', { class: 'line-up' }, select('Saver', get('saver'), Object.entries(SAVERS).map(([k, v]) => [k, v[0]]), v => { set('saver', v); stop(); stop = runSaver(c, v); }), button('Try it', () => startSaver()))),
        item('Start after', select('Start after', get('saverWait'), [[1, '1 minute'], [5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes'], [0, 'Never']], v => set('saverWait', +v)))])];
  }],

  internet: ['Internet', 'p-internet', pane => [
    card(null, [item('Home page', select('Home page', get('homePage'), SITES.map(s => [s.host + '/', s.name]), v => set('homePage', v)), 'The first page Paddle opens'), toggle('Let websites open pop-ups', 'popups')]),
    card(null, item('History', button('Forget everywhere I went', () => { forget(); pane.redraw(); }, { disabled: !visited().length }), visited().length ? `${visited().length} ${visited().length === 1 ? 'page' : 'pages'}` : 'Nowhere yet')),
    note('This machine isn’t on the real internet. It is on the Pond, which is smaller and has more ducks.')]],

  sound: ['Sound', 'p-sound', () => [
    card(null, [item('Volume', slider('Volume', get('volume'), 0, 1, .05, v => { set('volume', v); play(get('alert')); }, ['Quiet', 'Loud'])), toggle('Mute', 'mute'), toggle('Sounds for windows, menus and the Trash', 'uiSounds')]),
    card('Alert sound', radios('Alert', get('alert'), Object.entries(ALERTS), v => { set('alert', v); play(v); }))]],

  pointer: ['Pointer', 'p-pointer', () => [
    card('Pointer', radios('Pointer', get('pointer'), [['system', 'The one from your computer'], ['black', 'Black'], ['white', 'White'], ['gel', 'Same colour as buttons']], v => set('pointer', v))),
    card(null, [range('Size', 'pointerSize', 1, 2.5, .25, ['Normal', 'Large']), either('Open things with a', 'singleClick', [[false, 'Double-click'], [true, 'Click']])],
      isPhone() && note('These settings are for a mouse. On a touch screen you tap once to open.'))]],

  time: ['Date & Time', 'p-time', pane => {
    const face = h('div', { class: 'face' }), big = h('p', { class: 'today' });
    const tick = () => {
      const zone = get('zone') || undefined, d = new Date();
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false, timeZone: zone }).formatToParts(d).map(x => [x.type, +x.value]));
      const T = Math.PI * 2, hand = (a, len, w, c) => `<line x1="50" y1="50" x2="${50 + Math.sin(a) * len}" y2="${50 - Math.cos(a) * len}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="9" x2="50" y2="${i % 3 ? 12 : 15}" stroke="currentColor" stroke-opacity="${i % 3 ? .35 : .8}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${i * 30} 50 50)"/>`).join('');
      face.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="dial" cx="50" cy="50" r="48"/>${ticks}${hand((p.hour % 12 + p.minute / 60) / 12 * T, 22, 5, 'currentColor')}${hand((p.minute + p.second / 60) / 60 * T, 33, 3.6, 'currentColor')}${hand(p.second / 60 * T, 36, 1.5, 'var(--accent)')}<circle cx="50" cy="50" r="3.2" fill="var(--accent)"/></svg>`;
      big.textContent = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: zone }).format(d);
    };
    tick();
    const t = setInterval(tick, 1000);
    pane.cleanup = () => clearInterval(t);
    return [
      card(null, [wide(h('div', { class: 'today-box' }, face, big)),
        item('Time zone', select('Time zone', get('zone'), [['', 'Same as your computer'], ['Europe/Berlin', 'Berlin'], ['Europe/London', 'London'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['America/Sao_Paulo', 'São Paulo'], ['Africa/Lagos', 'Lagos'], ['Asia/Kolkata', 'Kolkata'], ['Asia/Tokyo', 'Tokyo'], ['Australia/Sydney', 'Sydney']], v => { set('zone', v); tick(); }))]),
      card('Clock', [either('Style', 'clock24', [[true, '24 hours'], [false, 'AM and PM']]), toggle('Show seconds', 'clockSeconds'), toggle('Show the date', 'clockDate')])];
  }],

  startup: ['Startup', 'p-startup', () => [
    card(null, [toggle('Show the startup screen', 'bootScreen'), toggle('Open the windows I had open', 'reopen'), toggle('Play the startup chime', 'bootChime')], note('Browsers often block sound until you click something, so the chime may stay quiet.')),
    card(null, wide(h('div', { class: 'line-up' }, button('Hear the chime', () => play('chime')), button('Restart…', () => emit('restart')))))]],

  account: ['Account', 'p-account', () => {
    const name = h('input', { class: 'field', type: 'text', value: get('userName'), maxLength: 24, 'aria-label': 'Name', onchange: () => { const v = name.value.trim() || DEFAULTS.userName; name.value = v; set('userName', v); } });
    return [
      card(null, item('Name', name), note('Terminal uses it too. It never leaves this browser.')),
      card('Picture', wide(pick('faces', 'avatar', AVATARS.map(a => [a, a[0].toUpperCase() + a.slice(1)]), v => icon('a-' + v), 'Picture')))];
  }],

  access: ['Accessibility', 'p-access', () => [
    card('Seeing', [range('Text size', 'textScale', .9, 1.5, .1, ['Small', 'Large']), toggle('Stronger outlines and darker text', 'contrast'), toggle('No see-through menus or Dock', 'solid')]),
    card('Motion', toggle('Reduce motion', 'reduceMotion'), note('If your computer already asks for less motion, rdergOS follows it.')),
    card('Keyboard', [['Search', 'Ctrl K'], ['Close the window', 'Alt W'], ['Minimise it', 'Alt M'], ['Show the desktop', 'Alt D'], ['Next window', 'Alt `'], ['Rename', 'F2'], ['Move between icons', 'Arrow keys']].map(([a, b]) => item(a, h('kbd', null, b))))]],

  storage: ['Storage', 'p-storage', pane => {
    const parts = [['Documents', '#2f86f6', fs.HOME + '/Documents'], ['Pictures', '#ff5c93', fs.HOME + '/Pictures'], ['Music', '#17b3c9', fs.HOME + '/Music'], ['Desktop', '#2fbf6b', fs.DESKTOP], ['Trash', '#ff8a3d', fs.TRASH]].filter(p => fs.isDir(p[2])).map(([n, c, p]) => [n, c, fs.size(p)]);
    parts.push(['Everything else', '#8d9bb0', fs.size('/Users') + fs.size('/tmp') - parts.reduce((a, p) => a + p[2], 0)], ['Wallpaper picture', '#a45cf0', (get('picture') || '').length]);
    const total = parts.reduce((a, p) => a + p[2], 0) || 1;
    const off = on('fs', () => pane.redraw());
    pane.cleanup = off;
    return [
      card(null, wide(h('p', { class: 'total' }, h('b', null, bytes(total)), ' in use'),
        h('div', { class: 'usage' }, parts.filter(p => p[2]).map(p => h('i', { style: { flexGrow: String(p[2] / total), background: p[1] } }))),
        h('ul', { class: 'legend' }, parts.map(p => h('li', null, h('i', { style: { background: p[1] } }), p[0], h('b', null, bytes(p[2])))))), note('Browsers allow about 5 MB.')),
      card(null, [item('Trash', button('Empty Trash…', emptyTrash, { disabled: !fs.list(fs.TRASH).length })),
        item('Start over', button('Erase everything…', async () => {
          if (!(await confirmBox('Erase everything?', 'All your files and settings will be deleted, and rdergOS will start as if it were new. You can’t undo this.', 'Erase', 'drive'))) return;
          stopSaving();
          store.clear();
          location.reload();
        }), 'Deletes every file and setting')])];
  }],
};
// The account comes first, on its own, above these.
const GROUPS = [['Personal', ['appearance', 'wallpaper', 'dock', 'saver']], ['Machine', ['internet', 'sound', 'pointer', 'time', 'startup']], ['You', ['access', 'storage']]];
const ORDER = ['account', ...GROUPS.flatMap(g => g[1])];

// Shrinks a photo so it fits in the browser's storage.
async function loadPicture(file, done) {
  try {
    const img = await createImageBitmap(file);
    for (const [side, q] of [[1920, .82], [1280, .75], [900, .65]]) {
      const s = Math.min(1, side / Math.max(img.width, img.height)), c = h('canvas', { width: Math.round(img.width * s), height: Math.round(img.height * s) });
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      if (set('picture', c.toDataURL('image/jpeg', q))) { set('wallpaper', 'picture'); return done(); }
    }
    set('picture', null);
    dialog({ title: 'There isn’t enough room for that picture', text: 'Try a smaller one, or empty the Trash.' });
  } catch { dialog({ title: 'That file couldn’t be opened', text: 'Choose a JPEG, PNG or WebP picture.' }); }
}

// Wide screens show the list and a section side by side. Phones show one or the other.
function open({ pane = null } = {}) {
  const holder = h('div', { class: 'pane-holder' });
  const scroll = h('div', { class: 'side-scroll' }), side = h('nav', { class: 'side', 'aria-label': 'Sections' }, scroll);
  const back = button(glyph('back'), () => show(null), { class: 'round back', 'aria-label': 'All settings' });
  const body = h('div', { class: 'settings' }, side, holder);
  let state = {}, now = null;
  const place = (id, ...inside) => h('button', { class: 'place' + (id === now ? ' here' : ''), data: { pane: id }, onclick: () => show(id) }, inside);
  function list() {
    scroll.replaceChildren(
      h('div', { class: 'side-group' }, place('account', icon('a-' + get('avatar'), 'avatar'), h('span', null, h('b', null, get('userName')), h('small', null, 'Name and picture')))),
      ...GROUPS.map(([title, ids]) => h('div', { class: 'side-group', role: 'group', 'aria-label': title }, ids.map(id => place(id, icon(PANES[id][1]), h('span', null, PANES[id][0]))))));
  }
  function show(id, keep) {
    if (!PANES[id]) id = isPhone() ? null : 'appearance';
    const top = keep ? holder.scrollTop : 0;
    state.cleanup?.();
    state = { redraw: () => { if (!win.gone) show(id, true); } };
    now = id;
    list();
    holder.replaceChildren(...(id ? [h('div', { class: 'pane' }, PANES[id][2](state))] : []));
    holder.scrollTop = top;
    win.el.classList.toggle('at-home', !id);
    win.args.pane = id;
    win.setTitle(id ? PANES[id][0] : 'Settings');
  }
  const win = openWindow({
    app: 'settings', title: 'Settings', width: 760, height: 560, minW: 620, minH: 360, body, args: { pane }, side: true, lead: back,
    menus: w => [{ title: 'View', items: [...(isPhone() ? [{ label: 'All Settings', disabled: !w.args.pane, action: () => show(null) }] : []), ...ORDER.map(id => ({ label: PANES[id][0], checked: id === w.args.pane, action: () => show(id) }))] }],
  });
  const off = [on('setting', k => { if (k === 'userName' || k === 'avatar') list(); }), on('phone', () => show(now))];
  win.onargs = a => { if (a.pane) show(a.pane); };
  win.onclose = () => { off.forEach(f => f()); state.cleanup?.(); };
  show(pane);
  return win;
}
register({ id: 'settings', name: 'Settings', icon: 'settings', single: true, open, sections: ORDER.map(id => ({ id, name: PANES[id][0], icon: PANES[id][1] })) });
