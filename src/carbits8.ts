// carbits8.ts - CAR BATCH 9's (newcars10.ts) and the super trucks' (newcars11.ts) doors, mirrors
// and crash parts: carbits.ts spreads them into CAR_DOORS and CAR_BITS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 9's cars. */
export const BATCH9_DOORS: Record<string, CarDoors> = {
  'ordi-kwattro': { doors: TWO, mirrors: PAINT },
  'emgee-metro': { doors: TWO, mirrors: PAINT },
  'fjord-rs200': { doors: TWO, mirrors: PAINT },
  'bmv-em3e30': { doors: TWO, mirrors: PAINT },
  'alpha-155ts': { doors: FOUR, mirrors: PAINT },
  'honder-accord': { doors: FOUR, mirrors: PAINT },
  'nissun-primerah': { doors: FOUR, mirrors: PAINT },
  'vaxhaul-vectrah': { doors: FOUR, mirrors: PAINT },
  'renolt-lagoona': { doors: FOUR, mirrors: PAINT },
  'citrone-xsarah': { doors: TWO, mirrors: PAINT },
  // the super trucks (newcars11.ts), as the trophy truck: a door each side, a tube bumper
  'stadyum-sst1': { doors: [[0.42, 0.62]], bumper: 'tube', mirrors: 'none' },
  'stadyum-sst2': { doors: [[0.42, 0.62]], bumper: 'tube', mirrors: 'none' },
};

// the common front-engined body: bonnet, a pipe on the right, the engine under it
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 9's cars. */
export const BATCH9_BITS: Record<string, CarBits> = {
  'ordi-kwattro': { ...FRONT, rear: 'boot', cyl: 5, layout: 'inline', mount: 'long' },
  'emgee-metro': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'fjord-rs200': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'bmv-em3e30': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'long' },
  'alpha-155ts': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'honder-accord': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'nissun-primerah': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'vaxhaul-vectrah': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'renolt-lagoona': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  'citrone-xsarah': { ...FRONT, rear: 'boot', cyl: 4, layout: 'inline', mount: 'trans' },
  // the super trucks: a pipe out each side of the bed, the bonnet, an open bed, the LS V8 set
  // back behind the front axle, the radiator in the nose
  'stadyum-sst1': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'stadyum-sst2': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
};
