// Starting up, restarting and shutting down.
import { h, on } from './util.js';
import { get, calm } from './settings.js';
import { icon } from './icons.js';
import { play } from './sound.js';
import { confirmBox } from './ui.js';
import { quit, windows, saveSession, stopSaving } from './wm.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

export async function boot(force) {
  if (!force && !get('bootScreen')) return;
  const fill = h('i');
  const says = h('p', null, 'Starting up');
  const el = h('div', { class: 'boot', role: 'status' }, h('div', { class: 'boot-box' }, icon('logo'), h('h1', null, 'rdergOS'), h('div', { class: 'gauge' }, fill), says));
  document.body.append(el);
  let skip;
  const skipped = new Promise(r => { skip = r; });
  el.addEventListener('click', skip);
  addEventListener('keydown', skip, { once: true });
  if (get('bootChime')) play('chime');
  const run = (async () => {
    for (const [p, t] of [[12, 'Starting up'], [38, 'Finding the disk'], [64, 'Filling the lagoon'], [88, 'Putting your things back'], [100, 'Ready']]) {
      fill.style.width = p + '%';
      says.textContent = t;
      await wait(calm() ? 120 : 380);
    }
  })();
  await Promise.race([run, skipped]);
  el.classList.add('gone');
  setTimeout(() => el.remove(), 400);
}

async function stop() {
  saveSession();
  stopSaving();
  for (const id of new Set(windows.map(w => w.app))) if (!(await quit(id))) return false;
  return true;
}
export function startPower() {
  on('restart', async () => { if (await confirmBox('Restart rdergOS?', 'Your files are kept.', 'Restart') && await stop()) location.reload(); });
  on('shutdown', async () => {
    if (!(await confirmBox('Shut down rdergOS?', 'Your files are kept.', 'Shut Down')) || !(await stop())) return;
    const el = h('button', { class: 'off', onclick: () => location.reload() }, h('span', null, 'It is now safe to close this tab.'), h('small', null, 'Or press here to start up again.'));
    document.body.append(el);
    el.focus();
  });
}
