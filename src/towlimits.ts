// towlimits.ts - EVERY CAR'S TOWING LIMIT (?towing; NOTES "OWNER 12-22 TOWING"): the heaviest
// BRAKED trailer and the heaviest UNBRAKED one it may pull, kg, with where the figure came from:
// 'real' (the maker's or a published figure for the model the car is named after) or 'EST' (the
// rule below). A car that may not tow at all has 0 and says NOT APPROVED. The advice function
// tells the TOWING section how far a body and its load are over or under. Nothing here changes
// how a car drives: the game only advises (physics/towbodies.ts).
//
// EST rule: a road car's braked limit is 0.85 of its kerb mass (the usual club advice for a
// first outfit, near the makers' ratings for ordinary cars), capped at 3,500 kg (the UK
// limit for a car-derived outfit); a 4x4 / pickup 1.5 x its kerb mass and a van 1.5 x, same cap;
// the unbraked limit is the lesser of 750 kg and half the kerb mass (the UK rule). Supercars,
// kit and race builds, sevens, single-seaters, prototypes, trophy and monster trucks, buses and
// the artic tractors are NOT APPROVED (an artic hangs on its fifth wheel: physics/trailer.ts).
//
// REAL figures (web reads, a generic user agent; braked / unbraked kg; the page and what it said):
//  toyoter-hylux 3,500 / 750: Toyota UK Hilux tech specs (media.toyota.co.uk, 2.8 D-4D manual
//    and auto)
//  defunder-110 3,500 / 750: carsguide.com.au Defender towing 2001 (110 Td5; 750 the general rule)
//  strange-l322 3,500 / 750: carsguide.com.au Range Rover towing 2007 (all five variants)
//  suzooki-jimminy 1,300 / 350: carsguide.com.au Jimny 2018 (1,300 braked); Top Gear UK Jimny
//    1.3 spec
//    gives 350 unbraked (the CarsGuide page says 750), the UK figure is used
//  hatch-fwd 1,600 / 750: carsguide.com.au Golf towing 2022 (the GTI)
//  estate-4x4 1,800 / 750: volvocars.com UK V70 towing table and carsguide.com.au V70 2007
//  transfit-custom 2,500 / 750: carsguide.com.au Transit Custom towing 2025 (the diesels)
//  tesla-m3 1,000 / 750: tesla.com Model 3 EU owner's manual, Towing and Accessories
//  ordi-a4 1,500 / 750: autotrader.com.au A4 towing 2017 (Avant 2.0 TFSI; 1,900 on the
//    2023 quattro)
//  mitsubushy-showgun 2,800 / 750: Top Gear UK Shogun 3.2 DI-D 3-door spec (3,500 on the DI-DC
//    5-door)
//  nissun-patroll 3,200 / 750: carsguide.com.au Patrol towing 2006 (the 3.0 diesel manual;
//    2,500 auto)
//  octayevia-mk3 1,500 / 700: carsguide.com.au Octavia 2026 (1.4 TSI) and cars-data.com
//  fyat-pandah4x4 800 / 400: Top Gear UK and Parkers Panda 4x4 (the 0.9 TwinAir)
//  focust-st 1,400 / 750: carsguide.com.au Focus towing 2022 (the ST)
//  toyoter-aygoh 0 / 0: Toyota UK "Tow and Go" table and the Aygo X spec: no rating given
//  subaroo-wrxsti 1,200 / 750: autotrader.com.au Subaru WRX towing 2012 (the STI)
//  sprintah-w906 3,500 / 750: carsguide.com.au Sprinter towing (2,000 standard, 3,500 with the
//    factory bar)
//  vee-dub-transporta (T5) 2,000 / 750: carsguide.com.au Transporter towing 2004 (2.5 diesel
//    manual)
import { ROSTER, type RosterRow } from './cars.ts';
import { CARS26_CLASS_CARS } from './cars35class.ts';
import { CARS27_CLASS_CARS } from './cars36class.ts';
import type { TowBrakes } from './physics/towbodies.ts';

/** Where a limit came from. */
export type TowSource = 'real' | 'EST';

