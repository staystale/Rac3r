// carbits7.ts - CAR BATCH 7's doors, mirrors and crash parts (newcars9.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS), the trucks' one cab door
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const BLACK = { rim: true, col: 'black' } as const;

/** The doors, bumpers and mirrors of batch 7's cars. */
export const BATCH7_DOORS: Record<string, CarDoors> = {
  'toyoter-hylux': { doors: FOUR, bumper: 'steel', mirrors: { at: 0.6, ...BLACK } },
  'strange-classic': { doors: FOUR, mirrors: { at: 0.7, ...BLACK } },
  'lend-discoverer': { doors: FOUR, mirrors: { at: 0.7, ...BLACK } },
  'nissun-patroll': { doors: FOUR, mirrors: { at: 0.7, ...BLACK } },
  'pugoat-405mi16': { doors: FOUR, mirrors: { at: 0.62, col: 'paint' } },
  'citrone-zx16v': { doors: FOUR, mirrors: { at: 0.62, col: 'paint' } },
  'minnie-countryman': { doors: FOUR, mirrors: { at: 0.64, ...BLACK } },
  'kamass-4326': { doors: [[0.7, 0.88]], bumper: 'steel',
    mirrors: { at: 0.89, col: 'black', big: true } },
  'mershady-unimug': { doors: [[0.66, 0.86]], bumper: 'steel',
    mirrors: { at: 0.87, col: 'black', big: true } },
};

// the common front-engined body: bonnet, a pipe on the right, the engine under it
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 7's cars. */
export const BATCH7_BITS: Record<string, CarBits> = {
  'toyoter-hylux': { ...FRONT, rear: 'none', cyl: 4, layout: 'inline', mount: 'long' },
  'strange-classic': { ...FRONT, rear: 'boot', cyl: 8, layout: 'v', mount: 'long' },
  'lend-discoverer': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'long' },
  'nissun-patroll': { ...FRONT, rear: 'boot', cyl: 6, layout: 'inline', mount: 'long' },
  'pugoat-405mi16': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'citrone-zx16v': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'minnie-countryman': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'kamass-4326': { ...FRONT, pipesAt: 'stack', rear: 'none', cyl: 8, layout: 'v', mount: 'long' },
  'mershady-unimug': { ...FRONT, pipesAt: 'stack', rear: 'none', cyl: 6, layout: 'inline',
    mount: 'long' },
};
