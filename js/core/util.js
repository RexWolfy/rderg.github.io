// Small helpers shared by everything.

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, x] of Object.entries(v)) p.startsWith('--') ? el.style.setProperty(p, x) : (el.style[p] = x);
    } else if (k === 'data') Object.assign(el.dataset, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat(Infinity).filter(k => k != null && k !== false));
  return el;
}

export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

const target = new EventTarget();
export function on(name, fn) {
  const f = e => fn(e.detail);
  target.addEventListener(name, f);
  return () => target.removeEventListener(name, f);
}
export const emit = (name, detail) => target.dispatchEvent(new CustomEvent(name, { detail }));

// localStorage can be missing or full. The system must still run without it.
export const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('rdergos.' + key); return v == null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('rdergos.' + key, JSON.stringify(value)); return true; }
    catch { return false; }
  },
  clear() {
    try { Object.keys(localStorage).filter(k => k.startsWith('rdergos.')).forEach(k => localStorage.removeItem(k)); } catch {}
  },
};

export function bytes(n) {
  if (n < 1000) return n + (n === 1 ? ' byte' : ' bytes');
  if (n < 1e6) return (n / 1000).toFixed(1).replace('.0', '') + ' KB';
  return (n / 1e6).toFixed(1) + ' MB';
}

const phoneQuery = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 500px)');
export const isPhone = () => phoneQuery.matches;
export function watchPhone() {
  const apply = () => {
    document.documentElement.toggleAttribute('data-phone', phoneQuery.matches);
    emit('phone', phoneQuery.matches);
  };
  phoneQuery.addEventListener('change', apply);
  apply();
}

// Right click on a mouse, long press on a finger.
export function onContext(el, fn) {
  let timer, start, heldAt = 0;
  el.addEventListener('contextmenu', e => {
    e.preventDefault();
    e.stopPropagation();
    // Some phones send this too, right after our own long press.
    clearTimeout(timer);
    if (Date.now() - heldAt > 800) { if (start) heldAt = Date.now(); fn(e); }
  });
  el.addEventListener('pointerdown', e => {
    start = null;
    if (e.pointerType !== 'touch') return;
    clearTimeout(timer);
    start = e;
    timer = setTimeout(() => { heldAt = Date.now(); fn(start); }, 480);
  });
  const stop = () => clearTimeout(timer);
  el.addEventListener('pointermove', e => {
    if (start && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 9) stop();
  });
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  // The finger lifting after a long press must not count as a tap.
  el.addEventListener('click', e => {
    if (Date.now() - heldAt < 700 && start) { e.stopPropagation(); e.preventDefault(); }
    start = null;
  }, true);
}
