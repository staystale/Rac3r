// carbits11.ts - CAR BATCH 11's doors, mirrors and crash parts (newcars14.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 11's cars. */
export const BATCH11_DOORS: Record<string, CarDoors> = {
  'pugoat-306est': { doors: FOUR, mirrors: PAINT },
  'folks-passatt20': { doors: FOUR, mirrors: PAINT },
  'fjord-mondayoest': { doors: FOUR, mirrors: PAINT },
  'ordi-arrs4avant': { doors: FOUR, mirrors: PAINT },
  'lotuss-eleven': { doors: [], bumper: 'none', mirrors: 'none' },
  'bak-monno': { doors: [], bumper: 'none', mirrors: 'none' },
  'lamburghini-diabolo': { doors: TWO, mirrors: PAINT },
  'freeari-f355': { doors: TWO, mirrors: PAINT },
  'doge-challenga383': { doors: TWO, mirrors: PAINT },
  'bmv-eks5d': { doors: FOUR, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 11's cars. */
export const BATCH11_BITS: Record<string, CarBits> = {
  'pugoat-306est': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'folks-passatt20': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'fjord-mondayoest': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'ordi-arrs4avant': { ...FRONT, cyl: 6, layout: 'v', mount: 'long' },
  'lotuss-eleven': { pipes: 1, pipesAt: 'right', front: 'none', rear: 'none', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'bak-monno': { pipes: 1, pipesAt: 'right', front: 'none', rear: 'none', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'lamburghini-diabolo': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none',
    engine: 'mid', cyl: 12, layout: 'v', mount: 'long', radiator: 'sides' },
  'freeari-f355': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'sides' },
  'doge-challenga383': { ...FRONT, cyl: 8, layout: 'v', mount: 'long' },
  'bmv-eks5d': { ...FRONT, cyl: 6, layout: 'inline', mount: 'long' },
};
