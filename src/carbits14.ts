// carbits14.ts - CAR BATCH 13's doors, mirrors and crash parts (newcars18.ts, newcars19.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 13's cars. */
export const BATCH13_DOORS: Record<string, CarDoors> = {
  'hiyundai-i20n': { doors: FOUR, mirrors: PAINT },
  'citrone-see3': { doors: FOUR, mirrors: PAINT },
  'seat-leeon': { doors: FOUR, mirrors: PAINT },
  'hiyundai-i30n': { doors: FOUR, mirrors: PAINT },
  'mershady-amggt': { doors: TWO, mirrors: PAINT },
  'aston-vantage': { doors: TWO, mirrors: PAINT },
  'maclaren-720s': { doors: TWO, mirrors: PAINT },
  'mershady-190e': { doors: FOUR, mirrors: PAINT },
  'renolt-cinqt2': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 13's cars. */
export const BATCH13_BITS: Record<string, CarBits> = {
  'hiyundai-i20n': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'citrone-see3': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'seat-leeon': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'hiyundai-i30n': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'mershady-amggt': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'aston-vantage': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'maclaren-720s': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'sides' },
  'mershady-190e': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'renolt-cinqt2': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'sides' },
};

// the pairs' bolt-on arches and wings (the Flabia's): their race parts come off in a crash
export const BATCH13_BOLTED: string[] = [
  'hiyundai-i20n', 'citrone-see3'];
