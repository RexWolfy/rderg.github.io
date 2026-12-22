// Popup menus, dialogs and the form controls that apps share.
import { h, isPhone, clamp } from './util.js';
import { icon, glyph } from './icons.js';
import { play, alertSound } from './sound.js';

const layer = () => document.getElementById('layer');

// items: { label, action, key, checked, disabled } or '-' for a line, or { head } for a heading.
let closeMenu = null;
export const menuOpen = () => !!closeMenu;
export function dropMenu() { closeMenu?.(); }
export function popup(items, x, y, { title, onclose } = {}) {
  dropMenu();
  const back = document.activeElement;
  const phone = isPhone();
  const rows = items.filter(Boolean).map(it => {
    if (it === '-') return h('div', { class: 'menu-line', role: 'separator' });
    if (it.head) return h('div', { class: 'menu-head' }, it.head);
    return h('button', {
      class: 'menu-item', role: it.checked == null ? 'menuitem' : 'menuitemcheckbox', disabled: !!it.disabled,
      'aria-checked': it.checked == null ? null : String(!!it.checked),
      onclick: () => { close(); play('click'); it.action?.(); },
    }, h('span', { class: 'tick' }, it.checked && glyph('tick', 13)), h('span', { class: 'lbl' }, it.label), it.key && h('span', { class: 'key' }, it.key));
  });
  const menu = h('div', { class: 'menu' + (phone ? ' sheet' : ''), role: 'menu' }, title && h('div', { class: 'menu-title' }, title), rows,
    phone && h('button', { class: 'menu-item cancel', onclick: () => close() }, h('span', { class: 'lbl' }, 'Cancel')));
  const shade = h('div', { class: 'menu-shade' + (phone ? ' dim' : '') });
  const born = Date.now();
  // The same press that opened the menu must not close it again.
  shade.addEventListener('pointerdown', e => { e.preventDefault(); });
  shade.addEventListener('click', () => { if (Date.now() - born > 350 || !phone) close(); });
  shade.addEventListener('contextmenu', e => { e.preventDefault(); if (Date.now() - born > 350) close(); });
  function close() {
    if (closeMenu !== close) return;
    closeMenu = null;
    shade.remove();
    menu.remove();
    removeEventListener('keydown', keys, true);
    back?.focus?.({ preventScroll: true });
    onclose?.();
  }
  function keys(e) {
    const live = [...menu.querySelectorAll('button:not(:disabled)')];
    const i = live.indexOf(document.activeElement);
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') live[(i + 1) % live.length]?.focus();
    else if (e.key === 'ArrowUp') live[(i <= 0 ? live.length : i) - 1]?.focus();
    else if (e.key === 'Tab') close();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  closeMenu = close;
  layer().append(shade, menu);
  if (!phone) {
    const r = menu.getBoundingClientRect();
    menu.style.left = clamp(x, 4, innerWidth - r.width - 4) + 'px';
    menu.style.top = clamp(y, 4, Math.max(4, innerHeight - r.height - 4)) + 'px';
  }
  menu.tabIndex = -1;
  menu.focus({ preventScroll: true });
  addEventListener('keydown', keys, true);
  return close;
}

// Resolves to the pressed button's value, or null when dismissed. With `input`, resolves to the text.
export function dialog({ title, text, art = 'logo', buttons = [{ label: 'OK', value: true }], input, body, sound = true }) {
  dropMenu();
  if (sound) alertSound();
  const back = document.activeElement;
  return new Promise(done => {
    const field = input != null && h('input', { class: 'field', type: 'text', value: input, 'aria-label': title, spellcheck: false });
    const finish = v => { removeEventListener('keydown', keys, true); shade.remove(); back?.focus?.({ preventScroll: true }); done(v); };
    const press = b => finish(field ? (b.value ? field.value : null) : b.value);
    const main = buttons[buttons.length - 1];
    const row = buttons.map(b => h('button', { class: 'btn' + (b === main ? ' primary' : ''), onclick: () => press(b) }, b.label));
    const box = h('div', { class: 'dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title },
      icon(art, 'dialog-ico'), h('div', { class: 'dialog-main' }, h('h2', null, title), text && h('p', null, text), body, field), h('div', { class: 'dialog-btns' }, row));
    const shade = h('div', { class: 'dialog-shade' }, box);
    function keys(e) {
      if (e.key === 'Escape') finish(null);
      else if (e.key === 'Enter' && !(document.activeElement?.tagName === 'BUTTON' && box.contains(document.activeElement))) press(main);
      else if (e.key === 'Tab') {
        const f = [...box.querySelectorAll('input,select,button')], i = f.indexOf(document.activeElement);
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      } else { e.stopPropagation(); return; }
      e.preventDefault();
      e.stopPropagation();
    }
    addEventListener('keydown', keys, true);
    layer().append(shade);
    if (field) { field.focus(); const dot = field.value.lastIndexOf('.'); field.setSelectionRange(0, dot > 0 ? dot : field.value.length); }
    else row[row.length - 1].focus({ preventScroll: true });
  });
}
export const complain = err => dialog({ title: 'That didn’t work', text: err.message.replace(/^.*\//, '') + '.' });
export const confirmBox = (title, text, yes, art) => dialog({ title, text, art, buttons: [{ label: 'Cancel', value: false }, { label: yes, value: true }] });

export const button = (label, action, props = {}) => h('button', { ...props, class: 'btn ' + (props.class || ''), onclick: action }, label);
// One line of a settings card: words on the left, a control on the right.
export const item = (label, control, hint) => h('div', { class: 'item' }, h('span', { class: 'item-label' }, label, hint && h('small', null, hint)), control);
export function check(label, value, change) {
  return h('label', { class: 'item' }, h('span', { class: 'item-label' }, label),
    h('input', { type: 'checkbox', role: 'switch', class: 'switch', checked: value, onchange: e => { play('click'); change(e.target.checked); } }));
}
export function slider(label, value, min, max, step, change, ends) {
  const el = h('input', { type: 'range', min: String(min), max: String(max), step: String(step), 'aria-label': label, oninput: e => { paintIt(); change(+e.target.value); } });
  el.value = value;
  const paintIt = () => el.style.setProperty('--fill', (el.value - min) / (max - min));
  paintIt();
  return h('div', { class: 'slide' }, ends && h('span', null, ends[0]), el, ends && h('span', null, ends[1]));
}
export function select(label, value, options, change) {
  const el = h('select', { class: 'select', 'aria-label': label, onchange: e => change(e.target.value) }, options.map(([v, t]) => h('option', { value: String(v) }, t)));
  el.value = String(value);
  return h('span', { class: 'select-wrap' }, el, glyph('updown', 13));
}
let groups = 0;
const choices = (label, value, options, change, cls, row) => {
  const name = 'r' + ++groups;
  return h('div', { class: cls, role: 'radiogroup', 'aria-label': label }, options.map(([v, t]) =>
    h('label', { class: row }, h('input', { type: 'radio', name, checked: v === value, onchange: () => { play('click'); change(v); } }), h('span', null, t))));
};
// A list with a tick beside the one in use, and a capsule for picking one of two or three.
export const radios = (label, value, options, change) => choices(label, value, options, change, 'radios', 'item radio');
export const segments = (label, value, options, change) => choices(label, value, options, change, 'segments', 'segment');
