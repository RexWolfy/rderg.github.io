// Dabble: a paint program. The picture is one flat canvas; each stroke is drawn on a layer above it first.
import { h, on, isPhone, clamp, store } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, windowsOf, front } from '../core/wm.js';
import { popup, dialog } from '../core/ui.js';
import { glyph } from '../core/icons.js';
import { set } from '../core/settings.js';
import { openPath } from '../core/fileview.js';
import { documentFor } from '../core/save.js';
import { note, splash } from '../core/sound.js';
import { has } from '../casino/bank.js';
import { THINGS, thingUrl, thingsReady } from '../core/things.js';
import { BRUSHES, SHAPES, shape, stamp, pour, darker } from '../dabble/brushes.js';
import { TOOL_ART } from '../dabble/tools.js';

const COLOURS = [['Ink', '#17202e'], ['Slate', '#64748b'], ['Cloud', '#c9d3df'], ['White', '#ffffff'], ['Rust', '#a8442a'], ['Poppy', '#ee3d3d'], ['Tangerine', '#ff8a2b'], ['Butter', '#ffcf3f'], ['Lime', '#9bd23c'], ['Moss', '#2f8f4a'],
  ['Teal', '#12a594'], ['Sky', '#4cb8f5'], ['Ocean', '#1f5fe0'], ['Grape', '#7a45dd'], ['Orchid', '#d458c8'], ['Rose', '#ff7da8'], ['Peach', '#ffc9a3'], ['Bark', '#6b4128']];
const PAPERS = [['White', '#ffffff'], ['Cream', '#fbf3e0'], ['Pond', '#d7eef0'], ['Night', '#141b38']];
const MIRRORS = [['off', 'No mirror'], ['two', 'Mirror'], ['four', 'Four ways'], ['eight', 'Kaleidoscope']];
const sheet = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };

