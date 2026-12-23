// Terminal's small talk: what it says to commands it doesn't know, and a few things it says for fun.
import * as fs from './fs.js';
import { siteAt } from '../sites/index.js';
import { apps } from './wm.js';

// People arrive with habits from other computers.
const ALIAS = { bash: 'run', source: 'run', dir: 'ls', ll: 'ls -l', la: 'ls -a', cls: 'clear', del: 'rm', erase: 'rm', copy: 'cp', move: 'mv', rename: 'mv', type: 'cat', more: 'cat', less: 'cat', md: 'mkdir', curl: 'fetch', wget: 'fetch', lynx: 'fetch', firefox: 'browse', chrome: 'browse', safari: 'browse', explorer: 'open .', finder: 'open .', vi: 'edit', vim: 'edit', nano: 'edit', emacs: 'edit', notepad: 'edit', bc: 'calc', quit: 'exit', logout: 'exit', bye: 'exit', neofetch: 'sysinfo', about: 'sysinfo', time: 'date', bash: 'sh', cowsay: 'duck', dice: 'roll', google: 'dredge', search: 'dredge', '?': 'help', commands: 'help' };
const SAID = {
  vim: 'You would never have got out of it. Try “edit” instead.', emacs: 'There is no room, I have only 8 GB. Try “edit” instead.',
  git: 'rderg keeps old copies in a folder called “old”, and in another called “old 2”.', npm: 'It is still installing from last time.', python: 'No snakes. It is in the lease.', node: 'I have several. They are all me.', java: 'Do you mean coffee? There is no coffee. There was coffee.',
  coffee: 'I am a computer. I can get warm next to it.', tea: 'Try mothlight.pond, after dark. It is mostly wool.', ssh: 'Shh yourself.', docker: 'The Dock is at the bottom. Try “dock left” for some excitement.', make: 'Make what? You make something. I have done all of this.',
  kill: 'We don’t do that here. Windows close when they are ready.', top: 'At the moment, you are.', chmod: 'Everybody can read everything. That is how rderg finds things.', please: 'That is much nicer. It still isn’t a command.', thanks: 'You’re welcome. That was nothing. Literally, nothing ran.', yes: 'No.', no: 'Yes.', hi: 'Hello. Try “hello”, it does it properly.',
  quack: 'Quack. For more of this, see “duck”.', hack: 'You are in. You were already in. It is your computer.', matrix: 'It is just the one screen.', sl: 'You have missed it. The next one is on lwr.pond.', fan: 'It is still loud. It is on the list.', reboot: 'Restart is in the drop menu, where the button is bigger.', shutdown: 'The drop menu has a button for that. I would only do it by accident.', ifconfig: 'You are connected to a pond.', ipconfig: 'You are connected to a pond.',
  xyzzy: 'Nothing happens. It never does, does it?', love: 'That’s kind. I am mostly text.', brick: 'There is a shop for that. Try “browse brick.pond”.', undo: 'I would like that too.', stop: 'I wasn’t doing anything.', dinosaur: 'Too big. It would never fit in the Dock.',
};
const SHRUGS = [n => `${n}? I asked around. Nobody has heard of it.`, n => `I don’t know “${n}”. I said it out loud to be sure, and now the fan is on.`, n => `“${n}” isn’t a command. It has a nice sound, though.`, n => `I looked for ${n} behind the Dock. There was only dust.`, n => `${n}: no idea. I nodded so you would feel better.`];

