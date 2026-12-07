// carbits10.ts - CAR BATCH 10's doors, mirrors and crash parts (newcars13.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 10's cars. */
export const BATCH10_DOORS: Record<string, CarDoors> = {
  'folks-beetel1200': { doors: TWO, mirrors: PAINT },
  'fyat-uno11': { doors: TWO, mirrors: PAINT },
  'renolt-cleo12': { doors: TWO, mirrors: PAINT },
  'fyat-pandah4x4': { doors: TWO, mirrors: PAINT },
  'toyoter-aygoh': { doors: TWO, mirrors: PAINT },
  'nissun-mikra13': { doors: TWO, mirrors: PAINT },
  'fjord-fiestah': { doors: TWO, mirrors: PAINT },
  'fjord-fokuss': { doors: FOUR, mirrors: PAINT },
  'honder-crex': { doors: TWO, mirrors: PAINT },
  'nissun-pulsah': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 10's cars. */
export const BATCH10_BITS: Record<string, CarBits> = {
  'folks-beetel1200': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'rear',
    cyl: 4, layout: 'flat', mount: 'long', radiator: 'rear' },
  'fyat-uno11': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'renolt-cleo12': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'fyat-pandah4x4': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'toyoter-aygoh': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'nissun-mikra13': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'fjord-fiestah': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'fjord-fokuss': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'honder-crex': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'nissun-pulsah': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
};
