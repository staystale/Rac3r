// carbits12.ts - THE NEXT GEN CUP CARS' doors, mirrors and crash parts (newcars15.ts), as the
// Naffcar V8's (carbits.ts): carbits.ts spreads them into CAR_DOORS and CAR_BITS (a file of its
// own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

/** The doors and mirrors: a welded door skin with no window, the mirrors in the body's colour. */
export const NEXTGEN_DOORS: Record<string, CarDoors> = {
  'naffcar-chevvy': { doors: [[0.36, 0.64]], sheet: true, mirrors: { at: 0.565, col: 'paint' } },
  'naffcar-fjord': { doors: [[0.36, 0.64]], sheet: true, mirrors: { at: 0.565, col: 'paint' } },
  'naffcar-toyoter': { doors: [[0.36, 0.64]], sheet: true, mirrors: { at: 0.565, col: 'paint' } },
};

/** The crash parts: side pipes on the right, the spoiler, the V8 along the car. */
export const NEXTGEN_BITS: Record<string, CarBits> = {
  'naffcar-chevvy': { pipes: 2, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'naffcar-fjord': { pipes: 2, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'naffcar-toyoter': { pipes: 2, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
};
