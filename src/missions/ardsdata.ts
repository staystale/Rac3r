// missions/ardsdata.ts - THE ARDS RACE LICENCE TEST AS DATA (?ardstest): three circuits, one lent
// car each, one clean lap at each under the time to beat. A part is a mission of the Test Centre's
// engine (missions/types.ts, goal 'lap' with a target): a hit or the RESET button or a track cut
// fails the lap, a lap over the target fails it, retries are free. The car is lent (a test drive:
// nothing kept, no damage billed), and well upgraded (owner 12-26: quite upgraded, noticeably
// quick, easy to drift; race tyres, ready to go fast): `levels` and `tyre` are what it is lent
// with, race tyres off their blankets (game/opentrack.ts). The levels
// stay inside the car's own road class (carclass.ts: the WRZ at ENGINE 9 would meet WRC cars in the
// traffic).
//
// THE TIMES TO BEAT are measured, not chosen: the average best lap of a normal AI field in the
// lent car, x 1.15. `rawLapsS` are those best laps, one per car, the two seeds one after the
// other. Made with `node tools/ardstargets.mjs` (6 cars, the 'game' difficulty, dry, the car at
// the levels and on the tyre below, 4 laps, seeds 7 and 13): run it again and paste its numbers
// after any change to the AI, the cars, or a leg's levels or tyre.
import { ARDS_PARTS } from '../story/save.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Mission } from './types.ts';

/** One circuit of the test: the level, the lent car as it is lent, its times. */
export interface ArdsLeg {
  id: string; levelId: string; name: string; car: string; carName: string;
  levels: CarLevels;   // the lent car's upgrades
  // the set it is lent on (cars.ts TYRES), the shop's fit rule aside: neither the WRZ's nor the
  // 911's race set can be bought for it, or worn by a rival (cars.ts applyTyre isLent)
  tyre: string;
  // the levels the test's other cars get over their stock, ENGINE, SUSPENSION and DRIVETRAIN each,
  // so they keep pace with the lent car (owner 12-26: speed cars up to match)
  trafficSteps: number;
  meanBestS: number;   // s: the field's average best lap
  targetS: number;   // s: the time to beat = meanBestS x 1.15, to a tenth
  rawLapsS: number[];   // s: each car's best lap, the raw numbers of the measurement
}

/** The three circuits, in the list's order (they may be driven in any order). */
export const ARDS_LEGS: ArdsLeg[] = [
  { id: ARDS_PARTS[0], levelId: 'brands-snatch-indy', name: 'BRANDS SNATCH INDY', car: 'wrz-awd',
    carName: 'SUBAROO WRZ', tyre: 'semi-slick',
    levels: { engine: 8, body: 6, suspension: 7, drivetrain: 7, quality: 8 }, trafficSteps: 3,
    meanBestS: 42.52, targetS: 48.9,
    rawLapsS: [42.2, 42.6, 42.6, 41.7, 42.9, 42.1, 42.4, 43, 42, 42.8, 43.2, 42.7] },
  { id: ARDS_PARTS[1], levelId: 'castle-cum', name: 'CASTLE KUM', car: 'bmv-em5',
    carName: 'BMV EM5', tyre: 'semi-slick',
    levels: { engine: 9, body: 6, suspension: 7, drivetrain: 7, quality: 8 }, trafficSteps: 2,
    meanBestS: 60.47, targetS: 69.5,
    rawLapsS: [60.4, 60.9, 60.4, 59.8, 59.9, 59.6, 60.5, 60.6, 60.8, 60.9, 60.7, 61.1] },
  { id: ARDS_PARTS[2], levelId: 'thruston', name: 'THRUSTON', car: 'porch-911-992',
    carName: 'PORCH 911', tyre: 'gt3-slick',
    levels: { engine: 8, body: 6, suspension: 8, drivetrain: 7, quality: 8 }, trafficSteps: 2,
    meanBestS: 66.34, targetS: 76.3,
    rawLapsS: [65.7, 67.1, 65.8, 66, 66.6, 66.4, 67.1, 65.9, 65.8, 66.6, 66.8, 66.3] },
];

/**
 * A time as m:ss.s.
 * @param seconds the time, s
 * @returns e.g. "1:05.3"
 */
export function lapText(seconds: number): string {
  const tenths = Math.round(seconds * 10);
  const whole = Math.floor(tenths / 10);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0') + '.' + (tenths % 10);
}

/** The test's parts as missions the engine runs. */
export const ARDS_MISSIONS: Mission[] = ARDS_LEGS.map((leg) => ({
  id: leg.id, levelId: leg.levelId, title: leg.name,
  blurb: leg.carName + ' · BEAT ' + lapText(leg.targetS), car: leg.car,
  // (a lent car starts where the level's grid puts it: this is not used)
  start: { x: 0, y: 0, heading: 0 }, lent: true,
  goal: { kind: 'lap', targetS: leg.targetS },
  // (off the track with all four wheels for over 2 s fails, as the owner asked)
  rules: { contact: true, reset: true, cuts: true, courseCones: true,
    road: { surfaces: [], graceS: 2, allWheels: true } }, hints: [], paint: [],
}));

/** @returns the circuit of a part id, or null */
export const ardsLegOf = (missionId: string): ArdsLeg | null =>
  ARDS_LEGS.find((leg) => leg.id === missionId) ?? null;
