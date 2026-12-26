// carbits36.ts - ?cars27=1's doors, mirrors and crash parts (newcars36.ts): carbits35.ts spreads
// them into its tables (carbits32.ts, carbits18.ts, carbits.ts take them on). Empty with the
// switch off.
import type { CarBits, CarDoors } from './carbits.ts';
import { FIX } from './core/fixes.ts';

const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;
const LOW = { at: 0.6, col: 'paint' } as const;

const ALL_DOORS: Record<string, CarDoors> = {
  'freeari-f40': { doors: TWO, mirrors: LOW },
  'macaren-f1': { doors: [[0.4, 0.62]], mirrors: LOW },
  'nissun-gtarr34': { doors: TWO, mirrors: PAINT },
  'lamburghini-countash': { doors: TWO, mirrors: LOW },
  'porch-930': { doors: TWO, mirrors: PAINT },
};

// a mid-engined car: the engine behind the seats, side radiators
const MID = { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
  radiator: 'sides', mount: 'long' } as const;

const ALL_BITS: Record<string, CarBits> = {
  'freeari-f40': { ...MID, cyl: 8, layout: 'v' },
  'macaren-f1': { ...MID, cyl: 12, layout: 'v' },
  'nissun-gtarr34': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    radiator: 'front', cyl: 6, layout: 'inline', mount: 'long' },
  'lamburghini-countash': { ...MID, cyl: 12, layout: 'v' },
  'porch-930': { pipes: 1, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'rear',
    radiator: 'front', cyl: 6, layout: 'flat', mount: 'long' },
};

const ALL_BOLTED: string[] = ['freeari-f40', 'macaren-f1', 'nissun-gtarr34',
  'lamburghini-countash', 'porch-930'];

/** The doors and mirrors in use (none with ?cars27 off). */
export const CARS36_DOORS: Record<string, CarDoors> = FIX.cars27 ? ALL_DOORS : {};
/** The crash parts in use. */
export const CARS36_BITS: Record<string, CarBits> = FIX.cars27 ? ALL_BITS : {};
/** The bolted-wing ids in use. */
export const CARS36_BOLTED: string[] = FIX.cars27 ? ALL_BOLTED : [];
