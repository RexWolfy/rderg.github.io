// The rest of /System, /Applications and /tmp.
import { at } from './leaf.js';
const M = '2026-11-22 10:00';
export const system = {
  Manual: {
    '1 Windows.txt': at(M, `Windows

Drag one by the bar at the top. Pull an edge to change its size.

Let go of it at the left or right edge of the screen and it fills that half. Let go at the top and it fills the lot. Drag it away again to get the old size back.

  Alt M    put it in the Dock
  Alt W    close it
  Alt D    put them all away and look at the desktop
  Alt \`    go to the next one

If you can see a window through a window, that's on purpose.
`),
    '2 Files.txt': at(M, `Files

Double-click to open. Right-click for everything else, or hold your finger on it.

Things you delete go to the Trash. They stay there until you empty it, and you can put them back where they came from. I can't say this often enough.

Names that start with a dot are hidden. View, Show Hidden Files shows them.

Folders with a lock on them in spirit, such as this one, can be read but not changed.
`),
    '3 The Dock.txt': at(M, `The Dock

It sits at the bottom, and it'll sit on any side you like. Right-click it, or go to Settings, Dock.

The icons get bigger as you come near. If you'd rather they didn't, there's a slider called Magnify, and it goes all the way down to Off.

A dot under an icon means that it's running. A small picture on the right is a window you put away.
`),
    '4 Terminal.txt': at(M, `Terminal

Type a word, press Enter, and see what happens. It can't break anything that isn't yours.

  help             everything it knows
  help ls          one thing it knows
  ls, cd, cat      look, go, read
  open <file>      open it in its app
  run <file>       do every line in a file
  rdrg             talk to somebody
  Tab              finish the word for me
  Up               what did I just say?

Put a | between two commands to hand the answer of the first to the second:

  fortune | duck
`),
    '5 Pictures and tunes.txt': at(M, `Pictures and tunes

Dabble paints. Ditty plays. Both save files that you can move, copy and throw away like any others.

A picture can be your wallpaper: File, Use as Wallpaper.

A tune is only text. Each note says when and how high:

  A tune 0:4:2 3:5

That's bar A, the tune part. A note at step 0, on row 4, two steps long. Then one at step 3, on row 5. There are 16 steps in a bar, and both steps and rows are counted from 0.
`),
    '6 When it goes wrong.txt': at(M, `When it goes wrong

1. Has it gone wrong, or has it gone dark? If it's dark, move the mouse. That's the screen saver.
2. Reload the page. Your files stay where they are.
3. Have a glass of water.
4. Still wrong? Settings, Storage can put everything back to how it was on the first day. It throws away your files too, so it asks first.

Your files live in this browser, on this computer. Another browser has its own rdergOS with its own files. Nothing you make is sent anywhere.
`),
  },
  Drivers: {
    'mouse.driver': at('2026-02-27 21:50', 'if it moves left, go left\nif it moves right, go right\nif it stops, stop\nif it squeaks, that is the other kind\n'),
    'glass.driver': at('2026-10-31 23:50', 'look at what is behind\nbend it a bit\nsay nothing\n'),
    'duck.driver': at('2026-07-05 16:22', 'quack = true\nfloat = true\nopinion = strong\n\n# Do not remove. I took this out once and the Trash stopped working. I don\'t know why. I have put it back.\n'),
    'printer.driver': at('2026-09-02 19:31', '# There is no printer.\n# It still says it\'s out of cyan.\n'),
  },
  Errors: {
    'Messages I decided against.txt': at('2026-08-18 20:40', `Error messages I wrote and then thought better of

  Something happened.
  Something else happened.
  Well, well, well.
  Error 7. (There are no errors 1 to 6.)
  The file is fine. How are you?
  I told you.
  Are you sure? Are you really sure? What does your mother think?
  This can't be undone, a bit like that haircut.
  No.

The one I kept is "That file is gone". It's sad, but it's true, and it's short.
`),
  },
  Logs: {
    'start.log': at('2026-11-23 21:04', `21:04:00  hello
21:04:01  found the disk. It was where I left it
21:04:01  found the mouse
21:04:02  filling the lagoon
21:04:03  the lagoon is full
21:04:03  putting your things back
21:04:03  you don't have any things yet. Putting nothing back, neatly
21:04:04  ready
`),
    'mouse.log': at('2026-11-23 21:06', 'left\nleft\nup\nleft\nclick\nright\nright\ndown\nclick\nclick\nclick\nclick\nclick\n# Mum was trying the big red button. It isn\'t a button. It\'s a picture of one.\n'),
  },
  Fonts: {
    'Read me.txt': at(M, `Fonts

  Open Sans         for everything
  JetBrains Mono    for Terminal, and for anybody who wants to look busy

Both are free, and made by people who care about the letter g more than you'd think possible.

Tobias asked for "the bubbly one". The websites can have the bubbly one. The computer can't.
`),
  },
  'Licence.txt': at(M, `The licence

You may use this computer.

You may use it in the bath, but it's your bath and your computer.

You may not keep snakes in it. This came up.

If it breaks, you get to keep both halves. If it works, please tell me, because I like to know.

You have now read the licence. You're the first. Have a biscuit.
`),
};
export const applications = {
  'Nearly finished': {
    'About these.txt': at('2026-11-21 18:00', "Apps that didn't make it into Lagoon. They don't open, because there isn't anything to open. These are my notes.\n"),
    'Aquarium.txt': at('2026-11-21 18:10', 'Fish that swim about in a window.\n\nProblem: Tobias wants to put Disk 2 in it.\nProblem: where do they go when you close the window?\n'),
    'Calendar.txt': at('2026-09-12 21:00', "It has every day in it, but not in the right order yet.\n\nFixed: February.\nNot fixed: the rest of February.\n"),
    'Spreadsheet.txt': at('2026-10-06 22:10', '     A          B\n1    apples     3\n2    pears      4\n3    total      fruit\n\nIt isn\'t wrong.\n'),
    'Video calls.txt': at('2026-11-02 20:00', "It works, but only with yourself. Turns out that's a mirror.\n\nShip it as Mirror?\n"),
    'Post office.txt': at('2026-11-21 18:20', 'Letters between people on the Pond. They would arrive the next day, like letters.\n\nMaureen has offered to do the stamps. She has asked about the kettle.\n'),
  },
};
export const tmp = {
  'crumbs.tmp': at('2026-11-23 21:04', 'These get swept up. Don\'t keep anything in here that you\'d miss.\n'),
  'half a thought.tmp': at('2026-11-23 21:05', 'what if the Dock had a\n'),
};
