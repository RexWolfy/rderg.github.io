// Things rdrg writes: emails, poems, stories, ideas, plans. And what it does with text you give it.
import { plain, find } from './know.js';
import { turn } from './frames.js';

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const mix = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// A repeatable source of chance, so “shorter” changes the length and not everything else.
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const syll = s => (s.toLowerCase().replace(/[^a-z ]/g, '').replace(/(?:[^laeiouy]es|[^aeiouydt]ed|[^laeiouy]e)(?= |$)/g, m => m[0]).match(/[aeiouy]{1,2}/g) || ['x']).length;

// ---- Emails. Each kind: [test, subject, plain sentences, formal sentences]. The first two are the ones that stay when it has to be short.
const MAILS = [
  [/resign|quit|notice/, 'Leaving my role', ['I\'ve decided to leave, and my last day will be [date].', 'I\'ll hand everything over properly before then, and write down the parts that only live in my head.', 'Thank you for the time here. I\'ve learned a lot, and I\'ve liked the people even more.'], ['I am writing to give notice of my resignation. My last working day will be [date].', 'I will make sure that my work is handed over in good order before then.', 'I am grateful for the opportunities I have had here, and I wish the team every success.']],
  [/sick|ill\b|unwell|day off/, 'Off sick today', ['I\'m not well, so I won\'t be working today.', 'I\'ve moved what could be moved. If something can\'t wait, [name] knows where things stand.', 'I\'ll let you know tomorrow morning how I\'m doing.'], ['I am unwell and will not be able to work today.', 'My urgent tasks have been passed to [name].', 'I will be in touch tomorrow to confirm whether I am able to return.']],
  [/raise|salary|promotion|more money|pay/, 'A conversation about my pay', ['I\'d like to talk about my pay. Could we find half an hour in the next two weeks?', 'Since the last time we looked at it, I\'ve [result with a number] and taken on [new responsibility].', 'I\'ve looked at what similar roles pay, and I\'ll bring a figure, so that it\'s a useful conversation.'], ['I would like to request a meeting to discuss my salary at a time that suits you in the next two weeks.', 'Since my last review I have [result with a number] and taken responsibility for [area].', 'I have reviewed current pay for comparable roles and would be glad to share what I found.']],
  [/extension|deadline|more time|late/, 'Asking for a little more time', ['I won\'t finish by [date] at the standard I\'d like. Could I have until [new date]?', 'What\'s done so far is [part]. What\'s left is [part].', 'If the date can\'t move, I can send what\'s ready on time, and the rest after it.'], ['I am writing to request an extension of the deadline from [date] to [new date].', 'I have completed [part], and [part] is still outstanding.', 'If this is not possible, I will submit the finished sections on the original date.']],
  [/sorry|apolog/, 'I\'m sorry', ['I\'m sorry about [what happened]. It was my mistake.', 'I know it meant that you [what it caused], and that wasn\'t fair on you.', 'From now on I\'ll [what changes]. If there\'s something that would help to put it right, please tell me.'], ['Please accept my apologies for [what happened]. The error was mine.', 'I understand that it caused [effect].', 'I have taken steps to make sure that it does not happen again, namely [what changes].']],
  [/thank/, 'Thank you', ['Thank you for [what they did].', 'It made a real difference: [one specific thing that got better].', 'I noticed, and I won\'t forget it.'], ['I would like to thank you for [what they did].', 'Your help made a considerable difference, in particular [one specific thing].', 'It was very much appreciated.']],
  [/decline|say no|turn down|reject|cancel/, 'About your invitation', ['Thank you for asking me. I can\'t do it this time.', 'I\'d rather tell you now than hold you up.', 'I hope it goes really well.'], ['Thank you for your kind invitation. Unfortunately, I am unable to accept.', 'I wanted to let you know promptly, so that you can make other arrangements.', 'I wish you every success with it.']],
  [/landlord|repair|heating|broken|leak|complain|refund|noise/, null, ['I\'m writing about {x}. It started on [date], and it still isn\'t sorted out.', 'Please could you tell me by [date] what will be done, and when?', 'I\'ve attached photos and a short list of what has happened so far. I\'m at home on [days] if somebody needs to come round.'], ['I am writing to report {x}, which began on [date] and remains unresolved.', 'Please confirm in writing by [date] what action will be taken, and when.', 'I have attached photographs and a record of events for reference.']],
  [/follow ?up|chase|remind|no reply|check(ing)? in/, 'Following up', ['Just coming back to {x}. Did you get a chance to look at it?', 'All I need is a yes or a no on [the question], ideally by [date].', 'If it\'s easier to talk, I\'m free on [day].'], ['I am following up on {x}.', 'I would be grateful for your decision on [the question] by [date].', 'I am also happy to discuss it by phone, if that is more convenient.']],
  [/job|apply|application|cover letter|hiring|internship/, null, ['I\'d like to apply for {x}.', 'In my last role I [what you did], which led to [result with a number]. It\'s the part of the work I\'d most like to do more of.', 'What drew me to you is [something specific and true about them]. I\'d be glad to talk whenever suits you.'], ['I am writing to apply for {x}.', 'In my most recent position I [what you did], which resulted in [result with a number].', 'I am particularly drawn to your organisation because of [something specific]. I would welcome the opportunity to discuss my application.']],
  [/meeting|call\b|catch up|schedule|appointment/, null, ['Could we find 30 minutes to talk about {x}?', 'I\'m free on [day] after [time], or on [day] in the morning.', 'By the end of it I\'d like us to have decided [the question].'], ['I would like to arrange a meeting to discuss {x}.', 'I am available on [day] after [time], and on [day] in the morning.', 'The aim would be to reach a decision on [the question].']],
  [/./, null, ['I\'m writing about {x}.', 'What I\'d like from you is [one clear request], by [date] if you can.', 'For background: [the two or three facts they need]. If anything\'s unclear, ask me and I\'ll fill it in.'], ['I am writing with regard to {x}.', 'I would be grateful if you could [one clear request] by [date].', 'By way of background, [the two or three facts they need]. Please let me know if you require any further information.']],
];
function mail(what, o) {
  const p = plain(what), m = MAILS.find(x => x[0].test(p));
  const to = /\bto (?:my |the |a |an )?([a-z][a-z ]*?)(?= about| that| for| regarding| asking| saying| telling| because|$)/i.exec(what)?.[1]?.trim();
  let x = /\b(?:about|regarding|asking for|asking about|that|for|because)\s+(.+)$/i.exec(what)?.[1]?.trim() || '';
  x = turn(turn(x)).replace(/[.?!]+$/, '') || '[the subject]';
  const body = (o.formal ? m[3] : m[2]).slice(0, o.short ? 2 : 3).map(s => s.replaceAll('{x}', x));
  const who = to && !/^(resign|quit|say|ask|apply|complain|thank|decline|apologi|follow|tell|get)/i.test(to) ? cap(to) : '';
  const hello = o.formal ? `Dear ${who || '[name]'},` : `Hi ${who && !/\b(boss|landlord|manager|teacher|company|bank|customer|client)\b/i.test(who) ? who : '[name]'},`;
  const text = `Subject: ${m[1] || (x[0] === '[' ? 'A quick question' : cap(x))}\n\n${hello}\n\n${body.join(o.short ? ' ' : '\n\n')}\n\n${o.formal ? 'Yours sincerely,' : 'Thanks,'}\n${o.name || '[your name]'}`;
  return { text, name: 'Email.txt', lead: o.redo ? 'Here\'s the new version:' : 'Here\'s a draft. Fill in the square brackets, and it\'s ready to go.', tail: `Say **${o.short ? 'longer' : 'shorter'}** or **${o.formal ? 'friendlier' : 'more formal'}** to change it, or **save it**.` };
}

