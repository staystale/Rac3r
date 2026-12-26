// carbits35.ts - ?cars26=1's doors, mirrors and crash parts (newcars35.ts): carbits32.ts spreads
// them into its tables, which carbits18.ts and carbits.ts take.
import type { CarBits, CarDoors } from './carbits.ts';
import { FIX } from './core/fixes.ts';

const TWO: [number, number][] = [[0.4, 0.68]];
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const PAINT = { at: 0.62, col: 'paint' } as const;
// the open and low cars' mirrors, on the screen's corners
const LOW = { at: 0.6, col: 'paint' } as const;

/** The doors and mirrors of the six cars (the roadster's door is short, its mirrors small). */
const ALL_DOORS: Record<string, CarDoors> = {
  'jagwar-etype': { doors: TWO, mirrors: LOW },
  'jagwar-xtype': { doors: FOUR, mirrors: PAINT },
  'lotuss-eliss': { doors: [[0.36, 0.6]], mirrors: LOW },
  'lotuss-espree': { doors: TWO, mirrors: PAINT },
  'aston-db5': { doors: TWO, mirrors: LOW },
  'aston-dbs': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;
// a mid-engined car: the engine behind the seats, the cover for a lid, side radiators
const MID = { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
  radiator: 'sides', mount: 'long' } as const;

/** The crash parts of the six cars. */
const ALL_BITS: Record<string, CarBits> = {
  'jagwar-etype': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 6, layout: 'inline',
    mount: 'long' },
  'jagwar-xtype': { ...FRONT, pipes: 2, pipesAt: 'sides', cyl: 6, layout: 'v', mount: 'trans' },
  'lotuss-eliss': { ...MID, pipes: 1, pipesAt: 'centre', cyl: 4, layout: 'inline',
    mount: 'trans' },
  'lotuss-espree': { ...MID, cyl: 8, layout: 'v' },
  'aston-db5': { ...FRONT, cyl: 6, layout: 'inline', mount: 'long' },
  'aston-dbs': { ...FRONT, pipes: 2, pipesAt: 'sides', cyl: 12, layout: 'v', mount: 'long' },
};

/** The vehicles whose rear wings are bolted on and come off. */
const ALL_BOLTED: string[] = ['lotuss-eliss', 'lotuss-espree', 'aston-dbs'];

/** The doors and mirrors in use (none with ?cars26 off). */
export const CARS35_DOORS: Record<string, CarDoors> = FIX.cars26 ? ALL_DOORS : {};
/** The crash parts in use. */
export const CARS35_BITS: Record<string, CarBits> = FIX.cars26 ? ALL_BITS : {};
/** The bolted-wing ids in use. */
export const CARS35_BOLTED: string[] = FIX.cars26 ? ALL_BOLTED : [];