/** One car's limits, kg. */
export interface TowLimit { brakedKg: number; unbrakedKg: number; source: TowSource; note?: string }

// the lesser of these caps the unbraked limit (UK rule) and the braked limit of an ordinary car
const UNBRAKED_CAP_KG = 750, BRAKED_CAP_KG = 3500;
// the shares of kerb mass of the EST rule
const ROAD_SHARE = 0.85, HEAVY_SHARE = 1.5, UNBRAKED_SHARE = 0.5;
// kg: limits are rounded to this
const ROUND_KG = 10;

// the real figures, [braked, unbraked, note]
const REAL: Record<string, [number, number, string?]> = {
  'toyoter-hylux': [3500, 750], 'defunder-110': [3500, 750], 'strange-l322': [3500, 750],
  'suzooki-jimminy': [1300, 350, 'UK 1.3: 350 unbraked'], 'hatch-fwd': [1600, 750],
  'estate-4x4': [1800, 750], 'transfit-custom': [2500, 750], 'tesla-m3': [1000, 750],
  'ordi-a4': [1500, 750, '1.9 t on the 2023 quattro'],
  'mitsubushy-showgun': [2800, 750, '3.5 t DI-DC'],
  'nissun-patroll': [3200, 750, '2.5 t auto'], 'octayevia-mk3': [1500, 700],
  'fyat-pandah4x4': [800, 400], 'focust-st': [1400, 750], 'toyoter-aygoh': [0, 0, 'no rating'],
  'subaroo-wrxsti': [1200, 750], 'sprintah-w906': [3500, 750, '2 t without the factory bar'],
  'vee-dub-transporta': [2000, 750, '2.5 t auto'],
};

// cars that may not tow: supercars, sevens and the like by id; race builds by id
export const NOT_APPROVED_IDS = new Set([
  'lamburghini-diabolo', 'freeari-f355', 'freeari-488', 'maclaren-720s', 'aston-vantage',
  'mershady-amggt', 'honder-nsx', 'chevvy-z06', 'porch-911-992', 'bmv-m4-comp', 'nissun-gtarr',
  'ordi-arr8', 'aerial-atomm', 'lotuss-eleven', 'bak-monno', 'lunchia-037', 'seven-420r',
  'smurt-roadstar', 'honder-s800', 'fyat-500f', 'lambo-awd',
  // ?cars26=1: the Eliss, the Espree and the DBS V12
  ...CARS26_CLASS_CARS.lightweight, ...CARS26_CLASS_CARS.supercar,
  ...CARS27_CLASS_CARS.supercar,
  // race builds with a road class
  'ordi-s1rx', 'citrone-ds3rx', 'volvoh-c30rx', 'pugoat-208r4', 'swiff-s1600', 'pumah-s1600',
  'flabia-r5', 'meggarn-maxi', 'adumb-r2', 'coupay-kit', 'sixcento-kit', 'kit-2l', 'saxo-kit',
  // trucks built for a race or a show, buses, and the artics (a fifth wheel, not a ball)
  'effing-tt', 'chevvy-silverardo', 'toyoter-tundratt', 'bigfut-monsta', 'gravedigga-monsta',
  'stadyum-sst1', 'stadyum-sst2', 'torro-locko', 'routemonster', 'skool-bus',
  'adl-enviro400', 'mershady-citarro', 'scanyah-r450', 'volvoh-fh460', 'kamass-4326',
]);
// the classes of race cars: not approved
const RACE_CLASSES = new Set(['single', 'proto', 'gt', 'oval', 'hillclimb', 'rx', 'touring',
  'rally']);
// the kinds that tow like a 4x4 or a van (1.5 x kerb)
const HEAVY_KINDS = new Set(['rrover', 'defunder', 'van', 'custom']);
export const HEAVY_TOW_IDS = new Set(['sportsage-ql', 'lend-discoverer', 'mitsubushy-showgun',
  'nissun-patroll', 'toyoter-hylux', 'suzooki-jimminy', 'sprintah-w906',
  'mershady-unimug', 'nissun-jook']);

const rounded = (massKg: number): number => Math.round(massKg / ROUND_KG) * ROUND_KG;