// ---- Poems
const PAIRS = [
  ['Nobody asked about {x} today,', 'so it sat by the window and looked away.'],
  ['I had a whole speech about {x} prepared,', 'and then it was quiet, and nobody cared.'],
  ['You can measure {x} by the width of a hand,', 'or by all of the parts that you don\'t understand.'],
  ['It comes in as softly as rain on a coat,', 'and leaves like the light going out of a boat.'],
  ['They\'ll tell you it\'s simple. They\'ll tell you it\'s small.', 'They\'ll tell you there\'s nothing to see there at all.'],
  ['But I\'ve stood in the kitchen at quarter past three', 'with {x} on my mind and the kettle for me.'],
  ['Some things you can fix with a hammer and glue.', 'For {x}, you just wait, and it waits there with you.'],
  ['There\'s a word for this feeling. I had it, I swear.', 'I put it down somewhere. I think it\'s still there.'],
  ['The ducks on the water have nothing to say.', 'They\'ve heard about {x}, and they swam the same way.'],
];
const ENDS = [['So here\'s to {x}, to the late and the slow,', 'and the things that you love before you quite know.'], ['And that\'s all I have about {x} for tonight.', 'The rest of it\'s there when you turn out the light.'], ['I don\'t have an answer. I never quite do.', 'But I thought about {x}, and I thought about you.']];
function poem(x, o) {
  const r = dice(o.seed), l = [...mix(PAIRS, r).slice(0, o.short ? 1 : 3), ENDS[Math.floor(r() * ENDS.length)]];
  return { text: `${cap(x)}\n\n${l.map(p => p.join('\n')).join('\n\n').replaceAll('{x}', x)}`, name: cap(x) + '.txt', lead: '', tail: 'Say **another** for a different one, or **save it**.' };
}
const OPEN5 = { 1: ['{x}, late in the day', '{x}, and then the rain'], 2: ['{x} at the window', '{x} in the morning'], 3: ['{x} after rain', '{x} by the door'], 4: ['{x}, again', '{x} at dawn'], 5: ['{x}'] };
const SEVEN = ['a door that nobody closed', 'the kettle begins to sing', 'somebody hums the wrong tune', 'one light on across the street', 'the cat has seen it before', 'cold tea, and nobody minds'];
const FIVE = ['and still the pond waits', 'the duck looks away', 'snow, then more of it', 'nobody is home', 'a long, quiet breath', 'the clock clears its throat'];
function haiku(x, o) {
  const r = dice(o.seed), s = syll(x), a = OPEN5[Math.min(5, s)];
  return { text: `${cap(a[Math.floor(r() * a.length)].replace('{x}', x))}\n${mix(SEVEN, r)[0]}\n${mix(FIVE, r)[0]}`, name: cap(x) + '.txt', lead: '', tail: s > 5 ? 'The first line runs over. I decided the subject was worth it.' : 'Say **another** for a different one.' };
}

