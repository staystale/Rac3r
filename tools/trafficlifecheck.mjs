// trafficlifecheck.mjs - node test of the traffic style (src/ai/trafficStyle.ts), its shift by the
// clock (trafficLife.ts) and the two odd drivers (trafficQuirk.ts). node tools/trafficlifecheck.mjs
import { DEFAULT_TRAFFIC_STYLE as BASE, trafficStyleOf, mixed } from '../src/ai/trafficStyle.ts';
import { HOURS, lifeStyle } from '../src/ai/trafficLife.ts';
import { ASLEEP_RATE_MPS, VERY_WIDTH_M, WEAVE_M, WEAVE_PERIOD_S, clampOff, newQuirk, paceOf,
  stepQuirk, weaveOff }
  from '../src/ai/trafficQuirk.ts';

let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
check('today\'s style: the old constants', BASE.driving.headway === 1.1 && BASE.driving.gap0 === 5
  && BASE.driving.indicateS === 1.3 && BASE.driving.latV === 0.9 && BASE.driving.fastShare === 0.2
  && BASE.driving.laneChange === 0.004 && BASE.driving.overtake === 0.3
  && BASE.driving.cruiseKmh === 0 && BASE.driving.driftShare === 0 && BASE.driving.wobbleShare === 0
  && Object.values(BASE.mix).every((part) => part === 1));
check('no preset is today\'s style, a table with every multiplier 1 is returned as it is',
  trafficStyleOf('') === BASE && trafficStyleOf('nothing') === BASE
  && mixed([['a', 1]], BASE.mix).length === 1);
const table = [['transfit-van', 2], ['skool-bus', 1], ['em3-e46', 1], ['hatch-fwd', 5]];
const vans = mixed(table, trafficStyleOf('Mvan').mix);
check('MORE VANS weighs the vans up only', vans[0][1] === 12 && vans.slice(1)
  .every(([, weight], at) => weight === table[at + 1][1]));
const both = trafficStyleOf('Mquick+Dslow');
check('presets join: the mix of one and the driving of the other', both.mix.quick === 8
  && both.driving.cruiseKmh === -15 && both.driving.fastShare === 0.05);
const night = lifeStyle(BASE, 1.5, 0), noon = lifeStyle(BASE, 12, 1);
check('01:30 in winter: 6 % drifters, 9 % wobblers, 4 km/h slower, gaps 15 % bigger',
  night.driving.driftShare === 0.06 && Math.abs(night.driving.wobbleShare - 0.09) < 1e-9
  && night.driving.cruiseKmh === -4 && Math.abs(night.driving.headway - 1.265) < 1e-9);
check('noon in spring: no odd drivers, lorries x1.2, the rest as today\'s', noon.driving
  .driftShare === 0 && noon.mix.rig === 1.2 && noon.driving.headway === 1.1);
const hourly = Array.from({ length: 24 }, (_, hour) => lifeStyle(BASE, hour, 1));
const mean = (pick) => hourly.reduce((sum, style) => sum + pick(style), 0) / 24;
console.log('life over a day (spring): lorries x' + mean((style) => style.mix.rig).toFixed(2)
  + ' vans x' + mean((style) => style.mix.van).toFixed(2) + ' drifters '
  + (mean((style) => style.driving.driftShare) * 100).toFixed(1) + ' % wobblers '
  + (mean((style) => style.driving.wobbleShare) * 100).toFixed(1) + ' %');
check('over a day the lorries and vans keep today\'s balance (within 10 %)',
  Math.abs(mean((style) => style.mix.rig) - 1) < 0.1
  && Math.abs(mean((style) => style.mix.van) - 1) < 0.1);
check('the hours table runs from 0 and rises', HOURS[0].from === 0
  && HOURS.every((row, at) => !at || row.from > HOURS[at - 1].from));