// How many letters you would have to change, add or remove to turn one word into the other.
function apart(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j], next[j - 1], row[j - 1]); row = next; }
  // Two letters swapped count as one slip.
  return a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 2 && [...a].sort().join() === [...b].sort().join() ? 1 : row[b.length];
}
export function unknown(name, args, sh, commands) {
  const n = name.toLowerCase(), rest = args.length ? ' ' + args.join(' ') : '';
  if (Object.hasOwn(SAID, n)) return SAID[n];
  if (Object.hasOwn(ALIAS, n)) return `It’s called “${ALIAS[n]}” here. Try “${ALIAS[n]}${ALIAS[n].includes(' ') ? '' : rest}”.`;
  if (/^cd(\.\.|\/|~)/.test(n)) return `You need a gap: “cd ${name.slice(2)}”.`;
  if (Object.hasOwn(commands, n)) return `No need to shout. It’s “${n}”.`;
  const file = sh.path(name);
  if (/\.sh$/.test(file) && fs.kind(file) === 'text') return `That’s a list of commands. Try “run ${name}”.`;
  if (fs.exists(file)) return fs.isDir(file) ? `That’s a folder. Try “cd ${name}”.` : `That’s a file. Try “open ${name}” or “cat ${name}”.`;
  if (siteAt(n) || siteAt(n + '.pond')) return `That’s a website. Try “browse ${n}”.`;
  if (Object.values(apps).some(a => a.name.toLowerCase() === n)) return `That’s an app. Try “open ${n}”.`;
  const near = Object.keys(commands).filter(c => commands[c].group).map(c => [apart(n, c), c]).sort((a, b) => a[0] - b[0])[0];
  if (near[0] <= (n.length > 4 ? 2 : 1) && n.length > 1) return `I don’t know “${name}”. Did you mean “${near[1]}”?`;
  return SHRUGS[[...n].reduce((t, c) => t + c.charCodeAt(0), 0) % SHRUGS.length](name) + ' Try “help”.';
}

export function DUCK(text) {
  const lines = text.split('\n').flatMap(l => l.match(/.{1,36}(\s|$)|\S{36}/g) || ['']).map(l => l.trimEnd()).slice(0, 20), w = Math.max(...lines.map(l => l.length));
  return [' ' + '_'.repeat(w + 2), ...lines.map(l => `( ${l.padEnd(w)} )`), ' ' + '-'.repeat(w + 2), '     \\', '      \\   _', '        >(.)__', '         (___/', '      ~~~~~~~~~~~'].join('\n');
}
export const FORTUNES = ['You will find a sock. It will be the wrong one.', 'Somebody is thinking of you. They have forgotten why.', 'Do not trust a swan before nine.', 'Today is a good day to stand on gravel.', 'You have more windows open than you need.', 'The thing you lost is under the sofa. So is something else.', 'A stranger will offer you bread. You are probably a duck.', 'Good news is coming by train. It will be late.', 'Your handwriting says a lot about you. Mostly “milk”.', 'Beware of a tall hotel.', 'You will press a button marked 13.', 'Save your work. Then save it again somewhere silly.', 'Never fold a man who plays guitar.', 'You will soon read something short.'];
export const PINGS = {
  brick: ['it did not move', 'it did not move', 'it did not move', 'it moved. No, sorry, it did not move'],
  lwr: ['delayed', 'delayed', 'the heron caught it', 'returned to you, with a form'],
  squish: ['it sank in, softly', 'it wants to keep it', 'it has named it', 'it won’t give it back'],
  mothlight: ['tink', 'tink', 'tink', 'please stop hitting the window'],
  gravel: ['“A handsome specimen.” Four stars', 'they printed it', 'they would like to know where it’s from', 'cover of the spring issue'],
  damptowels: ['splat', 'splat', 'splat', 'they have put it in the song'],
  perpendicular: ['still going up', 'still going up', 'floor 13', 'please stop'],
  sitting: ['it sat', 'it sat', 'it sat well', 'grade: sit'],
  tobias: ['OW', 'was that you', 'mum somebody is throwing stones', 'he has put it in the shrine'],
  leftsocks: ['they threw it back', 'they threw it back', 'they threw it back, left-handed', 'you are on a list'],
  thumbgym: ['caught', 'caught, between finger and thumb', 'crushed', 'flicked back, 41 metres'],
};