// ---- Stories
const HERO = [['Ines', 'who repaired clocks and was always late'], ['Mr Abara', 'who had driven the same bus for thirty years'], ['Juno', 'who was nine and had recently stopped believing in Tuesdays'], ['Old Marit', 'who kept the lighthouse, and the lighthouse\'s secrets'], ['Tobias', 'who had a hamster and a theory'], ['Wen', 'who translated letters for people who were shy']];
const ODD = ['left on the doorstep, wrapped in newspaper from next week', 'at the bottom of a drawer that hadn\'t opened since spring', 'humming quietly behind the wall', 'in the lost property office, under a name that was nearly right', 'floating in the canal, perfectly dry'];
const TURN = ['By the second day, everybody in the street had an opinion on it, and nobody had a question.', 'It did nothing for a week. Then, on the Sunday, it moved one step to the left.', 'The trouble was that it seemed to work only when somebody told the truth near it.', 'It was heavier every evening, and lighter every morning, and that turned out to matter.'];
const WANT = ['wanted only to give it back', 'thought about selling it, and was ashamed by lunchtime', 'told nobody, which was the first mistake', 'made it a cup of tea, not knowing what else to do'];
const LAST = ['In the end, {n} put it back where it came from. The place had been empty for so long that everybody had learned to walk around it. Now they had to learn to stop.', 'When they asked {n} afterwards what it had been, the answer was always the same: “Somebody\'s.”', '{n} kept it. Not because it was useful, but because it had waited, and so few things do.', 'The next morning it was gone, and there was a note. It said “thank you”, in {n}\'s own handwriting.'];
function story(x, o) {
  const r = dice(o.seed), [n, who] = HERO[Math.floor(r() * HERO.length)], any = a => a[Math.floor(r() * a.length)];
  const thing = /^(a|an|the|my|your|some|two|three)\b/.test(x) ? x : /s$/.test(x) && !/ss$/.test(x) ? 'the ' + x : /^[A-Z]/.test(x) ? x : 'the ' + x;
  const l = [`This is about ${x}, and about ${n}, ${who}.`, `${n} found ${thing} ${any(ODD)}. ${n} ${any(WANT)}.`, any(TURN), any(LAST).replaceAll('{n}', n)];
  return { text: `${cap(thing)}\n\n${(o.short ? [l[0], l[1], l[3]] : l).join('\n\n')}`, name: cap(x) + '.txt', lead: '', tail: 'Say **another** for a different one, or **save it**.' };
}

