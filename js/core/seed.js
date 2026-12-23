// What is on the disk the first time the machine starts. Most of it is written in ../seed/.
import { SONGS } from '../ditty/songs.js';
import { systemFiles } from '../story/index.js';
import { Leaf, folder, merge } from '../seed/leaf.js';
import { documents, desktop, trash, dotfiles, scripts } from '../seed/home.js';
import { cave, withPebble } from '../seed/cave.js';
import { pictures, pebble } from '../seed/pictures.js';
import { music } from '../seed/tunes.js';
import { others } from '../seed/neighbours.js';
import { system, applications, tmp } from '../seed/system.js';
export { Leaf, folder };

const README = `Hello, and welcome to rdergOS.

This machine is yours to poke at. Nothing here can break your real computer, and whatever you change is still here when you come back.

A few places to start:

  - Right-click the desktop (or hold your finger on it) for a menu.
  - Settings has a dark side, nine wallpapers, and a Dock that will sit on any side of the screen.
  - Drag a window to the left or right edge and it fills that half. Drag it to the top and it fills the screen.
  - The magnifying glass at the top finds apps, settings and files.
  - Paddle goes on the internet. Ours is called the Pond, and it has fourteen websites. We are very proud.
  - The Arcade has five games. Two of them have a new puzzle every day.
  - Paint something in Dabble and make it your wallpaper, or write a tune in Ditty. Both save into your files.
  - The Deep End is a casino. It only takes pebbles, and the pebbles are free.
  - Files you make in Scribble show up in Terminal, and the other way round.
  - There's a cave in Documents. It's a game made of folders. Everybody else's folders are on rderg HD, under Users, and they don't mind.
  - Threw the wrong thing away? Open the Trash and put it back.

If you get stuck in Terminal, type "help". If you'd rather talk to somebody, type "rdrg". It isn't clever, but it's very well prepared.

rderg
`;

const HISTORY = `rdergOS, a short history

I started this in January because every update made my computer slower and I thought I could do better. I couldn't, but by then I had a mouse pointer moving on the screen and there was no way I was stopping.

Every version is named after water, and each one had to be bigger than the last.

  0.1  Drip      March 2026. A pointer and one window.
                 You could not close the window.
  0.3  Puddle    May 2026. You could close the window.
  0.6  Pond      August 2026. Files, folders, and the Dock.
  1.0  Lagoon    November 2026. The one you are using.

Eleven people use it. I know that because I set it up for all of them, and they ring me when it breaks.

The glass was supposed to be one evening's work. It took all of October.
`;

const first = () => ({
  Desktop: { 'Read me first.txt': README },
  Documents: {
    'A short history.txt': HISTORY,
    'Shopping.txt': `milk
bread
coffee
the good pens
a longer charging cable
more coffee
`,
    'Things to fix.txt': `[x] windows can't be closed
[x] Trash deletes things instantly, no warning, sorry Tobias
[x] clock runs backwards on Sundays
[x] make the windows see-through
[ ] windows now too see-through, says Tobias
[ ] fan is loud
[ ] fan is still loud
[ ] ask someone what a semaphore is
[x] Dock only works at the bottom
`,
    Letters: {
      'To Tobias.txt': `Hi Tobias,

The USB stick is in the envelope. Put it in before you switch the computer on, not after.

I fixed the Trash. It asks first now, and it keeps things until you empty it. I really am sorry about your essay.

If the screen goes black after a while that is the screen saver and not a crash. Move the mouse.

rderg
`,
    },
  },
  Pictures: {},
  Music: { 'Rain on the roof.tune': SONGS['Rain on the roof'] },
  '.Trash': {},
  '.profile': `# read when Terminal starts
# try: theme dark
`,
});

// Files that came later. People who already have a disk are given these as well.
withPebble(pebble);
export const moreHome = () => ({ Desktop: desktop, Documents: { ...documents, 'The cave': cave }, Pictures: pictures, Music: music, Programs: scripts, '.Trash': trash, ...dotfiles });
export const homeSeed = () => merge(first(), moreHome());
export const neighbours = () => others;
export const tmpSeed = () => tmp;

const app = id => ({ app: id });
export const systemSeed = () => merge({
  Applications: {
    'Files.app': app('files'), 'Paddle.app': app('paddle'), 'Arcade.app': app('arcade'), 'The Deep End.app': app('deepend'),
    'Dabble.app': app('dabble'), 'Ditty.app': app('ditty'), 'Scribble.app': app('scribble'),
    'Terminal.app': app('terminal'), 'Settings.app': app('settings'),
    Games: { 'Skim.app': app('skim'), 'Moths.app': app('moths'), 'Meniscus.app': app('meniscus'), 'Lilypads.app': app('lilypads'), 'Tidewater.app': app('tidewater') },
  },
  System: {
    'version.txt': 'rdergOS 1.0 (Lagoon)\nbuilt 23 November 2026\n',
    'Please do not touch.txt': 'This folder keeps the machine running. It is read-only because I know what people are like.\n',
    ...systemFiles(),
  },
}, { System: system, Applications: applications });
