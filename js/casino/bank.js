// Pebbles: the play money of the Deep End. They can't be bought, and they aren't worth anything.
import { store, emit } from '../core/util.js';

const START = 1000;
const read = () => ({ pebbles: START, prizes: [], won: 0, lost: 0, best: 0, chairs: 0, cashed: 0, spins: 0, owed: 0, ...store.get('bank', {}) });
export const bank = read;
export function change(d) { store.set('bank', { ...read(), ...d }); emit('bank'); }
export const pebbles = () => read().pebbles;
export function pay(n) { const b = read(); if (b.pebbles < n) return false; change({ pebbles: b.pebbles - n }); return true; }
export function give(n) { change({ pebbles: read().pebbles + n }); }
export const has = id => read().prizes.includes(id);

// Winnings are worked out the moment you play and written down as owed, so closing the window never loses them.
export function stake(bet, win) { const b = read(); if (b.pebbles < bet) return false; change({ pebbles: b.pebbles - bet, owed: b.owed + win, won: b.won + win, lost: b.lost + bet, best: Math.max(b.best, win), spins: b.spins + 1 }); return true; }
export function collect(n = read().owed) { const b = read(); n = Math.min(n, b.owed); if (n) change({ pebbles: b.pebbles + n, owed: b.owed - n }); return n; }
export function buy(id, price) { const b = read(); if (b.prizes.includes(id) || b.pebbles < price) return false; change({ pebbles: b.pebbles - price, prizes: [...b.prizes, id] }); return true; }
export const count = n => n.toLocaleString('en-GB');
