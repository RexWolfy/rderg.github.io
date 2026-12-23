// A file on the disk before anybody has touched it. `from` is where it was, for things in the Trash.
export class Leaf { constructor(when, text, from) { this.time = new Date(when.replace(' ', 'T')).getTime(); this.text = text; this.from = from; } }
export const at = (when, text, from) => new Leaf(when, text, from);
// Puts folders together. Where both have a file, the first one stays.
export function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = !(k in a) ? v : folder(a[k]) && folder(v) ? merge(a[k], v) : a[k];
  return out;
}
export const folder = v => typeof v === 'object' && !(v instanceof Leaf) && !v.app;
