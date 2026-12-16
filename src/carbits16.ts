// carbits16.ts - CAR BATCH 16's doors, mirrors and crash parts (newcars23.ts, roadrows16.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 16's new road cars. */
export const BATCH16_DOORS: Record<string, CarDoors> = {
  'sylvya-s15': { doors: TWO, mirrors: PAINT },
  'madza-rx7': { doors: TWO, mirrors: PAINT },
  'toyoter-chasah': { doors: FOUR, mirrors: PAINT },
  'nissun-skylane': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 16's new road cars (the rotary counts as a four: EST). */
export const BATCH16_BITS: Record<string, CarBits> = {
  'sylvya-s15': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'madza-rx7': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'toyoter-chasah': { ...FRONT, cyl: 6, layout: 'inline', mount: 'long' },
  'nissun-skylane': { ...FRONT, cyl: 6, layout: 'inline', mount: 'long' },
};

/** The drift builds' bolt-on arches and wings (their race parts come off in a crash). */
export const BATCH16_BOLTED: string[] = [
  'sylvya-s15', 'madza-rx7',
  'toyoter-chasah', 'nissun-skylane',
  'toyoter-soopra', 'nissun-350zed',
  'em3-e46',
];
