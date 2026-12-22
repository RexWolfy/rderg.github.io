import { on, isPhone, clamp } from './util.js';
import * as fs from './fs.js';
import { FileArea } from './fileview.js';
import { get, set } from './settings.js';
import { workArea, launch, goHome } from './wm.js';


// A phone's Dock is short, so these sit on its home screen.
const HOME_APPS = ['Scribble', 'Dabble', 'Ditty', 'The Deep End'];

export function startDesktop() {
  const host = document.getElementById('desktop');
  const area = new FileArea({
    path: fs.DESKTOP, mode: 'desktop',
    extra: () => [{ name: '/', label: 'rderg HD', path: '/', node: fs.stat('/') }, ...(isPhone() ? HOME_APPS.map(n => ({ name: n + '.app', path: `/Applications/${n}.app`, node: fs.stat(`/Applications/${n}.app`) })) : [])],
    moreMenu: () => ['-',
      { label: 'Tidy Up Icons', action: () => { set('iconPos', {}); area.arrange(); } }, '-',
      { label: 'Change Wallpaper…', action: () => launch('settings', { pane: 'wallpaper' }) },
      { label: 'Dock Settings…', action: () => launch('settings', { pane: 'dock' }) }],
  });
  // Icons fill columns from the top right. Ones you've dragged stay where you put them.
  area.arrange = () => {
    const els = area.els();
    if (isPhone()) { els.forEach(e => { e.style.left = e.style.top = ''; }); return; }
    const s = get('textScale'), CW = 60 + 36 * s, CH = 58 + 36 * s;
    const a = workArea(), pos = get('iconPos');
    const rows = Math.max(1, Math.floor((a.h - 10) / CH));
    const taken = [];
    const put = (e, x, y) => { e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px'; taken.push([x, y]); };
    const free = [];
    for (const e of els) {
      const p = pos[e.dataset.path];
      if (p) put(e, clamp(p[0] * innerWidth, a.x, a.x + a.w - CW), clamp(p[1] * innerHeight, a.y, a.y + a.h - CH)); else free.push(e);
    }
    let slot = 0;
    for (const e of free) {
      let x, y;
      do {
        x = a.x + a.w - (Math.floor(slot / rows) + 1) * CW - 6;
        y = a.y + 8 + (slot % rows) * CH;
        slot++;
      } while (slot < 400 && taken.some(([tx, ty]) => Math.abs(tx - x) < CW * .7 && Math.abs(ty - y) < CH * .7));
      put(e, x, y);
    }
  };
  area.reposition = (paths, dx, dy) => {
    const pos = { ...get('iconPos') };
    for (const e of area.els()) {
      const move = paths.includes(e.dataset.path);
      // Pin everything, so the others don't shuffle up into the gap.
      pos[e.dataset.path] = [(parseFloat(e.style.left) + (move ? dx : 0)) / innerWidth, (parseFloat(e.style.top) + (move ? dy : 0)) / innerHeight];
    }
    set('iconPos', pos);
    area.arrange();
  };
  host.append(area.el);
  host.addEventListener('pointerdown', e => { if (!isPhone() && !e.target.closest('input')) goHome(); });
  addEventListener('resize', area.arrange);
  on('dock', area.arrange);
  on('phone', () => area.render());
  on('setting', k => { if (['dockPos', 'dockSize', 'dockHide', 'textScale'].includes(k)) requestAnimationFrame(area.arrange); });
  area.arrange();
  return area;
}
