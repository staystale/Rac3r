// _crown.mjs - the sideways slope force (car.slopeLat, N) and the slope's yaw (slopeYaw, N m) the
// ground puts on a tractor and on its trailer standing on the motorway's lane centres, heading along
// the road, at several distances: is there a systematic cross-slope (a road crown) that pulls a
// rig to one side? node tools/scratch/_crown.mjs [car] [trailer]
import * as L from '../../src/lab.ts';
import { addHighwayLevel, resetHighway, roadPose, stepHighway } from '../../src/highway.ts';
import { makeCar } from '../../src/vehicle.ts';
import { hitchTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import { applyGround } from '../../src/world/wear.ts';
const [carId = 'scanyah-r450', trailerId = 'curtain'] = process.argv.slice(2);
addHighwayLevel();
L.setLevel('highway');
const lv = L.LEVELS.find((level) => level.id === 'highway');
resetHighway(lv);
const lanes = lv._hw.geo.centres;
console.log('lanes (m from road centre)', JSON.stringify(lanes));
const car = makeCar(carId);
chooseTrailer(car, trailerId);
for (let lane = 0; lane < lanes.length; lane++) {
  let sumLat = 0, sumYaw = 0, neg = 0, n = 0, lo = 1e9, hi = -1e9;
  for (let dist = 400; dist < 3000; dist += 25) {
    const pose = roadPose(lv, dist, lanes[lane]);
    stepHighway(lv, { x: pose.x, y: pose.y });
    const p2 = roadPose(lv, dist, lanes[lane]);
    car.x = p2.x; car.y = p2.y; car.heading = p2.h; car.vx = Math.cos(p2.h) * 20; car.vy = Math.sin(p2.h) * 20;
    applyGround(car, 1 / 120);
    const lat = car.slopeLat || 0; if (lat < 0) neg++; lo = Math.min(lo, lat); hi = Math.max(hi, lat); sumLat += lat; sumYaw += car.slopeYaw || 0; n++;
  }
  console.log('lane', lane, 'offset', lanes[lane].toFixed(2), 'mean slopeLat N', (sumLat / n).toFixed(0), 'mean slopeYaw', (sumYaw / n).toFixed(0), 'samples', n, 'share negative', (neg / n).toFixed(2), 'min', lo.toFixed(0), 'max', hi.toFixed(0), 'weight N', (car.spec.mass * 9.81).toFixed(0));
}
