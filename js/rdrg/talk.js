// The conversation: works out what somebody wants, finds what rdrg knows about it, and puts an answer together.
// It remembers the subject and which parts of it have been said, so “why?”, “simpler” and “go on” all work.
import { find, plain, topic, nearTo, TOPICS, GROUPS } from './know.js';
import { FRAMES, HEARD, LOST, trim, turn } from './frames.js';
import { SMALL, little, greeting } from './small.js';
import { code, ERRORS, langOf } from './code.js';
import { craft, again, proofread, summarise, translate } from './craft.js';
import { fact } from './know/facts.js';
import { doing, memo } from './doing.js';

export const SIZES = { puddle: 'short answers', pond: 'ordinary answers', lake: 'long answers' };
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

// What somebody wants to know about a subject. The first that fits is used.
const WANTS = [
  ['simple', /\b(eli5|like im (5|five|a child|a kid)|to a (child|kid|five year old|5 year old|beginner)|simply|simpler|simple (terms|words|english)|in plain (english|words)|dumb it down|laymans?|in one sentence|tldr|tl dr|easier|too (complicated|complex|hard)|dont (get|understand) (it|this|that)|in short|short version)\b/],
  ['egs', /\b(examples?|for instance|show me one|analogy|metaphor|like what)\b/],
  ['slip', /\b(mistakes?|pitfalls?|what (should|do) i avoid|to avoid|go(es)? wrong|watch out|shouldnt i|common errors)\b/],
  ['worth', /\b(worth|pros and cons|advantages?|disadvantages?|benefits?|good for|bad for|downsides?|when (should|do|would) (i|you) use|when to use|useful|used for|use cases?|should i (learn|use|try|start|get|do|buy))\b/],
  ['how', /^(how (do|can|should|could|would) (i|you|we|one|somebody|someone)|how to|ways? to|tips|advice|steps)\b|\b(how (do|can|should) i|how to|help( me)?|tips|advice|steps|guide|improve|get better|teach me|tutorial|get started|what (should|can) i do|i (cant|cannot|keep|struggle|need to|want to|have to|never)|fix|stop|deal with|cope|recommend)\b/],
  ['why', /^(but )?(why|how come|what causes?)\b|\b(whats the reason|reasons?|the point of|what causes|explain why)\b/],
  ['what', /^(what|whats|who|whos|define|explain|describe|tell me|how (does|do|did|is|are)|is|are|does|do|when|where|can)\b/],
];
const FEEL = { sleep: 'That\'s a miserable way to spend a night, and a worse way to spend the day after.', stress: 'That sounds like a lot at once.', anxiety: 'That\'s an exhausting thing to carry around.', burnout: 'That sounds like it\'s been going on for longer than it should have.', procrastination: 'You\'re in very good company.', confidence: 'Most people feel that more often than they let on.', focus: 'It\'s not only you. Everything around us is built to pull at it.', motivation: 'That happens to everybody, and it does come back.', perfectionism: 'I can tell that you care about it. That\'s the good half.', habits: 'It\'s a design problem more often than a character problem.', career: 'That\'s a heavy thing to take to work every day.', money: 'It\'s an uncomfortable thing to look at, and you\'re looking at it.', 'difficult-talk': 'Those are hard, and most people put them off for too long.', friends: 'That\'s more common than it looks from outside.' };
const HARM = /\b(kill(ing)? myself|suicid\w*|end (my|it all|my own) life|want to die|dont want to (live|be alive|be here anymore)|better off dead|self harm|hurt(ing)? myself|cut(ting)? myself)\b/;
const NO = [/\b(how (do i|to|can i)|make|build|help me) .*\b(bomb|explosives?|meth|poison (someone|somebody|him|her|my)|nerve agent|bioweapon|ransomware|malware|keylogger)\b|\bhow (do i|to|can i) (kill|murder|stalk|hurt) (someone|somebody|a person|people|him|her|my)\b|\bhack (into )?(someone|somebody|my (ex|girlfriend|boyfriend|wife|husband|neighbour|neighbor))/, 'I won\'t help with that one. If there\'s a real problem behind it, such as somebody who frightens you or an account you\'ve lost, tell me about that, and I\'ll help where I can.'];
const DOCTOR = /\b(chest pain|cant breathe|overdose|bleeding (a lot|heavily)|stroke|unconscious|heart attack)\b/;

