// carbits18.ts - CAR BATCH 18's doors, mirrors and crash parts (newcars26.ts, roadrows18.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';
import { CARS32_BITS, CARS32_BOLTED, CARS32_DOORS } from './carbits32.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 18's new cars. */
export const BATCH18_DOORS: Record<string, CarDoors> = {
  ...CARS32_DOORS,
  'citrone-see4': { doors: TWO, mirrors: PAINT },
  'lanced-evo9': { doors: FOUR, mirrors: PAINT },
  'flabia-vrs': { doors: FOUR, mirrors: PAINT },
  'focust-rs': { doors: FOUR, mirrors: PAINT },
  'yawris-gr': { doors: TWO, mirrors: PAINT },
  'hiyundai-i20c': { doors: TWO, mirrors: PAINT },
  'imprezah-gc8': { doors: FOUR, mirrors: PAINT },
  'escourt-cossie': { doors: TWO, mirrors: PAINT },
  'pollo-gti6c': { doors: TWO, mirrors: PAINT },
  'bmv-g20': { doors: FOUR, mirrors: PAINT },
  'civvic-tourer': { doors: FOUR, mirrors: PAINT },
  'levvorg-gt': { doors: FOUR, mirrors: PAINT },
  'avensiss-t27': { doors: FOUR, mirrors: PAINT },
  'emgee-six': { doors: FOUR, mirrors: PAINT },
  'mershady-aye': { doors: FOUR, mirrors: PAINT },
  'corolla-gr': { doors: FOUR, mirrors: PAINT },
  'pugoat-107': { doors: TWO, mirrors: PAINT },
  'citrone-c1': { doors: TWO, mirrors: PAINT },
  'renolt-twingo1': { doors: TWO, mirrors: PAINT },
  'renolt-cleo5': { doors: FOUR, mirrors: PAINT },
  'coarsa-f': { doors: FOUR, mirrors: PAINT },
  'fyat-500abarth': { doors: TWO, mirrors: PAINT },
  'renolt-cleo2': { doors: TWO, mirrors: PAINT },
  'seat-ibiza6k': { doors: TWO, mirrors: PAINT },
  'escourt-rs2000z': { doors: TWO, mirrors: PAINT },
  'delta-s4': { doors: TWO, mirrors: PAINT },
  'pugoat-205t16': { doors: TWO, mirrors: PAINT },
  'emgee-6r4': { doors: TWO, mirrors: PAINT },
  'citrone-bx4tc': { doors: FOUR, mirrors: PAINT },
  'bentlee-contigt': { doors: TWO, mirrors: PAINT },
  'freeari-488': { doors: TWO, mirrors: PAINT },
  'honder-nsx': { doors: TWO, mirrors: PAINT },
  'chevvy-z06': { doors: TWO, mirrors: PAINT },
  'porch-911-992': { doors: TWO, mirrors: PAINT },
  'bmv-m4-comp': { doors: TWO, mirrors: PAINT },
  // the RX cars: the hatches' mirrors in the third colour at the screen's foot (rxcarlooks18.ts)
  'pugoat-208gti': { doors: TWO, mirrors: { at: 0.645, rim: true, col: 'third' } },
  'focust-rs3': { doors: FOUR, mirrors: { at: 0.655, rim: true, col: 'third' } },
  'hiyundai-velostar': { doors: TWO, mirrors: { at: 0.635, rim: true, col: 'third' } },
  'doge-dartt': { doors: FOUR, mirrors: PAINT },
  'subaroo-wrxsti': { doors: FOUR, mirrors: PAINT },
  'renolt-meggarnrs': { doors: FOUR, mirrors: { at: 0.655, rim: true, col: 'third' } },
  'ordi-aye1': { doors: TWO, mirrors: { at: 0.635, rim: true, col: 'third' } },
};

// a mid-engined supercar: the pipes under the tail, the engine behind the seats, the radiators in
// the sides
const MID = { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
  layout: 'v', mount: 'long', radiator: 'sides' } as const;

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

// the RX cars' common body (carbits.ts: the S1 RX's)
const RX_FRONT = { ...FRONT, rear: 'spoiler', radiator: 'rear', cyl: 4, layout: 'inline' } as const;

