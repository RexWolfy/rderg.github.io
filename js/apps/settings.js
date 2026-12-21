import { h, on, emit, store, bytes, isPhone } from '../core/util.js';
import { get, set, ACCENTS, DEFAULTS } from '../core/settings.js';
import { register, openWindow, stopSaving } from '../core/wm.js';
import { icon, AVATARS } from '../core/icons.js';
import { WALLPAPERS, SOLIDS, paint, current } from '../core/wallpaper.js';
import { POSITIONS } from '../core/dock.js';
import { SAVERS, runSaver, startSaver } from '../core/saver.js';
import { ALERTS, play } from '../core/sound.js';
import { button, check, slider, select, radios, dialog, confirmBox } from '../core/ui.js';
import { emptyTrash } from '../core/fileview.js';
import * as fs from '../core/fs.js';

const row = (label, ...controls) => h('div', { class: 'row' }, h('div', { class: 'row-label' }, label), h('div', { class: 'row-main' }, controls));
const note = t => h('p', { class: 'note' }, t);
const toggle = (label, key) => check(label, get(key), v => set(key, v));
const range = (label, key, lo, hi, step, ends) => slider(label, get(key), lo, hi, step, v => set(key, v), ends);
const pick = (cls, key, options, draw, label) => h('div', { class: 'picks ' + cls, role: 'radiogroup', 'aria-label': label }, options.map(([v, name]) => {
  const b = h('button', { class: 'pick' + (get(key) === v ? ' on' : ''), role: 'radio', 'aria-checked': String(get(key) === v), onclick: () => {
    play('click');
    set(key, v);
    b.parentNode.querySelectorAll('.pick').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
  } }, draw(v), h('span', null, name));
  return b;
}));
const thumb = id => { const c = h('canvas', { class: 'thumb', 'aria-hidden': 'true' }); paint(c, id, 132, 84, 2); return c; };