function open({ path = null, size } = {}) {
  const already = path && windowsOf('dabble').find(w => w.args.path === path);
  if (already) { already.focus(); return already; }
  if (path && fs.kind(path) !== 'picture') path = null;
  const phone = isPhone(), kept = store.get('dabble', {});
  let [W, H] = size || (phone && innerHeight > innerWidth ? [840, 900] : [1040, 680]);
  let paper = '#ffffff', base = sheet(W, H), b = base.getContext('2d', { willReadFrequently: true });
  const layer = sheet(W, H), inner = sheet(W, H), scratch = sheet(W, H), l = layer.getContext('2d'), q = scratch.getContext('2d');
  const view = h('canvas', { class: 'paper', width: W, height: H, role: 'img', 'aria-label': 'Your picture' }), v = view.getContext('2d');
  let tool = BRUSHES[kept.tool] ? kept.tool : 'wash', color = kept.color || '#1f5fe0', mirror = 'off', kind = kept.shape || 'round', solid = kept.solid ?? true, stampId = kept.stamp || 'duck';
  const sizes = { ...Object.fromEntries(Object.entries(BRUSHES).map(([k, t]) => [k, t.size])), ...kept.sizes };
  if (BRUSHES[tool].prize && !has(BRUSHES[tool].prize)) tool = 'wash';
  let past = [], future = [], stroke = null, wait = 0, picking = false, ready = false;

  // ---- the picture ----
  const show = () => { v.globalAlpha = 1; v.globalCompositeOperation = 'source-over'; v.drawImage(base, 0, 0); };
  const blank = c => { b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.fillStyle = c; b.fillRect(0, 0, W, H); paper = c; };
  const copyOf = c => { const s = sheet(c.width, c.height); s.getContext('2d').drawImage(c, 0, 0); return s; };
  function remember() { past.push([copyOf(base), paper]); if (past.length > 24) past.shift(); future = []; }
  function changed() { doc.mark(); hint.classList.add('gone'); buttons(); }
  function step(from, to) {
    if (!from.length || stroke) return;
    to.push([copyOf(base), paper]);
    const [c, p] = from.pop();
    b.globalCompositeOperation = 'source-over'; b.drawImage(c, 0, 0); paper = p;
    show(); changed();
  }
  const undo = () => step(past, future), redo = () => step(future, past);
  // Lays the finished or half-finished stroke over a canvas.
  function lay(c) {
    const t = BRUSHES[tool], how = t.how || {};
    c.save();
    c.globalCompositeOperation = how.blend && !dark(paper) ? how.blend : 'source-over';
    if (t.wet) {
      // Watercolour gathers at the edges and is thin in the middle.
      c.globalAlpha = .46; c.drawImage(layer, 0, 0);
      q.globalCompositeOperation = 'copy'; q.drawImage(layer, 0, 0);
      q.globalCompositeOperation = 'destination-out'; q.drawImage(inner, 0, 0);
      c.globalAlpha = .42; c.drawImage(scratch, 0, 0);
    } else { c.globalAlpha = how.alpha ?? 1; c.drawImage(layer, 0, 0); }
    c.restore();
  }
  const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 110; };
  function repaint() { wait = 0; show(); if (stroke && !BRUSHES[tool].direct) lay(v); }
  const soon = () => { wait ||= requestAnimationFrame(repaint); };

  // Where else a point lands when the paper is mirrored.
  function twins(p) {
    const x = p.x - W / 2, y = p.y - H / 2, at = (a, c) => ({ x: a + W / 2, y: c + H / 2, t: p.t });
    if (mirror === 'two') return [p, at(-x, y)];
    if (mirror === 'four') return [p, at(-x, y), at(x, -y), at(-x, -y)];
    if (mirror === 'eight') return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, k = i % 2 ? -1 : 1, X = Math.cos(Math.PI / 8) * x + Math.sin(Math.PI / 8) * y, Y = (-Math.sin(Math.PI / 8) * x + Math.cos(Math.PI / 8) * y) * k; const r = a + Math.PI / 8 * (i % 2 ? 1 : 1); return at(Math.cos(r) * X - Math.sin(r) * Y, Math.sin(r) * X + Math.cos(r) * Y); });
    return [p];
  }
  const point = e => { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.x) / r.width * W, y: (e.clientY - r.y) / r.height * H, t: e.timeStamp }; };
  const inside = p => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H;

  function begin(e) {
    if (e.button || stroke || !ready || e.target.closest('button, input')) return;
    const p = point(e), t = BRUSHES[tool];
    if (picking || e.altKey) { if (inside(p)) pickColour(p); return; }
    if (tool === 'fill') {
      if (!inside(p)) return;
      remember();
      let any = false;
      for (const k of twins(p)) any = pour(b, k.x, k.y, color) || any;
      if (!any) { past.pop(); return; }
      splash(.3, .16, { pitch: 420 }); note(240, { to: 130, len: .2, vol: .2 });
      show(); changed(); return;
    }
    e.preventDefault();
    easel.setPointerCapture(e.pointerId);
    remember();
    l.clearRect(0, 0, W, H); inner.getContext('2d').clearRect(0, 0, W, H); l.globalAlpha = 1;
    stroke = { id: e.pointerId, from: p, at: twins(p), moved: 0, each: twins(p).map(() => ({ size: sizes[tool], color: t.paper ? paper : color, inner: inner.getContext('2d') })) };
    if (tool === 'stamp') { place(p); stroke.last = p; }
    else if (tool !== 'shape') stroke.at.forEach((k, i) => t.begin?.(t.direct ? b : l, k, stroke.each[i]));
    tray.classList.add('busy');
    soon();
  }
  function move(e) {
    hover(e);
    if (!stroke || e.pointerId !== stroke.id) return;
    const t = BRUSHES[tool];
    for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = point(ev), now = twins(p);
      stroke.moved += Math.hypot(now[0].x - stroke.at[0].x, now[0].y - stroke.at[0].y);
      if (tool === 'shape') { l.clearRect(0, 0, W, H); const from = twins(stroke.from); now.forEach((k, i) => shape(l, kind, from[i], k, { size: sizes.shape, color, solid, even: e.shiftKey })); }
      else if (tool === 'stamp') { if (Math.hypot(p.x - stroke.last.x, p.y - stroke.last.y) > sizes.stamp * .95) { place(p); stroke.last = p; } }
      else now.forEach((k, i) => t.move(t.direct ? b : l, stroke.at[i], k, stroke.each[i]));
      stroke.at = now;
    }
    soon();
  }
  function end(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    tray.classList.remove('busy');
    const t = BRUSHES[tool], nothing = (tool === 'shape' || t.direct) && stroke.moved < 3 || e.type === 'pointercancel';
    if (nothing) { const [c] = past.pop(); b.drawImage(c, 0, 0); } else if (!t.direct) lay(b);
    stroke = null;
    show();
    if (!nothing) changed();
  }
  function place(p) {
    twins(p).forEach((k, i) => stamp(l, stampId, k.x, k.y, sizes.stamp * (.94 + Math.random() * .12), (Math.random() - .5) * .3));
    note(420, { to: 190, len: .09, vol: .22 });
    if (/duck/.test(stampId)) { note(330, { at: .05, to: 240, len: .1, vol: .12, type: 'sawtooth' }); }
  }
  function pickColour(p) {
    const d = b.getImageData(Math.floor(p.x), Math.floor(p.y), 1, 1).data;
    paint('#' + [...d].slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join(''));
    picking = false; refresh();
  }

  // ---- the tray ----
  const ring = h('i', { class: 'ring', hidden: true });
  const hint = h('p', { class: 'hint' }, 'Pick a brush and make a mess.');
  const holder = h('div', { class: 'holder' }, view, ring, hint), easel = h('div', { class: 'easel' }, holder);
  const tools = h('div', { class: 'tools', role: 'radiogroup', 'aria-label': 'Brushes' }), pans = h('div', { class: 'pans', role: 'radiogroup', 'aria-label': 'Colours' });
  const opts = h('div', { class: 'opts' }), tray = h('div', { class: 'rack' }, tools, pans);
  const small = (g, label, fn) => h('button', { class: 'btn round', 'aria-label': label, title: label, onclick: fn }, glyph(g, 17));
  const back = small('undo', 'Undo', undo), again = small('redo', 'Redo', redo), glass = h('button', { class: 'btn mirror-btn', 'aria-haspopup': 'menu', onclick: e => { const r = e.currentTarget.getBoundingClientRect(); popup(mirrorItems(), r.x, r.y - 150, { title: 'Mirror' }); } });
  const mirrorItems = () => MIRRORS.map(([id, label]) => ({ label, checked: mirror === id, action: () => { mirror = id; holder.dataset.mirror = id; options(); } }));
  function buttons() { back.disabled = !past.length; again.disabled = !future.length; }
  function options() {
    const t = BRUSHES[tool];
    const range = t.size && h('input', { type: 'range', min: '0', max: '100', 'aria-label': 'Size', class: 'wedge' });
    const top = tool === 'stamp' ? 320 : tool === 'pencil' ? 40 : 160, low = tool === 'stamp' ? 24 : 2;
    if (range) {
      range.value = String(Math.sqrt((sizes[tool] - low) / (top - low)) * 100);
      range.oninput = () => { sizes[tool] = Math.round(low + (range.value / 100) ** 2 * (top - low)); keep(); };
    }
    const choice = (label, on, fn, kid) => h('button', { class: 'chip' + (on ? ' on' : ''), 'aria-label': label, title: label, 'aria-pressed': String(on), onclick: () => { fn(); keep(); options(); } }, kid);
    const icon = d => { const s = h('span', { class: 'shape-ico' }); const c = sheet(44, 44), x = c.getContext('2d'); x.scale(2, 2); shape(x, d, { x: 3, y: d === 'line' ? 19 : 3 }, { x: 19, y: d === 'line' ? 3 : 19 }, { size: 2, color: getComputedStyle(win.el).getPropertyValue('--ink').trim() || '#123', solid }); s.append(c); return s; };
    opts.replaceChildren(h('div', { class: 'opt-in cap' }, back, again, range && h('label', { class: 'wedge-wrap' }, range), glass,
      tool === 'shape' && [Object.entries(SHAPES).map(([id, n]) => choice(n, kind === id, () => { kind = id; }, icon(id))), choice(solid ? 'Filled in' : 'Outline only', false, () => { solid = !solid; }, h('span', { class: 'word' }, solid ? 'Filled' : 'Outline'))],
      tool === 'stamp' && Object.keys(THINGS).map(id => choice(THINGS[id][0], stampId === id, () => { stampId = id; }, h('img', { src: thingUrl(id), alt: '' }))),
      tool === 'fill' && h('span', { class: 'word' }, 'Tap to pour')));
    glass.replaceChildren(glyph('mirror', 17), h('span', null, mirror === 'off' ? 'Mirror' : MIRRORS.find(m => m[0] === mirror)[1]));
    glass.classList.toggle('on', mirror !== 'off');
    buttons();
    // A narrow bar opens at the stamp or shape in use.
    const bar = opts.firstChild, chip = bar.querySelector('.chip.on');
    if (chip && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = chip.offsetLeft - bar.clientWidth / 2;
  }
  const keep = () => store.set('dabble', { tool, color, sizes, shape: kind, solid, stamp: stampId });
  function paint(c) { color = c; if (tool === 'rubber' || tool === 'smudge') tool = kept.last || 'wash'; refresh(); }
  function refresh() {
    win.el.style.setProperty('--c', color); win.el.style.setProperty('--cd', darker(color, .72));
    tools.replaceChildren(...Object.entries(BRUSHES).filter(([, t]) => !t.prize || has(t.prize)).map(([id, t]) => {
      const el = h('button', { class: 'tool' + (id === tool ? ' on' : ''), role: 'radio', 'aria-checked': String(id === tool), 'aria-label': t.name, title: t.name, data: { tool: id }, onclick: () => { tool = id; if (id !== 'rubber' && id !== 'smudge') kept.last = id; picking = false; refresh(); } });
      el.innerHTML = TOOL_ART[id];
      return el;
    }));
    const known = COLOURS.some(c => c[1] === color);
    const own = h('input', { type: 'color', value: color, 'aria-label': 'Any colour', oninput: e => { color = e.target.value; win.el.style.setProperty('--c', color); win.el.style.setProperty('--cd', darker(color, .72)); }, onchange: () => refresh() });
    pans.replaceChildren(...COLOURS.map(([n, c]) => h('button', { class: 'pan' + (c === color ? ' on' : ''), role: 'radio', 'aria-checked': String(c === color), 'aria-label': n, title: n, style: { '--p': c }, onclick: () => paint(c) })),
      h('label', { class: 'pan any' + (known ? '' : ' on'), title: 'Any colour', style: { '--p': known ? 'transparent' : color } }, own),
      h('button', { class: 'pan dropper' + (picking ? ' on' : ''), 'aria-label': 'Pick a colour from the picture', title: 'Pick a colour from the picture', onclick: () => { picking = !picking; refresh(); } }, glyph('dropper', 16)));
    options(); keep();
    tools.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    easel.dataset.pick = picking ? 'yes' : '';
  }
  // A ring shows how big the brush is.
  function hover(e) {
    const t = BRUSHES[tool], r = view.getBoundingClientRect(), s = (sizes[tool] || 0) * r.width / W;
    ring.hidden = e.pointerType === 'touch' || !t.size || picking || tool === 'shape';
    if (!ring.hidden) Object.assign(ring.style, { width: s + 'px', height: s + 'px', left: e.clientX - r.x - s / 2 + 'px', top: e.clientY - r.y - s / 2 + 'px' });
  }
  easel.addEventListener('pointerdown', begin);
  easel.addEventListener('pointermove', move);
  easel.addEventListener('pointerup', end);
  easel.addEventListener('pointercancel', end);
  easel.addEventListener('pointerleave', () => { ring.hidden = true; });
  easel.addEventListener('contextmenu', e => { e.preventDefault(); const p = point(e); if (inside(p) && ready) pickColour(p); });

  // ---- the window ----
  function encode(best) {
    const png = base.toDataURL('image/png');
    if (best || png.length < 2.6e5) return png;
    const webp = base.toDataURL('image/webp', .92);
    return webp.startsWith('data:image/webp') ? webp : base.toDataURL('image/jpeg', .92);
  }
  function fresh(c) { remember(); blank(c); show(); changed(); }
  const win = openWindow({
    app: 'dabble', title: path ? fs.base(path) : 'Untitled picture', width: 940, height: 690, minW: 420, minH: 400, args: { path, size },
    body: h('div', { class: 'dabble' }, easel, opts, tray),
    menus: () => [
      { title: 'File', items: [{ label: 'New Picture', action: () => open({}) }, { label: 'New Tall Picture', action: () => open({ size: [680, 960] }) }, { label: 'New Picture for This Screen', action: () => { const k = Math.min(1.4, 1280 / Math.max(innerWidth, innerHeight)); open({ size: [Math.round(innerWidth * k), Math.round(innerHeight * k)] }); } }, { label: 'Open…', action: () => openPath(fs.HOME + '/Pictures') }, '-',
        { label: 'Save', key: 'Ctrl S', action: () => doc.save() }, { label: 'Save As…', action: () => doc.saveAs() }, { label: 'Send to Your Real Computer', action: () => h('a', { href: encode(true), download: (doc.path ? fs.base(doc.path) : 'Dabble picture.png').replace(/(\.\w+)?$/, '.png') }).click() }, '-',
        { label: 'Use as Wallpaper', action: asWallpaper }] },
      { title: 'Edit', items: [{ label: 'Undo', key: 'Ctrl Z', disabled: !past.length, action: undo }, { label: 'Redo', key: 'Ctrl Y', disabled: !future.length, action: redo }, '-', { label: 'Start Again', action: () => fresh(paper) }] },
      { title: 'Paper', items: PAPERS.map(([n, c]) => ({ label: n, checked: paper === c, action: () => fresh(c) })) },
      { title: 'Mirror', items: mirrorItems() }],
  });
  function asWallpaper() {
    if (!set('picture', base.toDataURL('image/jpeg', .9))) return dialog({ title: 'The disk is full', text: 'There isn’t room to keep this as your wallpaper.', art: 'dabble' });
    set('wallpaper', 'picture');
    win.minimize();
  }
  function load(src, first) {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth !== W || img.naturalHeight !== H) { [W, H] = [img.naturalWidth, img.naturalHeight]; for (const c of [base, layer, inner, scratch, view]) { c.width = W; c.height = H; } past = []; future = []; }
      b.drawImage(img, 0, 0);
      // The rubber needs to know the paper: whatever colour most of the edge is.
      const votes = {};
      for (let i = 0; i < 24; i++) { const x = i % 2 ? (i / 24) * W : i % 4 ? W - 2 : 1, y = i % 2 ? (i % 3 ? 1 : H - 2) : (i / 24) * H, d = b.getImageData(x | 0, y | 0, 1, 1).data, c = '#' + [...d].slice(0, 3).map(n => (n > 251 ? 255 : n).toString(16).padStart(2, '0')).join(''); votes[c] = (votes[c] || 0) + 1; }
      paper = Object.entries(votes).sort((x, y) => y[1] - x[1])[0][0];
      ready = true; fit(); show(); buttons();
    };
    img.onerror = () => { if (first) { ready = true; dialog({ title: 'This picture is damaged', text: 'Dabble can’t open it.', art: 'dabble' }); } };
    img.src = src;
  }
  const doc = documentFor({ win, path, art: 'dabble', folder: 'Pictures', untitled: 'Untitled.png', ending: '.png', make: () => encode(false), loaded: t => load(t) });
  // The largest the paper can be in the space above the tray.
  function fit() {
    const r = easel.getBoundingClientRect(), pad = isPhone() ? 12 : 26, k = Math.min((easel.clientWidth - pad * 2) / W, (easel.clientHeight - pad) / H);
    if (r.width) Object.assign(holder.style, { width: W * k + 'px', height: H * k + 'px' });
  }
  const watch = new ResizeObserver(fit);
  watch.observe(easel);
  const keys = e => {
    if (front() !== win || document.querySelector('.dialog-shade, .menu') || e.altKey) return;
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ') e.shiftKey ? redo() : undo(); else if (e.code === 'KeyY') redo(); else return; }
    else if ((e.key === '[' || e.key === ']') && sizes[tool]) { sizes[tool] = clamp(Math.round(sizes[tool] * (e.key === ']' ? 1.2 : 1 / 1.2)), 2, 320); options(); keep(); }
    else return;
    e.preventDefault();
  };
  addEventListener('keydown', keys);
  const offs = [on('bank', refresh), on('setting', k => { if (k === 'theme') options(); })];
  win.onclose = () => { doc.off(); watch.disconnect(); removeEventListener('keydown', keys); offs.forEach(f => f()); };
  thingsReady(Object.keys(THINGS));
  blank('#ffffff');
  if (path) { hint.classList.add('gone'); load(fs.read(path), true); } else { ready = true; show(); }
  refresh();
  fit();
  win.test = { get state() { return { tool, color, W, H, paper, past: past.length, sizes }; }, base: () => base };
  return win;
}
register({ id: 'dabble', name: 'Dabble', icon: 'dabble', open });
