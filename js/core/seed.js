// What is on the disk the first time the machine starts.

const README = `Hello, and welcome to rdergOS.

This machine is yours to poke at. Nothing here can break your real computer, and whatever you change is still here when you come back.

A few places to start:

  - Right-click the desktop (or hold your finger on it) for a menu.
  - Settings has a second look called Frost, seven wallpapers, and a Dock that will sit on any side of the screen.
  - Files you make in Scribble show up in Terminal, and the other way round.
  - Threw the wrong thing away? Open the Trash and put it back.

If you get stuck in Terminal, type "help".

rderg
`;

const HISTORY = `rdergOS, a short history

I started this in January 2001 because my computer was slow and I thought I could do better. I couldn't, but by then I had a mouse pointer moving on the screen and there was no way I was stopping.

Every version is named after water, and each one had to be bigger than the last.

  0.1  Drip      March 2001. A pointer and one window.
                 You could not close the window.
  0.3  Puddle    May 2001. You could close the window.
  0.6  Pond      August 2001. Files, folders, and the Dock.
  1.0  Lagoon    November 2001. The one you are using.

Eleven people have a copy. I posted the discs myself.

Frost was meant to be the look for the version after this. It is finished enough that I left it in Settings.
`;

export const homeSeed = () => ({
  Desktop: { 'Read me first.txt': README },
  Documents: {
    'A short history.txt': HISTORY,
    'Shopping.txt': `milk
bread
blank CDs (50)
the good pens
a longer phone cable
more blank CDs
`,
    'Things to fix.txt': `[x] windows can't be closed
[x] Trash deletes things instantly, no warning, sorry Tobias
[x] clock runs backwards on Sundays
[ ] fan is loud
[ ] fan is still loud
[ ] ask someone what a semaphore is
[x] Dock only works at the bottom
`,
    Letters: {
      'To Tobias.txt': `Hi Tobias,

Disc is in the envelope. Hold the C key when it starts up.

I fixed the Trash. It asks first now, and it keeps things until you empty it. I really am sorry about your essay.

If the screen goes black after a while that is the screen saver and not a crash. Move the mouse.

rderg
`,
    },
  },
  Pictures: {},
  Music: {},
  '.Trash': {},
  '.profile': `# read when Terminal starts
# try: theme frost
`,
});

const app = id => ({ app: id });
export const systemSeed = () => ({
  Applications: {
    'Files.app': app('files'), 'Scribble.app': app('scribble'),
    'Terminal.app': app('terminal'), 'Settings.app': app('settings'),
  },
  System: {
    'version.txt': 'rdergOS 1.0 (Lagoon)\nbuilt 23 November 2001\n',
    'Please do not touch.txt': 'This folder keeps the machine running. It is read-only because I know what people are like.\n',
  },
});
