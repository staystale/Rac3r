// carbits13.ts - CAR BATCH 12's doors, mirrors and crash parts (newcars17.ts): carbits.ts spreads
// them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own: carbits.ts is at its
// line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// the prototypes' canopy: one small door a side, no mirrors (as the TS010's)
const CANOPY: CarDoors = { doors: [[0.46, 0.62]], mirrors: 'none' };
// a trophy truck's door and tube bumper, no mirrors (as the Effing-150's)
const TRUCK: CarDoors = { doors: [[0.42, 0.62]], bumper: 'tube', mirrors: 'none' };
// the bus's driver's door, two skirt panels and the rear lid (as the Envyro's)
const BUS: CarDoors = { doors: [], corners: [{ at: [0.8, 0.9], shape: 'door' },
  { at: [0.55, 0.8], shape: 'skirt' }, { at: [0.25, 0.5], shape: 'skirt' },
  { at: [0.25, 0.5], shape: 'skirt' }], bumper: 'black', rearLid: [0.002, 0.03],
  mirrors: { at: 0.9, col: 'black', big: true }, glass: 8 };

/** The doors and mirrors of batch 12's vehicles. */
export const BATCH12_DOORS: Record<string, CarDoors> = {
  'jagwar-xjr9': CANOPY,
  'sowber-c9': CANOPY,
  'ordi-r18': CANOPY,
  'pugoat-908': CANOPY,
  'chevvy-silverardo': TRUCK,
  // the monster truck: a door each side of its cab, a tube bumper, no mirrors
  'bigfut-monsta': { doors: [[0.4, 0.58]], bumper: 'tube', mirrors: 'none' },
  // the tractors: a cab door and the front weight (as the Fastrac's)
  'fent-942': { doors: [[0.38, 0.56]], bumper: 'weight' },
  'massie-8s265': { doors: [[0.38, 0.56]], bumper: 'weight' },
  'fyat-500f': { doors: [[0.4, 0.68]], mirrors: { at: 0.655, rim: true, col: 'black' } },
  'renolt-four': { doors: [[0.48, 0.68], [0.3, 0.48]],
    mirrors: { at: 0.635, rim: true, col: 'black' } },
  'mershady-citarro': BUS,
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

/** The crash parts of batch 12's vehicles. */
export const BATCH12_BITS: Record<string, CarBits> = {
  'jagwar-xjr9': { ...PROTO, cyl: 12 },
  'sowber-c9': { ...PROTO, cyl: 8 },
  'ordi-r18': { ...PROTO, cyl: 6 },
  'pugoat-908': { ...PROTO, cyl: 12 },
  'chevvy-silverardo': { ...TRUCK_BITS, radiator: 'rear' },
  'bigfut-monsta': { ...TRUCK_BITS, radiator: 'front' },
  'fent-942': TRACTOR_BITS,
  'massie-8s265': TRACTOR_BITS,
  // the 500's twin in the tail (its lid the engine's), as the 126's
  'fyat-500f': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'rear',
    cyl: 2, layout: 'inline', mount: 'long', radiator: 'rear' },
  'renolt-four': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // the bus's pipe on the left, the rear engine across the tail
  'mershady-citarro': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'rear',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'rear', glass: 5,
    mirror: { from: 0.9, until: 0.97, px: [8, 4] } },
};

/** The vehicles whose rear wings are bolted on and come off (the racers' composite panels, the
 * trucks' fibreglass, the tractors' mudguards). */
export const BATCH12_BOLTED: string[] = ['jagwar-xjr9', 'sowber-c9', 'ordi-r18', 'pugoat-908',
  'chevvy-silverardo', 'fent-942', 'massie-8s265'];
