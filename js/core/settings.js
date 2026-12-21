import { store, emit } from './util.js';

export const DEFAULTS = {
  theme: 'aqua', accent: 'blue', pinstripes: true,
  wallpaper: 'auto', picture: null, pictureFit: 'fill',
  dockPos: 'bottom', dockSize: 52, dockZoom: 1.6, dockHide: false, dockEffect: 'funnel',
  saver: 'bubbles', saverWait: 5,
  volume: 0.5, mute: false, uiSounds: true, alert: 'drip',
  pointer: 'system', pointerSize: 1, singleClick: false,
  clock24: true, clockSeconds: false, clockDate: true, zone: '',
  bootScreen: true, bootChime: false, reopen: true,
  userName: 'Guest', avatar: 'drop',
  textScale: 1, reduceMotion: false, solid: false, contrast: false,
  iconPos: {}, showHidden: false,
};

const values = { ...DEFAULTS, ...store.get('settings', {}) };

export const get = key => values[key];
export function set(key, value) {
  values[key] = value;
  const ok = store.set('settings', values);
  apply();
  emit('setting', key);
  return ok;
}

export const ACCENTS = {
  blue: ['Blue', '#2f7de1'], graphite: ['Graphite', '#6d7a8a'], teal: ['Teal', '#0f9a97'],
  green: ['Green', '#3f9c35'], tangerine: ['Tangerine', '#e8791c'], berry: ['Berry', '#c9356f'], grape: ['Grape', '#7a52c7'],
};

const media = matchMedia('(prefers-reduced-motion: reduce)');
export const calm = () => values.reduceMotion || media.matches;

const arrow = (fill, line, s) => {
  const n = Math.round(24 * s);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 24 24"><path d="M3 2v17l4.4-4 2.9 6.6 3-1.3-2.9-6.5h6z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(3 * s)} ${Math.round(2 * s)}, default`;
};

export function apply() {
  const d = document.documentElement;
  d.dataset.look = values.theme;
  d.dataset.dock = values.dockPos;
  d.toggleAttribute('data-stripes', values.pinstripes);
  d.toggleAttribute('data-calm', calm());
  d.toggleAttribute('data-solid', values.solid);
  d.toggleAttribute('data-contrast', values.contrast);
  d.toggleAttribute('data-dockhide', values.dockHide);
  d.style.setProperty('--accent', (ACCENTS[values.accent] || ACCENTS.blue)[1]);
  d.style.setProperty('--scale', values.textScale);
  const custom = values.pointer !== 'system' || values.pointerSize > 1;
  d.toggleAttribute('data-pointer', custom);
  if (custom) {
    const accent = ACCENTS[values.accent][1];
    const c = { system: ['#111', '#fff'], black: ['#111', '#fff'], white: ['#fff', '#111'], gel: [accent, '#fff'] }[values.pointer];
    d.style.setProperty('--pointer', arrow(c[0], c[1], values.pointerSize));
  }
}
media.addEventListener('change', apply);
