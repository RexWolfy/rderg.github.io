// Everybody else who uses the computer. The guest can look in but can't change anything.
import { at } from './leaf.js';
const DIARY = {
  '01 January.txt': at('2026-01-31 23:20', `The computer has done another update. It's slower again, and it has moved the button. I said, out loud, to nobody, "I could make one of these."

That was three weeks ago. I've read four books about it. I don't think that I could make one of these.
`),
  '02 February.txt': at('2026-02-27 22:05', `There's a dot on the screen. When I move the mouse, the dot moves.

I made it go in a circle for about an hour. Then I showed Mum. She said, "Is that all it does?" and I said yes, and she said, "Well, it does it very nicely."
`),
  '03 March.txt': at('2026-03-29 23:58', `Version 0.1. I've called it Drip.

It has a window! It's a very good window, except that you can't close it. I've had it open since the ninth. I work around it.
`),
  '05 May.txt': at('2026-05-31 21:40', `You can close the window.

I also made a bin, and it's the worst thing I've ever done. I don't want to write about it. I've written to Tobias instead.
`),
  '06 June.txt': at('2026-06-28 20:10', `I didn't do anything to the computer this month. I sat by the lake. I wrote three chapters about a duck.

I did think about the bin, though. How deep it was.
`),
  '08 August.txt': at('2026-08-30 23:02', `Files! Folders! Folders in folders! I made a cave out of them, just because I could.

The Dock is in as well. It's only at the bottom. I can't think why anybody would want it anywhere else.
`),
  '09 September.txt': at('2026-09-27 21:15', `Everybody wants the Dock somewhere else.

The clock was running backwards on Sundays. I'd got quite used to it. I found the reason and fixed it, and then it was Monday straight away, which felt like my own fault.
`),
  '10 October.txt': at('2026-10-31 23:59', `Glass.

It was supposed to take one evening. You think glass is nothing, but it's a colour, a blur, a bright edge, a soft edge, a shadow, and then whatever's behind it, bent. I went round the house looking at glasses of water. I held one up to the lamp for so long that Mum asked if I was all right.

It's done. You can hardly see it. That's how you know.
`),
  '11 November.txt': at('2026-11-23 21:30', `1.0. Lagoon. It's a real one now.

I set it up for Mum, for Grandad, for everybody. Eleven people. I counted twice. Mum's rung four times and it's only been a day.

I'm very happy. The fan's a bit loud.
`),
};
const rderg = {
  'Come in.txt': at('2026-11-23 22:00', `This is my folder. You can read everything in it, but you can't change it. That isn't because I don't trust you. It's because I once let Tobias in.

  Diary      how it went
  Workshop   bits of the machine, with the covers off
  Wall       things I look at when I'm stuck
`),
  Diary: DIARY,
  Workshop: {
    'clock.js': at('2026-09-20 17:03', `// Why the clock ran backwards on Sundays.

function direction(day) {
  // I wrote: return day ? 1 : -1;
  // I meant "if there is a day". Sunday is day number 0.
  // The computer thought there was no such thing as Sunday, and panicked.
  return 1;
}
`),
    'bin.js': at('2026-08-09 22:47', `// Version one. I keep it here to stay humble.
//
//   function bin(thing) { delete thing; }
//
// Version two.

function bin(thing) {
  if (!sure()) return;     // ask
  thing.cameFrom = where;  // remember
  floor.push(thing);       // there is a floor now
}
`),
    'glass.css': at('2026-10-30 02:20', `/* Attempt 41 */

.glass {
  background: hardly;
  border: only if you look;
  blur: like breath on a window;
  shadow: yes, but don't tell anybody;
}

/* Attempt 42 works, but this one is truer. */
`),
    'eleven.txt': at('2026-11-23 21:12', `Who has it, and what they said

  Mum           "Where's the arrow?"
  Tobias        "is the bin safe"
  Grandad       "Can it go on the right?"
  Maureen       "It's quicker than the train."
  Imelda        "You feel expected."
  Pat           "Lovely. Is it sunny there?"
  Rowan         "It has a surface."
  G. Lacey      "Whose is it?"
  Prof. Stuhl   "It may stay."
  the guest     hasn't said yet
  me            "It works!"
`),
  },
  Wall: {
    'Mum said.txt': at('2026-02-27 22:09', '"Well, it does it very nicely."\n'),
    'Rules for making things.txt': at('2026-04-02 20:30', `1. Make it work.
2. Show somebody.
3. Watch their face, not their words.
4. Fix the bit where they frowned.
5. Tea.
`),
    'Do not ship on a Friday.txt': at('2026-11-20 18:55', 'Do not ship on a Friday.\n\n(Shipped on a Monday. Rang on a Tuesday.)\n'),
  },
};
const tobias = {
  'KEEP OUT.txt': at('2026-11-24 16:05', `KEEP OUT

unless you are me, rderg, mum, or want to see hamster facts
`),
  'Hamster facts.txt': at('2026-11-26 16:20', `HAMSTER FACTS by Tobias

1. a hamster can put its whole dinner in its face and carry it to another room
2. they are awake at night like me
3. Disk 2 can run 5 miles in one night. he does not get anywhere
4. if you shine a light on them they are annoyed
5. Disk 2 is not a real disk, he is named after one
6. there is no Disk 3. YET
`),
  'Reasons for Disk 3.txt': at('2026-12-13 10:15', `reasons I should have a second hamster (for mum)

- I would call him Disk 3 and it would be funny
- Disk 2 is lonely (they told me hamsters like being alone. maybe he is lonely and LIKES it)
- I have kept one alive for ages
- Christmas
- I would do the washing up for ??? weeks

mum's answer: "Very good Tobias. No."
`),
  School: {
    'My weekend.txt': at('2026-11-16 17:00', `My Weekend, by Tobias

On Saturday I went to the Lake Society. I am not allowed to vote but I did it anyway. A man did yoga. The heron looked at him and I SAW IT LOOK.

On Sunday nothing happened, which was good because I was tired from the heron.

Teacher: Lovely, Tobias, and it has a middle this time! 8/10
`),
    'Spellings.txt': at('2026-12-01 16:45', `necessary
one collar two sleeves (that is how you remember it)

rhythm
Rhythm Has Your Two Hips Moving

separate
there is A RAT in it

weird
is weird

heron
easy
`),
    'Volcano.txt': at('2026-12-08 17:10', `my volcano for science

you need: vinegar, baking soda, washing up liquid, a bottle, a mountain (paper)

do it OUTSIDE

(I did not do it outside)

mum: "outside, Tobias"
`),
  },
  'My records.txt': at('2026-12-06 15:00', `thumb thing: 61
seeds Disk 2 can hold: 14 (I counted them going in)
longest I have looked at a heron: 11 minutes. I blinked first
worlds biggest soup: 3 bowls
times I have asked if the bin is safe: 9
`),
};
export const others = {
  rderg, tobias,
  mum: { 'how do i save this.txt': at('2026-11-24 18:00', `hello

is this on

i want to save this but i dont know wh
`), 'shopping.txt': at('2026-12-09 18:05', `bread
tea
something for tea
seed for that hamster
bigger coat for Tobias
torch
`) },
  grandad: { 'Trains today.txt': at('2026-12-15 12:30', `11.12   left at 11.17. Two coaches? No. One coach, and a lorry behind the hedge.
12.48   left at 12.51. The driver waved. I waved.
14.24   ON TIME. Made a note of it. Told the woman next to me. She wasn't as pleased as I'd hoped.
16.00   I'd gone home by then. I heard it, though.
`), 'The computer.txt': at('2026-11-23 19:40', `It's a good one, this. The buttons are on the right, where I like them. I haven't touched anything since, in case it moves.
`) },
  maureen: { 'Umbrellas.txt': at('2026-12-19 16:50', `Item                 Number
Umbrella, black          62
Umbrella, not black       1

I'm keeping the yellow one. Nobody has asked for it. It's been on the hook since spring, and it cheers up the office.
`), 'Things people have called the 11.12.txt': at('2026-12-03 14:12', `The 11.17
The 11.20
"That"
Your train
My train (Grandad)
A disgrace
Restful
`), 'Kettle.txt': at('2026-12-18 09:05', `Lime scale: some
Lid: stiff
Still the most reliable thing in the station.
`) },
  imelda: { 'My path.txt': at('2026-10-24 11:00', `Topped up the shingle this morning. Two bags. It sounded a bit hollow by the gate, and now it says hello again.

The postman walked up it twice. He said he'd forgotten something. He hadn't.
`) },
  pat: { 'Postcard.txt': at('2026-11-11 13:00', `Hello all!

Still sunny. I've bought a shelf, and there's a brick under it, so that's home sorted.

How's the lake? Has it moved?

Pat
`) },
  rowan: { 'First lines.txt': at('2026-11-29 10:45', `There is a stone in all of us.
Nobody thanks a kerb.
I came to pebbledash late.
Slate remembers.
It was the best of drives, it was the worst of drives.
"Is that a new patio," she said, and it was not a question.
`) },
  lacey: { 'Who.txt': at('2026-12-02 09:09', `Is this my file, or did somebody leave it here for me to find?

If it's mine, why don't I remember it? If it isn't, how did they get my handwriting?

Later: it's typed.
`) },
  stuhl: { 'on sitting at a computer.txt': at('2026-11-10 10:00', `feet: on the floor. they have waited all day for this.
back: against the back. that is what it is for.
screen: at the height of your eyes. do not bow to it.
hands: loose, as if holding two small birds.
every half hour: stand up, so that you can sit down again.

sit well.
`) },
};