// ---- Lists
const ANGLES = [['The small version', 'do {x} so small that it fits in an afternoon'], ['The opposite', 'ask what the worst possible version would be, then turn each part round'], ['Borrow', 'take how a bakery, a library or a football club would handle {x}'], ['For one person', 'do it for somebody you know by name, and nobody else'], ['With a limit', 'one colour, one page, one hour, no money'], ['Make it a habit', 'the same thing every Thursday, until people ask about it'], ['Show the workings', 'let people see {x} while it\'s still half-made'], ['Swap the place', 'put it somewhere it doesn\'t belong: a staircase, a bus, a lunch break'], ['Ask a stranger', 'let somebody outside it make one decision, and keep to it'], ['Take away', 'remove the part everybody thinks is necessary'], ['Give it an ending', 'decide on the last day before you choose the first']];
function ideas(x, o) {
  const r = dice(o.seed), l = mix(ANGLES, r).slice(0, o.short ? 3 : 6);
  return { md: `${o.redo ? 'Another handful' : 'Some ways in'} for **${x}**:\n\n${l.map(([a, b]) => `- **${a}:** ${b.replaceAll('{x}', 'it')}`).join('\n')}\n\nPick the one that made you slightly uncomfortable. That's usually the interesting one.`, text: `Ideas for ${x}\n\n${l.map(([a, b]) => `- ${a}: ${b.replaceAll('{x}', 'it')}`).join('\n')}`, name: 'Ideas.txt' };
}
const HEADS = ['Quiet', 'Blue', 'Second', 'Paper', 'Slow', 'Little', 'North', 'Copper', 'Early', 'Salt', 'Open', 'Loose'], TAILS = ['Harbour', 'Lantern', 'Button', 'Orchard', 'Signal', 'Pocket', 'Heron', 'Letter', 'Window', 'Tide', 'Biscuit', 'Compass'];
function names(x, o) {
  const r = dice(o.seed), h = mix(HEADS, r), t = mix(TAILS, r), w = cap(x.replace(/^(a|an|the|my|our)\s+/, '').split(' ').pop());
  const l = [`${h[0]} ${t[0]}`, `${h[1]} ${t[1]}`, t[2], `${t[3]} & ${t[4]}`, `The ${h[2]} ${w}`, `${w} and Sons and a Duck`];
  return { md: `For ${x}:\n\n${l.map(n => `- ${n}`).join('\n')}\n\nSay each one aloud, as if you were answering the phone. Drop the ones that embarrass you. **Another** gives you more.`, text: l.join('\n'), name: 'Names.txt' };
}
function plan(x, o) {
  const t = find(x)[0]?.t, steps = t?.steps.length ? t.steps : ['Write down what “done” means, in one sentence.', 'List everything it needs, without judging.', 'Mark the riskiest part, and try that first.', 'Do the parts that only you can do.', 'Ask for help with the rest.', 'Finish, tell somebody, and stop.'];
  return { md: `**A plan for ${x}**\n\n${steps.map(s => `- [ ] ${s}`).join('\n')}\n\nStart with the first one today, even badly. Say **save it** to keep this as a file.`, text: `Plan: ${x}\n\n${steps.map(s => `[ ] ${s}`).join('\n')}`, name: 'Plan.txt' };
}
function essay(x, o) {
  const t = find(x)[0]?.t, l = t ? [t.core, ...t.facts.slice(0, 2), t.why].filter(Boolean) : null;
  const text = `${cap(x)}\n\n1. Opening\n   One surprising fact or question about ${x}. Then your claim, in a single sentence.\n${l ? `   A place to start: ${l[0]}\n` : ''}\n2. First point\n   ${l?.[1] || 'The strongest reason to believe your claim, with one example.'}\n\n3. Second point\n   ${l?.[2] || 'A different kind of reason: a number, a case, or somebody\'s own words.'}\n\n4. The other side\n   ${t?.slip ? 'What people often get wrong: ' + t.slip : 'The best argument against you, put fairly. Then why it isn\'t enough.'}\n\n5. Ending\n   Go back to the opening, and say what changes if you're right.`;
  return { text, name: 'Outline.txt', lead: 'I can\'t write the essay for you, and it wouldn\'t be yours if I did. But here\'s a skeleton to hang it on:', tail: `Put your claim in one sentence first. If you can't, that's the part to work on.${t ? ' Check my facts against a source that you can name, too.' : ''} Say **save it** to keep this.` };
}
function agenda(x, o) {
  const text = `${cap(x)}\n30 minutes\n\nThe question we're here to answer:\n  [one sentence that ends in a question mark]\n\n 5 min  Where we are. No slides.\n15 min  The options, and what each one costs.\n 5 min  Decide.\n 5 min  Who does what, by when.\n\nPlease read beforehand:\n  [one page, at most]`;
  return { text, name: 'Agenda.txt', lead: '', tail: 'If you can\'t fill in the question, you may not need the meeting. Say **save it** to keep it.' };
}
function wish(x, o) {
  const r = dice(o.seed), l = mix(['Another year, and you still have better stories than the rest of us.', 'I hope that today is easy, that the cake is good, and that somebody else does the washing up.', 'You make ordinary days better. I hope that this one returns the favour.', 'May the year ahead be kind, slightly silly, and full of people who pick up when you ring.'], r);
  return { text: `Dear ${cap(x)},\n\nHappy birthday. ${l[0]} ${o.short ? '' : l[1]}\n\nWith love,\n${o.name || '[your name]'}`.replace(/ \n/g, '\n'), name: 'Birthday.txt', lead: '', tail: 'Add one memory that only the two of you have. It\'ll be the part they keep.' };
}
function speech(x, o) {
  return { text: `Good evening, everybody.\n\nFor those who don't know me, I'm ${o.name || '[your name]'}, and I'm here because of ${x}.\n\nI want to tell you one story. [Something small that happened, and that only you could tell. Forty seconds.]\n\nI've thought about why I remember that so clearly. I think it's because it shows what ${x} is really about: [one word].\n\nSo please raise your glasses. To ${x}, to [that word], and to the people who came a long way to be here.\n\nThank you.`, name: 'Speech.txt', lead: 'Under two minutes, which is the right length for a speech:', tail: 'The story does all of the work. Tell me about it, if you want help to choose one.' };
}

