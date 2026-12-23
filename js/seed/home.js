// What rderg left in the guest's Documents and on the Desktop.
import { at } from './leaf.js';

const PASSWORDS = `Password hints

I know you aren't supposed to write them down, so I have written down hints instead.

  computer      the usual
  other one     the usual, but with a capital
  the Pond      the name of the duck
  bank          not the usual!!
  bank (new)    what I said when I forgot the last one
  wifi          it's on the bottom of the box. The box is behind the sofa. The sofa is heavy.
  this list     doesn't have one. I see the problem.
`;

const WHERE = `Where I put things

Every time I lose something and find it again, I write down where it was. It is always the last place I look, because then I stop looking.

  scissors          in the drawer with the scissors in
  other scissors    holding the back door open
  passport          filed under "important", which I had filed under "misc"
  phone             in my hand
  the good pens     Tobias
  charging cable    too short to be lost. It never got far.
  glasses           inside the fridge, folded, next to the milk
  the milk          not next to the glasses
  spare key         see "Spare key.txt"
  this list         took me a while, today
`;

const CALLS = `Support calls

Eleven people use rdergOS, and all of them have my number.

  3 Nov   Mum. The arrow has gone. It hadn't gone, it was on the other side.
  4 Nov   Mum. The arrow is back. She wanted me to know.
  6 Nov   Grandad. Can the Dock go on the right, because he sits on the left? Yes, it can now. That took all weekend.
  9 Nov   Prof. Stuhl. Says the windows "lounge". I have made them sit up a bit.
 11 Nov   Pat. No fault to report. Just rang to say it's sunny there.
 12 Nov   Tobias. Is the bin safe now? Yes. Is it REALLY safe? Yes. Can I test it? Yes. (Forty minutes.)
 15 Nov   Maureen. Would like the clock to show when the train will really come. I said a computer can't know that. She said neither can she.
 18 Nov   Imelda. Wants a softer click. Something like walking up to a nice house.
 20 Nov   Rowan. Asked if I'd call the wallpaper "a surface". I said it's a wallpaper.
 21 Nov   G. Lacey. Is this my computer or am I using somebody else's? Good question. We went through it together.
 24 Nov   Mum. The arrow.
`;

const IDEAS = `Ideas for apps

  A clock that is honest about how long you've been sitting there.
  A calculator that says "are you sure?" when it's about money.
  A calendar with only the good days in.
  Notes, but they come back at you a year later when you've forgotten.
  Something with ducks. (Everything has ducks. Something without ducks?)
  An alarm that starts quietly, like somebody making tea in another room.
  A map of where I've been in the house today.
  An app that opens the other apps. (That's the Dock. I have invented the Dock again.)
  Weather, but for the weather that you'd like.   <-- somebody on the Pond has done the inside of the house. Annoying. Very good.
`;

const DUCKS = `Good names for a duck

Kept up to date, in case one ever needs naming at short notice.

  Gerald
  Mrs Bread
  Admiral Puddle
  Susan
  The Other Susan
  Bill (too obvious?)
  Bill (it's fine)
  Quackers       crossed out. Undignified.
  Philippa
  Duck           classic. Never goes out of fashion.
  Professor Wade
  Kevin

I've met the one by the bench. It's a Kevin.
`;

const SEMAPHORE = `What is a semaphore

I asked somebody. I asked four people.

Grandad says it's an arm on a pole that tells a train whether it can go.

Maureen says it's a man with two flags, and that he's retired.

Tobias says it's when you send letters with your arms, and showed me. It said HAMSTER, or possibly HALT.

A book says it's a number that a program counts down when it goes in and counts up when it comes out, so that not everybody is in the room at once.

So it's a way of saying "not yet" without shouting. I've left it on the list anyway. I don't think I have finished asking.
`;

