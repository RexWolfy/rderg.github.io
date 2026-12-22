// Pebbles: the play money of the Deep End. They can't be bought, and they aren't worth anything.
import { store, emit } from '../core/util.js';

const START = 1000;
const read = () => ({ pebbles: START, prizes: [], won: 0, lost: 0, best: 0, chairs: 0, cashed: 0, spins: 0, ...store.get('bank', {}) });
export const bank = read;
export function change(d) { store.set('bank', { ...read(), ...d }); emit('bank'); }
export const pebbles = () => read().pebbles;
export function pay(n) { const b = read(); if (b.pebbles < n) return false; change({ pebbles: b.pebbles - n }); return true; }
export function give(n) { change({ pebbles: read().pebbles + n }); }
export const has = id => read().prizes.includes(id);
