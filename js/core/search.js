// Search: finds apps, settings, folders, files and websites.
import { h, isPhone } from './util.js';
import { icon, iconFor, glyph } from './icons.js';
import { apps, launch } from './wm.js';
import { dropMenu } from './ui.js';
import { openPath, showName } from './fileview.js';
import { play } from './sound.js';
import * as fs from './fs.js';
import { search as pond } from '../sites/index.js';

// Hidden files and the Trash are left out.
function everything(dir = fs.HOME, out = []) {
  for (const i of fs.list(dir)) {
    if (i.name.startsWith('.')) continue;
    out.push({ name: showName(i), art: iconFor(i.path, i.node), sub: fs.nice(dir) === '~' ? 'My Files' : fs.base(dir), go: () => openPath(i.path) });
    if (i.node.dir) everything(i.path, out);
  }
  return out;
}
function find(words) {
  const q = words.toLowerCase();
  // Names that start with the words come first, then names with a word that does.
  const rank = s => { const n = s.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(' ' + q) ? 1 : q.length > 1 && n.includes(q) ? 2 : 9; }; // one letter only matches the start of a word
  const best = list => list.map(i => [rank(i.name), i]).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, i]) => i);
  return [
    ['Apps', best(Object.values(apps).map(a => ({ name: a.name, art: a.icon, go: () => launch(a.id) })))],
    ['Settings', best((apps.settings?.sections || []).map(s => ({ name: s.name, art: s.icon, go: () => launch('settings', { pane: s.id }) })))],
    ['Files', best(everything())],
    ['The Pond', q.length > 1 ? pond(words).slice(0, 4).map(p => ({ name: p.title, art: 'paddle', sub: p.url.split('/')[0], go: () => launch('paddle', { url: p.url }) })) : []],
  ].filter(([, list]) => list.length);
}

let shut = null;
export const searchOpen = () => !!shut;
export function toggleSearch() {
  if (shut) return shut();
  dropMenu();
  const back = document.activeElement;
  const input = h('input', { type: 'text', placeholder: 'Search', role: 'combobox', 'aria-label': 'Search apps, settings and files', 'aria-expanded': 'false', 'aria-controls': 'hits', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, enterkeyhint: 'go' });
  const results = h('div', { class: 'hits', id: 'hits', role: 'listbox', 'aria-label': 'Results' });
  const box = h('div', { class: 'finder-box', role: 'dialog', 'aria-label': 'Search' }, h('label', { class: 'finder-field' }, glyph('search', 20), input), results);
  const shade = h('div', { class: 'finder-shade', onpointerdown: e => { if (e.target === shade) { e.preventDefault(); shut(); } } }, box);
  let picked = 0;
  const rows = () => [...results.querySelectorAll('.hit')];
  const pick = i => { picked = i; rows().forEach((r, n) => { r.classList.toggle('on', n === i); r.setAttribute('aria-selected', String(n === i)); if (n === i) { r.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', r.id); } }); };
  function paint() {
    const words = input.value.trim(), groups = words ? find(words) : [];
    let n = 0;
    results.replaceChildren(...groups.flatMap(([title, list]) => [h('h2', null, title), ...list.map(i => {
      const at = n++;
      return h('button', { class: 'hit', id: 'hit' + at, role: 'option', tabIndex: -1, onpointermove: () => { if (picked !== at) pick(at); }, onclick: () => { shut(true); play('click'); i.go(); } }, icon(i.art), h('span', null, i.name), i.sub && h('small', null, i.sub));
    })]), ...(words && !n ? [h('p', { class: 'nothing' }, `Nothing is called “${words}”.`)] : []));
    input.setAttribute('aria-expanded', String(n > 0));
    input.removeAttribute('aria-activedescendant');
    results.scrollTop = 0;
    if (n) pick(0);
  }
  input.addEventListener('input', paint);
  box.addEventListener('keydown', e => {
    const all = rows();
    if (e.key === 'Escape') shut();
    else if (e.key === 'Enter') all[picked]?.click();
    else if (e.key === 'ArrowDown' && all.length) pick((picked + 1) % all.length);
    else if (e.key === 'ArrowUp' && all.length) pick((picked + all.length - 1) % all.length);
    else if (e.key !== 'Tab') return;
    e.preventDefault();
    e.stopPropagation();
  });
  shut = going => { shut = null; shade.remove(); if (!going) back?.focus?.({ preventScroll: true }); };
  document.getElementById('layer').append(shade);
  input.focus({ preventScroll: true });
  if (isPhone()) scrollTo(0, 0);
}