const SPARE = `The spare key is not under the pot. Everybody looks under the pot.

It's under the pot next to the pot.
`;
const BOILER = `The boiler

It has three moods.

  Humming       Good. Leave it.
  Ticking       It's thinking. Leave it.
  Quiet         Go and stand near it and say something nice. If that doesn't work, press the small button and hold it for five seconds. Not the big button. The big button is only for show.

The man who came in October says it has "another winter in it". I said, only the one? He looked at the boiler for a long time.
`;
const METER = `Meter readings

  Jan    04112
  Feb    04398
  Mar    04671   started building the computer
  Apr    05290
  May    05944
  Jun    06601   nice evenings. Should have been outside.
  Jul    07255
  Aug    07913
  Sep    08570
  Oct    09984   the glass
  Nov    10702   it's gone round to five figures and I'm a bit proud
`;
const NEIGHBOUR = `Names of the wifi round here, best first

  Pretty Fly for a Wifi        number 4. Old joke, still good.
  Not Yours                    number 6
  Also Not Yours               number 6, upstairs
  Get Off My LAN               number 9
  DO NOT USE - PAT             Pat moved out in 2019
  Shed                         nobody here has a shed
  heron                        ??
`;

const TOBIAS1 = `Dear rderg

thank you for the USB stick. I put it in BEFORE like you said and it worked.

the windows are see through now which is good but I keep seeing the window behind and clicking on that one. can you make it so I am not doing that

Disk 2 is fine. he says hello. he didnt really, he is a hamster

from Tobias

PS the essay is still gone I checked again
`;
const TOBIAS2 = `Dear rderg

its ok about the essay

mum said I should say that so I am but also it is a bit true

can the bin have a lid

from Tobias
`;
const MAUREEN = `LOWER WICKLING RAILWAY
Enquiries

Dear Sir or Madam,

Thank you for your letter about your umbrella. I am pleased to say that we have found it. We have also found sixty-two that aren't it.

You describe yours as "black, with a handle". Could you be more exact? I've enclosed a form. Please also say when you last felt that you owned it.

If you can come on a Thursday, I'll put the kettle on. It would be a kindness if you took two.

Yours faithfully,
Maureen
Enquiries (and Lost Property) (and the kettle)
`;
const COUNCIL = `To the Council, about the bench

Dear Council,

I'm writing about the bench by the lake. There's nothing wrong with it. I noticed that you only ever get letters about things that are wrong, so I thought that somebody should tell you.

It's a good height, it dries quickly, and it faces the right way. The duck likes it too.

No reply needed.

rderg
`;
const COUNCIL2 = `From the Council, about the bench

Dear rderg,

Thank you for your letter about the bench. We weren't sure which department it should go to, so it has been to all of them. It's now on the wall in the canteen.

We have looked in our records, and it's the first one.

With kind regards,
The Council

PS. We've put you down for another bench. Where would you like it?
`;
const FAN1 = `To the people who make the fan

Dear Fans,

(Sorry. I've wanted to write that for weeks.)

Your fan is very good at being a fan. It's also very loud. I've changed it once, and the new one is loud too, so I don't think it's your fault. I just wondered if you had any advice.

Yours, slightly raised so you can hear me,
rderg
`;
const FAN2 = `From the people who make the fan

Dear customer,

We tested one of ours for a week to be sure, and it was as quiet as a sock. Our engineer says that a fan only does what it's asked to do.

Have you tried asking who's asking?

Best wishes,
Fans
`;

