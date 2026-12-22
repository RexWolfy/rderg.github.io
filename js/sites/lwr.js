// Lower Wickling Railway. The International Typographic Style: a grid, one typeface, and facts.
import { about } from './kit.js';
import { W, is } from '../story/index.js';

export const fonts = ['400 16px Inter', '700 16px Inter'];
// One train goes from end to end and back, all day. Minutes from Lower Wickling.
const LINE = [['Lower Wickling', 0], ['Upper Wickling', 6], ['Wickling Parkway', 11], ['Little Thrum', 19], ['Thrum Junction', 24], ['Nether Gasp', 33], ['Gasp Tunnel Halt', 37], ['Gasp-on-Sea', 45]];
const END = 45, REST = 3, LOOP = (END + REST) * 2;
const WHY = ['The driver is looking at a heron', 'Leaves on the line. Nice ones', 'Waiting for a passenger who said they were coming', 'A sheep has a valid ticket', 'The guard is telling a story', 'The signal is orange, which is not a decision', 'Someone pulled the cord to see', 'Fog, or possibly the kettle'];
const minutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
const clock = m => { m = ((Math.floor(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const late = m => { const n = Math.floor(m / LOOP); return [3, 0, 4, 7, 0, 2, 11, 5][n % 8]; };

// Every departure from one station after `from`. `way` is 1 towards the sea, -1 towards home.
function leaving(i, from, way) {
  const out = [], m = LINE[i][1];
  for (let start = Math.floor(from / LOOP) * LOOP - LOOP; out.length < 6; start += LOOP) {
    const t = way > 0 ? start + m : start + END + REST + (END - m);
    if (t >= from && !(way > 0 && i === LINE.length - 1) && !(way < 0 && i === 0)) out.push({ t, way });
    if (start > from + LOOP * 8) break;
  }
  return out;
}
function train() {
  const t = minutes() % LOOP;
  if (t <= END) return { m: t, way: 1 };
  if (t < END + REST) return { m: END, way: 0 };
  if (t <= END * 2 + REST) return { m: END - (t - END - REST), way: -1 };
  return { m: 0, way: 0 };
}

const NOTE = about('Set in one typeface', `<p>About this design: Swiss Style, or the International Typographic Style, from Zürich and Basel in the 1950s. Designers such as Josef Müller-Brockmann thought that a page should be ordered like a good timetable, so this one is a timetable.</p><p>Twelve columns decide where everything starts. Text is set flush left and ragged right. Size and empty space show what matters, so nothing needs a box or an ornament. There is one colour, and it means the railway.</p>`);
const frame = (big, inner) => `<header class="grid top"><a class="mark" href="/">LWR</a><nav><a href="/">Times</a><a href="/conditions">Conditions</a><a href="/lost">Lost property</a></nav><p class="now"></p></header>${big}${inner}<footer class="grid"><p>Lower Wickling Railway<br>Since 1871, with a gap</p><p>Enquiries<br>Ask Maureen</p>${NOTE}</footer>`;

export default function (ctx) {
  const tick = () => { const n = ctx.$('.now'); if (n) n.textContent = clock(minutes()); };
  if (ctx.path === '/') times(ctx);
  else if (ctx.path === '/conditions') conditions(ctx);
  else if (ctx.path === '/lost') lost(ctx);
  else return ctx.missing();
  tick();
  ctx.every(1000, tick);
}

function times(ctx) {
  ctx.title('Lower Wickling Railway');
  const options = LINE.map(([n], i) => `<option value="${i}">${n}</option>`).join('');
  ctx.html(frame(`<section class="hero"><p class="due"></p><h1></h1></section>`, `
    <section class="grid plan"><h2>Journey</h2><div class="pickers"><label>From<select id="from">${options}</select></label><label>To<select id="to">${options}</select></label></div><p class="answer" aria-live="polite"></p></section>
    <section class="grid board"><h2>Departures</h2><table><thead><tr><th>Time</th><th>Destination</th><th>Expected</th></tr></thead><tbody></tbody></table></section>
    <section class="grid where"><h2>The train</h2><div class="line"><ol>${LINE.map(([n, m]) => `<li style="--m:${m / END}"><span>${n}</span></li>`).join('')}</ol><i class="dot"></i></div><p class="spot"></p></section>`));
  const from = ctx.$('#from'), to = ctx.$('#to');
  [from.value, to.value] = ctx.load('trip', ['0', '7']);
  function draw() {
    const a = +from.value, b = +to.value, now = minutes(), ahead = b === a ? 0 : Math.sign(b - a);
    ctx.save('trip', [from.value, to.value]);
    const list = [...leaving(a, now, 1), ...leaving(a, now, -1)].sort((x, y) => x.t - y.t).slice(0, 6), next = list[0];
    ctx.$('tbody').innerHTML = list.map(d => { const l = late(d.t); return `<tr><td>${clock(d.t)}</td><td>${d.way > 0 ? LINE[7][0] : LINE[0][0]}</td><td>${l ? `<b>${clock(d.t + l)}</b> <span>${WHY[Math.floor(d.t / LOOP * 2) % WHY.length]}</span>` : 'On time'}</td></tr>`; }).join('');
    const l = late(next.t);
    ctx.$('.due').textContent = `Next from ${LINE[a][0]}`;
    ctx.$('h1').innerHTML = l ? `The ${clock(next.t)}<br>is the ${clock(next.t + l)}.` : `The ${clock(next.t)}<br>is the ${clock(next.t)}.`;
    if (!ahead) { ctx.$('.answer').innerHTML = `You are already there. <span>Single 0.00</span>`; return; }
    const d = leaving(a, now, ahead)[0], long = Math.abs(LINE[b][1] - LINE[a][1]);
    ctx.$('.answer').innerHTML = `Leave ${clock(d.t + late(d.t))}. Arrive ${clock(d.t + late(d.t) + long)}. <span>${long} minutes, ${Math.abs(b - a)} ${Math.abs(b - a) === 1 ? 'stop' : 'stops'}, no changes. There is nothing to change to.</span>`;
  }
  function move() {
    const t = train(), i = LINE.findLastIndex(([, m]) => m <= t.m + .01);
    ctx.$('.dot').style.setProperty('--m', t.m / END);
    ctx.$('.spot').textContent = t.way === 0 ? `Standing at ${LINE[i][0]}. The driver has gone to look at the sea or the car park.`.replace('the sea or the car park', i ? 'the sea' : 'the car park') : Math.abs(LINE[i][1] - t.m) < .5 ? `Calling at ${LINE[i][0]}.` : `Between ${LINE[i][0]} and ${LINE[i + 1][0]}, going ${t.way > 0 ? 'out' : 'home'}.`;
  }
  from.addEventListener('change', draw); to.addEventListener('change', draw);
  draw(); move();
  ctx.every(1000, move); ctx.every(20000, draw);
}

function conditions(ctx) {
  ctx.title('LWR: Conditions of carriage');
  const rules = ['A ticket is valid for one person. A child counts as one person. So does a swan.', 'Passengers face the direction of travel, or the past.', 'The quiet coach is every coach. There is one coach.', 'Hot food may be eaten. Cheese must be declared.', 'Umbrellas are closed on the train. If it is raining on the train, tell the guard.', 'Bicycles travel free. They must know where they are going.', 'The emergency cord is for emergencies. A heron is not an emergency.', 'We do not apologise for delays. We explain them.', 'Gasp Tunnel Halt has no exit. Consider this before you get off.'];
  ctx.html(frame(`<section class="hero"><h1>Conditions<br>of carriage</h1></section>`, `<ol class="rules">${rules.map((r, i) => `<li class="grid"><b>${i + 1}</b><p>${r}</p></li>`).join('')}</ol>`));
}
function lost(ctx) {
  ctx.title('LWR: Lost property');
  const rows = [['4 Dec', 'Umbrella, black', 'Wickling Parkway', '61 of these'], ['9 Dec', 'Trombone', 'Little Thrum', 'Still warm'], ['11 Dec', 'Left sock', 'Thrum Junction', 'Refuses to give a statement'], ['12 Dec', 'A single brick', 'Nether Gasp', 'No note'], ['15 Dec', 'Essay, 9 pages', 'Upper Wickling', 'Quite good'], ['16 Dec', 'Moth', 'Lower Wickling', 'Has settled in'], ['18 Dec', 'Sense of direction', 'Gasp Tunnel Halt', 'Owner cannot find us'], ['19 Dec', 'Umbrella, black', 'On the train', '62 of these'], ...(is('done') ? [W.lost] : [])];
  ctx.html(frame(`<section class="hero"><h1>Lost,<br>and found.</h1></section>`, `<section class="grid board lostlist"><h2>${rows.length} items</h2><table><thead><tr><th>Date</th><th>Item</th><th>Found</th><th>Remarks</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="answer">Collect from Maureen at Lower Wickling. <span>Describe the item. Do not say “umbrella”.</span></p></section>`));
}