/** The crash parts of batch 18's new cars. */
export const BATCH18_BITS: Record<string, CarBits> = {
  ...CARS32_BITS,
  'citrone-see4': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'lanced-evo9': { ...FRONT, rear: 'spoiler', cyl: 4, layout: 'inline', mount: 'trans' },
  'flabia-vrs': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'focust-rs': { ...FRONT, cyl: 5, layout: 'inline', mount: 'trans' },
  'yawris-gr': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'hiyundai-i20c': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'imprezah-gc8': { ...FRONT, cyl: 4, layout: 'flat', mount: 'long' },
  'escourt-cossie': { ...FRONT, rear: 'spoiler', cyl: 4, layout: 'inline', mount: 'long' },
  'pollo-gti6c': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'bmv-g20': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
  'civvic-tourer': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'levvorg-gt': { ...FRONT, cyl: 4, layout: 'flat', mount: 'long' },
  'avensiss-t27': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'emgee-six': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'mershady-aye': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'corolla-gr': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'bentlee-contigt': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 8, layout: 'v', mount: 'long' },
  'freeari-488': { ...MID, cyl: 8 },
  'honder-nsx': { ...MID, cyl: 6 },
  'chevvy-z06': { ...MID, cyl: 8 },
  'porch-911-992': { ...MID, pipes: 2, cyl: 6, layout: 'flat' },
  'bmv-m4-comp': { ...FRONT, pipes: 2, pipesAt: 'centre', cyl: 6, layout: 'inline',
    mount: 'long' },
  // the RX cars' 2.0 turbo across the front, the radiators in the back, the wing on the tailgate
  'pugoat-208gti': { ...RX_FRONT, mount: 'trans' }, 'focust-rs3': { ...RX_FRONT, mount: 'trans' },
  'hiyundai-velostar': { ...RX_FRONT, mount: 'trans' },
  'doge-dartt': { ...RX_FRONT, mount: 'trans' },
  'subaroo-wrxsti': { ...RX_FRONT, layout: 'flat', mount: 'long' },
  'renolt-meggarnrs': { ...RX_FRONT, mount: 'trans' }, 'ordi-aye1': { ...RX_FRONT, mount: 'trans' },
  // the club rally cars' small engines across the nose
  'pugoat-107': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'citrone-c1': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'renolt-twingo1': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  // the Rally4 / R3T cars' engines across the nose
  'renolt-cleo5': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'coarsa-f': { ...FRONT, cyl: 3, layout: 'inline', mount: 'trans' },
  'fyat-500abarth': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'renolt-cleo2': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  // the 2.0 kit cars' fours across the nose; the Group B cars' engines behind the seats (the
  // 4TC's ahead of the axle, along the car)
  'seat-ibiza6k': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'escourt-rs2000z': { ...FRONT, cyl: 4, layout: 'inline', mount: 'trans' },
  'delta-s4': { ...MID, cyl: 4, layout: 'inline' },
  'pugoat-205t16': { ...MID, cyl: 4, layout: 'inline' },
  'emgee-6r4': { ...MID, cyl: 6 },
  'citrone-bx4tc': { ...FRONT, cyl: 4, layout: 'inline', mount: 'long' },
};

/** The vehicles whose rear wings are bolted on and come off: the WRC versions' wings. */
export const BATCH18_BOLTED: string[] = [
  ...CARS32_BOLTED,
  'citrone-see4', 'lanced-evo9', 'flabia-vrs', 'focust-rs', 'yawris-gr', 'hiyundai-i20c',
  'imprezah-gc8', 'escourt-cossie', 'pollo-gti6c', 'bmv-g20', 'civvic-tourer', 'levvorg-gt',
  'avensiss-t27', 'emgee-six', 'mershady-aye', 'bentlee-contigt', 'freeari-488', 'honder-nsx',
  'chevvy-z06', 'pugoat-208gti', 'focust-rs3', 'hiyundai-velostar', 'doge-dartt',
  'subaroo-wrxsti', 'renolt-meggarnrs', 'ordi-aye1', 'renolt-cleo5', 'coarsa-f',
  'fyat-500abarth', 'renolt-cleo2', 'seat-ibiza6k', 'escourt-rs2000z', 'delta-s4',
  'pugoat-205t16', 'emgee-6r4', 'citrone-bx4tc'];