const PANCAKES = `Emergency pancakes

For when it's nine at night and there is nothing in. This one really works. You don't need scales, only a mug.

  1 mug of plain flour
  1 mug of milk
  1 egg
  a pinch of salt
  butter, for the pan

1. Whisk everything except the butter until there aren't any lumps. A few lumps are fine. I'm not your mum.
2. Leave it for ten minutes. This is the hard part.
3. Get a pan hot and melt a little butter in it. Pour in just enough to cover the bottom, and tilt it round.
4. When the edges lift, turn it over. Toss it if somebody's watching.
5. The first one is always terrible. Eat it standing up. It doesn't count.

Lemon and sugar. I won't be answering questions on this.
`;
const SOUP = `Tobias's soup

Tobias's favourite. Serves four, or one Tobias.

  1 onion, 2 carrots, 2 cloves of garlic
  2 tins of tomatoes
  1 tin of water (use the same tin, it saves washing up a jug)
  a stock cube, a splash of oil, half a teaspoon of sugar

1. Chop the onion and the carrots small. Cook them in the oil, gently, with the lid on, for ten minutes, until they're soft.
2. Add the garlic and stir for a minute.
3. Add the tomatoes, the water, the stock cube and the sugar. Let it bubble quietly for twenty minutes.
4. Blend it until it's smooth. Let it cool a bit first, and hold the lid down with a tea towel. Ask me how I know.
5. Salt, pepper, toast.

Notes from Tobias: "more toast"
`;
const FLAPJACK = `Flapjacks for the Lake Society

  250 g oats
  125 g butter
  125 g light brown sugar
  3 big spoons of golden syrup

1. Heat the oven to 180 degrees, or 160 if it has a fan. (This fan is allowed to be loud.)
2. Melt the butter, sugar and syrup together in a big pan. Don't let it boil.
3. Stir in the oats.
4. Press it into a lined tin, about 20 cm square, and bake it for 20 to 25 minutes, until the edges are golden. The middle will look too soft. Trust it.
5. Mark it into squares while it's warm, and leave it in the tin until it's cold.

Makes 16. Take 12 and say it makes 12.
`;
const TOAST = `Toast, advanced

Beginners: bread, toaster, butter.

Advanced: butter the bread first and do it in a frying pan, on a medium heat, with a plate on top. Three minutes a side. It's crisp all the way to the edge, and you'll never tell anybody how easy it was.

Expert: do that, and then eat it.
`;

const RULES = `The Lower Wickling Lake Society
Rules

1. The lake is for everybody.
2. The bench is for everybody in turn.
3. Members don't have to like the heron. The heron has been told the same about members.
4. Bread is bad for ducks. Peas are good for ducks. Members who bring bread should eat it themselves, and be seen to enjoy it.
5. Any stone you throw in belongs to the lake.
6. Any boot you pull out belongs to you.
7. Meetings end when it rains, or when the flapjacks do.
8. There is no rule 8. We ran out of flapjacks.
`;
const SEPT = `Lake Society, minutes for September

Here: rderg, Imelda, Grandad, G. Lacey, Tobias (no vote, too young, voted anyway)
Sorry not to be here: Pat (sunbathing)

1. The boot
   Somebody has found a boot. It's a left one. Everybody looked at Grandad. Grandad lifted both feet.

2. The duck census
   It's time to count the ducks. rderg offered to write a program. Imelda offered to look at the lake. We went with Imelda.

3. The heron
   It has been standing in the same place since the last meeting. Is it all right? Agreed to wave.

4. Any other business
   We waved. It didn't.
`;
const OCT = `Lake Society, minutes for October

Here: Imelda, Grandad, Maureen, Tobias
Sorry not to be here: rderg (glass)

1. The boot
   Still a boot.

2. The duck census
   Imelda counted 23. Tobias counted 31. Grandad counted 23 as well, but they were trains. See "Duck census.txt".

3. The heron
   Maureen says it isn't the same one. It's three herons, doing shifts. Long silence.

4. Sixty-three umbrellas
   Maureen asked if anybody wants an umbrella. Everybody has one. That's how this started.

5. Any other business
   It rained. Meeting closed under rule 7, with umbrellas.
`;
const NOV = `Lake Society, minutes for November

Here: all of us, plus a man who thought this was yoga

1. The boot
   We've planted something in it.

2. The heron(s)
   Tobias has drawn all three. They're the same drawing. Accepted as evidence.

3. The new bench
   The Council have offered us another bench and nobody knows why. rderg went a bit red. Agreed: put it opposite the first one, so the benches have something to look at.

4. Yoga
   The man stayed. He's very good at standing on one leg. The heron watched him the whole time. It's the first thing it has ever looked at.

5. Any other business
   He's coming again in December. So is the heron.
`;
const CENSUS = `Duck census

who counted    ducks   notes
Imelda            23   did it properly, with a pencil
Tobias            31   counted some twice "because they were good"
Grandad           23   trains
Maureen            1   says that she only had time for one, but that they had a nice talk
Pat                0   was in another country
rderg             24   Imelda's 23, and Kevin, who was behind the bench
G. Lacey           ?   "Which of us is counting?"

Agreed total: 24, and we'll do it again in spring.
`;

