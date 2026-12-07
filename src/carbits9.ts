// carbits9.ts - CAR BATCH 8 PART A's doors, mirrors and crash parts (newcars12.ts): carbits.ts
// spreads them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors, SidePanel } from './carbits.ts';

// a van's side panels: the cab doors behind the front wheels, the sliding door on the nearside
// (+y) behind the cab, none at the offside rear (EST from side views)
const vanPanels = (cab: [number, number], slide: [number, number]): (SidePanel | null)[] => {
  const door: SidePanel = { at: cab, shape: 'door' };
  return [door, door, null, { at: slide, shape: 'sliding' }];
};

/** The doors, bumpers and mirrors of batch 8 part A's vehicles. */
export const BATCH8_DOORS: Record<string, CarDoors> = {
  'vee-dub-transporta': { doors: [], corners: vanPanels([0.56, 0.74], [0.3, 0.55]),
    twinRear: true, bumper: 'black', mirrors: { at: 0.72, col: 'black', big: true } },
  'citrone-berlingoh': { doors: [], corners: vanPanels([0.48, 0.68], [0.28, 0.46]),
    twinRear: true, bumper: 'grey', mirrors: { at: 0.66, col: 'black', big: true } },
  'vaxhaul-vivarro': { doors: [], corners: vanPanels([0.54, 0.74], [0.3, 0.53]),
    twinRear: true, bumper: 'black', mirrors: { at: 0.7, col: 'black', big: true } },
  'fjord-connectt': { doors: [], corners: vanPanels([0.5, 0.7], [0.3, 0.48]),
    twinRear: true, bumper: 'grey', mirrors: { at: 0.67, col: 'black', big: true } },
  // the monster truck: a door each side of its cab, a tube bumper, no mirrors
  'gravedigga-monsta': { doors: [[0.4, 0.58]], bumper: 'tube', mirrors: 'none' },
};

// the common front-engined van: the bonnet, a pipe on the left, the twin rear doors, the engine
// across the nose, the radiator in front
const VAN = { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
  layout: 'inline', mount: 'trans', radiator: 'front' } as const;

/** The crash parts of batch 8 part A's vehicles. */
export const BATCH8_BITS: Record<string, CarBits> = {
  'vee-dub-transporta': { ...VAN, cyl: 5 },
  'citrone-berlingoh': { ...VAN, cyl: 4 },
  'vaxhaul-vivarro': { ...VAN, cyl: 4 },
  'fjord-connectt': { ...VAN, cyl: 4 },
  // the monster truck: a pipe out each side, the bonnet, an open bed, the supercharged V8 set
  // back behind the front axle, the radiator in the nose
  'gravedigga-monsta': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'none',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
};
