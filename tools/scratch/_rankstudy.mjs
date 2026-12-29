// _rankstudy.mjs - STUDY (changes nothing): what a driver's DEALT rank does on the track. Per rank
// (ROOKIE .. EXPERT) about PER drivers are dealt as the RIVALS slider deals them (a point inside the
// rank's stretch of the climb, rank's own dials + OWN_SPREAD, then the persona and a random offset
// in ai/traits.ts), each laps alone in the SAME car (clean laps only: no road left, no spin), node
// only. Prints per rank: the final skill, pace and corner gain, the clean lap (mean, range), and how
// far neighbouring ranks overlap. HALF=1 runs the same drivers with the random offset halved
// (persona kept: tools/scratch/_traitshalf.ts is ai/traits.ts with the 0.3 jitter at 0.15).
// node tools/scratch/_rankstudy.mjs  (LEVEL, DIFF, PER, LAPS, CAR, HALF; switches of the AI link)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { FIX } from '../../src/core/fixes.ts';
import { climbDials } from '../../src/story/careerramp.ts';
import { RIVAL_RANKS } from '../../src/story/ranks.ts';
import { OWN_SPREAD } from '../../src/story/fieldblend.ts';

// the AI link's switches
FIX.careerramp = true;
FIX.cornerpace = true;
const LEVEL = process.env.LEVEL || 'sst-brands-indy';
const DIFF = +(process.env.DIFF ?? 2);
const PER = +(process.env.PER || 12);
const LAPS = +(process.env.LAPS || 3);
const CAR = process.env.CAR || 'hatch-rwd';
const isHalf = process.env.HALF === '1';
const { aiTraits } = await import(isHalf ? './_traitshalf.ts' : '../../src/ai/traits.ts');
// where each rank's stretch of the climb runs (as the slider deals: menu/rankrow.ts RANK_STARTS)
const STARTS = [0.45, ...RIVAL_RANKS.slice(1).map(({ from }) => from), 2];

/**
 * One driver lapping alone: its laps, each with its time, the seconds off the road and whether it
 * spun.
 * @param traits the driver's traits
 * @returns the laps
 */
function lapsOf(traits) {
  L.setLevel(LEVEL);
  L.clearWear();
  const track = L.LEVEL.subtrack, half = track.width / 2;
  const car = makeCar(CAR), start = L.onTrack(track, track.totalDist - 30, 0, {});
  reset(car, start.x, start.y, start.rot);
  const driver = createAIDriver(L.LEVEL, traits);
  const laps = [];
  let time = 0, lapStart = 0, previous = null, crossed = 0, off = 0, isSpin = false;
  while (time < 600 && laps.length < LAPS) {
    L.applyGround(car, DT);
    step(car, driver.drive(car, DT), DT);
    time += DT;
    const near = L.querySubtrack(track, car.x, car.y);
    if (near.dist > half) off += DT;
    const speed = Math.hypot(car.vx, car.vy);
    const along = speed > 5 ? (car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading))
      / speed : 1;
    if (along < 0.35) isSpin = true;
    const isHome = previous !== null && isFinite(near.dist) && previous > track.totalDist - 60
      && near.trackDist < 60;
    if (isHome) {
      crossed++;
      if (crossed > 1) laps.push({ time: time - lapStart, off, isSpin });
      lapStart = time;
      off = 0;
      isSpin = false;
    }
    if (isFinite(near.dist)) previous = near.trackDist;
  }
  return laps;
}

const mean = (list) => list.reduce((sum, value) => sum + value, 0) / Math.max(1, list.length);
const base = climbDials(DIFF, 1);
const rows = [];
RIVAL_RANKS.forEach(({ rank }, index) => {
  const seed = 1000 + index * 37 + DIFF * 11;
  const kinds = Array.from({ length: PER }, (unused, slot) => {
    const point = STARTS[index] + (STARTS[index + 1] - STARTS[index]) * (slot + 0.5) / PER;
    return { own: { ...climbDials(DIFF, point), spread: OWN_SPREAD }, point };
  });
  const tune = { ...base, kinds: kinds.map(({ own }) => ({ own })) };
  kinds.forEach(({ point }, slot) => {
    const traits = aiTraits(DIFF, slot, PER, seed, tune);
    const laps = lapsOf(traits).filter((lap) => lap.off < 0.3 && !lap.isSpin);
    const times = laps.map((lap) => lap.time).sort((one, two) => one - two);
    rows.push({ rank, point, skill: traits.skill, pace: traits.pace,
      eff: traits.pace * (traits.paceK ?? 1) * (traits.cornerGain ?? 1),
      gain: traits.cornerGain ?? 1, clean: times.length,
      lap: times.length ? times[Math.floor(times.length / 2)] : null });
  });
  console.error(rank, 'done');
});

const f = (value, places = 2) => (value == null || Number.isNaN(value) ? '-' : value.toFixed(places));
console.log(`\n${LEVEL} diff ${DIFF} car ${CAR} ${isHalf ? 'HALF random offset' : 'full offset'}`
  + `: ${PER} drivers a rank, ${LAPS} laps each, clean laps only (median per driver)`);
console.log('rank      skill  pace  eff.pace gain | clean laps: n  mean   min    max   (no clean lap)');
const byRank = new Map();
for (const { rank } of RIVAL_RANKS) {
  const group = rows.filter((row) => row.rank === rank), timed = group.filter((row) => row.lap);
  byRank.set(rank, timed.map((row) => row.lap));
  const laps = timed.map((row) => row.lap);
  console.log(rank.padEnd(9), f(mean(group.map((row) => row.skill))).padStart(5),
    f(mean(group.map((row) => row.pace))).padStart(5), f(mean(group.map((row) => row.eff))).padStart(7),
    f(mean(group.map((row) => row.gain))).padStart(6), '|', String(laps.length).padStart(13),
    f(mean(laps), 1).padStart(6), f(Math.min(...laps), 1).padStart(6), f(Math.max(...laps), 1).padStart(6),
    ` (${group.length - timed.length})`);
}
/**
 * The share of driver pairs, one from each rank, where the lower rank is the quicker.
 * @param lower the lower rank's laps
 * @param higher the higher rank's laps
 * @returns the share, 0..1
 */
const inverted = (lower, higher) => {
  let count = 0;
  for (const slow of lower) for (const fast of higher) if (slow < fast) count++;
  return count / Math.max(1, lower.length * higher.length);
};
const names = RIVAL_RANKS.map(({ rank }) => rank);
console.log('\nPAIRS WHERE THE LOWER DEALT RANK LAPS QUICKER THAN THE HIGHER:');
for (let i = 0; i + 1 < names.length; i++) {
  console.log(`  ${names[i]} quicker than ${names[i + 1]}: ${f(100 * inverted(byRank.get(names[i]), byRank.get(names[i + 1])), 0)} %`);
}
console.log(`  SEMI-PRO quicker than EXPERT: ${f(100 * inverted(byRank.get('SEMI-PRO'), byRank.get('EXPERT')), 0)} %`);
console.log(`  PRO quicker than EXPERT: ${f(100 * inverted(byRank.get('PRO'), byRank.get('EXPERT')), 0)} %`);
console.log('JSON ' + JSON.stringify({ level: LEVEL, diff: DIFF, half: isHalf, rows }));