const PANES = {
  appearance: ['Appearance', 'p-appearance', () => [
    row('Look', pick('looks', 'theme', [['aqua', 'Aqua'], ['frost', 'Frost']], v => h('span', { class: 'look ' + v }, h('i', { class: 'look-bar' }), h('i', { class: 'look-win' }, h('b'), h('b'), h('b')), h('i', { class: 'look-dock' })), 'Look'),
      note('Aqua has stripes and gel. Frost has brushed metal and a glass Dock.')),
    row('Colour', pick('dots', 'accent', Object.entries(ACCENTS).map(([k, v]) => [k, v[0]]), v => h('i', { class: 'dot', style: { '--accent': ACCENTS[v][1] } }), 'Colour'), note('Used for buttons, menus and anything selected.')),
    row('Extras', toggle('Pinstripes in Aqua windows', 'pinstripes'))]],

  wallpaper: ['Wallpaper', 'p-wallpaper', pane => {
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { if (file.files[0]) loadPicture(file.files[0], pane.redraw); } });
    const mine = get('picture');
    return [
      row('Pictures', pick('walls', 'wallpaper', [['auto', 'Match the look'], ...Object.entries(WALLPAPERS).map(([k, v]) => [k, v[0]])], v => thumb(v === 'auto' ? (get('theme') === 'frost' ? 'aurora' : 'lagoon') : v), 'Wallpaper')),
      row('Plain', pick('walls solid', 'wallpaper', SOLIDS.map(c => [c, '']), c => h('span', { class: 'thumb', style: { background: c } }), 'Plain colours')),
      row('Your own', h('div', { class: 'line-up' }, mine && h('button', { class: 'own' + (current() === 'picture' ? ' on' : ''), 'aria-label': 'Use my picture', onclick: () => { set('wallpaper', 'picture'); pane.redraw(); } }, h('img', { src: mine, alt: '' })),
        button(mine ? 'Choose another…' : 'Choose a picture…', () => file.click()), mine && button('Remove', () => { if (get('wallpaper') === 'picture') set('wallpaper', 'auto'); set('picture', null); pane.redraw(); }), file),
        mine && row('', select('Fit', get('pictureFit'), [['fill', 'Fill the screen'], ['fit', 'Show all of it'], ['center', 'Centre'], ['tile', 'Tile']], v => set('pictureFit', v))),
        note('The picture stays in this browser. It is never uploaded.'))];
  }],

  dock: ['Dock', 'p-dock', () => [
    row('Position', pick('spots', 'dockPos', Object.entries(POSITIONS), v => h('span', { class: 'spot ' + v }, h('i')), 'Position'), isPhone() && note('Phones always keep the Dock at the bottom. This applies on bigger screens.')),
    row('Size', range('Size', 'dockSize', 32, 80, 2, ['Small', 'Large'])),
    row('Magnify', range('Magnify', 'dockZoom', 1, 2.2, .1, ['Off', 'A lot'])),
    row('Minimise with', radios('Minimise with', get('dockEffect'), [['funnel', 'Funnel'], ['scale', 'Shrink']], v => set('dockEffect', v))),
    row('Extras', toggle('Hide the Dock until I go to that edge', 'dockHide'))]],

  saver: ['Screen Saver', 'p-saver', pane => {
    const c = h('canvas', { class: 'saver-view', 'aria-hidden': 'true' });
    let stop = runSaver(c, get('saver'));
    pane.cleanup = () => stop();
    return [
      row('Saver', c, h('div', { class: 'line-up' }, select('Saver', get('saver'), Object.entries(SAVERS).map(([k, v]) => [k, v[0]]), v => { set('saver', v); stop(); stop = runSaver(c, v); }), button('Try it', () => startSaver()))),
      row('Start after', select('Start after', get('saverWait'), [[1, '1 minute'], [5, '5 minutes'], [10, '10 minutes'], [30, '30 minutes'], [0, 'Never']], v => set('saverWait', +v)))];
  }],

  sound: ['Sound', 'p-sound', () => [
    row('Volume', slider('Volume', get('volume'), 0, 1, .05, v => { set('volume', v); play(get('alert')); }, ['Quiet', 'Loud']), toggle('Mute', 'mute')),
    row('Alert', radios('Alert', get('alert'), Object.entries(ALERTS), v => { set('alert', v); play(v); })),
    row('Extras', toggle('Sounds for windows, menus and the Trash', 'uiSounds'))]],

  pointer: ['Pointer', 'p-pointer', () => [
    row('Pointer', radios('Pointer', get('pointer'), [['system', 'The one from your computer'], ['black', 'Black'], ['white', 'White'], ['gel', 'Same colour as buttons']], v => set('pointer', v))),
    row('Size', range('Size', 'pointerSize', 1, 2.5, .25, ['Normal', 'Large'])),
    row('Opening things', radios('Opening things', get('singleClick'), [[false, 'Double-click'], [true, 'Click once']], v => set('singleClick', v))),
    isPhone() && note('These settings are for a mouse. On a touch screen you tap once to open.')]],

  time: ['Date & Time', 'p-time', pane => {
    const face = h('div', { class: 'face' }), big = h('p', { class: 'today' });
    const tick = () => {
      const zone = get('zone') || undefined, d = new Date();
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false, timeZone: zone }).formatToParts(d).map(x => [x.type, +x.value]));
      const hand = (a, len, w, c) => `<line x1="50" y1="50" x2="${50 + Math.sin(a) * len}" y2="${50 - Math.cos(a) * len}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      const T = Math.PI * 2;
      face.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#8a949f" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="10" x2="50" y2="${i % 3 ? 14 : 18}" stroke="#444" stroke-width="2" transform="rotate(${i * 30} 50 50)"/>`).join('')}${hand((p.hour % 12 + p.minute / 60) / 12 * T, 22, 5, '#222')}${hand((p.minute + p.second / 60) / 60 * T, 34, 3.5, '#222')}${hand(p.second / 60 * T, 36, 1.2, '#d0342c')}<circle cx="50" cy="50" r="3" fill="#d0342c"/></svg>`;
      big.textContent = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: zone }).format(d);
    };
    tick();
    const t = setInterval(tick, 1000);
    pane.cleanup = () => clearInterval(t);
    return [
      row('', face, big),
      row('Clock', radios('Clock', get('clock24'), [[true, '24 hours'], [false, 'AM and PM']], v => set('clock24', v)), toggle('Show seconds', 'clockSeconds'), toggle('Show the date', 'clockDate')),
      row('Time zone', select('Time zone', get('zone'), [['', 'Same as your computer'], ['Europe/Berlin', 'Berlin'], ['Europe/London', 'London'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['America/Sao_Paulo', 'São Paulo'], ['Africa/Lagos', 'Lagos'], ['Asia/Kolkata', 'Kolkata'], ['Asia/Tokyo', 'Tokyo'], ['Australia/Sydney', 'Sydney']], v => { set('zone', v); tick(); }))];
  }],

  startup: ['Startup', 'p-startup', () => [
    row('At startup', toggle('Show the startup screen', 'bootScreen'), toggle('Play the startup chime', 'bootChime'), toggle('Open the windows I had open', 'reopen'), note('Browsers often block sound until you click something, so the chime may stay quiet.')),
    row('Now', h('div', { class: 'line-up' }, button('Hear the chime', () => play('chime')), button('Restart…', () => emit('restart'))))]],

  account: ['Account', 'p-account', () => {
    const name = h('input', { class: 'field', type: 'text', value: get('userName'), maxLength: 24, 'aria-label': 'Name', onchange: () => { const v = name.value.trim() || DEFAULTS.userName; name.value = v; set('userName', v); } });
    return [
      row('Name', name, note('Terminal uses it too. It never leaves this browser.')),
      row('Picture', pick('faces', 'avatar', AVATARS.map(a => [a, a[0].toUpperCase() + a.slice(1)]), v => icon('a-' + v), 'Picture'))];
  }],

  access: ['Accessibility', 'p-access', () => [
    row('Text size', range('Text size', 'textScale', .9, 1.5, .1, ['Small', 'Large'])),
    row('Seeing', toggle('Stronger outlines and darker text', 'contrast'), toggle('No see-through menus or Dock', 'solid')),
    row('Motion', toggle('Reduce motion', 'reduceMotion'), note('If your computer already asks for less motion, rdergOS follows it.')),
    row('Keyboard', h('dl', { class: 'info' }, [['Alt W', 'Close the window'], ['Alt M', 'Minimise it'], ['Alt D', 'Show the desktop'], ['Alt `', 'Next window'], ['F2', 'Rename'], ['Arrow keys', 'Move between icons']].map(([a, b]) => [h('dt', null, a), h('dd', null, b)])))]],

  storage: ['Storage', 'p-storage', pane => {
    const parts = [['Documents', '#3a86de', fs.HOME + '/Documents'], ['Desktop', '#5fc34b', fs.DESKTOP], ['Trash', '#e8871c', fs.TRASH]].filter(p => fs.isDir(p[2])).map(([n, c, p]) => [n, c, fs.size(p)]);
    parts.push(['Everything else', '#8a96a3', fs.size('/Users') + fs.size('/tmp') - parts.reduce((a, p) => a + p[2], 0)], ['Wallpaper picture', '#b05ccf', (get('picture') || '').length]);
    const total = parts.reduce((a, p) => a + p[2], 0) || 1;
    const off = on('fs', () => pane.redraw());
    pane.cleanup = off;
    return [
      row('In use', h('div', { class: 'usage' }, parts.filter(p => p[2]).map(p => h('i', { style: { flexGrow: String(p[2] / total), background: p[1] } }))),
        h('ul', { class: 'legend' }, parts.map(p => h('li', null, h('i', { style: { background: p[1] } }), p[0], h('b', null, bytes(p[2]))))), note(`${bytes(total)} in total. Browsers allow about 5 MB.`)),
      row('Trash', button('Empty Trash…', emptyTrash, { disabled: !fs.list(fs.TRASH).length })),
      row('Start over', button('Erase everything…', async () => {
        if (!(await confirmBox('Erase everything?', 'All your files and settings will be deleted, and rdergOS will start as if it were new. You can’t undo this.', 'Erase', 'drive'))) return;
        stopSaving();
        store.clear();
        location.reload();
      }))];
  }],
};
const GROUPS = [['Personal', ['appearance', 'wallpaper', 'dock', 'saver']], ['Machine', ['sound', 'pointer', 'time', 'startup']], ['You', ['account', 'access', 'storage']]];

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

