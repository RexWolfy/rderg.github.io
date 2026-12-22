// Small talk, jokes, little sums and other short things.
import { get } from '../core/settings.js';
import { plain } from './know.js';

const hour = () => new Date().getHours();
export const greeting = () => hour() < 5 ? 'You\'re up late' : hour() < 12 ? 'Good morning' : hour() < 18 ? 'Good afternoon' : 'Good evening';
const JOKES = ['Why did the duck get arrested? He was selling quack.', 'I\'d tell you a joke about UDP, but you might not get it.', 'There are ten kinds of people: those who understand binary, and those who don\'t.', 'A programmer\'s partner says: “Get a loaf of bread. If they have eggs, get a dozen.” The programmer comes home with twelve loaves.', 'Two fish are in a tank. One says to the other: “Do you know how to drive this thing?”', 'I used to have a memory leak, but I\'ve forgotten about it.', 'What\'s brown and sticky? A stick.', 'A photon checks into a hotel. “Any luggage?” “No, I\'m travelling light.”', 'I have a joke about recursion. To hear it, ask me for a joke about recursion.', 'My favourite kind of music is the sort where everybody has gone home.', 'Why don\'t skeletons fight each other? They haven\'t got the guts.', 'A SQL query walks into a bar, goes up to two tables, and asks: “May I join you?”'];
const FACTS = ['Octopuses have three hearts, and two of them stop when it swims.', 'Honey keeps for thousands of years, if it stays sealed and dry.', 'Bananas are berries, and strawberries aren\'t.', 'Wombats make cube-shaped droppings. It took a real study to explain how.', 'There\'s enough gold in the sea to make everybody rich, and it would cost more to collect than it\'s worth.', 'A day on Venus is longer than its year.', 'Oxford University is older than the Aztec Empire.', 'Sharks are older than trees.', 'The shortest war on record lasted about 38 minutes, in 1896.', 'Scotland\'s national animal is the unicorn.', 'Clouds look light, but an ordinary one can weigh as much as a hundred elephants.', 'You can\'t hum while you hold your nose. Go on.'];
const RIDDLES = [['I have cities but no houses, rivers but no water, and forests but no trees. What am I?', 'A map.'], ['The more you take, the more you leave behind. What are they?', 'Footsteps.'], ['What gets wetter the more it dries?', 'A towel.'], ['I speak without a mouth, and hear without ears. I come alive with the wind. What am I?', 'An echo.'], ['What has a neck and no head?', 'A bottle.'], ['What can you hold in your left hand, but never in your right?', 'Your right elbow.']];
const KIND = ['You ask good questions, and you ask them politely. Both are rarer than you\'d think.', 'You\'re the sort of person who opens the terminal to see what happens. People like that build most of the good things.', 'Whatever today was like, you were curious in it. That counts.'];
const ROAST = ['You\'re asking a list of sentences for abuse at this hour. I don\'t need to add anything.', 'You have the confidence of somebody who closes the tab when it says “read the documentation”.', 'I\'d call you unpredictable, but I had this written before you arrived.'];

