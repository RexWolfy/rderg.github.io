import { on, watchPhone, store } from './core/util.js';
import { apply, get } from './core/settings.js';
import * as fs from './core/fs.js';
import { startWallpaper } from './core/wallpaper.js';
import { startDesktop } from './core/desktop.js';
import { startDock } from './core/dock.js';
import { startDuck } from './core/duck.js';
import './story/lake.js';
import { startLamp } from './story/lamp.js';
import { startMenubar } from './core/menubar.js';
import { watchIdle } from './core/saver.js';
import { boot, startPower } from './core/power.js';
import { dialog, menuOpen } from './core/ui.js';
import { toggleSearch, searchOpen } from './core/search.js';
import { front, cycle, windows, launch, restoreSession, tidy } from './core/wm.js';
import './apps/files.js';
import './apps/paddle.js';
import './apps/arcade.js';
import './apps/deepend.js';
import './apps/dabble.js';
import './apps/ditty.js';
import './apps/scribble.js';
import './apps/terminal.js';
import './apps/settings.js';
import './apps/about.js';

apply();
watchPhone();
startWallpaper();
const booted = boot();
const desktop = startDesktop();
startDock();
startMenubar(desktop);
watchIdle();
startPower();
desktop.arrange();
startDuck();
startLamp();
// It's up, so the loading sign in index.html can go.
document.getElementById('starting')?.remove();
try { sessionStorage.removeItem('rdergos-again'); } catch {}

addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === 'KeyK' && !document.querySelector('.dialog-shade, .boot, .off, .saver')) { e.preventDefault(); return toggleSearch(); }
  if (!e.altKey || e.ctrlKey || e.metaKey || searchOpen() || menuOpen() || document.querySelector('.dialog-shade')) return;
  const w = front();
  if (e.code === 'KeyW') w?.close();
  else if (e.code === 'KeyM') w?.minimize();
  else if (e.code === 'KeyD') [...windows].forEach(x => x.minimize());
  else if (e.code === 'Backquote' || e.code === 'IntlBackslash') cycle();
  else return;
  e.preventDefault();
});
on('disk-full', () => dialog({ title: 'The disk is full', text: 'Your browser won’t store any more for this page. New changes will be lost when you close it. Settings, Storage shows what is taking up space.' }));

// On phones, keep the page the height of the part you can see when the keyboard is up.
const vv = window.visualViewport;
const fit = () => { document.documentElement.style.setProperty('--vh', Math.round(vv ? vv.height : innerHeight) + 'px'); scrollTo(0, 0); };
vv?.addEventListener('resize', fit);
fit();

await booted;
const seen = store.get('seen', false);
if (get('reopen') && seen) restoreSession();
else if (!seen) {
  store.set('seen', true);
  launch('scribble', { path: fs.DESKTOP + '/Read me first.txt' });
}
tidy();