// the odd drivers: a drifter's swing stays inside WEAVE_M and is slower than a lane change
let seed = 7;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const open = { minOff: -20, maxOff: 20, ents: [] };
let widest = 0, fastest = 0, slowest = 9, quickest = 0;
for (let car = 0; car < 200; car++) {
  const drift = { quirk: newQuirk(rnd, 'drift', [1, 0, 0]), lane: 1, laneT: 1, laneOff: 0 };
  const wobble = { quirk: newQuirk(rnd, 'wobble'), lane: 1, laneT: 1, s: 0, off: 0 };
  let last = weaveOff(drift, open);
  for (let step = 0; step < 6000; step++) {
    stepQuirk(drift, 0.05); stepQuirk(wobble, 0.05);
    const now = weaveOff(drift, open);
    widest = Math.max(widest, Math.abs(now));
    fastest = Math.max(fastest, Math.abs(now - last) / 0.05);
    last = now;
    const pace = paceOf(wobble, []);
    slowest = Math.min(slowest, pace); quickest = Math.max(quickest, pace);
  }
}
console.log('drifter: widest ' + widest.toFixed(2) + ' m, fastest ' + fastest.toFixed(2)
  + ' m/s; wobbler pace ' + slowest.toFixed(2) + '-' + quickest.toFixed(2));
check('a drifter swings no wider than ' + WEAVE_M + ' m and slower than a lane change (0.9 m/s)',
  widest <= WEAVE_M + 1e-9 && fastest < 0.9 && WEAVE_PERIOD_S >= 8);
check('a wobbler keeps 0.75-1.1 of its speed', slowest > 0.75 && quickest < 1.11);
const changing = { quirk: newQuirk(rnd, 'drift', [1, 0, 0]), lane: 0, laneT: 1, laneOff: 0 };
stepQuirk(changing, 3);
check('no weave while changing lane', weaveOff(changing, open) === 0);
// fair: a drifter near the edge never goes nearer it, and not toward a car alongside
let nearest = 9, nearCar = 9, queued = 9;
for (let car = 0; car < 100; car++) {
  const edge = { quirk: newQuirk(rnd, 'drift', [1, 0, 0]), lane: 0, laneT: 0, laneOff: 0, s: 0, off: 0 };
  const beside = { quirk: newQuirk(rnd, 'drift', [1, 0, 0]), lane: 0, laneT: 0, laneOff: 0, s: 0, off: 0 };
  const other = { car: {}, s: 3, off: 3.2 };
  const behind = { quirk: newQuirk(rnd, 'wobble'), s: 100, off: 0, dir: 1 };
  for (let step = 0; step < 4000; step++) {
    stepQuirk(edge, 0.05); stepQuirk(beside, 0.05); stepQuirk(behind, 0.05);
    nearest = Math.min(nearest, edge.laneOff + weaveOff(edge, { minOff: -1.5, maxOff: 20, ents: [] })
      + 1.5);
    nearCar = Math.min(nearCar, other.off - (beside.laneOff + weaveOff(beside,
      { minOff: -20, maxOff: 20, ents: [other] })));
    queued = Math.min(queued, paceOf(behind, [{ car: {}, s: 80, off: 0 }]));
  }
}
check('a drifter keeps 0.8 m in from the edge and 2.6 m from a car alongside',
  nearest >= 0.8 - 1e-9 && nearCar >= 2.6 - 1e-9);
check('a wobbler never slows below its speed with a car close behind', queued >= 1);
// THE DRUNK LEVELS: very - wide, over the lane line, fair; asleep - still, then a steady drift,
// the jerk back and the brake dab, and not fair: it goes on past the edge and the car alongside
const mixOf = (draws, mix) => draws.map((draw) => newQuirk(() => draw, 'drift', mix).level);
check('the level follows the mix: slight 0.6, very 0.3, asleep 0.1',
  mixOf([0.1, 0.65, 0.95], [0.6, 0.3, 0.1]).join() === 'slight,very,asleep');
const lateStyle = lifeStyle(BASE, 23, 1), smallStyle = lifeStyle(BASE, 3, 1);
const dayStyle = lifeStyle(BASE, 12, 1);
check('22-02 very up, 02-05 asleep up, the day\'s the default mix',
  lateStyle.driving.drunkMix.join() === '0.45,0.45,0.1'
  && smallStyle.driving.drunkMix.join() === '0.4,0.3,0.3'
  && dayStyle.driving.drunkMix.join() === BASE.driving.drunkMix.join()
  && lifeStyle(BASE, 1, 1).driving.drunkMix.join() === '0.45,0.45,0.1'
  && lifeStyle(BASE, 2.5, 1).driving.drunkMix.join() === '0.4,0.3,0.3');