const KINDS = [
  [/^(e ?mail|mail|message|letter|note|cover letter|application|resignation( letter)?|complaint|apology|thank you note|reply|response|text message)$/, mail, 'mail'],
  [/^(poem|verse|rhyme|ode|song|lyrics|sonnet|limerick)$/, poem], [/^haiku$/, haiku],
  [/^(story|short story|tale|bedtime story|fairy tale)$/, story], [/^(ideas?|suggestions|topics|brainstorm)$/, ideas], [/^(names?|title|titles)$/, names],
  [/^(essay|article|blog post|blog|report|paper|outline|thesis)$/, essay], [/^(plan|checklist|to ?do list|list|roadmap|schedule|routine)$/, plan], [/^(agenda|meeting agenda)$/, agenda],
  [/^(birthday (card|message|wish|note)|birthday)$/, wish], [/^(speech|toast|eulogy|wedding speech)$/, speech],
];
const ASK = /^(?:write|draft|compose|make|create|give|generate|tell|think of|come up with|suggest|do|need|i need|i want)(?: me| us)?(?: up)?\s+(?:a |an |the |some |another |my |\d+ )?((?:very |really |good |nice |short|quick|little|funny|sad|formal|polite|long|friendly|bedtime|fairy|cover|resignation|meeting|birthday|wedding|thank you|to ?do|text|professional)\s+)*?([a-z-]+(?: ?list)?)\b(.*)$/i;

