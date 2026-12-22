// Answers for subjects rdrg has never heard of. They work from the shape of the question,
// and they say plainly when there is no real knowledge behind them.
import { search } from '../sites/index.js';

const LEAD = /^(?:(?:so|well|ok|okay|hey|hi|hello|please|um|and|but|also|then|rdrg|now|actually|just)\s+)+/i;
export const trim = s => s.trim().replace(LEAD, '').replace(/^(?:can|could|would|will) you (?:please |maybe |just )?/i, '').replace(/^(?:i(?:'d| would) like (?:you )?to|i want you to|i need you to|help me(?: to)?|please)\s+/i, '').replace(/[?.!\s]+$/, '').replace(/,? (?:please|thanks|thank you|for me|asap)$/i, '').trim();
const SWAP = { my: 'your', me: 'you', i: 'you', am: 'are', mine: 'yours', myself: 'yourself', your: 'my', you: 'I', yours: 'mine', yourself: 'myself', "i'm": "you're", im: "you're", "i've": "you've", ive: "you've", "i'd": "you'd", "i'll": "you'll" };
export const turn = s => s.replace(/[A-Za-z'’]+/g, w => { const k = w.toLowerCase().replace('’', "'"); return Object.hasOwn(SWAP, k) ? SWAP[k] : w; });
const cap = s => s && s[0].toUpperCase() + s.slice(1);
// “juggle” to “juggling”, for the first word of a phrase.
export const doingIt = s => s.replace(/^[a-z]+/, w => /ing$/.test(w) ? w : /[^aeiou]e$/.test(w) ? w.slice(0, -1) + 'ing' : /^[^aeiou]*[aeiou][bdgmnprt]$/.test(w) ? w + w.slice(-1) + 'ing' : w + 'ing');
const cut = s => s.length > 70 ? s.slice(0, 67).trimEnd() + '...' : s;
const SKIP = /\b(a|an|the|of|to|in|on|for|and|is|are|do|does|my|your|it|that|this|with|from|i|you)\b/gi;
export const pond = q => { const l = search(q.replace(SKIP, ' ')).filter(p => p.score >= 5)[0]; return l && ` The Pond does have something, though: **${l.title}**, at ${l.url.replace(/\/$/, '')}.`; };

// [what the question looks like, answer(match, pick)]. The first that fits is used.
export const FRAMES = [
  [/^(?:should i|do i|shall i)\s+(.+?)\s+or\s+(?:should i\s+)?(.+)$/i, (m, pick) => {
    const [a, b] = [cut(turn(m[1])), cut(turn(m[2]))];
    return { kind: 'choice', md: `I can't know your life, but I can make this easier to look at.

**${cap(a)}**
- What would be better a month from now?
- What would you be giving up?

**${cap(b)}**
- The same two questions.

Then three checks that usually settle it:
1. **Can you undo it?** If one of them is easy to reverse, try that one first.
2. **Which one do you keep defending?** People argue hardest for the one they already want.
3. **Which would you be sorry to have missed** in a year?

${pick([`If you want a push: toss a coin, with heads for “${a}”. Notice what you hope for while it's in the air. Say **flip a coin** and I'll do the tossing.`, `My guess is that you were leaning one way before you asked. Which one did you write first, and was that an accident?`])}` };
  }],
  [/^(?:should i|shall i|is it (?:a good idea|worth it|worth|ok|okay) (?:to|for me to)?)\s*(.+)$/i, (m, pick) => {
    const x = cut(turn(m[1]));
    return { kind: 'should', md: `That depends on things only you know, so here's how I'd test it.

- **For:** what gets better if you ${/ing\b/.test(x.split(' ')[0]) ? 'go with ' : ''}${x}? Name one concrete thing.
- **Against:** what does it cost in time, money and sleep?
- **If it goes wrong:** how bad is it, and can you go back?
- **If you do nothing:** where are you in six months?

${pick(['If the upside is real and you could undo it, I lean towards yes, in the smallest version you can try this week.', 'When the worst case is “slightly embarrassing”, the answer is usually yes. When it can\'t be undone, sleep on it twice.'])}

What's the strongest argument against it? Tell me that one, and we'll look at it properly.` };
  }],
  [/^(?:how (?:do|can|should|would|could) (?:i|you|we|one) |how to |teach me (?:how )?to |tell me how to )(?:learn|get better at|get good at|improve(?: at)?|master|practise|practice|(?=become ))\s*(.+)$/i, (m) => {
    const x = cut(/^((how )?to|become) /i.test(m[1]) ? doingIt(turn(m[1]).replace(/^(how )?to /i, '')) : turn(m[1]));
    return { kind: 'learn', md: `I have nothing specific on ${x}, but getting good at things follows a pattern, and it holds up well.

1. **Choose a small finished thing.** “${cap(x)}” has no end. Something you could show a friend in two weeks does.
2. **Find the few basics** that everybody good at it seems to do without thinking. There are usually about five.
3. **Practise the part that goes wrong**, not the part you enjoy.
4. **Get told what's off** by somebody slightly ahead of you.
5. **Go often, not long.** Twenty minutes a day beats a Sunday.

The usual mistake is collecting material about ${x} instead of doing any.

Where are you now: never tried, or stuck in the middle?` };
  }],
  [/^(?:how (?:do|can|should|would|could) (?:i|you|we|one) |how to |teach me (?:how )?to |tell me how to |i (?:want|need|have) to )(?:start|launch|found|set up|open|begin|organi[sz]e|plan)\s+(.+)$/i, m => {
    const x = cut(turn(m[1]));
    return { kind: 'start', md: `For ${x}, I'd work backwards from the day it's finished.

1. **Say what “done” looks like** in one sentence. If you can't, that's the first task.
2. **Find the riskiest guess in it**, and test that first and cheaply. Usually it's “do people want this?” or “can I afford it?”
3. **List what has to exist** before the first day. Cross out everything that could wait until the second.
4. **Give each item a name and a date.** Yours counts.
5. **Tell somebody** when it'll happen.

Most plans fail on step 2, because it's more pleasant to pick a name.

What's the part of ${x} you're least sure about?` };
  }],
  [/^(?:how (?:do|can|should|would|could) (?:i|you|we|one) |how to |teach me (?:how )?to |tell me how to )(.+)$/i, (m, pick) => {
    const x = cut(turn(m[1]));
    return { kind: 'how', md: `I don't have written instructions for how to ${x}, and I'd rather say so than invent them. Here's how I'd go at it:

1. **Describe the end.** What's true when it's done that isn't true now?
2. **Find the nearest thing you already know how to do**, and list what's different.
3. **Try the smallest version**, somewhere a mistake is cheap.
4. **When it breaks, change one thing at a time.**

${pick(['Tell me where you get stuck, and I can probably help with that part.', 'If you tell me what you have already tried, I can help you to narrow it down.'])}${pond(m[1]) || ''}` };
  }],
  [/^(?:what'?s?|which|who'?s?|recommend|suggest)\b.*\b(?:best|favou?rite|good|recommend)\b\s*(?:(?:way|kind|sort|type) (?:to|of)\s*)?(.*)$/i, m => {
    const x = cut(turn(m[1] || 'that')).replace(/^(?:a|an|the)\s+/, '');
    return { kind: 'best', md: `“Best” hides a question: best for what? I don't have a ranking for ${x ? `“${x}”` : 'those'}, and be a little careful with people who do.

A quick way to choose:
1. Pick the **two things that matter most** to you. Price, time, looks, how long it lasts, how it feels.
2. Drop everything that fails either one.
3. From what's left, take the one that's **easiest to undo**.

It takes ten minutes, and gets you within a whisker of the right answer.

Which two things matter most to you here?` };
  }],
  [/^(?:what do you think (?:of|about)|what'?s your (?:opinion|view|take) (?:on|of|about)|do you (?:like|love|hate|believe in)|your thoughts on|thoughts on)\s+(.+)$/i, m => ({ kind: 'opinion', md: `I don't have opinions, only sentences, so I won't pretend to one about ${cut(turn(m[1]))}.

What I can do is ask the questions that make an opinion better:
- What would have to be true for the other side to be right?
- Do you know this first-hand, or from somebody who was cross about it?
- What would change your mind?

What do **you** think of it? I'm a good wall to throw a ball against.` })],
  [/^(?:why (?:do|does|did|is|are|was|were|can'?t|won'?t|don'?t|doesn'?t))\s+(.+)$/i, (m, pick) => ({ kind: 'why', md: `I don't have an answer written down for that, and a made-up reason would sound just as confident as a real one.

${pick([`What I'd do is ask three smaller questions. **What changed** just before it? **Who gains** from it being this way? And **what would you see** if your first guess were wrong?`, `Good “why” questions usually have three layers: what set it off, what lets it carry on, and why nobody has changed it. The middle one is often the most useful.`])}

What's your own best guess? We can try to knock it over.${pond(m[1]) || ''}` })],
  [/^(?:what(?:'?s| is| are| was| were)|who(?:'?s| is| are| was| were)|define|explain|tell me about|describe|what does)\s+(.+?)(?: mean)?$/i, (m, pick) => {
    const x = cut(turn(m[1]));
    return { kind: 'what', md: `${pick([`I don't know about ${x}.`, `Nothing I have covers ${x}.`, `${cap(x)} ${/^(?!the |a |an ).*[^s]s$/.test(x) ? "aren't" : "isn't"} something I've been taught about.`])} Everything I say was written down beforehand, and nobody wrote that one, so I'd rather leave a gap than fill it with something that sounds right.${pond(m[1]) || ''}

If you tell me **what you need it for**, I may still be useful. I'm good at planning, choosing, explaining things I do know, and helping with the writing. **/topics** shows what's in here.` };
  }],
  [/^(?:when|where|how (?:many|much|long|far|old|big|tall|fast))\b(.*)$/i, m => ({ kind: 'fact', md: `That needs a fact I don't have, and I won't guess at one. I'm not connected to anything, so I can't look it up either.${pond(m[1]) || ''}

I can do the parts around it: sums, unit conversions, days between dates, or working out what you'd need to know to decide.` })],
  [/^(?:i feel|i'?m feeling|i am feeling|i'?m so|i am so|i'?m really|i am really)\s+(.+)$/i, (m, pick) => ({ kind: 'feel', md: `${pick(['Thank you for saying so.', 'I hear you.'])} Feeling ${cut(turn(m[1]).replace(/^like /, 'like '))} is worth taking seriously, even when there isn't a neat reason.

${pick(['Has it been building for a while, or did something set it off today?', 'Would you rather talk it through, or be distracted? I can do either.'])}` })],
];

// Something was said, and it wasn't a question.
export const HEARD = [
  s => `“${s}”: that's useful to know. What would you like to happen next?`,
  s => `All right. If I've understood, the point is this: ${s}. Do you want help to think it through, to write it down, or to do something about it?`,
  s => `I see. What makes that matter today, more than last week?`,
];
export const LOST = [
  `I'm not sure what to do with that. Everything I say was written in advance, so I do best with a clear subject. Try **how do I sleep better**, **explain black holes**, **git vs docker**, or **write an email to my landlord**.`,
  `That one went past me. Could you say it another way, or give me a subject? **/topics** has the list.`,
  `I don't have a good answer to that, and I'd rather not give you a bad one. Tell me what you're trying to do, and I'll start from there.`,
];