const CH1 = `THE DUCK DETECTIVE
Chapter 1: Bread

It was raining on the pond, which made no difference to anybody.

Inspector Philippa Wade stood on the bank and looked at the crime scene. There was a crust. There was half a crust. There was a trail of crumbs that led to the reeds and then thought better of it.

"Talk to me," she said.

"Somebody's been eating bread, ma'am," said Constable Puddle, who was very small and still mostly yellow. "Wholemeal."

"In this weather?" Wade turned the crust over with one foot. It was dry underneath. Dry. On a pond. "This wasn't dropped, Constable. This was placed."

A long way off, on one leg, something grey was watching them.

"Get me the heron," said Wade.
`;
const CH2 = `THE DUCK DETECTIVE
Chapter 2: The Heron Says Nothing

The heron said nothing.

"We can do this all night," said Wade.

The heron could clearly do it for longer than that.

"You were seen at the reeds at six. You were seen at the reeds at seven. In fact, nobody has ever seen you anywhere else. Would you call that normal?"

The heron looked at a point slightly above her head.

"Ma'am," whispered Constable Puddle. "I don't think it's him. Look at his feet."

Wade looked. One foot was in the water. The other was tucked up, dry and warm, and between its toes was a corner of brown paper with a word printed on it.

BAKER.

"Oh," said Wade softly. "Oh, you clever bird. You aren't the thief. You've been trying to tell us the whole time."

The heron blinked, once. For a heron, it was practically an opera.
`;
const CH3 = `THE DUCK DETECTIVE
Chapter 3: Peas

They were waiting for him at the bench.

He came along the path at half past four with a paper bag under his arm, whistling. He sat down. He opened the bag. He was just a man with too much bread, and nobody to give it to.

"Is this him, ma'am?" said Puddle.

Wade watched him for a while. She thought about the crust, and how carefully it had been put down, on the one dry stone.

"No crime here, Constable," she said. "Only a menu."

The next morning there was a small sign on the bench, in very bad handwriting, as if it had been done with a foot. It said PEAS PLEASE.

He's been coming every day since. The heron has put on weight.

                                        THE END

(Tobias says there should be a car chase. I've explained about ducks and cars.)
`;

const PRACTICE = `Practice for Terminal

There are five files in here that make no sense until you do something to them. Each one needs a single command. If you want to know what a command does, type "help" and its name.

  Backwards.txt     needs turning round
  Shredded.txt      has all its lines, but in the wrong order. They're numbered.
  Haystack.txt      has a needle in it
  Twice.txt         I had hiccups
  Ducks.txt         how many ducks are there? Don't count them yourself. (This one needs two commands and a |)

To get here, type:

  cd "Documents/Terminal practice"

The answers are in Answers.txt, but I've written them backwards so that you can't read them by accident. If you have done the first one, you'll manage.

This is only for fun. Nothing is hidden behind it. I promise.
`;
const rev = s => s.split('\n').map(l => [...l].reverse().join('')).join('\n');
const SHREDDED = `4 to put things back together again, which is why I'm fond of
2 only three wheels and I had to push it from the bottom, and
7 sort -n
1 The first computer I ever mended was a tea trolley. It had
6 on the left. Everything can be put back in order with
3 when I'd finished it went round in circles, but it went. I like
5 this file. It isn't broken at all, it just needs the numbers
`;
const hay = () => Array.from({ length: 180 }, (_, i) => i === 122 ? 'hay hay hay hay needle hay hay hay' : ['hay hay hay hay hay hay hay hay', 'hay hay hey hay hay hay hay', 'hay hay hay straw hay hay hay', 'hay hay hay hay hay hay hay'][(i * 7 + (i >> 3)) % 4]).join('\n') + '\n';
const TWICE = ['I had', 'hiccups all', 'the way through', 'writing this and', 'now every line is', 'in here two or', 'three times. Sorry.', 'Try uniq.'].flatMap((l, i) => Array(2 + i % 2).fill(l)).join('\n') + '\n';
const FLOCK = 'duck goose duck duck coot swan duck coot goose duck duck duck moorhen duck coot duck swan duck duck goose duck coot duck duck moorhen duck duck duck swan duck duck coot duck duck duck goose duck duck'.split(' ').join('\n') + '\nheron (not a duck, please stop asking)\n';
const ANSWERS = `Backwards.txt    rev Backwards.txt
Shredded.txt     sort -n Shredded.txt
Haystack.txt     grep needle Haystack.txt
Twice.txt        uniq Twice.txt
Ducks.txt        grep "^duck$" Ducks.txt | wc     (there are ${FLOCK.split('\n').filter(l => l === 'duck').length})

If you did all five, you know more than I did when I wrote Terminal.
`;