function open({ pane = null } = {}) {
  const holder = h('div', { class: 'pane-holder' });
  const all = button('Show All', () => show(null));
  const head = h('span', { class: 'pane-name' });
  const body = h('div', { class: 'settings' }, h('div', { class: 'toolbar' }, all, head), holder);
  let state = {};
  const home = () => h('div', { class: 'home' },
    h('button', { class: 'who', onclick: () => show('account') }, icon('a-' + get('avatar')), h('span', null, h('b', null, get('userName')), h('small', null, 'Name and picture'))),
    GROUPS.map(([title, ids]) => h('section', null, h('h2', null, title), h('div', { class: 'grid' }, ids.map(id => h('button', { class: 'cell', onclick: () => show(id) }, icon(PANES[id][1]), h('span', null, PANES[id][0])))))));
  function show(id, keep) {
    const top = keep ? holder.scrollTop : 0;
    state.cleanup?.();
    state = { redraw: () => { if (!win.gone) show(id, true); } };
    if (!PANES[id]) id = null;
    holder.replaceChildren(id ? h('div', { class: 'pane' }, PANES[id][2](state)) : home());
    holder.scrollTop = top;
    all.disabled = !id;
    body.classList.toggle('at-home', !id);
    head.textContent = id ? PANES[id][0] : 'All settings';
    win.args.pane = id;
    win.setTitle(id ? PANES[id][0] : 'Settings');
  }
  const win = openWindow({
    app: 'settings', title: 'Settings', width: 610, height: 500, minW: 420, minH: 300, body, args: { pane },
    menus: w => [{ title: 'View', items: [{ label: 'Show All', disabled: !w.args.pane, action: () => show(null) }, '-', ...GROUPS.flatMap(g => g[1]).map(id => ({ label: PANES[id][0], checked: id === w.args.pane, action: () => show(id) }))] }],
  });
  win.onargs = a => { if (a.pane) show(a.pane); };
  win.onclose = () => state.cleanup?.();
  show(pane);
  return win;
}
register({ id: 'settings', name: 'Settings', icon: 'settings', single: true, open });
