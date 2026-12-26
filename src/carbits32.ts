// carbits32.ts - CAR BATCH 19's doors, mirrors and crash parts (newcars32.ts, roadrows32.ts):
// carbits18.ts spreads them into its tables, which carbits.ts takes.
import type { CarBits, CarDoors } from './carbits.ts';
import { CARS35_BITS, CARS35_BOLTED, CARS35_DOORS } from './carbits35.ts';
import { CARS36_BITS, CARS36_BOLTED, CARS36_DOORS } from './carbits36.ts';

const TWO: [number, number][] = [[0.4, 0.68]];
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const PAINT = { at: 0.62, col: 'paint' } as const;
// the prototypes' canopy: one small door a side, no mirrors (as the I.D. Arr's)
const CANOPY: CarDoors = { doors: [[0.46, 0.62]], mirrors: 'none' };

/** The doors and mirrors of batch 19's new cars (the RX-8's rear doors are the half doors). */
export const CARS32_DOORS: Record<string, CarDoors> = {
  'toyoter-gt86': { doors: TWO, mirrors: PAINT },
  'sylvya-s14': { doors: TWO, mirrors: PAINT },
  'madza-rx8': { doors: FOUR, mirrors: PAINT },
  'mustung-s550': { doors: TWO, mirrors: PAINT },
  'suzooki-escoodo': { doors: TWO, mirrors: PAINT },
  'normal-m20': CANOPY,
  'ohsella-pa30': CANOPY,
  ...CARS35_DOORS,
  ...CARS36_DOORS,
};

// the common front-engined body: bonnet, boot, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;
// the prototypes' mid engine and sidepod radiators, the pipes in the diffuser, the wing on the
// engine cover (as the I.D. Arr's)
const PROTO = { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
  mount: 'long', radiator: 'sides', wingOnLid: true } as const;

/** The crash parts of batch 19's new cars (the rotary counts as a four). */
export const CARS32_BITS: Record<string, CarBits> = {
  'toyoter-gt86': { ...FRONT, cyl: 4, layout: 'flat', mount: 'long' },
  'sylvya-s14': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'madza-rx8': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 4, layout: 'inline',
    mount: 'long' },
  'mustung-s550': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 8, layout: 'v', mount: 'long' },
  'suzooki-escoodo': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'normal-m20': { ...PROTO, cyl: 4, layout: 'inline' },
  'ohsella-pa30': { ...PROTO, cyl: 8, layout: 'v' },
  ...CARS35_BITS,
  ...CARS36_BITS,
};

/** The vehicles whose rear wings are bolted on and come off. */
export const CARS32_BOLTED: string[] = ['toyoter-gt86', 'sylvya-s14', 'madza-rx8',
  'mustung-s550', 'suzooki-escoodo', 'normal-m20', 'ohsella-pa30', ...CARS35_BOLTED,
  ...CARS36_BOLTED];