export const documents = {
  'Password hints.txt': at('2026-08-14 19:20', PASSWORDS),
  'Where I put things.txt': at('2026-12-02 18:41', WHERE),
  'Support calls.txt': at('2026-11-24 20:15', CALLS),
  'Ideas for apps.txt': at('2026-09-19 23:48', IDEAS),
  'Good names for a duck.txt': at('2026-07-05 16:10', DUCKS),
  'What is a semaphore.txt': at('2026-11-30 21:26', SEMAPHORE),
  House: { 'Spare key.txt': at('2026-04-11 12:00', SPARE), 'Boiler.txt': at('2026-10-21 08:12', BOILER), 'Meter readings.txt': at('2026-11-30 09:00', METER), 'Wifi names.txt': at('2026-06-17 22:05', NEIGHBOUR) },
  Letters: {
    'From Tobias.txt': at('2026-11-27 16:32', TOBIAS1), 'From Tobias, again.txt': at('2026-12-04 16:40', TOBIAS2), 'From Maureen.txt': at('2026-12-10 11:17', MAUREEN),
    'To the Council.txt': at('2026-10-02 10:30', COUNCIL), 'From the Council.txt': at('2026-11-09 14:55', COUNCIL2),
    'To the fan people.txt': at('2026-11-28 09:14', FAN1), 'From the fan people.txt': at('2026-12-08 15:03', FAN2),
  },
  Recipes: { 'Emergency pancakes.txt': at('2026-02-17 21:02', PANCAKES), 'Soup for Tobias.txt': at('2026-01-25 18:30', SOUP), 'Flapjacks.txt': at('2026-09-11 15:45', FLAPJACK), 'Toast, advanced.txt': at('2026-03-29 08:20', TOAST) },
  'Lake Society': { 'Rules.txt': at('2026-04-19 14:00', RULES), 'Minutes, September.txt': at('2026-09-13 17:20', SEPT), 'Minutes, October.txt': at('2026-10-11 17:05', OCT), 'Minutes, November.txt': at('2026-11-15 17:40', NOV), 'Duck census.txt': at('2026-10-12 09:30', CENSUS) },
  'The Duck Detective': { 'Chapter 1, Bread.txt': at('2026-06-02 22:14', CH1), 'Chapter 2, The Heron Says Nothing.txt': at('2026-06-09 22:51', CH2), 'Chapter 3, Peas.txt': at('2026-06-23 23:30', CH3) },
  'Terminal practice': {
    'Read me.txt': at('2026-11-18 20:00', PRACTICE), 'Backwards.txt': at('2026-11-18 20:04', rev('Well done. That was the easy one.\nNow you can read Answers.txt as well,\nbut try the others first.') + '\n'), 'Shredded.txt': at('2026-11-18 20:11', SHREDDED),
    'Haystack.txt': at('2026-11-18 20:19', hay()), 'Twice.txt': at('2026-11-18 20:23', TWICE), 'Ducks.txt': at('2026-11-18 20:30', FLOCK), 'Answers.txt': at('2026-11-18 20:41', rev(ANSWERS)),
  },
};

