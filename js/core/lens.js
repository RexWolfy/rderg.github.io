// Bends the picture behind a piece of glass around its rim, the way a thick edge does.
// Only browsers built on Chromium can run an SVG filter on a backdrop. The rest keep the plain blur from the style sheet.
const able = navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium');
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, props, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
};

// One piece of the map that says how far to bend each point. Red is sideways and green is up and down, with 128 for "stay put".
function piece(w, h, normal) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d'), img = x.createImageData(w, h);
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
    const [nx, ny, near] = normal(i + .5, j + .5), push = Math.max(0, near) ** 2;
    img.data[k] = 128 + 127 * nx * push; img.data[k + 1] = 128 + 127 * ny * push; img.data[k + 2] = 128; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

let count = 0;
// The map is made of four corners and four sides, so the glass can change size without drawing it again.
export function lens(el, { strength = 46, depth = 20, blur = 5 } = {}) {
  if (!able) return;
  let radius = 0, parts = null;
  const id = 'lens' + ++count;
  const filter = svg('filter', { id, x: 0, y: 0, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  document.body.append(svg('svg', { width: 0, height: 0, style: 'position:absolute', 'aria-hidden': 'true' }, filter));

  function build() {
    const r = radius;
    const corner = (sx, sy) => piece(r, r, (i, j) => {
      const dx = sx > 0 ? r - i : i, dy = sy > 0 ? r - j : j, far = Math.hypot(dx, dy) || 1; // from the middle of the corner's circle
      return [sx * dx / far, sy * dy / far, 1 - (r - far) / depth];
    });
    const sides = { t: [4, r, (i, j) => [0, 1, 1 - j / depth]], b: [4, r, (i, j) => [0, -1, 1 - (r - j) / depth]], l: [r, 4, i => [1, 0, 1 - i / depth]], r: [r, 4, i => [-1, 0, 1 - (r - i) / depth]] };
    const urls = { tl: corner(1, 1), tr: corner(-1, 1), bl: corner(1, -1), br: corner(-1, -1) };
    for (const [k, v] of Object.entries(sides)) urls[k] = piece(...v);
    parts = Object.entries(urls).map(([k, href]) => [k, svg('feImage', { href, result: k, preserveAspectRatio: 'none' })]);
    filter.replaceChildren(svg('feFlood', { 'flood-color': 'rgb(128,128,128)', result: 'flat' }), ...parts.map(p => p[1]),
      svg('feMerge', { result: 'map' }, svg('feMergeNode', { in: 'flat' }), ...parts.map(p => svg('feMergeNode', { in: p[0] }))),
      svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: strength, xChannelSelector: 'R', yChannelSelector: 'G' }));
  }
  function fit() {
    const w = el.offsetWidth, h = el.offsetHeight, r = Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 1, w / 2, h / 2));
    if (!w || !h) return;
    if (r !== radius) { radius = r; build(); }
    const at = { tl: [0, 0, r, r], tr: [w - r, 0, r, r], bl: [0, h - r, r, r], br: [w - r, h - r, r, r], t: [r, 0, w - 2 * r, r], b: [r, h - r, w - 2 * r, r], l: [0, r, r, h - 2 * r], r: [w - r, r, r, h - 2 * r] };
    const put = (node, name, v) => { v = String(Math.max(0, v)); if (node.getAttribute(name) !== v) node.setAttribute(name, v); };
    for (const [k, node] of parts) ['x', 'y', 'width', 'height'].forEach((name, i) => put(node, name, at[k][i]));
    put(filter, 'width', w);
    put(filter, 'height', h);
    if (!el.style.getPropertyValue('--lens')) el.style.setProperty('--lens', `blur(${blur}px) url(#${id}) saturate(1.25)`);
  }
  new ResizeObserver(fit).observe(el);
}
