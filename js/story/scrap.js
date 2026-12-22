// A torn piece of paper that can turn up on a page.
import { W, is, found, all } from './index.js';
import { esc } from '../sites/kit.js';

const STYLE = `<style>.scrap { position: relative; box-sizing: border-box; width: min(440px, 100%); margin: 22px auto; padding: 30px 30px 26px; font: 700 18px/1.5 'Comic Neue', 'Comic Sans MS', cursive; color: #2b2f55; text-align: left; text-transform: none; letter-spacing: 0; text-shadow: none; rotate: -1.4deg; filter: drop-shadow(0 10px 14px rgba(0, 0, 0, .45)); }
.scrap::before { content: ''; position: absolute; inset: 0; z-index: 0; background: radial-gradient(circle at calc(100% - 66px) calc(100% - 50px), rgba(120, 150, 160, .1) 0 30px, rgba(100, 135, 150, .3) 33px, rgba(100, 135, 150, .12) 35px, transparent 38px), radial-gradient(circle at 10% 8%, rgba(110, 150, 170, .16), transparent 40%), #fbf4dc; clip-path: polygon(0 3%, 7% 0, 16% 2.5%, 27% .5%, 39% 3%, 52% 1%, 66% 3%, 78% .5%, 90% 2.5%, 100% 1%, 98.6% 22%, 100% 46%, 98.8% 71%, 100% 97%, 88% 99%, 77% 97%, 63% 100%, 49% 97.5%, 35% 99.5%, 22% 97%, 10% 100%, 0 97.5%, 1.3% 70%, 0 44%, 1.2% 20%); }
.scrap > * { position: relative; z-index: 1; } .scrap p { margin: 0; font: inherit; color: inherit; max-width: none; } .scrap p + p { margin-top: 12px; }
.scrap button { all: unset; position: relative; z-index: 1; box-sizing: border-box; display: block; margin: 16px 0 0; min-height: 44px; padding: 10px 22px; border-radius: 22px; background: #2b2f55 !important; color: #fbf4dc !important; font: inherit; line-height: 24px; cursor: pointer; } .scrap button:hover { background: #40467c !important; } .scrap button:focus-visible { outline: 3px solid #e89b2c; outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) { .scrap { animation: scrap .7s cubic-bezier(.2, 1.3, .4, 1); } @keyframes scrap { from { opacity: 0; rotate: 7deg; translate: 0 26px; } } }</style>`;
export function scrap(ctx, k, into, before = '') {
  if (is(k)) return;
  const el = document.createElement('div');
  el.className = 'scrap';
  el.innerHTML = STYLE + (before ? `<p>${esc(before)}</p>` : '') + `<p>${esc(W.pieces[k])}</p><button>${W.take}</button>`;
  into.append(el);
  el.querySelector('button').addEventListener('click', e => {
    e.stopPropagation();
    found(k); ctx.play('glass');
    const p = document.createElement('p');
    p.setAttribute('role', 'status'); p.textContent = W.taken + (all() && is('met') ? ' ' + W.last : '');
    e.target.replaceWith(p);
  });
  return el;
}
