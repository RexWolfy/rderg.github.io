// The few things rdrg can do on this computer. Each becomes an ordinary Terminal command, so you can see exactly what it is.
import * as fs from '../core/fs.js';
import { WALLPAPERS } from '../core/wallpaper.js';
import { ACCENTS } from '../core/settings.js';
import { apps } from '../core/wm.js';
import { GAMES } from '../games/index.js';
import { SITES } from '../sites/index.js';
import { plain } from './know.js';
import { proofread, summarise } from './craft.js';

export const quote = s => `"${s.replace(/(["\\$`])/g, '\\$1')}"`;
export const MEMO = fs.HOME + '/RDRG.md';
export const memo = () => fs.exists(MEMO) && !fs.isDir(MEMO) ? fs.read(MEMO).split('\n').filter(l => /^\s*[-*] /.test(l)).map(l => l.replace(/^\s*[-*] /, '').trim()).filter(Boolean) : [];
const HEAD = '# RDRG.md\n\nrdrg reads this file when it starts. Every line that begins with "- " is something to remember.\n\n';

// Finds a file by the name somebody would say. Looks in the usual folders.
function look(name) {
  const want = plain(name.replace(/^(the |my |this )?(file |files? called |document )?/i, '').replace(/\s+file$/i, '')), hits = [];
  if (!want) return null;
  const walk = d => fs.list(d).forEach(i => { if (i.name[0] === '.') return; if (i.node.dir) walk(i.path); else if (!i.node.app) { const n = plain(i.name), bare = plain(i.name.replace(/\.\w+$/, '')); if (n === want || bare === want) hits.unshift(i.path); else if (want.length > 3 && n.includes(want)) hits.push(i.path); } });
  walk(fs.HOME);
  return hits[0] || null;
}
const free = (folder, name) => fs.nice(fs.freeName(folder, name));