/**
 * A car's limits by the EST rule.
 * @param row the roster row
 * @returns the limits
 */
function estimate(row: RosterRow): TowLimit {
  const notApproved = NOT_APPROVED_IDS.has(row.id) || RACE_CLASSES.has(row.cls);
  if (notApproved) return { brakedKg: 0, unbrakedKg: 0, source: 'EST', note: 'NOT APPROVED' };
  const heavy = HEAVY_KINDS.has(row.kind) || HEAVY_TOW_IDS.has(row.id);
  const share = heavy ? HEAVY_SHARE : ROAD_SHARE;
  return { brakedKg: Math.min(BRAKED_CAP_KG, rounded(row.mass * share)),
    unbrakedKg: Math.min(UNBRAKED_CAP_KG, rounded(row.mass * UNBRAKED_SHARE)), source: 'EST' };
}

/**
 * The real figures of the cars that have them, or the estimate.
 * @param row the roster row
 * @returns the limits
 */
function limitsOf(row: RosterRow): TowLimit {
  const real = REAL[row.id];
  if (!real) return estimate(row);
  return { brakedKg: real[0], unbrakedKg: real[1], source: 'real',
    ...(real[2] ? { note: real[2] } : {}) };
}

/** The ids that have a real figure. */
export const REAL_TOW_IDS = Object.keys(REAL);

/** Every roster car's limits, by car id. */
export const TOW_LIMITS: Record<string, TowLimit> = Object.fromEntries(
  ROSTER.map((row) => [row.id, limitsOf(row)]));

/**
 * The limits of a car (an AI's '#n' id too).
 * @param carId the car
 * @returns the limits, or undefined for an id that is not a roster car
 */
export const towLimitOf = (carId: string): TowLimit | undefined =>
  TOW_LIMITS[String(carId).split('#')[0]];

/** What the TOWING section says of a body behind a car. */
export interface TowAdvice {
  status: 'ok' | 'over' | 'notapproved';
  grossKg: number;
  // the limit that applies (braked, or unbraked for an unbraked body), kg
  limitKg: number;
  // kg left under the limit (negative: over it)
  marginKg: number;
  // the body's gross as a share of the car's kerb mass (the clubs advise 0.85 at most)
  kerbShare: number;
  words: string;
}

// the share of kerb mass the clubs advise as a most (a first outfit)
const ADVISED_SHARE = 0.85;

/**
 * How a body and its load stand against a car's towing limit.
 * @param carId the car
 * @param body the towed body's mass (kg, empty) and brakes
 * @param body.massKg the body's mass, kg
 * @param body.brakes its brakes (none: the unbraked limit applies)
 * @param loadKg what it carries, kg
 * @returns the advice, or null for an id that is not a roster car
 */
export function towAdvice(carId: string,
  body: { massKg: number; brakes: TowBrakes }, loadKg = 0): TowAdvice | null {
  const limit = towLimitOf(carId);
  const row = ROSTER.find((each) => each.id === String(carId).split('#')[0]);
  if (!limit || !row) return null;
  const grossKg = body.massKg + loadKg;
  const limitKg = body.brakes === 'none' ? limit.unbrakedKg : limit.brakedKg;
  const marginKg = limitKg - grossKg, kerbShare = grossKg / row.mass;
  if (limit.brakedKg === 0) {
    return { status: 'notapproved', grossKg, limitKg: 0, marginKg: -grossKg, kerbShare,
      words: 'NOT APPROVED TO TOW' };
  }
  const which = body.brakes === 'none' ? 'UNBRAKED' : 'BRAKED';
  if (marginKg < 0) {
    return { status: 'over', grossKg, limitKg, marginKg, kerbShare,
      words: `${-marginKg} KG OVER THE ${which} LIMIT (${limitKg} KG)` };
  }
  const heavy = kerbShare > ADVISED_SHARE ? ' · OVER 85% OF THE CAR\'S WEIGHT' : '';
  return { status: 'ok', grossKg, limitKg, marginKg, kerbShare,
    words: `${marginKg} KG UNDER THE ${which} LIMIT (${limitKg} KG)${heavy}` };
}
