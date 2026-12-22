// Night Dive, the slot machine: what is on the reels and what it pays. No drawing in here.
// Every stop is picked evenly at random. Nothing is rigged, held back, or arranged to look close.

export const REELS = 5, SHOWN = 3;
// What one line pays for 3, 4 or 5 in a row from the left, times the pebbles on that line.
export const PAYS = {
  goldduck: [50, 250, 2000], pearl: [30, 120, 500], crab: [20, 60, 250], fish: [15, 45, 180],
  anchor: [10, 30, 100], bottle: [7, 22, 75], can: [6, 15, 50], boot: [5, 12, 40],
};
export const WILD = 'goldduck', BELL = 'bell';
export const DIVES = { 3: 8, 4: 12, 5: 20 }; // bells anywhere, and the free dives they give
export const DEEPEST = 10; // in a dive each win adds one to the multiplier, up to this
export const BETS = [10, 20, 50, 100, 250, 500];
// Ten lines. Each number is the row, 0 at the top, that the line crosses on that reel.
export const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0]];

const COUNTS = [
  { goldduck: 1, bell: 1, pearl: 2, crab: 3, fish: 3, anchor: 4, bottle: 5, can: 6, boot: 7 },
  { goldduck: 2, bell: 2, pearl: 2, crab: 3, fish: 3, anchor: 4, bottle: 5, can: 5, boot: 6 },
  { goldduck: 2, bell: 1, pearl: 2, crab: 3, fish: 4, anchor: 4, bottle: 5, can: 5, boot: 6 },
  { goldduck: 2, bell: 2, pearl: 2, crab: 3, fish: 3, anchor: 4, bottle: 5, can: 5, boot: 6 },
  { goldduck: 1, bell: 1, pearl: 2, crab: 3, fish: 4, anchor: 4, bottle: 5, can: 6, boot: 6 },
];
// Lays each reel out so that like symbols are spread around it. The same every time.
export const STRIPS = COUNTS.map((c, n) => {
  const all = Object.entries(c).flatMap(([id, k]) => Array.from({ length: k }, (_, i) => [((i + .5) / k + (n * 7 + id.length * 3 + id.charCodeAt(1)) % 17 / 17) % 1, id]));
  return all.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map(x => x[1]);
});
export const at = (reel, i) => STRIPS[reel][((i % STRIPS[reel].length) + STRIPS[reel].length) % STRIPS[reel].length];
export const stops = (r = Math.random) => STRIPS.map(s => Math.floor(r() * s.length));

// wins: [{ line, id, count, pays }], where pays is for one pebble on each line.
export function score(stop) {
  const wins = [], grid = stop.map((s, reel) => [0, 1, 2].map(k => at(reel, s + k)));
  LINES.forEach((line, n) => {
    const row = line.map((r, reel) => grid[reel][r]);
    let best = null;
    // A run of golden ducks may be worth more by itself than as part of a longer run of something else.
    let ducks = 0;
    while (ducks < 5 && row[ducks] === WILD) ducks++;
    if (ducks >= 3) best = { line: n, id: WILD, count: ducks, pays: PAYS[WILD][ducks - 3] };
    const id = row.find(x => x !== WILD);
    if (id && id !== BELL) {
      let k = 0;
      while (k < 5 && (row[k] === id || row[k] === WILD)) k++;
      if (k >= 3 && PAYS[id][k - 3] > (best?.pays || 0)) best = { line: n, id, count: k, pays: PAYS[id][k - 3] };
    }
    if (best) wins.push(best);
  });
  const bells = grid.flatMap((c, reel) => c.map((id, r) => [id, reel, r])).filter(x => x[0] === BELL).map(([, reel, r]) => [reel, r]);
  return { grid, wins, pays: wins.reduce((a, w) => a + w.pays, 0), bells, dives: DIVES[bells.length] || 0 };
}
