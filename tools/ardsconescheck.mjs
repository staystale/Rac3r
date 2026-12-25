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
console.log(bad ? bad + ' FAILED' : 'ALL OK');
process.exit(bad ? 1 : 0);