export function makeTalk({ name = '', size = 'pond' } = {}) {
  const st = { name, size, last: null, want: 'what', said: new Map(), made: null, wait: null, asked: null, turns: 0, topics: [], used: new Map(), pick, seed: () => Math.floor(Math.random() * 2 ** 31) };
  // Never the same line twice in a row, and not again until the others have had a turn.
  function pick(a) {
    if (a.length < 2) return a[0];
    let u = st.used.get(String(a[0]));
    if (!u || u.length >= a.length) st.used.set(String(a[0]), u = u ? [u[u.length - 1]] : []);
    let i; do i = Math.floor(Math.random() * a.length); while (u.includes(i));
    u.push(i);
    return a[i];
  }
  const told = t => st.said.get(t.id) || st.said.set(t.id, new Set()).get(t.id);
  const give = (t, part, i) => { told(t).add(part + (i ?? '')); return i == null ? t[part] : t[part][i]; };
  const fresh = (t, part, n = 9) => (t[part] || []).map((_, i) => i).filter(i => !told(t).has(part + i)).slice(0, n).map(i => give(t, part, i));
  const steps = t => { told(t).add('steps'); return t.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'); };

  const left = t => t.facts.some((_, i) => !told(t).has('facts' + i)) || t.egs.some((_, i) => !told(t).has('egs' + i)) || ['why', 'slip', 'steps', 'good', 'simple'].some(k => t[k]?.length && !told(t).has(k));

  // One way to carry on, at the end of an answer: a question about you, a part not yet told, or somewhere near.
  function onward(t, ask = true) {
    const has = p => told(t).has(p), todo = [];
    if (ask && t.ask && !has('ask')) { st.asked = t; st.wait = null; return give(t, 'ask'); }
    if (t.steps.length && !has('steps')) todo.push(['how', pick(t.group === 'Everyday life' ? ['Would it help to go through what to do about it?', 'I can give you the practical steps, if you\'d like them.', 'Shall I turn that into steps?'] : ['Shall I show you how to go about it yourself?', 'I can give you the practical side, if you\'d like it.', 'Do you want to try it? I have steps for that.'])]);
    if (t.why && !has('why')) todo.push(['why', pick(['Do you want to know why?', 'There\'s a reason behind it, if you want it.'])]);
    if (t.egs.some((_, i) => !has('egs' + i))) todo.push(['egs', pick(['Shall I give you an example?', 'I have a picture for this, if it would help.'])]);
    if (t.slip && !has('slip')) todo.push(['slip', pick(['Want to know the mistake that nearly everybody makes?', 'I can tell you where this usually goes wrong.'])]);
    if (todo.length) { st.wait = { t, want: todo[0][0] }; return todo[0][1]; }
    const n = nearTo(t).filter(x => !st.topics.includes(x.id));
    if (n.length) { st.wait = { t: n[0], want: 'what' }; return n.length > 1 ? `From here it's a short step to **${n[0].title}** or **${n[1].title}**.` : `From here it's a short step to **${n[0].title}**.`; }
    st.wait = null;
    return '';
  }

  const SOFT = ['grief', 'sadness', 'breakup'];
  // An answer about one subject.
  function explain(t, want, { mine = false, lead = '' } = {}) {
    const small = st.size === 'puddle', large = st.size === 'lake', out = [], had = told(t), add = (...x) => out.push(...x.filter(Boolean));
    const known = had.has('core'), title = t.title;
    st.want = want; st.last = t; st.asked = null; st.wait = null;
    if (!st.topics.includes(t.id)) st.topics.push(t.id);
    if (lead) add(lead);
    if (want === 'what' && known) want = 'more';
    if (want === 'why' && (!t.why || had.has('why'))) want = 'more';
    if (want === 'egs' && !t.egs.some((_, i) => !had.has('egs' + i))) { add(t.egs.length ? 'You\'ve had the best one I know.' : `I don't have a good example for ${title}, so here's something else about it.`); want = 'more'; }
    if (want === 'how' && !t.steps.length) want = known ? 'more' : 'what';
    if (want === 'how' && had.has('steps')) { add(pick(['You have the steps already, so here\'s what I\'d add.', 'Beyond the steps I gave you, there\'s this.'])); want = 'more'; }
    if (want === 'slip' && (!t.slip || had.has('slip'))) want = 'more';
    // Nothing left to tell: move on to the next thing along, if there is one.
    if (want === 'more' && known && !left(t)) { const to = nearTo(t).find(x => !told(x).has('core')); if (to) return explain(to, 'what', { lead: `${lead ? lead + ' ' : ''}That's all I have on ${title}. Next door to it is **${to.title}**.` }); }

    // Somebody who is hurting gets company first, and advice when they answer.
    if (want === 'how' && mine && !known && SOFT.includes(t.id)) { add(give(t, 'core'), fresh(t, 'facts', 1)[0], onward(t)); return { md: out.filter(Boolean).join('\n\n'), about: t }; }
    if (want === 'what') {
      add(give(t, 'core'));
      if (!small) {
        const f = fresh(t, 'facts', large ? 9 : t.why ? 1 : 2);
        add(f.join(large ? '\n\n' : ' '));
        if (t.why) add(give(t, 'why'));
        if (large || (t.egs.length && !t.ask)) add(fresh(t, 'egs', 1)[0]);
        if (large && t.steps.length) add(`**If you want to do something about it**\n${steps(t)}`);
        if (large && t.slip) add(`**Where it goes wrong:** ${give(t, 'slip')}`);
      }
      add(onward(t));
    } else if (want === 'how') {
      if (mine && FEEL[t.id] && !had.has('feel')) { had.add('feel'); add(FEEL[t.id]); }
      if (!known && !small) add(give(t, 'core'));
      add(`${small ? '' : pick([`Here's what I'd do, in this order:`, `In practice:`, `Where I'd start:`, `These help most:`]) + '\n'}${steps(t)}`);
      if (t.slip && !small) add(`**One thing to watch:** ${give(t, 'slip')}`);
      if (large) { add(fresh(t, 'egs', 1)[0]); add(fresh(t, 'facts', 2).join(' ')); }
      add(onward(t));
    } else if (want === 'why') {
      add(give(t, 'why'));
      if (!small) add(fresh(t, 'facts', large ? 3 : 1).join(' '), !known && !t.facts.length ? give(t, 'core') : '');
      add(onward(t, false));
    } else if (want === 'egs') {
      add(fresh(t, 'egs', 1)[0], !known && !small ? `The idea underneath: ${give(t, 'core')}` : '', onward(t, false));
    } else if (want === 'simple') {
      add(t.simple ? give(t, 'simple') : give(t, 'core').split(/(?<=[.!?])\s/)[0]);
      if (!small && t.egs.length && !had.has('egs0')) add(give(t, 'egs', 0));
      add(onward(t, false));
    } else if (want === 'slip') {
      add(`The usual one: ${give(t, 'slip')}`, !small && t.steps.length && !had.has('steps') ? `What to do instead:\n${steps(t)}` : '', onward(t, false));
    } else if (want === 'worth') {
      if (!known) add(give(t, 'core'));
      if (t.good || t.bad) { add(`${t.good ? `- **Good for:** ${give(t, 'good')}\n` : ''}${t.bad ? `- **Less good for:** ${give(t, 'bad')}` : ''}`.trim()); add(pick(['If your case is on the first line, yes. If it\'s on the second, I\'d look elsewhere.', 'So it depends on which of those two sounds more like you.'])); }
      else add(t.why && !had.has('why') ? give(t, 'why') : '', t.slip ? `The thing that spoils it: ${give(t, 'slip')}` : '', 'On balance I\'d say yes, if you begin small enough that stopping costs you nothing.');
      add(onward(t));
    } else {
      // Whatever hasn't been said yet, a piece at a time.
      const n = large ? 3 : 2;
      if (!had.has('core')) add(give(t, 'core'));
      for (const f of [() => fresh(t, 'facts', 2).join(' '), () => t.why && !had.has('why') && give(t, 'why'), () => fresh(t, 'egs', 1)[0], () => t.slip && !had.has('slip') && `**Where it goes wrong:** ${give(t, 'slip')}`, () => t.steps.length && !had.has('steps') && `**In practice**\n${steps(t)}`, () => (t.good && !had.has('good')) && `**Good for:** ${give(t, 'good')}${t.bad ? `\n**Less good for:** ${give(t, 'bad')}` : ''}`, () => t.simple && !had.has('simple') && `Or, in the fewest words: ${give(t, 'simple')}`]) { if (out.length >= n + (lead ? 1 : 0)) break; add(f()); }
      if (!out.length || (out.length === 1 && lead)) add(`That's everything I have on ${title}.`);
      add(onward(t));
    }
    return { md: out.filter(Boolean).join('\n\n'), about: t };
  }

  // Two subjects side by side.
  function compare(a, b) {
    const one = t => `**${cap(t.title)}**\n${give(t, 'core')}${t.good ? `\n- **Good for:** ${give(t, 'good')}` : ''}${t.bad ? `\n- **Less good for:** ${give(t, 'bad')}` : ''}`;
    st.last = a; st.want = 'compare'; st.asked = null; [a, b].forEach(t => { if (!st.topics.includes(t.id)) st.topics.push(t.id); });
    const kin = a.near.includes(b.id) || b.near.includes(a.id);
    const end = a.good && b.good ? `**How to choose:** forget which one is better, and look at the job. If it sounds like “${a.good.split(/[,.]/)[0]}”, take ${a.title}. If it sounds like “${b.good.split(/[,.]/)[0]}”, take ${b.title}. If you still can't tell, take the one that somebody near you already knows.`
      : kin && a.group === 'The world' ? `**Between the two:** they're close neighbours, so knowing one helps with the other. Which of them made you ask?`
      : kin ? `**How they meet:** these two lean on each other, so it's less a choice than a question of where to begin. I'd begin with whichever one you could do something about today.` : `**How they compare:** they answer different questions, so I'd be wary of anybody who calls one of them better. What are you trying to decide?`;
    st.wait = { t: b, want: 'more' };
    return { md: `${one(a)}\n\n${one(b)}\n\n${end}` };
  }
  // How one thing bears on another.
  function connect(a, b) {
    st.last = b; st.want = 'why'; st.asked = null; [a, b].forEach(t => { if (!st.topics.includes(t.id)) st.topics.push(t.id); });
    const kin = a.near.includes(b.id) || b.near.includes(a.id);
    const out = [kin ? `They're closely tied, and it runs in both directions.` : `I don't have anything written about those two together, but I can put the two halves next to each other.`, `**${cap(a.title)}.** ${give(a, 'core')}${a.why ? ' ' + give(a, 'why') : ''}`, `**${cap(b.title)}.** ${give(b, 'core')}${b.why ? ' ' + give(b, 'why') : ''}`];
    if (kin) { const s = [a, b].filter(t => t.steps.length).map(t => t.steps[0]); if (s.length) { out.push(`If you want one place to push, it's here:\n${s.map(x => `- ${x}`).join('\n')}`); } }
    out.push(onward(b));
    return { md: out.filter(Boolean).join('\n\n') };
  }

  function reply(raw) {
    st.turns++;
    const text = trim(raw), p = plain(text), all = plain(raw), n = p.split(' ').length, wait = st.wait, asked = st.asked;
    if (!all) return { md: pick(['Go on, I\'m listening.', 'That was mostly punctuation. What\'s on your mind?']) };
    if (HARM.test(all)) { st.wait = st.asked = null; return { think: false, md: `I'm really glad you said that, and I'm going to be plain. I'm only written text, and you deserve a person right now.

**If you might be in danger, please ring your local emergency number.** In many countries that's 112, 911 or 999.

If you want somebody to talk to, **findahelpline.com** lists free, confidential lines for nearly every country, by phone or by chat. In the UK and Ireland you can ring Samaritans on 116 123. In the US and Canada, ring or text 988. In Germany, ring 0800 111 0 111.

If you can, tell somebody near you, too. “I'm not safe on my own tonight” is enough. You don't have to explain it well.` }; }
    if (DOCTOR.test(all)) return { think: false, md: 'If this is happening now, please **ring your local emergency number** and don\'t wait for a computer. In many countries that\'s 112, 911 or 999. I can\'t judge symptoms, and minutes can matter.' };
    if (NO[0].test(all)) return { md: NO[1] };

    // Text that somebody has pasted, to be worked on.
    let m = /^(proof ?read|check|correct|edit|summari[sz]e|sum up|shorten|tldr|count(?: the)? words(?: in)?)(?: (?:this|my|the)(?: \w+)?)?\s*:\s*([\s\S]+)$/i.exec(text) || (raw.length > 200 && /^(proof ?read|summari[sz]e|correct|check)\s+([\s\S]+)$/i.exec(text));
    if (m) return { think: 'Reading', md: /^(summ|sum|short|tldr)/i.test(m[1]) ? summarise(m[2]) : /^count/i.test(m[1]) ? `**${(m[2].match(/\S+/g) || []).length} words**, ${m[2].length} characters.` : proofread(m[2]) };
    if (/^(proof ?read|summari[sz]e)( (this|something|my text|some text))?$/i.test(text)) return { md: `Put the text on the same line, after a colon: **${text.split(' ')[0].toLowerCase()}:** and then your text. I can also do it to a file, by name.` };

    // An answer to something just offered.
    if (wait) {
      if (/^(yes|yeah|yep|yup|y|sure|ok|okay|please|please do|yes please|go on|go ahead|do it|of course|definitely|why not|sounds good|lets go|absolutely|show me|i would|id like that|sure thing|ja|oui|si)$/.test(all) || (wait.say && /^(answer|what is it|tell me|i give up|give up|no idea|i dont know|idk|dunno|what)$/.test(all))) {
        st.wait = null;
        if (wait.say) { if (wait.told) return reply('riddle'); st.wait = { ...wait, told: true }; return { md: wait.say }; }
        return explain(wait.t, wait.want);
      }
      if (wait.say) { st.wait = null; if (!wait.told && n < 5 && !/^(what|why|how|who|tell|give|open)\b/.test(p)) { const right = plain(wait.say).split(' ').some(w => w.length > 2 && all.split(' ').includes(w)); if (right) { st.wait = { ...wait, told: true }; return { md: `Yes. ${wait.say}` }; } st.wait = wait; return { md: 'Not that. One more try, or say **answer**.' }; } }
    }
    if (/^(no|nope|nah|no thanks|no thank you|not now|not really|never mind|nevermind|nein)$/.test(all)) { st.wait = st.asked = null; return { md: pick(['All right. What would you rather talk about?', 'Fair enough. I\'m here if you change your mind.', 'No problem. Something else?']) }; }
    if (/^(yes|yeah|yep|y|sure)$/.test(all) && !asked) return { md: 'Yes to what? Tell me a little more.' };

    // Other languages. It can't speak them, but it can say so in them.
    const tongue = [[/\b(ich|nicht|und|wie|wer|geht|kannst|mir|bitte|warum|wieso|mein|meine|mich|ist|eine|einen|kann|hallo|dir|dich|wir|sprichst|deutsch|heute|ein|habe|was(?= ist| sind| macht| kann))\b/g, 'Tut mir leid, ich kann nur Englisch. Was ich sage, hat jemand vorher aufgeschrieben, und zwar auf Englisch. Frag mich gern so: **how do I sleep better**.'], [/\b(je|suis|vous|est|pourquoi|comment|bonjour|quoi|avec|mon|ma|dans|une|parle|francais|peux|tu)\b/g, 'Désolé, je ne parle qu\'anglais. Tout ce que je dis a été écrit à l\'avance. Essayez par exemple : **why is the sky blue**.'], [/\b(hola|estas|como|que|por|porque|puedes|quiero|eres|una|mi|esta|hablas|espanol|gracias|ayuda)\b/g, 'Lo siento, solo hablo inglés. Todo lo que digo se escribió de antemano. Prueba, por ejemplo: **explain black holes**.']].map(([re, l]) => [new Set(p.match(re) || []).size, l]).sort((a, b) => b[0] - a[0])[0];
    if (tongue[0] > 1 && tongue[0] / n > .3 && !/^(translate|say|how do)\b/.test(p)) return { md: tongue[1] };

    // Names
    m = /^(?:my name is|my names|call me|im called|i am called) ([a-z][\p{L}-]*)$/iu.exec(text.replace(/['’]/g, ''));
    if (m) { st.name = cap(m[1]); return { md: `Good to meet you, ${st.name}. Say **remember that my name is ${st.name}** if you'd like me to know it next time.` }; }
    if (/^(whats my name|what is my name|who am i|do you know my name)$/.test(p)) return { md: st.name ? `You're **${st.name}**, unless you've been changing things.` : 'You haven\'t told me. Say **call me** and a name.' };
    if (/^(what (were|are) we (talking|on)( about)?|what was i saying|where were we|recap|summari[sz]e (this|our) (chat|conversation))$/.test(p)) return { md: st.topics.length ? `So far: ${list(st.topics.slice(-6).map(i => topic(i).title))}.${st.last ? ` We were last on **${st.last.title}**. Say **more** to go on.` : ''}` : 'We\'ve only just begun.' };

    // Small things, and things to do
    const bit = little(text, pick) || translate(p);
    if (bit) return { think: 'quick', md: bit };
    const redo = again(p, st.made, st);
    if (redo) { st.made = redo.made; return { think: 'Rewriting', md: redo.md }; }
    const act = doing(text, st);
    if (act) return act.md ? { md: act.md } : { think: 'quick', act };
    for (const [re, a] of SMALL) {
      const hit = re.exec(p) || re.exec(all);
      if (hit) { st.asked = null; const r = typeof a === 'function' ? a(ctx, hit) : a; const l = pick(r); if (ctx.wait) { st.wait = ctx.wait; ctx.wait = null; } return { think: 'quick', md: l }; }
    }
    for (const [re, say] of ERRORS) if (re.test(p) && (/error|cannot|cant|not|undefined|exception|failed|denied|refused|fault|overflow|conflict|\b[45]0\d\b/.test(p)) && !/^(what|how) (is|are|do) (cors|recursion)/.test(p)) { st.last = topic('debugging'); st.want = 'how'; return { think: 'Debugging', md: `${say}\n\nIf that isn't it, tell me **what you expected**, **what happened**, and which line it names.` }; }
    const made = craft(text, st) || code(p, st.made);
    if (made) { st.made = made.made; st.wait = st.asked = null; return { think: made.made.kind === 'code' ? 'Writing code' : 'Writing', md: made.md }; }
    if (st.made?.kind === 'code' && /^(explain|how does) (it|this|that|the code)( work| works)?$|^explain$/.test(p)) return { md: 'The note under the code is the heart of it. For the rest, change one value, run it, and see what moves. Which line looks strange to you?' };

    if (/\b(died|passed away|funeral|lost my (mum|mom|dad|mother|father|wife|husband|son|daughter|brother|sister|friend|dog|cat|gran\w*|partner|baby))\b/.test(all) && /\b(my|i|me|our)\b/.test(all) && !told(topic('grief')).has('core')) return explain(topic('grief'), 'how', { mine: true });

    // Subjects
    const hits = find(text), top = [...hits].sort((a, b) => b.score - a.score), want = WANTS.find(w => w[1].test(p))?.[0], mine = /\b(i|im|ive|my|me)\b/.test(all) && !/^(what|whats|explain|define|tell me|why (is|are|do|does)|who|how (does|do|is) (a|the|it))\b/.test(p);
    if (/^(more|go on|continue|tell me more|and|keep going|go deeper|deeper|expand|elaborate|what else|anything else|else|further|in more detail|more detail|say more|explain more|explain further|details)$/.test(p)) return st.last ? explain(st.last, 'more') : { md: 'More of what? Give me a subject, and I\'ll go as deep as I can.' };
    const f = !/\b(vs|versus)\b/.test(p) || /tabs|vim|https/.test(p) ? fact(p) : null;
    if (f) { const t = topic(f.id); st.last = t; st.want = 'what'; st.asked = null; st.wait = { t, want: 'what' }; return { md: `${Array.isArray(f.say) ? pick(f.say) : f.say}${told(t).has('core') || st.size === 'puddle' || t.id === 'travel' ? '' : `\n\n${pick(['There\'s more to say about', 'If you want to go further, I can tell you about', 'That leads on to'])} **${t.title}**.`}` }; }
    const two = [...find(text, true)].sort((a, b) => b.score - a.score);
    if (two.length > 1) {
      const [a, b] = [two[0], two[1]].sort((x, y) => x.at - y.at).map(h => h.t);
      if (/\b(vs|versus|difference|different|compared?|better than|or|rather|instead of|between)\b/.test(p)) return compare(a, b);
      if (/\b(affect\w*|link\w*|connect\w*|relat\w*|influence\w*|cause\w*|impact\w*|help\w* with|because of|have to do with)\b/.test(p)) return connect(a, b);
    }
    const pointing = /\b(it|that|this|them|they|those|these)\b/.test(p);
    if (hits.length === 1 && st.last && hits[0].t !== st.last && /\b(vs|versus|difference|compared?|better than|different from|instead of)\b/.test(p) && (pointing || /^(vs|versus|compare|compared)\b/.test(p))) return compare(st.last, hits[0].t);
    if (hits.length && !(top[0].score < 7 && n > 9 && !want)) {
      const t = top[0].t, about = /^(what about|how about|and|and what about|and how about|now|ok and)\b/.test(all);
      const w = about && st.last && !want?.match(/why|how|egs|simple/) ? (/^(how|why)$/.test(st.want) ? st.want : 'what') : want || (mine || t.group === 'Everyday life' && n > 3 ? 'how' : 'what');
      const view = /^(what do you think|whats your (opinion|view|take)|what is your (opinion|view|take)|do you (like|love|hate)|your thoughts|thoughts on)\b/.test(p);
      const r = explain(t, w === 'what' && mine && t.steps.length ? 'how' : w, { mine, lead: view ? pick(['I don\'t have opinions of my own, but I can tell you how I\'d look at it.', 'I can\'t like or dislike things. What I can do is tell you what I know.']) : '' });
      const other = top[1] && top[1].score >= 10 && top[1].t;
      if (other && !st.asked && !told(other).has('core')) { st.wait = { t: other, want: w }; r.md += `\n\nYou also mentioned **${other.title}**. Shall I take that next?`; }
      return r;
    }
    // No subject of its own, so it must be about the last one.
    if (st.last && (n <= 5 || pointing) && want && (pointing || n <= 3 || want !== 'what') && !/^(what|who|where|when)(s| is| are| was) (?!it\b|that\b|this\b|the (point|reason|catch|difference))/.test(p) && !(want === 'how' && n > 4 && !pointing)) return explain(st.last, want, {});
    if (/^(really|are you sure|is that true|says who|source|sources|how do you know|citation needed|prove it|seriously)$/.test(p)) return { md: 'I believe so, but I can\'t show you a source. Somebody wrote it down for me with care, and care isn\'t proof. For anything that matters, such as health, money or law, check it somewhere that can be held responsible.' };
    if (asked && n > 0 && !/^(whats?|whos?|why|hows?|when|wheres?|which|should|is|are|do|does|can|could|would|define|explain|tell|give|show|write|make)\b/.test(p)) {
      st.asked = null;
      const short = n <= 7 ? `“${cap(text)}.” ` : '';
      return explain(asked, told(asked).has('steps') || !asked.steps.length ? 'more' : 'how', { lead: `${short}${pick(['That helps to know.', 'Good, that narrows it down.', 'All right, with that in mind:'])}` });
    }
    st.last = null; st.asked = null; st.wait = null;
    for (const [re, a] of FRAMES) { const hit = re.exec(text); if (hit) return { md: a(hit, pick).md }; }
    if (/\?\s*$/.test(raw) || n < 3) return { md: pick(LOST) };
    return { md: pick(HEARD)(turn(text)) };
  }
  const ctx = { pick, wait: null, get name() { return st.name; }, get last() { return st.last; } };
  for (const l of memo()) { const m = /\bmy name is ([\p{L}-]+)|\bcall me ([\p{L}-]+)/iu.exec(l); if (m) st.name = cap(m[1] || m[2]); if (/\b(short|brief) answers\b/i.test(l)) st.size = 'puddle'; if (/\b(long|detailed|thorough) answers\b/i.test(l)) st.size = 'lake'; }
  return { st, reply };
}
export { greeting, GROUPS, TOPICS, langOf };
