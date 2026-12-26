// tools/repscalecheck.mjs - THE REP SCALE CHECKED (?repladder; src/story/repscale.ts): the table
// climbs and turns back on itself, every rung keeps the pay, rivals and limits it had on the first
// scale, the homes come at the ladder's points, and street races and runs give half.
// REPLADDER=1 FIRSTRUN=1 STORY=1 STORYEVENTS=1 MORECIRCUITS=1 MOREEVENTS=1 node tools/repscalecheck.mjs
import { FIX } from '../src/core/fixes.ts';
import * as scale from '../src/story/repscale.ts';
import { RUNGS } from '../src/story/eventladder.ts';
import { EVENTS, eventMoney } from '../src/story/events.ts';
import { limitOf } from '../src/story/bank.ts';
import { winBaseOf } from '../src/story/payout.ts';
import { climbShare } from '../src/story/careerramp.ts';
import { HOMES } from '../src/story/homes.ts';

let bad = 0;
/** Prints one check's line. */
function check(name, isGood) {
  if (!isGood) bad++;
  console.log((isGood ? 'ok   ' : 'BAD  ') + name);
}
const points = Object.values(scale.REP_POINTS);
if (!FIX.repladder) {
  check('off: a rep is its own point', [0, 5, 20, 350, 900, 1400].every((rep) =>
    scale.careerPoint(rep) === rep && scale.repAtPoint(rep) === rep));
} else {
  check('each point of the table reads both ways', points.every(([point, rep]) =>
    scale.careerPoint(rep) === point && scale.repAtPoint(point) === rep));
  let climbs = true;
  for (let rep = 1; rep <= 1200; rep++) {
    if (scale.careerPoint(rep) <= scale.careerPoint(rep - 1)) climbs = false;
  }
  check('the scale always climbs', climbs);
  check('the end is the same: 1000 and past it', scale.careerPoint(1000) === 1000
    && scale.careerPoint(1200) === 1200);
  check('the ladder has the table\'s reps', points.every(([, rep]) =>
    RUNGS.some((rung) => rung.rep === rep)));
  const wanted = (point) => 500 * 100 ** (point / 1000);
  check('a rung pays what it paid on the first scale', points.every(([point, rep]) =>
    Math.abs(winBaseOf(rep) - wanted(point)) < 0.01));
  check('loans and rivals climb with it', limitOf(350) < 3100 && climbShare(350) === 0.5
    && climbShare(800) === 1);
  check('gains off the track are halved, a loss is not', scale.offTrackRep(10) === 5
    && scale.offTrackRep(2) === 1 && scale.offTrackRep(1) === 1 && scale.offTrackRep(-1) === -1);
}
check('every event opens at or after the first rung, before the end', EVENTS.every((event) =>
  event.rep >= RUNGS[0].rep && event.rep < 1000));
check('homes climb', HOMES.every((home, at) => !at || home.rep > HOMES[at - 1].rep));
console.log('RUNGS ' + RUNGS.map((rung) => rung.rep).join(' ') + '\nHOMES '
  + HOMES.map((home) => home.id + ' ' + home.rep).join(', '));
const byRep = new Map();
for (const event of EVENTS.filter((each) => !each.coming && each.rivals)) {
  byRep.set(event.rep, [...byRep.get(event.rep) ?? [], event.name + ' £'
    + (eventMoney(event, 0).pay?.ladder[0] ?? 0)]);
}
for (const [rep, names] of [...byRep].sort((one, two) => one[0] - two[0])) {
  console.log(String(rep).padStart(4) + ' (' + names.length + ') ' + names.join(', '));
}
console.log(bad ? bad + ' BAD' : 'repscalecheck: ALL OK');
process.exit(bad ? 1 : 0);
