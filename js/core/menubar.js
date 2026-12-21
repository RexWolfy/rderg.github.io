import { h, on, emit, isPhone } from './util.js';
import { get, set } from './settings.js';
import { icon } from './icons.js';
import { apps, windows, front, launch, quit, tidy } from './wm.js';
import { popup, dropMenu } from './ui.js';
import * as fs from './fs.js';
import { emptyTrash } from './fileview.js';

export function clockText(now = new Date()) {
  const o = { hour: 'numeric', minute: '2-digit', hour12: !get('clock24') };
  if (get('clock24')) o.hour = '2-digit';
  if (get('clockSeconds') && !isPhone()) o.second = '2-digit';
  if (get('zone')) o.timeZone = get('zone');
  const time = new Intl.DateTimeFormat('en-GB', o).format(now);
  if (!get('clockDate') || isPhone()) return time;
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: get('zone') || undefined }).format(now) + '  ' + time;
}

export function startMenubar(desktop) {
  const bar = document.getElementById('menubar');
  const left = h('div', { class: 'menus', role: 'menubar' });
  const clock = h('button', { class: 'mb clock', 'aria-label': 'Date and time', onclick: () => launch('settings', { pane: 'time' }) });
  const speaker = h('button', { class: 'mb speaker', 'aria-label': 'Sound', onclick: () => { set('mute', !get('mute')); } });
  bar.append(left, h('div', { class: 'status' }, speaker, clock));

  const system = () => [
    { label: 'About This Computer', action: () => launch('about') },
    { label: 'Settings…', action: () => launch('settings') }, '-',
    { label: 'Lock with Screen Saver', action: () => emit('saver') },
    { label: 'Restart…', action: () => emit('restart') },
    { label: 'Shut Down…', action: () => emit('shutdown') }];

  function menus() {
    const w = front(), list = [{ title: 'rdergOS', logo: true, items: system() }];
    if (!w) return [...list,
      { title: 'Desktop', bold: true, items: [{ label: 'About rdergOS', action: () => launch('about') }, '-', { label: 'Empty Trash…', disabled: !fs.list(fs.TRASH).length, action: emptyTrash }] },
      { title: 'File', items: desktop.areaMenu().filter(i => i !== '-').slice(0, 3) },
      { title: 'Go', items: places().map(([label, path]) => ({ label, action: () => launch('files', { path }) })) },
      windowMenu()];
    const app = apps[w.app];
    return [...list,
      { title: app.name, bold: true, items: [...(app.about ? [{ label: 'About ' + app.name, action: app.about }, '-'] : []),
        { label: 'Hide ' + app.name, action: () => { windows.filter(x => x.app === w.app).forEach(x => x.minimize()); } }, { label: 'Quit ' + app.name, action: () => quit(w.app) }] },
      ...(w.menus?.(w) || []), windowMenu()];
  }
  function windowMenu() {
    const w = front();
    return { title: 'Window', items: [
      { label: 'Minimise', key: 'Alt M', disabled: !w, action: () => w.minimize() }, { label: 'Zoom', disabled: !w, action: () => w.zoom() },
      { label: 'Close', key: 'Alt W', disabled: !w, action: () => w.close() }, '-',
      { label: 'Show Desktop', key: 'Alt D', disabled: !windows.some(x => !x.minimized), action: () => [...windows].forEach(x => x.minimize()) },
      ...(windows.length ? ['-', ...windows.map(x => ({ label: x.title, checked: x === w, action: () => x.focus() }))] : [])] };
  }

  let openIndex = -1;
  function open(i) {
    const list = menus(), b = left.children[i];
    if (!b) return;
    const r = b.getBoundingClientRect();
    popup(list[i].items, r.left, r.bottom, { title: isPhone() ? list[i].title : null, onclose: () => { b.classList.remove('open'); openIndex = -1; } });
    openIndex = i;
    b.classList.add('open');
  }
  let shape = '';
  function render() {
    const list = menus(), next = list.map(m => m.title).join();
    if (next === shape) return;
    shape = next;
    left.replaceChildren(...list.map((m, i) => {
      const b = h('button', { class: 'mb' + (m.bold ? ' bold' : '') + (m.logo ? ' logo' : ''), 'aria-label': m.title, 'aria-haspopup': 'menu' }, m.logo ? icon('logo') : m.title);
      b.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') { e.preventDefault(); openIndex === i ? dropMenu() : open(i); } });
      b.addEventListener('click', e => { if (openIndex !== i && (e.detail === 0 || e.pointerType === 'touch')) open(i); });
      return b;
    }));
  }
  // With one menu open, moving along the bar opens the others.
  addEventListener('pointermove', e => {
    if (openIndex < 0 || isPhone()) return;
    const i = [...left.children].findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right && e.clientY < r.bottom; });
    if (i >= 0 && i !== openIndex) open(i);
  });
  const tick = () => { const t = clockText(); if (clock.textContent !== t) clock.textContent = t; };
  const volume = () => {
    const off = get('mute') || !get('volume');
    speaker.title = off ? 'Sound is off' : 'Sound is on';
    speaker.setAttribute('aria-pressed', String(!off));
    speaker.innerHTML = `<svg viewBox="0 0 20 16" width="18" height="14" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"><path d="M2 5.500h3L9 2v12l-4-3.500H2z" fill="currentColor" stroke-linejoin="round"/>${off ? '<path d="M12.500 5.500l5 5M17.500 5.500l-5 5"/>' : '<path d="M12 5.500q2 2.500 0 5M14.800 3.500q4 4.500 0 9"/>'}</svg>`;
  };
  setInterval(tick, 500);
  on('windows', render);
  on('phone', () => { shape = ''; render(); tick(); });
  on('setting', k => { tick(); if (k === 'mute' || k === 'volume') volume(); });
  addEventListener('resize', tidy);
  tick(); volume(); render();
}
export const places = () => [['Desktop', fs.DESKTOP], ['Documents', fs.HOME + '/Documents'], ['Pictures', fs.HOME + '/Pictures'], ['Music', fs.HOME + '/Music'], ['My Files', fs.HOME], ['Applications', '/Applications'], ['rderg HD', '/'], ['Trash', fs.TRASH]].filter(([, p]) => fs.isDir(p));
