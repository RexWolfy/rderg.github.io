// Paddle, the web browser. It only knows the Pond: the sites in js/sites.
// Each page lives in its own shadow root, so no site can disturb another one, or the system.
import { h, on, store, isPhone, onContext } from '../core/util.js';
import * as fs from '../core/fs.js';
import { register, openWindow, launch } from '../core/wm.js';
import { glyph } from '../core/icons.js';
import { button, popup, dialog } from '../core/ui.js';
import { get, set, calm } from '../core/settings.js';
import { play, tune } from '../core/sound.js';
import { SITES, siteAt, address, urlOf, search } from '../sites/index.js';

const sheets = {};
const sheet = name => sheets[name] ||= fetch(new URL(`../../css/sites/${name}.css`, import.meta.url), { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(name); return r.text(); })
  .then(t => { const s = new CSSStyleSheet(); s.replaceSync(t); return s; }).catch(e => { delete sheets[name]; throw e; });

export const visited = () => store.get('visited', []);
function remember(url, title) {
  if (!url.startsWith('dredge.pond/search')) store.set('visited', [{ url, title, at: Date.now() }, ...visited().filter(v => v.url !== url)].slice(0, 40));
}
export const forget = () => store.set('visited', []);
const marks = () => store.get('bookmarks', []);
const START = 'dredge.pond/';

const LOST = ['You have paddled past the edge of the map.', 'There is only mud here.', 'A duck lives here now. It didn’t leave a website.', 'You are standing on a beach. It is very quiet.'];
function missing(ctx, { host } = ctx.here) {
  const s = siteAt(host);
  ctx.title('No water here');
  ctx.html(`<div class="dry"><svg viewBox="0 0 200 110" width="240" aria-hidden="true"><ellipse cx="100" cy="88" rx="92" ry="17" fill="#e9d3a6"/><ellipse cx="96" cy="84" rx="60" ry="9" fill="#dcc08a"/><g transform="rotate(-24 100 60)"><rect x="96" y="6" width="7" height="66" rx="3.5" fill="#a5672f"/><path d="M99.5 62c13 0 14 34 0 34s-13-34 0-34z" fill="#c98445"/></g><path d="M150 82q6-9 12 0M42 86q5-7 10 0" fill="none" stroke="#b58f55" stroke-width="3" stroke-linecap="round"/></svg>
<h1>No water here</h1><p>${s ? `<b>${s.host}</b> is a real place, but it has no page at that address.` : LOST[host.length % LOST.length]}</p><p><a href="${s ? '//' + s.host + '/' : '//dredge.pond/'}">${s ? 'Go to its front page' : 'Look for something else'}</a></p></div>`);
}