// Returns { line, ask, before, say } for a command, { md } for an answer, or null when it isn't something to do.
export function doing(raw, st) {
  const line = raw.trim().replace(/[?.!]+$/, '').replace(/^(?:please |can you |could you |would you |will you |now |go ahead and |i want (?:you )?to )+/i, '').replace(/ please$/i, ''), p = plain(line);
  let m;
  // Looks
  if (/^(switch|change|go|turn|set|use|enable|activate|make it|make the screen)?( it| on| the)*( to| into)?( the)?( theme to)? ?(dark|night)( mode| theme)?( on)?$/.test(p) && p !== 'night') return { line: 'theme dark', ask: 'Switch to the dark look', say: 'Done. It\'s dark now. **Switch to light mode** brings the day back.' };
  if (/^(switch|change|go|turn|set|use|enable|activate|make it)?( it| on| the)*( to| into)?( the)?( theme to)? ?(light|bright|day)( mode| theme)( on)?$|^(make it|go) (light|bright)$|^turn off dark mode$/.test(p)) return { line: 'theme light', ask: 'Switch to the light look', say: 'Done. It\'s light again.' };
  if (/\b(wallpaper|background)\b/.test(p) && /\b(change|set|use|make|switch|give|put|new|different|another|random)\b/.test(p)) {
    const ids = Object.keys(WALLPAPERS), id = ids.find(i => p.includes(i));
    if (!id && !/\b(random|another|different|new|any|surprise|change|switch)\b/.test(p)) return { md: `I can set any of these: ${ids.map(i => `**${i}**`).join(', ')}. Say, for example, “use the aurora wallpaper”.` };
    const w = id || st.pick(ids);
    return { line: 'wallpaper ' + w, ask: `Change the wallpaper to ${w}`, say: id ? `That's **${w}** up. It suits the room.` : `I picked **${w}**. Ask again if you'd like another.` };
  }
  if ((m = /\bdock\b.*\b(left|right|top|bottom)\b/.exec(p)) && /\b(move|put|set|place|switch|change)\b/.test(p)) return { line: 'dock ' + m[1], ask: `Move the Dock to the ${m[1]}`, say: `The Dock is at the ${m[1]} now.` };
  if ((m = /\b(accent|button colou?rs?|highlight colou?r)\b/.exec(p)) && /\b(change|set|make|use|switch)\b/.test(p)) { const a = Object.keys(ACCENTS).find(x => p.split(' ').includes(x)); return a ? { line: 'accent ' + a, ask: `Make the buttons ${a}`, say: `Buttons are ${a} from now on.` } : { md: `The colours I have are ${Object.keys(ACCENTS).join(', ')}.` }; }
  // Going places
  if ((m = /^(?:play|start|open|launch|run) (?:the game |a game of )?(.+?)(?: game)?$/.exec(p))) { const g = GAMES.find(x => x.name.toLowerCase() === m[1]); if (g) return { line: 'play ' + g.name.toLowerCase(), say: `${g.name} is open. Good luck.` }; }
  if ((m = /^(?:open|launch|start|show me|go to|take me to) (?:the |up )?(.+?)(?: app)?$/.exec(p))) {
    const a = Object.values(apps).find(x => plain(x.name) === m[1] || plain(x.name).replace(/^the /, '') === m[1]) || (m[1] === 'browser' && apps.paddle) || (m[1] === 'casino' && apps.deepend);
    if (a) return { line: `open ${/\s/.test(a.name) ? quote(a.name) : a.name.toLowerCase()}`, say: `${a.name} is open.` };
    const s = SITES.find(x => m[1] === x.id || m[1] === x.id + ' pond' || m[1] === plain(x.name) || plain(x.name).replace(/^the /, '') === m[1]);
    if (s) return { line: 'browse ' + s.host, say: `There you go. That's ${s.name}.` };
    const f = /\bopen\b/.test(p) && look(line.replace(/^\w+\s+(the |up )?/i, ''));
    if (f) return { line: `open ${quote(fs.nice(f))}`, say: 'It\'s open in its own window.' };
  }
  if ((m = /^(?:search|look|google|dredge)(?: (?:the )?(?:pond|web|internet|online))?(?: for| up)? (.+?)(?: (?:on|in) the (?:pond|web|internet))?$/i.exec(line)) && /pond|web|internet|online|google|dredge|^search for|^look up/i.test(line)) return { line: 'dredge ' + quote(m[1]), raw: true, say: r => r.trim() ? 'That\'s what came up in the net. Say **open** and a name to go there.' : `Nothing on the Pond about ${m[1]}. It's a small pond.` };
  // Reading
  if (/^(list|show|what are|whats in|what is in|ls)( me)?( all)?( of)?( my| the)? ?(files|folders|documents|home|home folder|everything here)( i have| here)?$/.test(p)) return { line: 'tree ~', raw: true, say: 'Ask me to **read** or **summarise** any of them.' };
  if ((m = /^(read|summari[sz]e|sum up|proofread|check|review|explain|whats in|what is in|what does|show me|look at|print|tell me about) (.+?)(?: say| says)?$/i.exec(line.replace(/[’']s in/i, 's in'))) && !/:/.test(line)) {
    const f = /\.\w{2,5}$|\bfile\b|\bdocument\b/i.test(m[2]) || /^(read|summ|sum|proof|review|print)/i.test(m[1]) ? look(m[2].replace(/^@/, '')) : null;
    if (f && fs.kind(f) === 'text') {
      const verb = m[1].toLowerCase(), t = fs.read(f), cmd = `cat ${quote(fs.nice(f))}`;
      return { line: cmd, fold: true, raw: true, say: () => /^summ|^sum/.test(verb) ? summarise(t) : /^proof|^check|^review/.test(verb) ? proofread(t) : `That's **${fs.base(f)}**, ${(t.match(/\S+/g) || []).length} words long. I can **summarise** it or **proofread** it, if that helps.`, about: f };
    }
    if (f && fs.kind(f) === 'picture') return { line: `look ${quote(fs.nice(f))}`, raw: true, say: 'That\'s as close as I get to seeing it. What is it?' };
    if (/^(read|print)$/i.test(m[1]) && /\./.test(m[2])) return { md: `I can't find a file called ${m[2]}. Say **show my files** to see what's there.` };
  }
  // Writing
  if ((m = /^(?:save|keep|store|write)(?: (?:it|this|that|the .+?))?(?: (?:as|to|in|into|under) (?:a file )?(?:called )?(.+))?$/i.exec(line)) && /^(save|keep|store)|(^write (it|this|that) )/i.test(line)) {
    if (!st.made) return { md: 'There\'s nothing to save yet. Ask me to write something first: an email, a poem, a plan or a piece of code.' };
    const name = m[1] && !/^(a )?(file|documents?)$/i.test(m[1]) ? m[1].replace(/^["“]|["”]$/g, '').replace(/[\/\\:*?"<>|]/g, '') : st.made.name, to = free(fs.HOME + '/Documents', /\.\w+$/.test(name) ? name : name + '.txt');
    return { line: `echo … > ${quote(to)}`, ask: `Write a new file, ${to}`, show: st.made.text, act: () => { const at = fs.resolve(to, fs.HOME); fs.mkdir(fs.parent(at), true); fs.write(at, st.made.text); return `${st.made.text.trim().split('\n').length} lines written`; }, say: `Saved. It's in your Documents, as **${to.split('/').pop()}**. You can change it in Scribble.` };
  }
  if ((m = /^(?:make|create|add|new)(?: a| me a)?(?: new)? folder(?: called| named)? (.+)$/i.exec(line))) return { line: `mkdir ${quote('~/' + m[1].replace(/^["“]|["”]$/g, ''))}`, ask: `Make a folder called ${m[1]}`, say: 'The folder is in your home folder.' };
  if ((m = /^(?:delete|remove|trash|throw away|erase) (.+)$/i.exec(line))) { const f = look(m[1]); if (f) return { line: `trash ${quote(fs.nice(f))}`, ask: `Move ${fs.nice(f)} to the Trash`, always: false, say: 'It\'s in the Trash. You can put it back from there, for as long as you don\'t empty it.' }; if (/\bfile\b|\.\w{2,4}$/.test(m[1])) return { md: `I can't find ${m[1]}, so there's nothing for me to throw away.` }; }
  // Remembering
  if ((m = /^(?:remember|note|make a note|dont forget|don['’]t forget)(?: that| this)?:? (.+)$/i.exec(line)) && !/^(me|us)$/i.test(m[1])) {
    const fact = m[1].trim();
    return { line: `echo ${quote('- ' + fact)} >> ~/RDRG.md`, ask: 'Add a line to my memory file, ~/RDRG.md', act: () => { fs.write(MEMO, fs.exists(MEMO) ? '- ' + fact + '\n' : HEAD + '- ' + fact + '\n', fs.exists(MEMO)); return '1 line added'; }, say: 'I\'ll remember that next time, too. It\'s a plain file, so you can change it or throw it away.' };
  }
  if (/^(what do you (remember|know)( about me)?|what have you remembered|show( me)? your memory|memory)$/.test(p)) { const l = memo(); return { md: l.length ? `From **~/RDRG.md**:\n\n${l.map(x => `- ${x}`).join('\n')}` : 'Nothing yet. Say **remember that** and something, and I\'ll keep it in a file in your home folder.' }; }
  if (/^(hum|play)( me)?( some)? (music|something|a song|a tune)$/.test(p)) return { line: 'hum', raw: true, say: 'Say **open ditty** to play one properly, or type **!hum** and a name.' };
  if (/^(roll|throw) \d*d\d+$/.test(p)) return { line: p.replace('throw', 'roll'), raw: true, say: '' };
  if (/^(how am i doing|my scores?|show my scores?|high ?scores?)$/.test(p)) return { line: 'scores', raw: true, say: 'Filled dots are badges you\'ve won.' };
  return null;
}
export const newMemo = () => { fs.write(MEMO, HEAD + '- Keep this file short.\n'); };
