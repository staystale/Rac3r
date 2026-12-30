// world/levels/homes/traffic.ts - WHO PASSES A HOME (?homepass; docs/specs/home-scenes.md): the
// game's own roaming traffic (ai/trafficRoam.ts) with one car on the home's road, drawn from a
// list of everyday models that suit the street: the road is a loop, so the car comes round to
// pass the frame once a lap, about every 20 to 30 s at 20 to 30 mph, and is off screen the rest.
// A list names a roster car once for each time in the street it should come (the traffic draws
// from it evenly). The car tables' used values (src/carvalues.ts) set what is worth what.
import { CLOCK, calendarAt } from '../../clock.ts';
import { FIX } from '../../../core/fixes.ts';
import type { Learners } from '../../learners.ts';

/** Who passes one home. */
export interface HomeTraffic {
  /** roster ids, one entry for each share of the passing */
  carIds: string[];
  /** m a car keeps left of the road's middle (unset: the road width's own) */
  keepLeftM?: number;
  /** m/s the least and the most a car goes at (unset: 20 to 30 mph) */
  paceMps?: [number, number];
  /** cars on the move at once (unset: 1) */
  moving?: number;
  /** s a car stays out of view between visits, the least and the most (unset: none, it comes
   * round every lap) */
  visitGapS?: [number, number];
  /** the chance that a visit is followed by a police car passing (ai/roamCop.ts) and its siren's
   * share of the chase siren's level (unset: no police) */
  policeShare?: number;
  copSirenScale?: number;
  /** the share of the usual level the passing cars' engines sound at (the ladder up the homes) */
  soundScale?: number;
  /** a car that now and then parks in a free bay of the home and stands there with its engine
   * off (share of the legs that end in a bay, seconds it stands), then drives on: a street that
   * a ring road lies wholly in view of, where a car cannot leave the view */
  parks?: { share: number; waitS: [number, number] };
  /** (?homestreets) a cul-de-sac's visit: out of view at the turning circle (awayAt), one lap of
   * the ring, to a place on its far side (roundAt) and out (Learners.visit) */
  visit?: { awayAt: [number, number]; roundAt: [number, number] };
}

// m/s: 20 and 30 mph, the pace a street is driven at (a cul-de-sac's is slower: PASSERS)
const PACE_MPS: [number, number] = [8.9, 13.4];
// the night, game hours: the traffic is thin then (a car comes about every other visit)
const NIGHT_FROM_H = 21, NIGHT_TO_H = 5;
// the paint a van always wears
const WHITE = '#e8e8e4';
// every van in the lists is white
const WHITE_VANS = ['fjord-connectt', 'transfit-van', 'transfit-custom', 'sprintah-w906',
  'vaxhaul-vivarro'];

// THE LISTS (the car tables' used values, pounds, in brackets). The caravan park and the flat: old
// small hatches, tired saloons, a white van and, now and then, a bus. The terrace: older hatches,
// estates, vans, a bus. The semi: family hatches, newer small cars, an estate, an SUV, a delivery
// van. The detached: newer saloons, SUVs, a sports car now and then.
export const PASSERS: Record<string, HomeTraffic> = {
  caravan: { carIds: ['fjord-kar', 'renolt-cleo12', 'fjord-fiestah', 'fyat-uno11',
    'nissun-mikra13', 'pugoat-106', 'renolt-twingo1', 'vaxhaul-vectrah', 'renolt-lagoona',
    'fjord-mondayo', 'fjord-connectt', 'routemonster'], moving: 3, policeShare: 1 / 13,
    copSirenScale: 0.6, soundScale: 1 },
  flat: { carIds: ['fjord-kar', 'renolt-cleo12', 'fjord-fiestah', 'fyat-uno11', 'nissun-mikra13',
    'pugoat-106', 'renolt-twingo1', 'citrone-zx16v', 'vaxhaul-vectrah', 'renolt-lagoona',
    'fjord-mondayo', 'fjord-connectt', 'routemonster'], moving: 2, policeShare: 1 / 13,
    copSirenScale: 0.45, soundScale: 0.6 },
  terrace: { carIds: ['fyat-uno11', 'pugoat-106', 'fjord-fokuss', 'madza-free', 'pugoat-306est',
    'pugoat-406est', 'fjord-mondayoest', 'folks-passatt20', 'volvoh-240folk', 'citrone-berlingoh',
    'fjord-connectt', 'vaxhaul-vivarro', 'routemonster'], keepLeftM: 0,
    visitGapS: [20, 35], policeShare: 1 / 13, copSirenScale: 0.3,
    soundScale: 0.35 },
  semi: { carIds: ['renolt-cleo5', 'coarsa-f', 'fjord-fokuss', 'kiya-seed', 'gulf-mk2',
    'pollo-gti6c', 'novice-gte', 'hiyundai-velostar', 'octayevia-mk3', 'civvic-tourer',
    'fyat-tiposw', 'estate-4x4', 'cashcow-j11', 'sportsage-ql', 'citrone-berlingoh',
    'transfit-custom'], paceMps: [6.7, 8.9],
    parks: { share: 0.4, waitS: [60, 90] }, soundScale: 0.2 },
  detached: { carIds: ['bmv-g20', 'bmv-em5', 'mershady-aye', 'tesla-m3', 'levvorg-gt',
    'toyoter-chasah', 'octayevia-mk3', 'lend-discoverer', 'strange-l322', 'sportsage-ql',
    'cashcow-j11', 'toyoter-gt86', 'nissun-350zed'], visitGapS: [150, 210], soundScale: 0.1 },
};

/**
 * Whether the street is in its quiet hours (the game's clock is on and it is night).
 * @returns true at night
 */
export function isQuietHour(): boolean {
  if (!CLOCK.isOn) return false;
  const hour = calendarAt(CLOCK.globalS).hour;
  return hour >= NIGHT_FROM_H || hour < NIGHT_TO_H;
}

/**
 * The roaming traffic's data for a home: one car on the move, never parking, at street pace; at
 * night the traffic starts only about every other visit (read as it starts).
 * @param traffic who passes
 * @returns the level's learner traffic
 */
export function homeLearners(traffic: HomeTraffic): Learners {
  return {
    carIds: traffic.carIds, plateShare: 0, paceMps: traffic.paceMps ?? PACE_MPS,
    moving: traffic.parks ? [0, 1] : [traffic.moving ?? 1, traffic.moving ?? 1],
    startMoving: traffic.parks ? 1 : undefined, visitGapS: traffic.visitGapS,
    policeShare: traffic.policeShare, copSirenScale: traffic.copSirenScale,
    soundScale: traffic.soundScale, parkShare: traffic.parks?.share ?? 0,
    waitS: traffic.parks?.waitS ?? [600, 900], selfWakeShare: traffic.parks ? 1 : 0,
    // (a parked visitor wakes nobody else: the neighbours' cars stay where they are)
    wakeAfterS: traffic.parks ? [1e7, 1e7 + 1] : [600, 900], keepLeftM: traffic.keepLeftM,
    freshCar: FIX.homestreets, wakeAwayM: FIX.homestreets && traffic.parks ? 0 : undefined,
    visit: FIX.homestreets ? traffic.visit : undefined,
    paintOf: Object.fromEntries(WHITE_VANS.map((model) => [model, WHITE])),
    get off(): boolean { return isQuietHour() && Math.random() < 0.5; },
  };
}
