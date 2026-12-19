// ai/laidline.ts - WHERE THE CARS ALREADY THROUGH A STAGE DROVE (?linevary; owner 12-19: "the
// pre-drawn tyre line should really follow where [the AI's own line variation] would lead cars
// normally in a normal race, because that already exists"). No new line rule for the live cars:
// a laid pass (game/stagetracks.ts) is laid by the live driver's own numbers - the racing line of
// its skill's band (circuit.ts looseBandOf), its share of the line's width (traits.lineQ: it sits
// -off x (1 - lineQ) off that line, driverLane.ts laneStep), and its habit through each corner
// (cornerLine.ts habitNudge: the same seed, skill and car) - and the INCIDENTS a live run has.
import { looseBandOf, racingLine } from './line.ts';
import { habitNudge } from './cornerLine.ts';
import type { Level } from '../world/types.ts';
import type { AiCar, RacingLine, Traits } from './types.ts';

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
  const band = looseBandOf(level, traits.skill), line = band == null ? plain
    : racingLine(level, band);
  const nudge = habitNudge(line, traits, car), share = 1 - traits.lineQ;
  return (index) => line.pts[index].off - plain.pts[index].off - line.pts[index].off * share
    + nudge(index);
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
const INCIDENT_PER_KM = [0.08, 0.15], PACE_RANGE = [0.8, 0.985];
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
  let state = (Math.imul(traits.seed | 0, 1597334677) ^ 0x2545f491) >>> 0;
  const draw = () => {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
    state = Math.imul(state ^ (state >>> 12), 0x297a2d39) >>> 0;
    return (((state ^ (state >>> 15)) >>> 0) + 0.5) / 4294967296;
  };
  // (a normal draw from two uniforms)
  const normal = () => Math.sqrt(-2 * Math.log(draw())) * Math.cos(2 * Math.PI * draw());
  const share = Math.max(0, Math.min(1, (traits.pace - PACE_RANGE[0])
    / (PACE_RANGE[1] - PACE_RANGE[0])));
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