const NOT_NOW = `Things I'm not doing today

  the fan
  the taxes
  the other fan (kitchen)
  finding out what that noise is
  my best
`;
const BISCUITS = `How many biscuits is a normal number of biscuits

  Mum          two
  Tobias       "all"
  Grandad      depends on the length of the train
  Prof. Stuhl  one, seated
  the packet   "a serving is 2 biscuits". Nobody has ever met this packet.

Average, without Tobias: two and a bit. I've had six. I will ask some more people.
`;
const BUTTON = `Please press the small button marked "zoom" at the top of this window, and then press it again.

Thank you. I just like to see it go.
`;
const LAST = `If you're reading this, you open every file. So do I.

Here is something for your trouble. Go to Terminal and type:

  duck I open every file
`;
export const desktop = { 'Odds and ends': { 'Not today.txt': at('2026-12-01 09:05', NOT_NOW), 'Biscuits.txt': at('2026-11-12 15:58', BISCUITS), 'A small favour.txt': at('2026-11-20 13:13', BUTTON), 'asdf.txt': at('2026-08-02 02:14', 'asdf asdf asdf\ntesting testing\nis this on\n\nit works!!!! it saves!!!!!!\n'), 'untitled 4.txt': at('2026-10-30 23:59', LAST) } };

const D = '/Users/guest/Documents/';
export const trash = {
  'New year, new me.txt': at('2026-01-03 09:00', `1. Go outside more.
2. Finish one thing before starting another.
3. No new projects.
4. Look up how operating systems work??
`, D + 'New year, new me.txt'),
  'Dock on the ceiling.txt': at('2026-08-22 01:31', `What if the Dock could be on ANY side

even the ceiling

no. Nobody would want that. Go to bed.

(It's called "Top" now. Grandad's neighbour uses it.)
`, D + 'Dock on the ceiling.txt'),
  'Poem about the glass.txt': at('2026-10-29 03:40', `Poem about the glass

I made a window you can see right through,
and through it was a window I'd made too,
and through that one, another, and beyond
them all, if you squint a bit, the pond.

It took a month. It looks like nothing's there.
I want it in the record that I care.
`, D + 'Poem about the glass.txt'),
  'A lid for the bin (sketch).txt': at('2026-12-05 19:22', `   ______
  /______\\      <- lid
  |      |
  | BIN  |
  |      |
  |______|

Problem: how do you put the lid in the bin?
`, D + 'A lid for the bin (sketch).txt'),
};

export const dotfiles = {
  '.plan': at('2026-11-23 21:10', `Plan

  1. Finish it.
  2. Show it to people.
  3. Sleep.

You found a file with a dot in front. They're hidden so that the folder looks tidy. Files can show them too: View, Show Hidden Files.
`),
  '.biscuits': at('2026-11-12 16:20', 'It was nine.\n'),
};

// Small programs for Terminal's "run".
export const scripts = {
  'Read me.txt': at('2026-12-12 19:00', `Programs

These are small programs, and each one is only a list of commands. Terminal reads one from top to bottom and does what it says:

  run ~/Programs/hello.sh

Open one in Scribble to see how it works, change it, or write your own. A line that starts with # is a note to yourself. $1 is the first word that you put after the name:

  run ~/Programs/hello.sh Kevin
`),
  'hello.sh': at('2026-12-12 19:05', `# Says hello. Put a name after it if you like.
duck Hello $1
echo It is
date
`),
  'morning.sh': at('2026-12-12 19:11', `# Gets the machine ready for the day.
theme light
echo Good morning, $USER. Here is your advice:
fortune
echo
echo And the first thing on the list is:
head -n 1 ~/Documents/Shopping.txt
`),
  'evening.sh': at('2026-12-12 19:12', `# The other end of the day.
theme dark
echo Lights down. You did enough.
`),
  'launch.sh': at('2026-12-12 19:20', `# Ten, nine, eight...
seq 10 1
echo Lift off
duck I have made a mistake
`),
  'choir.sh': at('2026-12-12 19:31', `# A round, for ducks.
duck Row, row, row your boat
duck gently down the stream
duck merrily, merrily, merrily, merrily
duck quack
`),
  'ducks.sh': at('2026-12-12 19:44', `# Finds every file that talks about ducks. There are more than I expected.
echo Files with a duck in the name:
find / duck
echo
echo Ducks in the census notes:
grep -i kevin "$HOME/Documents/Lake Society/Duck census.txt"
`),
  'news.sh': at('2026-12-12 19:58', `# The front page of Pondfax, without the pictures.
fetch pondfax.pond | head -n 14
`),
};