// Returns { md or text, made } when the request is for something written.
export function craft(raw, ctx) {
  const line = raw.trim().replace(/[?.!]+$/, '').replace(/^how (?:do|can|should|would) (?:i|you) (?=(?:write|draft) .*\b(?:letter|e-?mail|message|apology|agenda|speech|toast|complaint|resignation|application)\b)/i, '').replace(/^(?:please |can you |could you |would you |will you |help me (?:to )?)+/i, '');
  let kind, rest, all;
  const m = ASK.exec(line), n = m ? null : /^(?:a |an |some )?(poem|haiku|story|ideas|names|plan|checklist|agenda|email|letter|speech|toast)(?: (?:for|about|on|to)\b.*)$/i.exec(line);
  if (m) { all = line.slice(line.toLowerCase().indexOf(m[2].toLowerCase(), 4)); kind = plain(m[2]); rest = m[3]; const two = plain(line).match(/\b(cover letter|resignation letter|short story|bedtime story|fairy tale|to ?do list|meeting agenda|birthday (?:card|message|wish|note)|thank you note|wedding speech|text message)\b/); if (two) { kind = two[0]; rest = line.slice(line.toLowerCase().indexOf(two[0].split(' ').pop()) + two[0].split(' ').pop().length); } }
  else if (n) { kind = n[1].toLowerCase(); rest = line.slice(line.toLowerCase().indexOf(kind) + kind.length); }
  else return null;
  const k = KINDS.find(x => x[0].test(kind));
  if (!k) return null;
  const flat = plain(line);
  return build({ fn: k[1], mail: !!k[2], what: line, x: turn(rest.replace(/^\s*(?:for|about|on|of|to|called|regarding)\s+/i, '').trim()).trim(), o: { seed: ctx.seed(), name: ctx.name, short: /\b(short|quick|brief)\b/.test(flat), formal: /\b(formal|polite|professional)\b/.test(flat) } });
}
const EMPTY = new Map([[poem, 'the hour before anyone wakes'], [haiku, 'rain'], [story, 'a key'], [ideas, 'today'], [names, 'something new'], [plan, 'this week'], [essay, 'my subject'], [agenda, 'our meeting'], [wish, '[name]'], [speech, 'this occasion']]);
export function build(job) {
  const r = job.fn === mail ? mail(job.what, job.o) : job.fn(job.x || EMPTY.get(job.fn), job.o);
  const md = r.md || `${r.lead ? r.lead + '\n\n' : ''}\`\`\`text\n${r.text}\n\`\`\`\n\n${r.tail}`;
  return { md, made: { kind: 'text', text: r.text + '\n', name: r.name.replace(/[\/\\:*?"<>|]/g, '').slice(0, 50), job } };
}
// “Shorter”, “another”, “more formal”, said about the last thing written.
export function again(p, made, ctx) {
  if (!made?.job) return null;
  const o = { ...made.job.o, redo: true };
  if (/^(make it |a bit |much |even |can you make it )*(shorter|short|brief|briefer|more concise|tighter)( please)?$/.test(p)) o.short = true;
  else if (/^(make it |a bit |much |can you make it )*(longer|more detailed)( please)?$/.test(p)) o.short = false;
  else if (/^(make it |a bit |can you make it )*(more )?(formal|polite|professional)( please)?$/.test(p)) o.formal = true;
  else if (/^(make it |a bit |can you make it )*(less formal|friendlier|more casual|casual|warmer|nicer|friendly)( please)?$/.test(p)) o.formal = false;
  else if (/^(give me |write |show me |make )?(another|again|one more|a different one|try again|redo( it)?|different|more|more of (them|those|these))( one| version| please| ideas| names| poem| story| haiku)*$/.test(p)) o.seed = ctx.seed();
  else return null;
  return build({ ...made.job, o });
}

// ---- Your own text
const SLIPS = [[/\b(\w+) \1\b/gi, m => `“${m[0]}” says the same word twice`], [/\b(could|should|would|must|might) of\b/gi, m => `“${m[0]}” should be “${m[1]} have”`], [/\balot\b/gi, () => '“alot” is two words: “a lot”'], [/\bdefinately\b/gi, () => '“definately” is spelt “definitely”'], [/\bseperate/gi, () => '“seperate” is spelt “separate”'], [/\brecieve/gi, () => '“recieve” is spelt “receive”'], [/\boccured\b/gi, () => '“occured” is spelt “occurred”'], [/\bteh\b/gi, () => '“teh” should be “the”'], [/\buntill\b/gi, () => '“untill” is spelt “until”'], [/\bacommodat|\baccomodat/gi, () => '“accommodate” has two c’s and two m’s'], [/\bneccessary\b|\bnecesary\b/gi, () => '“necessary” has one c and two s’s'], [/\byour (welcome|right|wrong|going|not)\b/gi, m => `“${m[0]}” probably wants “you’re”`], [/\bits (a|an|the|not|been|going|really|very)\b/gi, m => `“${m[0]}” probably wants “it’s”`], [/\b(there|their) (is|are) (?=going)/gi, m => `“${m[0].trim()}” may want “they’re”`], [/\ba (?=[aeiou]\w)(?!uni|use|usu|eu|one|once|ur)\w+/gi, m => `“${m[0]}” wants “an”`], [/(^|\s)i(?=[\s'’])/g, () => '“I” is a capital letter, wherever it stands'], [/ {2,}/g, () => 'There’s a double space'], [/ [,.;!?]/g, () => 'There’s a space before a punctuation mark'], [/\bless (people|things|items|days|words)\b/gi, m => `“${m[0]}” is usually “fewer ${m[1]}”`]];
const PAD = /\b(very|really|just|basically|actually|quite|literally|in order to|due to the fact that|at this point in time|needless to say)\b/gi;
const sentences = t => t.match(/[^.!?\n]+[.!?]*/g)?.map(s => s.trim()).filter(s => /\w/.test(s)) || [];
const counted = (n, w) => `${n.toLocaleString('en-GB')} ${w}${n === 1 ? '' : 's'}`;
export function proofread(text) {
  const found = new Set(), s = sentences(text), n = (text.match(/\S+/g) || []).length, long = s.filter(x => x.split(/\s+/).length > 28), pad = [...new Set((text.match(PAD) || []).map(w => w.toLowerCase()))];
  for (const [re, say] of SLIPS) for (const m of text.matchAll(re)) found.add(say(m));
  s.forEach(x => { if (/^[a-z]/.test(x)) found.add(`“${x.split(' ').slice(0, 3).join(' ')}...” starts without a capital letter`); });
  if (/\w$/.test(text.trim())) found.add('The last sentence has no full stop');
  return `I read ${counted(n, 'word')} in ${counted(s.length, 'sentence')}.\n\n${found.size ? `**Slips**\n${[...found].slice(0, 8).map(x => `- ${x}`).join('\n')}` : 'I found no slips of the kinds I know.'}${long.length ? `\n\n**Long sentences**\n${long.slice(0, 2).map(x => `- “${x.split(' ').slice(0, 7).join(' ')}...” runs to ${x.split(/\s+/).length} words. Could it be two?`).join('\n')}` : ''}${pad.length ? `\n\n**Words you could drop**\n- ${pad.map(w => `“${w}”`).join(', ')}` : ''}\n\nI look for common patterns, and I don't understand meaning. So read it aloud once, too: your ear catches what I can't.`;
}
const STOP = new Set('the a an and or but of to in on at for with is are was were be been it its this that these those i you he she they we me my your his her their our as by from not no so if then than there here have has had do does did will would can could should just very about into over under when what which who how all any some more most'.split(' '));
export function summarise(text) {
  const s = sentences(text), n = (text.match(/\S+/g) || []).length;
  if (s.length < 4) return `That's only ${counted(n, 'word')}, so it's already about as short as it gets.`;
  const f = {}; for (const w of plain(text).split(' ')) if (w.length > 2 && !STOP.has(w)) f[w] = (f[w] || 0) + 1;
  const top = Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
  const best = s.map((x, i) => { const w = plain(x).split(' '); return [w.reduce((t, k) => t + (f[k] || 0), 0) / Math.max(6, w.length) + (i ? 0 : 1), i, x]; }).sort((a, b) => b[0] - a[0]).slice(0, Math.min(4, Math.ceil(s.length / 4))).sort((a, b) => a[1] - b[1]);
  return `**The sentences that carry the most:**\n${best.map(b => `- ${b[2].replace(/^[-*[\]x ]+/, '')}`).join('\n')}\n\n**What it keeps coming back to:** ${top.join(', ')}.\n\nThat's ${counted(n, 'word')} down to ${counted(best.reduce((t, b) => t + b[2].split(/\s+/).length, 0), 'word')}. I pick out sentences and don't rewrite them, so check that nothing important sat between them.`;
}
const PHRASES = { hello: ['hola', 'bonjour', 'hallo', 'ciao', 'olá', 'hej', 'こんにちは (konnichiwa)', 'cześć'], 'thank you': ['gracias', 'merci', 'danke', 'grazie', 'obrigado / obrigada', 'tack', 'ありがとう (arigatō)', 'dziękuję'], please: ['por favor', 's’il vous plaît', 'bitte', 'per favore', 'por favor', 'snälla', 'お願いします (onegai shimasu)', 'proszę'], goodbye: ['adiós', 'au revoir', 'auf Wiedersehen', 'arrivederci', 'adeus', 'hej då', 'さようなら (sayōnara)', 'do widzenia'], sorry: ['lo siento', 'désolé / désolée', 'Entschuldigung', 'mi dispiace', 'desculpe', 'förlåt', 'ごめんなさい (gomen nasai)', 'przepraszam'], yes: ['sí', 'oui', 'ja', 'sì', 'sim', 'ja', 'はい (hai)', 'tak'], no: ['no', 'non', 'nein', 'no', 'não', 'nej', 'いいえ (iie)', 'nie'], 'good morning': ['buenos días', 'bonjour', 'guten Morgen', 'buongiorno', 'bom dia', 'god morgon', 'おはようございます (ohayō gozaimasu)', 'dzień dobry'], 'good night': ['buenas noches', 'bonne nuit', 'gute Nacht', 'buonanotte', 'boa noite', 'god natt', 'おやすみなさい (oyasumi nasai)', 'dobranoc'], 'i love you': ['te quiero', 'je t’aime', 'ich liebe dich', 'ti amo', 'amo-te', 'jag älskar dig', '愛してる (aishiteru)', 'kocham cię'], water: ['agua', 'eau', 'Wasser', 'acqua', 'água', 'vatten', '水 (mizu)', 'woda'], duck: ['pato', 'canard', 'Ente', 'anatra', 'pato', 'anka', 'アヒル (ahiru)', 'kaczka'], 'where is the toilet': ['¿dónde está el baño?', 'où sont les toilettes ?', 'wo ist die Toilette?', 'dov’è il bagno?', 'onde é a casa de banho?', 'var är toaletten?', 'トイレはどこですか (toire wa doko desu ka)', 'gdzie jest toaleta?'], cheers: ['¡salud!', 'santé !', 'prost!', 'salute!', 'saúde!', 'skål!', '乾杯 (kanpai)', 'na zdrowie!'] };
const TONGUES = ['spanish', 'french', 'german', 'italian', 'portuguese', 'swedish', 'japanese', 'polish'];
export function translate(p) {
  const m = /^(?:(?:translate|say|how do (?:you|i) say|whats|what is) )?(.+?) (?:in|to|into) (\w+)$/.exec(p) || (/^translate (.+)$/.exec(p));
  if (!m) return null;
  const i = TONGUES.indexOf(m[2]), w = Object.keys(PHRASES).find(k => k === m[1].replace(/^the /, '').replace(/^thanks$/, 'thank you').replace(/^(hi|hey)$/, 'hello').replace(/^bye$/, 'goodbye'));
  if (i < 0 && !w && !/^translate/.test(p)) return null;
  if (w && i >= 0) return `**${PHRASES[w][i]}**\n\nThat's “${w}” in ${cap(TONGUES[i])}. Say it badly and with a smile. It works everywhere.`;
  if (w) return `“${cap(w)}” in the languages I have:\n\n${TONGUES.map((t, j) => `- **${cap(t)}:** ${PHRASES[w][j]}`).join('\n')}`;
  return `I only carry a small phrase book: ${Object.keys(PHRASES).join(', ')}, in ${TONGUES.map(cap).join(', ')}. For anything longer you need a real translator, because I'd be guessing.`;
}
