// A game made of nothing but folders. Opening one is walking.
import { at } from './leaf.js';
const T = '2026-07-26 15:30', LOOK = 'Look around.txt';
const room = (text, ways = {}) => ({ [LOOK]: at(T, text), ...ways });
const end = (n, name, text) => ({ [`Ending ${n}, ${name}.txt`]: at(T, `${text}\n\n        ENDING ${n} OF 7: ${name.toUpperCase()}\n`) });

const deeper = room(`You wait.

Drip.

It's a very even drip. It has clearly been doing this for a long time and takes some pride in it.
`, { 'Wait a bit longer': room(`Drip.

You start to count between them. Four. Four. Four. Four.

Three.

Was that three?
`, { 'Wait a bit longer than that': room(`Four. Four. Four.

You've stopped thinking about whatever you were thinking about when you came in. It's quite nice in here, isn't it?
`, { 'All right, once more': end(3, 'Patient', `The drip stops.

You look up. The cave seems to look down. Neither of you says anything.

Then, a long way off, somebody turns a tap back on, and it carries on as if nothing happened. You're the only person who will ever know.`) }) }) });

const stones = room(`There are five flat stones across the water. They're a comfortable step apart, as if somebody thought about it.

There is a duck asleep on the third one.
`, {
  'Step over the duck': end(2, 'Damp', `You're very careful. You lift one foot. You hold your breath. You're nearly over.

The duck says "quack", quite quietly, without waking up.

You go in up to the knees. The water is colder than you'd think, and the duck is smaller than you'd think, and neither of them will discuss it.`),
  'Say excuse me': room(`"Excuse me," you say.

The duck opens one eye. It looks at you, and then at the stone, and then it shuffles over by exactly the width of one foot.

Nobody has ever asked before.
`, { 'Thank the duck and go across': { ...end(1, 'Polite', `On the far side there's a small shelf in the rock. On the shelf there's a pebble. It's smooth and grey, with a white line all the way round it, and it has been waiting for somebody with manners.

It's in here with you. You can keep it. Copy it to your Pictures.`), 'PEBBLE': null } }),
  'Go round by the edge': end(4, 'Sensible', `There's a path round the edge. It's dry and wide, and it has a handrail.

You're on the other side in ten seconds. Behind you, the duck sleeps on. You feel that you've missed something, but your socks are perfect.`),
});

const machine = room(`It's a vending machine.

It's humming, and it's the only light down here. Somebody carried it all this way and found somewhere to plug it in, and you decide not to ask where.

  A1   crisps
  A2   crisps (sold out)
  B1   a smaller vending machine
  B2   soup

There's a coin already in the slot.
`, {
  'Press B1': room(`It takes a while. There's a lot of clunking.

A smaller vending machine drops into the tray. It's lit up. It has a coin in the slot.

  A1   crisp
  B1   a smaller vending machine
`, { 'Press B1 again': room(`Clunk.

This one would fit in your hand.

  B1   a smaller vending machine
`, { 'Press B1 one more time': end(5, 'Tiny', `Tick.

It's about as big as a sugar cube, and when you hold it to your ear, it's humming. You put it in your pocket.

You'll find it again in March, in a different coat, still on.`) }) }),
  'Press B2': end(6, 'Warm', `It's tomato. It's in a real bowl, with a spoon, and it's exactly the right temperature.

You sit down with your back against the machine and eat all of it. When you've finished, there's a noise behind you, and a bread roll drops into the tray.`),
});

const staff = room(`It's a small room with a kettle, four mugs, and a rota on the wall.

  MON   drip
  TUE   drip, echo
  WED   echo
  THU   being dark
  FRI   drip
  SAT   duck
  SUN   closed (nobody has ever noticed)

Tuesday has no name next to it.
`, {
  'Put the kettle on': room(`While it boils, the others come in. There's one who does the drip, one who does the echo, and a very quiet one who does the dark.

"Are you the new Tuesday?" says the echo. "Tuesday?"
`, {
    'Say yes': end(7, 'Employed', `They give you a badge, a mug and a small hammer. Nobody tells you what the hammer is for, and by the time you've been here long enough to ask, it's too embarrassing.

You turn out to be very good at Tuesdays.`),
    'Say no, sorry, just visiting': room(`"Oh, that's all right," says the drip. "Stay for the tea."

It's good tea. Afterwards they show you a short cut to the way out, behind the coats. It has been there all along.

(You can go back now, and try another way. They'll keep the mug for you.)
`),
  }),
});

const inside = room(`It's cool in here, and darker than you expected, but not unfriendly. The cave has the air of a place that has been tidied for visitors.

On your left, something is dripping.
Ahead, there's a faint light.
On your right, there's a door. It says STAFF.
`, {
  'Left, to the dripping': room(`You're at the edge of an underground lake. It's as flat as a plate.

Every four seconds, one drop falls from the roof into the middle of it.
`, { 'Cross on the stones': stones, 'Stop and listen': deeper }),
  'Straight on, to the light': machine,
  'Right, through the door': staff,
});

export const cave = {
  'Read this first.txt': at(T, `A cave

This is a game. There's no program in it. I made it out of folders on a wet Sunday to see if it could be done.

Every folder is a place, and opening a folder is walking into it. When you get somewhere, read "Look around". The other folders are the things you can do next. To go back, go back.

There are seven endings. None of them is the wrong one.

It works in Files, and it works in Terminal with "cd", "ls" and "cat". If you're only here for the map, type "tree", but I'll be a little hurt.

rderg
`),
  'Go in': inside,
};
export const withPebble = pic => { const far = inside['Left, to the dripping']['Cross on the stones']['Say excuse me']['Thank the duck and go across']; delete far.PEBBLE; far['A very good pebble.png'] = at(T, pic); return cave; };