let veryWide = 0, veryFast = 0, veryNear = 9, veryCar = 9;
for (let car = 0; car < 100; car++) {
  const very = { quirk: newQuirk(rnd, 'drift', [0, 1, 0]), lane: 0, laneT: 0, laneOff: 0, s: 0, off: 0 };
  const other = { car: {}, s: 3, off: 3.2 };
  let before = weaveOff(very, open);
  for (let step = 0; step < 4000; step++) {
    stepQuirk(very, 0.05);
    const open2 = weaveOff(very, open);
    veryWide = Math.max(veryWide, Math.abs(open2));
    veryFast = Math.max(veryFast, Math.abs(open2 - before) / 0.05);
    before = open2;
    veryNear = Math.min(veryNear, very.laneOff + weaveOff(very, { minOff: -1.5, maxOff: 20, ents: [] })
      + 1.5);
    veryCar = Math.min(veryCar, other.off - weaveOff(very, { minOff: -20, maxOff: 20, ents: [other] }));
  }
}
console.log('very drunk: widest ' + veryWide.toFixed(2) + ' m, fastest ' + veryFast.toFixed(2) + ' m/s');
check('very drunk: wider than a lane line\'s 1.0 m, within ' + VERY_WIDTH_M[1] + ' m, fair at the edge and alongside',
  veryWide > WEAVE_M && veryWide <= VERY_WIDTH_M[1] + 1e-9 && veryNear >= 0.8 - 1e-9
  && veryCar >= 2.6 - 1e-9);
let sleepWide = 0, sleepRate = 0, jerkBack = 9, dabbed = 0, episodes = 0, gaps = [];
for (let car = 0; car < 60; car++) {
  const sleeper = { quirk: newQuirk(rnd, 'drift', [0, 0, 1]), lane: 0, laneT: 0, laneOff: 0, s: 0, off: 0 };
  let last = 0, phase = 'quiet', since = 0, jerkAt = -1, lastEnd = 0;
  for (let step = 0; step < 6000; step++) {
    stepQuirk(sleeper, 0.05);
    const now = weaveOff(sleeper, { minOff: -1.5, maxOff: 1.5, ents: [] }), p = sleeper.quirk.sleep.phase;
    sleepWide = Math.max(sleepWide, Math.abs(now));
    if (p === 'drift') sleepRate = Math.max(sleepRate, Math.abs(now - last) / 0.05);
    if (p === 'jerk' && phase === 'drift') jerkAt = sleeper.quirk.clock;
    if (p === 'quiet' && phase === 'jerk') jerkBack = Math.min(jerkBack, 9) && Math.min(jerkBack,
      sleeper.quirk.clock - jerkAt);
    if (p === 'drift' && phase === 'quiet') { episodes++; if (lastEnd) gaps.push(sleeper.quirk.clock - lastEnd); }
    if (p === 'quiet' && phase === 'jerk') lastEnd = sleeper.quirk.clock;
    if (p === 'jerk' && paceOf(sleeper, []) === 0.8) dabbed++;
    phase = p; last = now;
  }
}
console.log('asleep: ' + episodes + ' drifts, widest ' + sleepWide.toFixed(2) + ' m, drift ' + sleepRate.toFixed(2)
  + ' m/s, jerk back ' + jerkBack.toFixed(2) + ' s, quiet between ' + Math.min(...gaps).toFixed(0) + '-'
  + Math.max(...gaps).toFixed(0) + ' s');
check('asleep: a steady drift at ' + ASLEEP_RATE_MPS + ' m/s, up to ~1.75 m, back in 0.6 s with a dab',
  Math.abs(sleepRate - ASLEEP_RATE_MPS) < 0.02 && sleepWide > 1.0 && sleepWide <= 1.8
  && Math.abs(jerkBack - 0.6) < 0.1 && dabbed > 0);
check('asleep: waits 15-40 s between drifts', Math.min(...gaps) >= 15 - 0.2 && Math.max(...gaps) <= 40 + 0.2);
const dozing = { quirk: newQuirk(rnd, 'drift', [0, 0, 1]), lane: 0, laneT: 0, laneOff: 0, s: 0, off: 0 };
dozing.quirk.sleep.phase = 'drift';
check('asleep: not held to the lane limits while it drifts, held again when awake',
  clampOff(dozing, { minOff: -1.5, maxOff: 1.5 }, 4) > 1.5 && clampOff({ ...dozing, quirk:
    newQuirk(rnd, 'drift', [1, 0, 0]) }, { minOff: -1.5, maxOff: 1.5 }, 4) === 1.5);
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
