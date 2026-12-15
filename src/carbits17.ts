// carbits17.ts - CAR BATCH 17's doors, mirrors and crash parts (newcars24.ts, newcars25.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap). Each only while its switch is on (core/fixes.ts).
import type { CarBits, CarDoors } from './carbits.ts';
import { FIX } from './core/fixes.ts';

const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;
// the prototypes' canopy: one small door a side, no mirrors (as the TS010's)
const CANOPY: CarDoors = { doors: [[0.46, 0.62]], mirrors: 'none' };
// a trophy truck's door and tube bumper, no mirrors (as the Effing-150's)
const TRUCK: CarDoors = { doors: [[0.42, 0.62]], bumper: 'tube', mirrors: 'none' };

/** The doors and mirrors of batch 17's new cars. */
export const BATCH17_DOORS: Record<string, CarDoors> = {
  ...(FIX.twingo ? { 'renolt-twingo': { doors: TWO, mirrors: PAINT } } : {}),
  ...(FIX.porch962 ? { 'porch-962c': CANOPY } : {}),
  ...(FIX.madza787 ? { 'madza-787b': CANOPY } : {}),
  ...(FIX.ordir10 ? { 'ordi-r10': CANOPY } : {}),
  ...(FIX.idr ? { 'folks-idr': CANOPY } : {}),
  ...(FIX.tundratt ? { 'toyoter-tundratt': TRUCK } : {}),
  ...(FIX.torolocko ? { 'torro-locko': { doors: [[0.4, 0.58]], bumper: 'tube',
    mirrors: 'none' } } : {}),
  ...(FIX.jondear ? { 'jondear-8r410': { doors: [[0.38, 0.56]], bumper: 'weight' } } : {}),
  ...(FIX.s800 ? { 'honder-s800': { doors: [[0.4, 0.66]],
    mirrors: { at: 0.56, col: 'paint' } } } : {}),
};

// the prototypes' mid engine and sidepod radiators, the twin pipes in the diffuser, the wing on
// the engine cover (as the TS010's and the R13's)
const PROTO = { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
  layout: 'v', mount: 'long', radiator: 'sides', wingOnLid: true } as const;
// a trophy truck's pipe out each side, the V8 set back behind the front axle
const TRUCK_BITS = { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'none', engine: 'front',
  cyl: 8, layout: 'v', mount: 'long' } as const;
// the Fastrac's vertical stack, the bonnet, the straight six
const TRACTOR_BITS = { pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none',
  engine: 'front', cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' } as const;
// the common front-engined body: bonnet, boot, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 17's new cars (the rotary counts as a four: EST). */
export const BATCH17_BITS: Record<string, CarBits> = {
  ...(FIX.twingo ? { 'renolt-twingo': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' } }
    : {}),
  ...(FIX.porch962 ? { 'porch-962c': { ...PROTO, cyl: 6, layout: 'flat' } } : {}),
  ...(FIX.madza787 ? { 'madza-787b': { ...PROTO, cyl: 4 } } : {}),
  ...(FIX.ordir10 ? { 'ordi-r10': { ...PROTO, cyl: 12 } } : {}),
  // the electric car: no pipes, the motors in the tub
  ...(FIX.idr ? { 'folks-idr': { ...PROTO, pipes: 0, cyl: 0, electric: true } } : {}),
  ...(FIX.tundratt ? { 'toyoter-tundratt': { ...TRUCK_BITS, radiator: 'rear' } } : {}),
  ...(FIX.torolocko ? { 'torro-locko': { ...TRUCK_BITS, radiator: 'front' } } : {}),
  ...(FIX.jondear ? { 'jondear-8r410': TRACTOR_BITS } : {}),
  ...(FIX.s800 ? { 'honder-s800': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' } } : {}),
};

/** The vehicles whose rear wings are bolted on and come off: the racers' composite panels, the
 * trucks' fibreglass, the tractor's mudguards, the Rally4 and R2 builds' wings. */
export const BATCH17_BOLTED: string[] = [
  ...(FIX.twingo ? ['renolt-twingo'] : []), ...(FIX.fiestar4 ? ['fiester-mk7'] : []),
  ...(FIX.porch962 ? ['porch-962c'] : []), ...(FIX.madza787 ? ['madza-787b'] : []),
  ...(FIX.ordir10 ? ['ordi-r10'] : []), ...(FIX.idr ? ['folks-idr'] : []),
  ...(FIX.tundratt ? ['toyoter-tundratt'] : []), ...(FIX.jondear ? ['jondear-8r410'] : []),
];
