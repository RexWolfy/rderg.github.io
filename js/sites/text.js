// Reads a page on the Pond as plain text, without showing it. Terminal's `fetch` uses this.
import { address, siteAt } from './index.js';
import { store, isPhone } from '../core/util.js';

const BLOCK = /^(P|H\d|LI|TR|DIV|SECTION|ARTICLE|HEADER|FOOTER|MAIN|NAV|ASIDE|UL|OL|DL|DT|DD|TABLE|FORM|LABEL|BLOCKQUOTE|CITE|DETAILS|SUMMARY|FIGCAPTION)$/;
function words(node) {
  if (node.nodeType === 3) return node.data.replace(/\s+/g, ' ');
  if (node.nodeType !== 1 || /^(SVG|SCRIPT|STYLE|INPUT|SELECT)$/i.test(node.tagName) || node.hidden) return '';
  if (node.tagName === 'BR') return '\n';
  if (node.classList.contains('ransom')) return node.getAttribute('aria-label');
  const inside = [...node.childNodes].map(words).join('');
  return BLOCK.test(node.tagName) ? '\n' + inside + '\n' : /^(TD|TH|BUTTON|SPAN|B|A)$/.test(node.tagName) && inside.trim() ? inside + ' ' : inside;
}
// Gives { title, text }, or null when there is no such page.
export async function pageText(where) {
  const at = address(where), s = siteAt(at.host);
  if (!s) return null;
  const mod = await import(`./${s.id}.js`), root = document.createElement('div').attachShadow({ mode: 'open' }), page = document.createElement('div');
  root.append(page);
  let title = s.name, lost = false;
  const nothing = () => () => {};
  mod.default({
    page, view: root.host, path: at.path, query: new URLSearchParams(at.query), here: at, calm: true, phone: isPhone(), popups: false,
    html: t => { page.innerHTML = t; }, $: q => root.querySelector(q), $$: q => [...root.querySelectorAll(q)],
    go() {}, title: t => { title = t; }, play() {}, tune: nothing, load: (k, d) => store.get(`site.${s.id}.${k}`, d), save() {},
    every() {}, later() {}, frames() {}, off: f => f(), missing: () => { lost = true; },
  });
  return lost ? null : { title, text: words(page).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n') };
}
