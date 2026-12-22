// Pebble Drop: a pebble falls past twelve rows of pegs and goes left or right at each, evenly.
export const ROWS = 12;
export const SEAS = {
  calm: ['Calm', [10, 3, 1.6, 1.4, 1.1, 1, .5]],
  choppy: ['Choppy', [33, 11, 4, 2, 1.1, .6, .3]],
  storm: ['Storm', [170, 24, 8.1, 2, .7, .2, .2]],
};
export const cups = sea => { const a = SEAS[sea][1]; return [...a, ...a.slice(0, -1).reverse()]; };
export const BETS = [10, 25, 50, 100, 250, 500];
export const fall = (r = Math.random) => Array.from({ length: ROWS }, () => r() < .5 ? 0 : 1);
// How much comes back, on average, from each pebble dropped.
export function returns(sea) {
  let ways = 1, total = 0;
  cups(sea).forEach((x, k) => { total += x * ways; ways = ways * (ROWS - k) / (k + 1); });
  return total / 2 ** ROWS;
}
