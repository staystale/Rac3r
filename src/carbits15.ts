// carbits15.ts - CAR BATCH 14's doors, mirrors and crash parts (newcars20.ts, newcars21.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';
import { FIX } from './core/fixes.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 14's new cars. */
export const BATCH14_DOORS: Record<string, CarDoors> = {
  'kiya-pickanto': { doors: FOUR, mirrors: PAINT },
  'fyat-tiposw': { doors: FOUR, mirrors: PAINT },
  'ordi-aye3': { doors: TWO, mirrors: PAINT },
  'ordi-arrs2avant': { doors: FOUR, mirrors: PAINT },
  'vaxhaul-manta400': { doors: TWO, mirrors: PAINT },
  'pugoat-206': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 14's new cars. */
export const BATCH14_BITS: Record<string, CarBits> = {
  'kiya-pickanto': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'fyat-tiposw': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'ordi-aye3': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'ordi-arrs2avant': { ...FRONT, cyl: 5, layout: 'inline', mount: 'long' },
  'vaxhaul-manta400': { ...FRONT, rear: 'spoiler', cyl: 4, layout: 'inline', mount: 'long' },
  'pugoat-206': { ...FRONT, rear: 'spoiler', cyl: 4, layout: 'inline', mount: 'trans' },
};

/** The pairs' bolt-on arches and wings (their race parts come off in a crash). */
export const BATCH14_BOLTED: string[] = [
  'vaxhaul-manta400', 'pugoat-206', 'citrone-xsarah', 'pollo-6r'];

/** Batch 15's race builds' bolt-on arches and wings (their race parts come off in a crash), each
 * only while its switch is on. */
export const BATCH15_BOLTED: string[] = [
  ...(FIX.gtrgt3 ? ['nissun-gtarr'] : []),
  ...(FIX.huragt3 ? ['lambo-awd'] : []),
  ...(FIX.vantgt3 ? ['aston-vantage'] : []),
  ...(FIX.astrabtcc ? ['ashtray-j'] : []),
  ...(FIX.i30btcc ? ['hiyundai-i30n'] : []),
  ...(FIX.rs200gb ? ['fjord-rs200'] : []),
  ...(FIX.cinqmaxi ? ['renolt-cinqt2'] : []),
  ...(FIX.corsas1600 ? ['coarsa-c'] : []),
];
