// _hillflat.mjs - ?hillflat (the climbing highway's ground flat across: highway/hillflat.ts)
// against the hill climbs' hillside it replaces: a stand-in car driven along the endless road under
// ?hillgrade at TOP_KMH for KM km, the game's order each sim step (the road built ahead / dropped
// behind, the car's wheels' ground), each frame (2 steps) a row of lookups across the road AHEAD_M
// ahead (the view's leading edge, as a tile painting asks). Prints the ms a frame of the ground's
// work (the road's own build left out): p50 / p99 / p999 / max, frames over 2 / 5 / 10 ms; and
// every SCAN_EVERY_M a scan across the road (0.5 m apart, out to SCAN_M each side): heights NaN,
// and the largest rise between neighbours (a step where the road lookup hands over).
// HILLGRADE=1 [HILLFLAT=1] TOP_KMH=300 node tools/scratch/_hillflat.mjs [km]
import * as L from '../../src/lab.ts';
import { addHighwayLevel, resetHighway, stepHighway, roadPose } from '../../src/highway.ts';
import { heightAt } from '../../src/world/terrain.ts';
import { FIX } from '../../src/core/fixes.ts';

const KM = +(process.argv[2] || 10), TOP_KMH = +(process.env.TOP_KMH || 300);
const STEP_S = 1 / 120, AHEAD_M = 120, ACROSS_M = 90, ACROSS_N = 31;
const SCAN_EVERY_M = 500, SCAN_M = 200, SCAN_GAP_M = 0.5;
addHighwayLevel();
let seed = 0x5eed;
Math.random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const lv = L.LEVELS.find((level) => level.id === 'highway');
L.setLevel('highway');
resetHighway(lv);
const lane = lv._hw.geo.centres[0], car = { x: lv.spawn.x, y: lv.spawn.y };
const frameMs = [];
let dist = 300, frameWork = 0, step = 0, nextScan = dist + SCAN_EVERY_M;
let nan = 0, samples = 0, worstStep = 0, worstAt = '';
// the largest rise between neighbours within each band across the road (m off the centre line)
const BANDS = [30, 60, 100, 200], bandWorst = BANDS.map(() => 0), bandAt = BANDS.map(() => '');
const end = dist + KM * 1000, perStep = TOP_KMH / 3.6 * STEP_S;

/** A scan across the road at the car: NaN heights and the largest rise between neighbours. */
function scanAcross() {
  const pose = roadPose(lv, dist, 0);
  let last = null;
  for (let off = -SCAN_M; off <= SCAN_M; off += SCAN_GAP_M) {
    const height = heightAt(pose.x - Math.sin(pose.h) * off, pose.y + Math.cos(pose.h) * off);
    samples++;
    if (!Number.isFinite(height)) nan++;
    else if (last !== null) BANDS.forEach((band, i) => {
      if (Math.abs(off) <= band && Math.abs(height - last) > bandWorst[i]) {
        bandWorst[i] = Math.abs(height - last);
        bandAt[i] = `${(dist / 1000).toFixed(2)} km ${off} m: ${last.toFixed(2)} -> ${height.toFixed(2)}`;
      }
    });
    if (Number.isFinite(height) && last !== null && Math.abs(height - last) > worstStep) {
      worstStep = Math.abs(height - last);
      worstAt = `${(dist / 1000).toFixed(1)} km, ${off} m across`;
    }
    last = Number.isFinite(height) ? height : null;
  }
}

while (dist < end) {
  const t0 = performance.now();
  dist += perStep;
  const pose = roadPose(lv, dist, lane);
  car.x = pose.x;
  car.y = pose.y;
  const roadT0 = performance.now();
  stepHighway(lv, car);
  const roadMs = performance.now() - roadT0;
  for (const [along, across] of [[1.3, 0.8], [1.3, -0.8], [-1.3, 0.8], [-1.3, -0.8]])
    heightAt(car.x + Math.cos(pose.h) * along - Math.sin(pose.h) * across,
      car.y + Math.sin(pose.h) * along + Math.cos(pose.h) * across);
  if (step % 2 === 1) {
    const ahead = roadPose(lv, dist + AHEAD_M, 0);
    for (let i = 0; i < ACROSS_N; i++) {
      const off = -ACROSS_M + (2 * ACROSS_M * i) / (ACROSS_N - 1);
      heightAt(ahead.x - Math.sin(ahead.h) * off, ahead.y + Math.cos(ahead.h) * off);
    }
  }
  frameWork += performance.now() - t0 - roadMs;
  if (step % 2 === 1) {
    frameMs.push(frameWork);
    frameWork = 0;
  }
  if (dist >= nextScan) {
    scanAcross();
    nextScan += SCAN_EVERY_M;
  }
  step++;
}
frameMs.sort((one, two) => one - two);
const at = (share) => frameMs[Math.min(frameMs.length - 1, Math.floor(frameMs.length * share))]
  .toFixed(2);
const over = (ms) => frameMs.filter((value) => value > ms).length;
console.log(`hillflat ${FIX.hillflat ? 'ON ' : 'off'} ${KM} km at ${TOP_KMH} km/h, ${frameMs.length} `
  + `frames: the ground's ms p50 ${at(0.5)} p99 ${at(0.99)} p999 ${at(0.999)} max `
  + `${frameMs[frameMs.length - 1].toFixed(1)} | over 2 ms ${over(2)}, 5 ms ${over(5)}, 10 ms `
  + `${over(10)}`);
console.log(`  scans across the road: ${samples} heights, NaN ${nan}, largest rise between `
  + `neighbours ${SCAN_GAP_M} m apart ${worstStep.toFixed(3)} m (${worstAt}); within `
  + BANDS.map((band, i) => `${band} m ${bandWorst[i].toFixed(3)} (${bandAt[i]})`).join(', '));
