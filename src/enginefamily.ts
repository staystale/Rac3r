// enginefamily.ts - WHICH ENGINE SOUND A CAR GETS: its family of the baked sounds
// (audiosamples.ts, tools/soundbake.mjs), from its fuel, cylinders and drive. One table, here;
// every car has one. tools/soundfamilycheck.mjs walks the whole roster, fails on a car with none.
import { engineKindOf, engineLitresOf } from './carlevels.ts';

/** The families baked. */
export type FamilyId = 'i4' | 'v8' | 'diesel' | 'six' | 'ten' | 'five' | 'three' | 'twin'
  | 'twostroke' | 'ev' | 'rotary2' | 'rotary4';

// cylinders of the cars whose spec has no cyl: the muscle car 8, the NASCAR's V8, the track car
// (a 2022 Formula 1 car's 1.6 L V6 turbo hybrid) 6; any other car without cyl is taken for a four
const CYL_FALLBACK: Record<string, number> = { 'muscle-rwd': 8, 'naffcar': 8, 'track-rwd': 6 };

// the 2008 F1 team cars (their spec says V8) sound as the Formula Won: one single-seater voice,
// whose rpm range (to 9,500) is the nearest baked to their revs
const F1_TEAM_PREFIX = 'f1t-', F1_VOICE_ID = 'track-rwd';

// the two-stroke cars (each cylinder fires every revolution: the Trabant)
const TWO_STROKE = new Set(['trabunt-601']);

// the family of a petrol engine by its cylinders; 7 is a V8's neighbour, 9 and more a V10's
const FAMILY_BY_CYLINDERS: [number, FamilyId][] = [[2, 'twin'], [3, 'three'], [4, 'i4'],
  [5, 'five'], [6, 'six'], [8, 'v8']];

// the rotary cars and their rotors (?rotary): each rotor fires once a shaft turn, so the family
// follows the rotor count (the RX-Sevven's 13B has two, the 787B's R26B four)
const ROTORS: Record<string, number> = { 'madza-rx7': 2, 'madza-787b': 4 };

/**
 * A car's sound family.
 * @param carId the roster id (an AI's "id#n" too)
 * @param cyl the spec's cylinders (absent: see CYL_FALLBACK)
 * @returns the family
 */
export function familyOfCar(carId: string, cyl?: number): FamilyId {
  const base = String(carId).split('#')[0];
  const kind = engineKindOf(base);
  if (kind === 'ev') return 'ev';
  if (kind === 'diesel') return 'diesel';
  if (ROTORS[base]) return ROTORS[base] === 4 ? 'rotary4' : 'rotary2';
  if (TWO_STROKE.has(base)) return 'twostroke';
  const cylinders = base.startsWith(F1_TEAM_PREFIX) ? CYL_FALLBACK[F1_VOICE_ID]
    : cyl ?? CYL_FALLBACK[base] ?? 4;
  for (const [count, family] of FAMILY_BY_CYLINDERS) if (cylinders <= count) return family;
  return 'ten';
}

/**
 * A car's displacement for its sound's low shelf.
 * @param carId the roster id
 * @returns litres, 0 when unknown
 */
export function litresOfCar(carId: string): number {
  return engineLitresOf(String(carId).split('#')[0]);
}

// THE MEATIER VERSION STARTS at this ENGINE upgrade level (owner 12-05: a standard inline-4 hatch
// gets the meaty engine, a tuned one (level 6) the meatier; V8s and vans start meaty and go
// meatier when upgraded "above 7 or 8" - 8 until the owner says: a one-number change). The small
// engines (five, three, the twins) start at 6 like the four, the big ones (six, ten) at 8 like the
// V8; the electric car has no ENGINE sound to upgrade past 8
export const MEATIER_FROM_LEVEL: Record<FamilyId, number> = { i4: 6, v8: 8, diesel: 8, six: 8,
  ten: 8, five: 6, three: 6, twin: 6, twostroke: 6, ev: 8,
  // the rotary has one voice (no meatier one is baked)
  rotary2: 99, rotary4: 99 };

/**
 * The baked variant a car's engine level plays: M (R2 meaty) below the family's threshold, X (R2
 * meatier) from it. No level known: M.
 * @param family the sound family
 * @param engineLevel the car's ENGINE level 1-10, or undefined
 * @returns 'M' or 'X'
 */
export function variantFor(family: FamilyId, engineLevel: number | undefined): 'M' | 'X' {
  return engineLevel !== undefined && engineLevel >= MEATIER_FROM_LEVEL[family] ? 'X' : 'M';
}