function open({ url = get('homePage') || START } = {}) {
  const past = [], next = [];
  let here = address(url), title = '', undo = [], turn = 0, busy = false;
  const field = h('input', { class: 'address', type: 'text', 'aria-label': 'Address or search', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, enterkeyhint: 'go', inputmode: 'url' });
  const bar = h('i', { class: 'address-bar' });
  const form = h('form', { class: 'address-box cap', onsubmit: e => { e.preventDefault(); go(field.value); } }, field, bar);
  const tool = (name, label, action) => button(glyph(name), action, { 'aria-label': label, title: label });
  const back = tool('back', 'Back', () => step(past, next)), forth = tool('forward', 'Forward', () => step(next, past));
  const star = tool('star', 'Bookmark this page', () => mark());
  const home = tool('home', 'Home page', () => go(get('homePage') || START));
  const view = h('div', { class: 'view' });
  const body = h('div', { class: 'paddle' }, view);

  function step(from, to) { if (!from.length) return; to.push({ ...here, y: top() }); here = from.pop(); show(here.y); }
  const top = () => view.firstChild?.scrollTop || 0;
  function go(where) {
    const to = typeof where === 'string' ? address(where) : where;
    if (urlOf(to) !== urlOf(here)) { past.push({ ...here, y: top() }); next.length = 0; }
    here = to;
    show();
  }
  function mark() {
    const u = urlOf(here), list = marks();
    store.set('bookmarks', list.some(m => m.url === u) ? list.filter(m => m.url !== u) : [...list, { url: u, title }]);
    sync();
  }
  function sync() {
    const u = urlOf(here), kept = marks().some(m => m.url === u);
    win.args.url = u;
    win.setTitle(title || here.host);
    if (win.el.getRootNode().activeElement !== field) field.value = u.replace(/\/$/, '');
    back.disabled = !past.length; forth.disabled = !next.length;
    star.classList.toggle('kept', kept);
    star.setAttribute('aria-pressed', String(kept));
  }
  // Puts a page on the screen. `y` is how far down it was scrolled last time.
  async function show(y = 0) {
    const mine = ++turn, at = here, s = siteAt(at.host);
    title = s?.name || at.host;
    if (document.activeElement === field) field.blur();
    form.classList.remove('done'); void bar.offsetWidth; form.classList.add('loading');
    busy = true;
    sync();
    const el = h('div', { class: 'site', tabIndex: -1, lang: 'en' }), root = el.attachShadow({ mode: 'open' }), page = h('div', { class: 'page', part: 'page' });
    el.style.zoom = get('textScale');
    el.toggleAttribute('data-calm', calm());
    root.append(page);
    const mess = [];
    try {
      const [mod, ...styles] = await Promise.all([s ? import(`../sites/${s.id}.js`) : { default: missing }, sheet('base'), sheet(s?.id || 'dry')]);
      if (mod.fonts) await Promise.race([Promise.all(mod.fonts.map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 900))]);
      if (mine !== turn || win.gone) return;
      root.adoptedStyleSheets = styles;
      const old = view.firstChild;
      undo.splice(0).forEach(f => f());
      undo = mess;
      view.prepend(el);
      const ctx = {
        page, view: el, path: at.path, query: new URLSearchParams(at.query), here: at, calm: calm(), phone: isPhone(), popups: get('popups'),
        html: t => { page.innerHTML = t; }, $: q => root.querySelector(q), $$: q => [...root.querySelectorAll(q)],
        go, title: t => { title = t; if (mine === turn) sync(); }, play, tune: (...a) => { const stop = tune(...a); mess.push(stop); return stop; },
        // What a site remembers about its visitor.
        load: (k, d) => store.get(`site.${s.id}.${k}`, d), save: (k, v) => store.set(`site.${s.id}.${k}`, v),
        every: (ms, f) => { const t = setInterval(() => { if (!document.hidden) f(); }, ms); mess.push(() => clearInterval(t)); },
        later: (ms, f) => { const t = setTimeout(f, ms); mess.push(() => clearTimeout(t)); return t; },
        frames: f => { let id = requestAnimationFrame(function loop(t) { id = requestAnimationFrame(loop); if (!document.hidden) f(t); }); mess.push(() => cancelAnimationFrame(id)); },
        off: f => mess.push(f), missing: () => { page.className = 'page'; root.adoptedStyleSheets = [styles[0]]; sheet('dry').then(d => { root.adoptedStyleSheets = [styles[0], d]; }); missing(ctx, at); },
      };
      mod.default(ctx);
      root.addEventListener('click', e => {
        const a = e.target.closest?.('a[href]');
        if (!a) return;
        e.preventDefault();
        const to = a.getAttribute('href');
        if (to.startsWith('#')) return void root.querySelector(to)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
        const full = to.startsWith('//') ? to.slice(2) : to.startsWith('/') ? at.host + to : to;
        e.ctrlKey || e.metaKey ? open({ url: full }) : go(full);
      });
      onContext(el, e => { if (!e.composedPath()[0].matches?.('input, textarea')) popup(pageMenu(), e.clientX, e.clientY, { title }); });
      el.scrollTop = y;
      if (old) old.remove();
      if (!calm()) el.animate([{ opacity: 0 }, { opacity: 1 }], 160);
      if (document.activeElement !== field) el.focus({ preventScroll: true });
      remember(urlOf(at), title);
    } catch (err) {
      if (mine !== turn) return;
      console.error(err);
      dialog({ title: 'That page didn’t load', text: 'Your real internet may have dropped out. Try again in a moment.' });
    }
    if (mine !== turn) return;
    busy = false;
    form.classList.add('done'); form.classList.remove('loading');
    sync();
  }
  function source() {
    const text = `<!-- ${urlOf(here)} -->\n` + view.firstChild.shadowRoot.querySelector('.page').innerHTML.replace(/></g, '>\n<');
    const to = '/tmp/' + here.host.replace('.pond', '') + '.html';
    fs.write(to, text);
    launch('scribble', { path: to });
  }
  const pageMenu = () => [{ label: 'Back', disabled: !past.length, action: () => step(past, next) }, { label: 'Forward', disabled: !next.length, action: () => step(next, past) }, { label: 'Load Again', action: () => show(top()) }, '-',
    { label: marks().some(m => m.url === urlOf(here)) ? 'Remove Bookmark' : 'Bookmark This Page', action: mark }, { label: 'Show How It’s Made', action: source }];
  const list = (all, empty) => all.length ? all.map(m => ({ label: m.title, checked: m.url === urlOf(here), action: () => go(m.url) })) : [{ label: empty, disabled: true }];

  const win = openWindow({
    app: 'paddle', title: 'Paddle', width: 980, height: 680, minW: 420, minH: 300, body, args: { url },
    lead: [h('span', { class: 'group cap nav' }, back, forth), form], tail: h('span', { class: 'group cap' }, home, star),
    menus: () => [
      { title: 'File', items: [{ label: 'New Window', action: () => open({}) }, { label: 'Go to Address…', key: 'Ctrl L', action: () => { field.focus(); field.select(); } }] },
      { title: 'Page', items: pageMenu() },
      { title: 'Bookmarks', items: list(marks(), 'Press the star to keep a page here') },
      { title: 'History', items: [...list(visited().slice(0, 12), 'Nowhere yet'), '-', { label: 'Forget All This', disabled: !visited().length, action: forget }] }],
  });
  field.addEventListener('focus', () => setTimeout(() => field.select()));
  field.addEventListener('blur', () => { if (!busy) sync(); });
  field.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); field.blur(); } else if (e.key === 'Enter') { e.preventDefault(); const v = field.value; field.blur(); go(v); } });
  win.el.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyL') { field.focus(); field.select(); }
    else if (e.altKey && e.key === 'ArrowLeft') step(past, next);
    else if (e.altKey && e.key === 'ArrowRight') step(next, past);
    else return;
    e.preventDefault();
  });
  win.focusTarget = () => view.firstChild || win.el;
  const off = on('setting', k => { const el = view.firstChild; if (k === 'textScale' && el) el.style.zoom = get('textScale'); if (k === 'reduceMotion') el?.toggleAttribute('data-calm', calm()); });
  win.onargs = a => { if (a.url) go(a.url); };
  win.onclose = () => { off(); turn++; undo.splice(0).forEach(f => f()); };
  show();
  return win;
}
register({ id: 'paddle', name: 'Paddle', icon: 'paddle', open });
export { SITES, search };
