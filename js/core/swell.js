// Makes the tiles near the pointer swell.
// Nothing here changes the size of anything on the page. Each tile is moved and scaled as a finished picture,
// which the graphics card does without laying the page out again. Only the glass behind them gets longer.
//
// Every point along the Dock has a swelling: most at the pointer, none further than `reach` away.
// Adding it up from the pointer outwards says how far each edge moves. So tiles always touch,
// and whatever is under the pointer stays under it.
const REACH = 2.4; // in tiles
export const push = (x, at, reach, amount) => {
  const t = Math.max(-reach, Math.min(reach, x - at));
  return amount / 2 * (t + reach / Math.PI * Math.sin(Math.PI * t / reach));
};

// o: { dock, shelf, tiles, axis() -> [upright, which way tiles grow], size(), zoom(), calm(), room() -> free space at each end }
export function swell(o) {
  let parts = null, goal = 0, much = 0, aim = 0, at = null, frame = 0, last = 0, tipped = null, start = 0, most = 1;

  // Read once, and again only when the Dock has changed.
  function measure() {
    const [up] = o.axis(), [from, to] = up ? ['offsetTop', 'offsetHeight'] : ['offsetLeft', 'offsetWidth'];
    const r = o.dock.getBoundingClientRect();
    start = up ? r.y : r.x;
    parts = [...o.tiles.children].map(el => ({ el, art: el.querySelector('.art'), tip: el.querySelector('.tip'), a: el[from], b: el[from] + el[to] }));
    most = Math.min(o.zoom(), 1 + 2 * Math.max(0, o.room()) / (o.size() * REACH)); // so the ends stay on the screen
  }
  function paint() {
    if (!parts) measure();
    if (!parts.length) return;
    const [up, way] = o.axis(), size = o.size(), reach = size * REACH, amount = (most - 1) * much, p = at - start, line = up ? 'Y' : 'X';
    const move = x => x + push(x, p, reach, amount);
    let under = null;
    for (const t of parts) {
      const a = move(t.a), b = move(t.b), s = (b - a) / (t.b - t.a);
      t.el.style.transform = `translate${line}(${((a + b - t.a - t.b) / 2).toFixed(2)}px)`;
      if (!t.art) continue;
      t.art.style.transform = `scale(${(s / o.zoom()).toFixed(4)})`;
      if (p >= a && p < b) under = [t, s];
    }
    // The name rides on top of the tile it belongs to.
    if (tipped && tipped !== under?.[0].tip) tipped.style.translate = '';
    tipped = under?.[0].tip;
    if (tipped) { const d = way * (under[1] - 1) * size; tipped.style.translate = up ? `${Math.round(d)}px 0` : `0 ${Math.round(d)}px`; }
    const [head, tail] = up ? ['top', 'bottom'] : ['left', 'right'], first = parts[0].a, end = parts.at(-1).b;
    const set = (k, v) => { v = Math.round(v * 2) / 2 + 'px'; if (o.shelf.style[k] !== v) o.shelf.style[k] = v; };
    set(head, move(first) - first);
    set(tail, end - move(end));
  }
  function clear() {
    for (const { el, art, tip } of parts || []) { el.style.transform = ''; if (art) art.style.transform = ''; if (tip) tip.style.translate = ''; }
    for (const k of ['left', 'right', 'top', 'bottom']) o.shelf.style[k] = '';
    parts = tipped = at = null; much = 0;
    o.dock.classList.remove('swell');
  }
  function step(now) {
    const dt = Math.min(50, now - last || 16);
    last = now;
    const ease = ms => o.calm() ? 1 : 1 - Math.exp(-dt / ms);
    much += (goal - much) * ease(goal ? 60 : 75);
    at += (aim - at) * ease(16);
    if (Math.abs(goal - much) < .003) much = goal;
    if (Math.abs(aim - at) < .1) at = aim;
    if (!much && !goal) { frame = 0; return clear(); }
    paint();
    frame = much !== goal || at !== aim ? requestAnimationFrame(step) : 0;
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };

  return {
    over(x) {
      if (o.zoom() <= 1) return;
      if (!goal) { goal = 1; o.dock.classList.add('swell'); if (!much) parts = null; }
      aim = x; at ??= x;
      wake();
    },
    rest() { if (goal) { goal = 0; wake(); } },
    // Straight back to normal, for when everything has moved.
    stop() { goal = 0; cancelAnimationFrame(frame); frame = 0; clear(); },
    // The tiles are new ones. Carry on where the old ones were.
    fresh() { parts = null; if (much) paint(); },
  };
}
