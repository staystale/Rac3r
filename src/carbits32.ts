// carbits32.ts - CAR BATCH 19's doors, mirrors and crash parts (newcars32.ts, roadrows32.ts):
// carbits18.ts spreads them into its tables, which carbits.ts takes.
import type { CarBits, CarDoors } from './carbits.ts';

const TWO: [number, number][] = [[0.4, 0.68]];
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 19's new cars (the RX-8's rear doors are the half doors). */
export const CARS32_DOORS: Record<string, CarDoors> = {
  'toyoter-gt86': { doors: TWO, mirrors: PAINT },
  'sylvya-s14': { doors: TWO, mirrors: PAINT },
  'madza-rx8': { doors: FOUR, mirrors: PAINT },
  'mustung-s550': { doors: TWO, mirrors: PAINT },
};

// the common front-engined body: bonnet, boot, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 19's new cars (the rotary counts as a four). */
export const CARS32_BITS: Record<string, CarBits> = {
  'toyoter-gt86': { ...FRONT, cyl: 4, layout: 'flat', mount: 'long' },
  'sylvya-s14': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'madza-rx8': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 4, layout: 'inline',
    mount: 'long' },
  'mustung-s550': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 8, layout: 'v', mount: 'long' },
};

/** The vehicles whose rear wings are bolted on and come off. */
export const CARS32_BOLTED: string[] = ['toyoter-gt86', 'sylvya-s14', 'madza-rx8',
  'mustung-s550'];
