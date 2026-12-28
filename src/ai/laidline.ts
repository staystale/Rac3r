// ai/laidline.ts - WHERE THE CARS ALREADY THROUGH A STAGE DROVE (?linevary; owner 12-19: "the
// pre-drawn tyre line should really follow where [the AI's own line variation] would lead cars
// normally in a normal race, because that already exists"). No new line rule for the live cars:
// a laid pass (game/stagetracks.ts) is laid by the live driver's own numbers - the racing line of
// its skill's band (circuit.ts looseBandOf), its share of the line's width (traits.lineQ: it sits
// -off x (1 - lineQ) off that line, driverLane.ts laneStep), and its habit through each corner
// (cornerLine.ts habitNudge: the same seed, skill and car) - and the INCIDENTS a live run has.
import { looseBandOf, racingLine } from './line.ts';
import { cutsOf } from './cornerpace.ts';
import { habitNudge } from './cornerLine.ts';
import type { Level } from '../world/types.ts';
import type { AiCar, RacingLine, Traits } from './types.ts';

/**
 * A stream of numbers in 0..1 from a seed and a salt (a mix, not the seed's low bits), and a normal
 * draw from two of them.
 * @param seed the driver's seed
 * @param salt tells one use of the seed from another
 * @returns the uniform and the normal draws
 */
function streamOf(seed: number, salt: number) {
  let state = (Math.imul(seed | 0, salt) ^ 0x2545f491) >>> 0;
  const uniform = () => {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
    state = Math.imul(state ^ (state >>> 12), 0x297a2d39) >>> 0;
    return (((state ^ (state >>> 15)) >>> 0) + 0.5) / 4294967296;
  };
  return { uniform, normal: () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI
    * uniform()) };
}

// the pace the live field's difficulty runs at (ai/traits.ts: 0.80 .. 0.985), by which the two
// fitted numbers here are blended
const PACE_RANGE = [0.8, 0.985];
const paceShare = (pace: number) => Math.max(0, Math.min(1, (pace - PACE_RANGE[0])
  / (PACE_RANGE[1] - PACE_RANGE[0])));
// m: the spread of the exact line each driver of a field holds across the road (its own, steady, a
// hair either side of the same line), the live field's across-car spread per 20 m bin: MEASURED
// median 0.14 m at difficulty 0 (dakar-1; 0.17 dakar-6, 0.10 ouninpohja), 0.29 at difficulty 4
// (0.17 ouninpohja; dakar-6's salt flat 0.80): the corner habits and band lines below give
// 0.08 and 0.03, this the rest - 0.10 at pace 0.80, 0.25 at 0.985, kept within two sigma
const HOLD_M = [0.1, 0.25];

/**
 * A driver's own line off the racing line along a stage, from what its live driver does.
 * @param level the level
 * @param plain the racing line the tracks are walked along (racingLine(level))
 * @param traits the driver's traits (seed, skill, lineQ)
 * @param car its car
 * @returns m off the plain line (+ the normal's side) at a line point
 */
export function laidLeanOf(level: Level, plain: RacingLine, traits: Traits,
  car: AiCar): (index: number) => number {
  // (the line its live driver drives: circuit.ts)
  const band = looseBandOf(level, traits.skill), cuts = cutsOf(level, traits),
    line = band == null && !cuts.length ? plain : racingLine(level, band, cuts);
  const nudge = habitNudge(line, traits, car), share = 1 - traits.lineQ;
  const sigma = HOLD_M[0] + (HOLD_M[1] - HOLD_M[0]) * paceShare(traits.pace);
  const hold = Math.max(-2, Math.min(2, streamOf(traits.seed, 2246822519).normal())) * sigma;
  return (index) => line.pts[index].off - plain.pts[index].off - line.pts[index].off * share
    + nudge(index) + hold;
}

// THE INCIDENTS of the laid tracks (owner 12-19: real runs have incidents, so a few earlier cars'
// passes include an off, a wide moment or a cut corner - at the rate and in the shape the live AI
// has them). MEASURED (tools/scratch/es-linevary.mjs es-batch.mjs, real AI, 15 cars a stage, 3
// seeds): the SHAPE of an excursion over 3.5 m off the line - peak median 5.5 m, 90th percentile
// 13 m, over a run of median 50 m, 90th percentile 200 m (the tarmac circuit, whose count is not
// blurred by the stages' nearest-point snapping). The RATE is the one that gives the field the
// live AI's own across-car spread per 20 m bin of the stage: 90th percentile of the bins' std 0.6 m
// at difficulty 0 (dakar-1 0.87, dakar-6 0.35, ouninpohja 0.52), 1.6 m at difficulty 4 (1.2, 2.55,
// 1.14) - 0.08 and 0.15 excursions a car-km (tools/scratch/es-laid.mjs), by the driver's pace.
const INCIDENT_PER_KM = [0.08, 0.15];
const INCIDENT_MIN_M = 3.5, INCIDENT_PEAK_M = 2, INCIDENT_PEAK_K = 1.22;
const INCIDENT_LEN_M = 50, INCIDENT_LEN_K = 1.1, INCIDENT_LEN_RANGE = [25, 250];
// m of run per metre of peak at the least (a car goes out and comes back over a run, never an arch:
// the phone test of 12-19 showed 13 m peaks over 25 m)
const INCIDENT_RUN_PER_M = 20;

/**
 * A car's incidents along a stage: its metres off the line (sign: its side), a smooth bump for
 * each excursion, at the live rate, size and length.
 * @param traits the driver's traits (seed, pace: the harder pace, the more)
 * @param stageM the stage's length, m
 * @returns m off the line at a stage distance
 */
export function incidentsOf(traits: Traits, stageM: number): (dist: number) => number {
  const { uniform: draw, normal } = streamOf(traits.seed, 1597334677);
  const share = paceShare(traits.pace);
  const gapM = 1000 / (INCIDENT_PER_KM[0] + (INCIDENT_PER_KM[1] - INCIDENT_PER_KM[0]) * share);
  const events: { from: number; length: number; peak: number }[] = [];
  for (let spot = -Math.log(draw()) * gapM; spot < stageM; spot += -Math.log(draw()) * gapM) {
    const peak = INCIDENT_MIN_M + INCIDENT_PEAK_M * Math.exp(INCIDENT_PEAK_K * normal());
    const length = Math.max(INCIDENT_RUN_PER_M * peak, INCIDENT_LEN_RANGE[0], Math.min(
      INCIDENT_LEN_RANGE[1], INCIDENT_LEN_M * Math.exp(INCIDENT_LEN_K * normal())));
    events.push({ from: spot - length / 2, length, peak: draw() < 0.5 ? -peak : peak });
  }
  return (dist) => {
    let sum = 0;
    for (const event of events) {
      const along = (dist - event.from) / event.length;
      if (along > 0 && along < 1) sum += event.peak * Math.sin(Math.PI * along) ** 2;
    }
    return sum;
  };
}
