// ardsconescheck.mjs - the ARDS test's cones on its three circuits (missions/ardscones.ts): how
// many, how far each stands inside the track's edge, the room between a pair.
//   node tools/ardsconescheck.mjs
import * as L from '../src/lab.ts';
import { ardsConeSpots } from '../src/missions/ardscones.ts';
import { ARDS_LEGS } from '../src/missions/ardsdata.ts';
import { racingLine } from '../src/ai/line.ts';
import { querySubtrack } from '../src/world/tyrewall.ts';
import { LEVEL } from '../src/world/state.ts';

let bad = 0;
for (const leg of ARDS_LEGS) {
  L.setLevel(leg.levelId);
  const sub = LEVEL.subtrack, line = racingLine(LEVEL), spots = ardsConeSpots(LEVEL);
  const inside = spots.map((spot) => sub.width / 2 - querySubtrack(sub, spot.x, spot.y).dist);
  const near = spots.map((spot) => Math.min(...line.pts.map((point) =>
    Math.hypot(point.x - spot.x, point.y - spot.y))));
  const onTrack = inside.filter((metres) => metres > 0.5).length;
  const least = Math.min(...near);
  console.log(`${leg.levelId}: ${spots.length} cones, ${line.corners.length} corners, `
    + `${onTrack} over 0.5 m onto the track (deepest ${Math.max(...inside).toFixed(1)} m), track `
    + `${sub.width.toFixed(1)} m wide, nearest to the line ${least.toFixed(2)} m`);
  // (the lent car's half width and a cone's foot: a car on the line passes every cone)
  if (!spots.length || least < 1.6) { bad++; console.log('FAIL ' + leg.levelId); }
}
// WHO KNOCKED IT: yours counts, another car's never does, not even when you then drive over it
const { game } = await import('../src/game/state.ts');
const { ardsConeHits, layArdsCones, stepArdsCones } = await import('../src/missions/ardscones.ts');
const { createCones } = await import('../src/cones.ts');
const { makeCar, reset } = await import('../src/vehicle.ts');
game.cones = createCones();
const you = makeCar('hatch-rwd'), other = makeCar('hatch-rwd');
game.car = you;
layArdsCones();
const cones = game.cones.list.filter((obj) => obj.kind === 'cone');
/** Drives a car straight through a cone; the other waits 40 m off (nearer than a cone is stood
 * up again at). */
function through(car, cone) {
  for (const each of [you, other]) reset(each, cone.x, cone.y + 40, 0);
  reset(car, cone.x - 6, cone.y, 0);
  for (let i = 0; i < 120; i++) {
    car.vx = 14;
    car.x += car.vx / 120;
    game.cones.step([you, other], 1 / 120);
    stepArdsCones(1, 1 / 120);
  }
  return stepArdsCones(1, 1);
}
const afterOther = through(other, cones[0]), afterOver = through(you, cones[0]),
  afterYours = through(you, cones[4]);
// (one another car shoved along that still stands, and you then knock down)
const shoved = cones[8];
for (const each of [you, other]) reset(each, shoved.x, shoved.y + 40, 0);
shoved.x += 1.5;
shoved.hitBy = other;
stepArdsCones(1, 1);
const afterShoved = through(you, shoved) - afterYours;
console.log(`cones against you: another car's ${afterOther}, the same one driven over by you `
  + `${afterOver}, one you hit ${afterYours}, one shoved by `
  + `another car then knocked down by you ${afterShoved}; down in all ${game.cones.knocked}`);
if (afterOther !== 0 || afterOver !== 0 || afterYours !== 1 || afterShoved !== 0) { bad++; console.log('FAIL who'); }
// (a passed lap's sheet: that lap's cones, though the next lap's count has begun)
stepArdsCones(2, 1);
const onSheet = ardsConeHits(true), nextLap = ardsConeHits(false);
console.log(`on the sheet after the line ${onSheet}, the new lap ${nextLap}`);
if (onSheet !== 1 || nextLap !== 0) { bad++; console.log('FAIL sheet'); }
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
