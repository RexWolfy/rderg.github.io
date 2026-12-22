// Small helpers that sites share. Each site brings its own look.
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// The easy-to-miss note about how a site was designed.
export const about = (label, html) => `<details class="about"><summary>${label}</summary><div>${html}</div></details>`;
// Random numbers that come out the same every time for the same seed.
export const dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const pick = (list, r = Math.random) => list[Math.floor(r() * list.length)];