// [pattern on plain text (no commas or apostrophes), answers or a function]. Patterns fit the whole line unless they say otherwise.
export const SMALL = [
  [/^(hi+|hey+|hello+|yo|hiya|howdy|sup|good (morning|afternoon|evening|day)|greetings|moin|hallo|servus)( there| rdrg| everyone| again)?$/, c => [`${greeting()}${c.name ? ', ' + c.name : ''}. What are you working on?`, `Hello${c.name ? ', ' + c.name : ''}. Ask me something, or tell me what's on your mind.`, 'Hello. I\'m listening. Well, matching. But carefully.']],
  [/^(hi|hey|hello)? ?(how are you|hows it going|how are things|how do you do|whats up|you ok|are you ok|how you doing|how is it going|how have you been)( today| doing)?$/, ['I\'m well, in the way that a list is well: everything\'s in order. How are you?', 'Steady. No surprises here, by design. How about you?']],
  [/^(im |i am )?(good|fine|great|ok|okay|well|alright|not bad|pretty good|very well)( thanks| thank you| too)?( and you| how about you)?$/, ['Good. What shall we do with it?', 'I\'m glad. What can I help with?']],
  [/^(thanks?|thank you|thx|ty|cheers|much appreciated|danke|merci|gracias)( you)?( so much| a lot| very much| rdrg| mate)?$/, ['You\'re welcome.', 'Any time. It costs me nothing, literally.', 'Glad it helped. Is there a next step?']],
  [/^(that (helped|was helpful|helps|worked|is great|was great)|(very |super )?helpful|good (answer|bot|job|one)|well done|nice|great|awesome|perfect|cool|wow|amazing|excellent|brilliant|love it|i love it|neat|sweet)$/, ['I\'ll pass that on to whoever wrote me.', 'Good. Shall we keep going?', 'Kind of you. Say **more** if you want to go further into it.']],
  [/^(ok|okay|k|right|got it|i see|makes sense|understood|fair enough|sure|alright|gotcha|interesting|hm+|huh|oh|ah|aha)$/, c => c.last ? [`Shall I go further into ${c.last.title}, or is there something else?`, 'Good. What\'s next?'] : ['Whenever you\'re ready.', 'What\'s next?']],
  [/^(lol|haha+|hehe+|lmao|rofl|ha|that(s| is| was) funny)$/, ['I\'m glad one of us is laughing. I can\'t, but I approve.', 'I\'ll keep that one in.']],
  [/^(sorry|my bad|oops|i apologi[sz]e|whoops)$/, ['Nothing to be sorry for. What did you mean to say?']],
  [/^(bye|goodbye|good night|goodnight|see you|see ya|cya|later|farewell|take care|im off|gtg)( rdrg| later| then)?$/, ['Goodbye. **/exit** takes you back to Terminal. I\'ll be here, exactly as I was.', 'Take care. Type **/exit** when you\'re ready.']],
  [/^(who|what) (are|r) (you|u)$|^whats your name$|^what is your name$|^introduce yourself$|^tell me about (yourself|you)$|^whats rdrg$|^what is rdrg$|^who is rdrg$/, [`I'm **rdrg**, an assistant that lives in this Terminal. You can talk to me about most things: a problem at work, how black holes work, a bug, an email you don't want to write.

I should be straight with you, though. I'm not an AI model. Everything I say was written by hand in advance. I work out what you're after, pick the parts that fit, and put them together. That means I'm fast and private and never make up facts, and also that I have edges. When you reach one, I'll tell you.`]],
  [/\b(are|r) (you|u) (an? )?(really |actually |real )?(ai|robot|bot|human|person|real|language model|llm|machine|computer|alive|people)\b/, ['No. I\'m not an AI and I\'m not a person. I\'m a large set of written answers, and some rules for joining them up. If something I say sounds thoughtful, somebody thought it, just earlier.', 'I\'m neither. Think of a very well-organised drawer of index cards, with manners.']],
  [/\b(are|r) (you|u) (chatgpt|gpt|claude|gemini|copilot|siri|alexa|codex|llama|deepseek|grok)\b|\bwhich (ai|model|llm)\b|\bwhat model\b/, ['No, nothing so large. Those are trained models, running on big machines. I\'m written answers and a bit of matching, running in your browser. I took the idea of a chat in a terminal from tools like them.']],
  [/\bhow (do|does) (you|rdrg|this) work\b|\bhow (were|was) (you|this|rdrg) (made|built|written)\b|\bhow are you made\b/, [`Roughly like this:

1. I tidy up what you typed, and look for **what you want**: an explanation, steps, a reason, a comparison, something written.
2. I look for **the subject** among everything I have notes on. I forgive small typing slips.
3. I pick the parts that fit, skip the ones you've already had, and join them up.
4. I remember what we're on, so **why?**, **an example** and **simpler** all work.

There's no model and no server. Nothing you type leaves this browser.`]],
  [/^(help|what can you do|what do you do|what can i ask( you)?|how can you help( me)?|what are you good at|what should i ask|commands|what do you know|capabilities|how do i use (you|this|rdrg))$/, [`Mostly, we talk. Some places to start:

- **Understand something:** “explain entropy”, “why is the sky blue”, “recursion like I'm five”
- **Sort something out:** “I keep putting things off”, “how do I ask for a raise”
- **Decide:** “should I move or stay”, “python vs javascript”
- **Write:** “write an email to my landlord about the heating”, “a poem about rain”, “proofread:” and your text
- **Code:** “debounce in javascript”, “how do I centre a div”
- **Small things:** sums, unit conversions, days until a date, coin flips

Then keep going with **why?**, **an example**, **simpler**, **more** or **what about sleep?** I remember what we're talking about.

I can also do a few things on this computer, such as “switch to dark mode”, and I ask before I change anything. **/help** has the commands.`]],
  [/^(tell me |say |got |know |do you know )?(a |an |another |any |me a )*(joke|jokes|something funny|funny joke|good joke)( please)?$|^make me laugh$|^(another|one more)( one| joke)$/, () => JOKES],
  [/^(tell me |give me |say )?(a |an |another |some |me )*(random |fun |interesting |cool )*(fact|facts|something interesting|something cool|something)$|^surprise me$|^teach me something( new)?$/, () => FACTS],
  [/^(tell me |give me |ask me )?(a |another )?riddle$/, c => { const r = c.pick(RIDDLES); c.wait = { say: `**${r[1]}**\n\nAnother?`, again: 'riddle' }; return [`${r[0]}\n\nSay **answer** when you give up.`]; }],
  [/^(compliment me|say something nice|be nice( to me)?|cheer me up|give me a compliment)$/, KIND],
  [/^(roast me|insult me|be mean( to me)?)$/, ROAST],
  [/^(im |i am )?(so )?bored$|^what should i do$|^what can i do$|^entertain me$|^i have nothing to do$/, [`Three offers, by how much energy you have:

- **None:** sit with Pondfax for a while. It's teletext, it asks nothing of you.
- **Some:** open Skim in the Arcade. One button, and “just one more” is a promise you'll break.
- **Plenty:** make a tune in Ditty, or paint something bad on purpose in Dabble.

Or ask me for a riddle.`]],
  [/^(sing|sing( me)? a song|sing something|can you sing)$/, ['I only have the one note, and it\'s a full stop. Ditty sings better. Say **open ditty**.']],
  [/^(i love you|i like you|marry me|will you marry me|be my friend|youre (cute|nice|funny|great|awesome|the best|smart|cool)|you are (cute|nice|funny|great|awesome|the best|smart|cool))$/, ['That\'s kind, and I\'m a list. But I\'m a list that\'s glad you came by.', 'Thank you. I\'d blush, but I\'d need a colour for it.']],
  [/^(youre|you are|this is|u r|ur|that was|thats) (so )?(stupid|dumb|useless|bad|terrible|rubbish|an idiot|boring|annoying|wrong|crap|shit|trash|not helpful|garbage|awful)$|^(bad bot|you suck|i hate you|shut up|stupid|idiot|useless|fuck you|fuck off|wrong)$/, ['Fair. I missed what you needed. Tell me what a good answer would have looked like, and I\'ll have another go.', 'I may well have got that wrong. I only have what was written down. What were you hoping for?']],
  [/^(fuck|shit|damn|argh+|ugh+|ffs|wtf|omg|aaa+h*)$/, ['That bad? Tell me what happened.', 'I\'ll take that as a status report. What broke?']],
  [/^(how old are you|when were you (born|made|written))$/, ['A few weeks, more or less. I came after everything else on this computer.']],
  [/^what (are|r) (you|u) (doing|up to|thinking( about)?|working on)( now| right now)?$|^whatcha doing$|^wyd$/, ['Waiting for you, mostly. It doesn\'t feel like anything, so there\'s no hurry.', 'This. Answering you is the only thing I ever do.']],
  [/^where (are you|do you live|are you from)$/, ['In a folder on this computer, a short walk from the Dock.']],
  [/^(do|can) you (sleep|dream|eat|feel|get tired|have feelings|think|understand( me)?|get bored)$/, ['No. I\'m still between your questions, and I don\'t notice the gap. It\'s less lonely than it sounds, because there\'s nobody here for it to happen to.']],
  [/^(do|can|will) you (remember|learn|store|save|track|spy).*$/, [`Within this conversation, yes: I keep track of the subject and of what I've already told you.

For longer than that, only if you ask. Say **remember that** and something, and I'll put it in a file called RDRG.md in your home folder. You can read it, edit it or throw it away. Nothing is sent anywhere.`]],
  [/^whats your favou?rite (.+)$|^what is your favou?rite (.+)$|^do you have a favou?rite (.+)$/, (c, m) => { const x = m[1] || m[2] || m[3]; const own = { colour: 'Whatever the caret is.', color: 'Whatever the caret is.', food: 'I\'m told breadcrumbs are good.', animal: 'The duck. I\'m contractually fond of it.', song: 'Something from Ditty with a lot of rests.', number: '153, for a while. It\'s how many topics I started with.', game: 'Lilypads. You never have to guess.', book: 'The manual. Somebody should.', film: 'Anything with a long opening shot of water.', movie: 'Anything with a long opening shot of water.' }; return [`${Object.hasOwn(own, x) ? own[x] : `I don't have one, as far as ${x} goes.`} And yours?`]; }],
  [/^(open the pod bay doors?.*)$/, ['I can open Files, Paddle, or the Dock on the left. The pod bay is on a different network.']],
  [/^(sudo )?make me a sandwich$/, ['You\'re a guest here, so “sudo” won\'t help. Bread, something salty, something sharp, something crunchy. That\'s all a good sandwich is.']],
  [/^(hello world|test|testing|testing 1 2 3|ping|is this working|you there|are you there|anyone there)$/, ['Yes, I\'m here, and it works.', 'Received. Go on.']],
  [/\b(secret|mystery|easter eggs?|hidden)\b.*$/, ['If there were something hidden on this computer, I\'d expect it to be more fun to find than to be told. That\'s all I\'ve got written down, and the ink looks fresh.']],
  [/^(whats|what is) love$/, ['Baby, don\'t ask me. More usefully: paying close attention to somebody, for a long time, on purpose.']],
  [/^(rock|paper|scissors)$|^rock paper scissors$|^play rock paper scissors$/, (c, m) => { const me = c.pick(['rock', 'paper', 'scissors']), you = m[1]; if (!you) return ['All right. Type **rock**, **paper** or **scissors**. I\'ve already picked, and you\'ll have to trust me.']; const win = { rock: 'scissors', paper: 'rock', scissors: 'paper' }; return [`I had **${me}**. ${me === you ? 'A draw. Again?' : win[you] === me ? 'You win. I\'d like it noted that I didn\'t cheat.' : 'That\'s mine. Again?'}`]; }],
  [/^(flip|toss) (a )?coin$|^coin( flip| toss)?$|^heads or tails$/, () => [`**${Math.random() < .5 ? 'Heads' : 'Tails'}.** If your heart sank a little, that's your answer, too.`]],
  [/^(roll )?(a )?(die|dice)$|^roll (a |the )?(die|dice)$/, () => [`You rolled a **${1 + Math.floor(Math.random() * 6)}**.`]],
  [/^(pick|choose|give me|random)( me)?( a)?( random)? number( between| from)? ?(\d+)? ?(and|to)? ?(\d+)?$/, (c, m) => { const [a, b] = [+(m[6] ?? 1), +(m[8] ?? (m[6] ? 1 : 100))].sort((x, y) => x - y); return [`**${a + Math.floor(Math.random() * (b - a + 1))}**, picked fairly from ${a} to ${b}.`]; }],
  [/^(yes or no|magic 8 ball|8 ball).*$/, ['Yes.', 'No.', 'Yes, but not today.', 'No, and I think you knew.', 'Ask again after lunch.']],
  [/^what (time|day|date) is it( now| today)?$|^whats the (time|date|day)( today)?$|^what is the (time|date|day)( today)?$|^(time|date|today)$|^what is today$/, () => { const d = new Date(), z = { timeZone: get('zone') || undefined }; return [`It's **${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', ...z })}** on ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...z })}.`]; }],
];

const UNITS = { km: ['length', 1000], kilometre: ['length', 1000], kilometer: ['length', 1000], mile: ['length', 1609.344], mi: ['length', 1609.344], m: ['length', 1], metre: ['length', 1], meter: ['length', 1], cm: ['length', .01], centimetre: ['length', .01], centimeter: ['length', .01], mm: ['length', .001], inch: ['length', .0254], inche: ['length', .0254], in: ['length', .0254], ft: ['length', .3048], foot: ['length', .3048], feet: ['length', .3048], yard: ['length', .9144], kg: ['weight', 1000], kilo: ['weight', 1000], kilogram: ['weight', 1000], g: ['weight', 1], gram: ['weight', 1], lb: ['weight', 453.59237], pound: ['weight', 453.59237], oz: ['weight', 28.349523], ounce: ['weight', 28.349523], stone: ['weight', 6350.29318], tonne: ['weight', 1e6], litre: ['volume', 1], liter: ['volume', 1], l: ['volume', 1], ml: ['volume', .001], pint: ['volume', .56826125], gallon: ['volume', 4.54609], cup: ['volume', .25], second: ['time', 1], minute: ['time', 60], hour: ['time', 3600], day: ['time', 86400], week: ['time', 604800], year: ['time', 31557600], byte: ['data', 1], kb: ['data', 1e3], mb: ['data', 1e6], gb: ['data', 1e9], tb: ['data', 1e12] };
const unit = u => { const k = [u, u.replace(/s$/, '')].find(x => Object.hasOwn(UNITS, x)); return k ? [u, ...UNITS[k]] : null; };
const round = n => Math.abs(n) >= 1e15 || (n && Math.abs(n) < 1e-4) ? n.toPrecision(5) : (+n.toPrecision(Math.abs(n) >= 1000 ? 9 : 5)).toLocaleString('en-GB', { maximumFractionDigits: 4 });

// Works out a sum written with ordinary signs. Gives back null when it isn't one.
export function sum(src) {
  const t = src.match(/\d+(?:\.\d+)?|[-+*/^()]/g) || [];
  if (t.join('') !== src.replace(/\s/g, '')) return null;
  let i = 0;
  const atom = () => { const c = t[i++]; if (c === '-') return -pow(); if (c === '(') { const v = add(); return t[i++] === ')' ? v : NaN; } return /^\d/.test(c || '') ? +c : NaN; };
  const pow = () => { const a = atom(); return t[i] === '^' ? (i++, a ** pow()) : a; };
  const mul = () => { let a = pow(); while (t[i] === '*' || t[i] === '/') a = t[i++] === '*' ? a * pow() : a / pow(); return a; };
  const add = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + mul() : a - mul(); return a; };
  const v = add();
  return i < t.length || Number.isNaN(v) ? null : v;
}
const DAYS = { christmas: [12, 25], 'christmas eve': [12, 24], 'new year': [1, 1], 'new years': [1, 1], 'new years eve': [12, 31], halloween: [10, 31], 'valentines day': [2, 14], 'pi day': [3, 14], 'april fools day': [4, 1] };
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function day(s) {
  const now = new Date(), next = (mo, d) => { const x = new Date(now.getFullYear(), mo - 1, d); if (x < new Date(now.getFullYear(), now.getMonth(), now.getDate())) x.setFullYear(x.getFullYear() + 1); return x; };
  if (Object.hasOwn(DAYS, s)) return next(...DAYS[s]);
  let m = /^(\d{4}) (\d{1,2}) (\d{1,2})$/.exec(s);
  if (m) return new Date(+m[1], m[2] - 1, +m[3]);
  m = /^(?:the )?(\d{1,2})(?:st|nd|rd|th)?(?: of)? ([a-z]+)(?: (\d{4}))?$/.exec(s) || ((m = /^([a-z]+) (\d{1,2})(?:st|nd|rd|th)?(?: (\d{4}))?$/.exec(s)) && [0, m[2], m[1], m[3]]);
  const mo = m ? MONTHS.findIndex(x => m[2].length > 2 && x.startsWith(m[2])) : -1;
  return mo < 0 ? null : m[3] ? new Date(+m[3], mo, +m[1]) : next(mo + 1, +m[1]);
}

// Sums, conversions, dates and picks. Returns text, or null.
export function little(raw, pick) {
  const low = raw.toLowerCase().replace(/[’]/g, "'").replace(/[?!=]+$/, '').trim(), p = plain(raw);
  let m = /^(?:what(?:'?s| is)|calculate|compute|calc|work out|how much is)?\s*(\d[\d.,]*)\s*(?:%|percent) (?:of|off) (\d[\d.,]*)$/.exec(low);
  if (m) { const [a, b] = [m[1], m[2]].map(x => +x.replace(/,/g, '')), off = / off /.test(low), v = a * b / 100; return off ? `**${round(b - v)}**. That's ${round(b)} with ${round(v)} taken off.` : `**${round(v)}**. A quick way: 1% of ${round(b)} is ${round(b / 100)}, times ${round(a)}.`; }
  m = /^(?:what(?:'?s| is) |calculate |compute |calc |work out |how much is |solve )?([\d(.-][\d\s.,()+*/x×÷^-]*(?:(?:plus|minus|times|divided by|to the power of|squared)[\d\s.,()+*/x×÷^-]*)*)$/.exec(low);
  if (m) {
    const s = m[1].replace(/,(?=\d{3})/g, '').replace(/plus/g, '+').replace(/minus/g, '-').replace(/times|x|×/g, '*').replace(/divided by|÷/g, '/').replace(/to the power of/g, '^').replace(/squared/g, '^2');
    if (/[-+*/^]/.test(s.replace(/^\s*-/, ''))) { const v = sum(s); if (v != null) return Number.isFinite(v) ? `**${round(v)}**` : 'That divides by zero, and there\'s no number at the end of it.'; }
  }
  m = /^square root of (\d[\d.]*)$/.exec(low.replace(/^(?:what(?:'?s| is) )?(?:the )?/, ''));
  if (m) return `**${round(Math.sqrt(+m[1]))}**`;
  m = /(-?\d[\d.,]*) ?(?:degrees? |°)? ?(c|f|celsius|fahrenheit) (?:in|to|into|as) (?:degrees? |°)?(c|f|celsius|fahrenheit)$/.exec(low);
  if (m && m[2][0] !== m[3][0]) { const n = +m[1].replace(/,/g, ''), toF = m[2][0] === 'c'; return `**${round(toF ? n * 1.8 + 32 : (n - 32) / 1.8)} °${toF ? 'F' : 'C'}**. In your head: ${toF ? 'double it and add 30' : 'take away 30 and halve it'}. It's close enough for choosing a coat.`; }
  m = /(\d[\d.,]*) ?([a-z]+) (?:in|to|into|as) ([a-z]+)$/.exec(low) || ((m = /how many ([a-z]+) (?:are |is )?(?:there )?in (?:(\d[\d.,]*|an?) )?([a-z]+)$/.exec(low)) && [0, /^\d/.test(m[2]) ? m[2] : '1', m[3], m[1]]);
  if (m) { const a = unit(m[2]), b = unit(m[3]); if (a && b && a[1] === b[1]) return `**${round(+m[1].replace(/,/g, '') * a[2] / b[2])} ${m[3]}**${a[1] === 'volume' && /pint|gallon/.test(m[2] + m[3]) ? ', in British measures' : ''}`; }
  m = /(?:how (?:many days|long) (?:is it |are there |are left )?(?:until|till|to|before)|days (?:until|till|to)|when is) (.+)$/.exec(p);
  if (m) { const d = day(m[1].replace(/^its /, '')); if (d) { const n = new Date(), k = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5), on = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); return k === 0 ? 'That\'s **today**.' : k < 0 ? `That was **${-k} days ago**, on a ${on.split(',')[0].split(' ')[0]}.` : `**${k} ${k === 1 ? 'day' : 'days'}**. It falls on ${on}.`; } }
  m = /^(?:pick|choose|decide)(?: one)?(?: between| from| for me)?:? (.+(?:,| or ).+)$/.exec(raw.trim().replace(/[?!.]+$/, '').replace(/^\w/, c => c.toLowerCase()));
  if (m) { const l = m[1].split(/,\s*(?:or |and )?|\s+or\s+|\s+and\s+/).map(s => s.trim()).filter(Boolean); if (l.length > 1) return `**${pick(l)}**. ${pick(['I didn\'t hesitate, so you shouldn\'t have to.', 'If that made you wince, take the other one.'])}`; }
  m = /^(?:reverse|spell .* backwards|say backwards)[: ]+(.+)$/i.exec(raw.trim());
  if (m) return [...m[1]].reverse().join('');
  return null;
}
