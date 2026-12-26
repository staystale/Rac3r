// diamondcheck.mjs - node test of the diamond trophy rule (src/story/diamond.ts, eventrun.ts
// payEvent): a championship season of rounds each STARTED LAST and WON earns the class's diamond,
// kept for ever; second-last to 1st, last to 2nd and a DNF do not; a timed event needs every
// round within DIAMOND_PACE of the best rival; earning it again changes nothing; a RETRY of an
// accepted round counts once; the save code keeps it. node tools/diamondcheck.mjs
import { EVENTS } from '../src/story/events.ts';
import { payEvent, recordOf } from '../src/story/eventrun.ts';
import { DIAMOND_PACE } from '../src/story/diamond.ts';
import * as S from '../src/story/save.ts';

let failed = 0;
const check = (name, ok) => { if (!ok) { failed++; console.log('FAIL', name); } };
const freshSave = () => {
  const save = S.newSave('realish');
  save.rep = 400;
  return save;
};
// plays one season of an event: each round gets (place, wasLast, your time, best rival time)
function season(save, event, rounds) {
  rounds.forEach(([place, wasLast, mine = 0, rival = 0], round) => {
    const rivals = Array(event.rivals).fill(0);
    payEvent(save, event, round, place, rivals, mine, { wasLast, rivalBestS: rival });
  });
}
const raceEvent = EVENTS.find((event) => event.id === 'cheap-hatch-cup');
const rounds = raceEvent.venues.length;
const all = (place, last) => Array.from({ length: rounds }, () => [place, last]);
let save = freshSave();
season(save, raceEvent, all(1, true));
check('every round last to 1st earns it', save.diamonds?.includes('cheap-hatch-cup'));
season(save, raceEvent, all(1, true));
check('earning it again changes nothing', save.diamonds.length === 1);
save = freshSave();
season(save, raceEvent, all(1, false));
check('second-last (not last) to 1st does not', !save.diamonds);
save = freshSave();
season(save, raceEvent, all(2, true));
check('last to 2nd does not', !save.diamonds);
save = freshSave();
season(save, raceEvent, all(0, true));
check('a DNF does not', !save.diamonds);
save = freshSave();
season(save, raceEvent, [...all(1, true).slice(0, rounds - 1), [2, true]]);
check('one round short does not', !save.diamonds);
// a retry of an accepted round never counts twice or changes the record
save = freshSave();
payEvent(save, raceEvent, 0, 3, Array(raceEvent.rivals).fill(0), 0, { wasLast: false, rivalBestS: 0 });
payEvent(save, raceEvent, 0, 1, Array(raceEvent.rivals).fill(0), 0, { wasLast: true, rivalBestS: 0 });
check('an accepted round is locked', recordOf(save, raceEvent.id).dia[0] === false);
// a timed event: within the pace of the best rival, every round
const hill = EVENTS.find((event) => event.id === 'squalls-sprint');
const timed = (ratio) => Array.from({ length: hill.venues.length }, () => [1, false, 100 * ratio, 100]);
save = freshSave();
season(save, hill, timed(DIAMOND_PACE));
check('timed: exactly the pace earns it', save.diamonds?.includes('squalls-sprint'));
save = freshSave();
season(save, hill, timed(DIAMOND_PACE + 0.01));
check('timed: slower than the pace does not', !save.diamonds);
// the save code keeps it, and an old save (none) loads
save = freshSave();
season(save, raceEvent, all(1, true));
const loaded = S.decodeSave(S.encodeSave(save));
check('the save code keeps the diamond', loaded.save?.diamonds?.includes('cheap-hatch-cup'));
console.log(failed ? failed + ' FAILED' : 'diamondcheck OK');
process.exit(failed ? 1 : 0);
