// venues/grassmeet.ts - THE GRASS MEETING'S DRESSING (?grassovals): a present-day grass-track
// day in a Kentish bowl, laid by shares of the kidney lap and metres off it (venues/grassgeo.ts):
// the spectator banks and their crowd and parked cars, the paddock of transporters, caravans,
// gazebos and food vans, bales on the bends, feather flags, hedges and oaks.
import { offsetAt } from './grassgeo.ts';
import { beside, sharesOf } from './grassdress.ts';
import type { VenueData, VenueSpec } from '../../venue.ts';
import type { Point } from '../../types.ts';

type Landmark = NonNullable<VenueSpec['landmarks']>[number];
type Litter = NonNullable<VenueSpec['litter']>[number];
type Parked = NonNullable<VenueSpec['parked']>[number];

// m off the lap the spectator banks' middle, the crowd's row and the parked cars' row stand
const BANK_M = 26, CROWD_M = 19.5, CARS_M = 35;

/**
 * The earth banks the spectators stand on, outside the east end and the west side.
 * @param loop the kidney's lap
 * @returns the banks
 */
export function meetBanks(loop: Point[]): VenueSpec['banks'] {
  const line = (from: number, until: number): Point[] =>
    sharesOf(from, until, 9).map((share) => offsetAt(loop, share, BANK_M).at);
  return [{ pts: line(0.1, 0.4), r: 11, h: 2.6, fenced: false },
    { pts: line(0.62, 0.92), r: 11, h: 2.2, fenced: false }];
}

/**
 * The crowd on the banks, gazebos and bales on the bends, feather flags and the PA mast at the
 * start, the timing hut.
 * @param loop the kidney's lap
 * @returns the props
 */
export function meetProps(loop: Point[]): Landmark[] {
  const out: Landmark[] = [];
  for (const share of [...sharesOf(0.11, 0.39, 12), ...sharesOf(0.63, 0.91, 12)])
    out.push(beside(loop, share, CROWD_M, { kind: 'crowd', size: 3, len: 11,
      seed: Math.round(share * 300) }));
  // bales on the outside of the bends, in threes
  for (const share of [0.17, 0.3, 0.7, 0.84, 0.98, 0.02])
    for (const [i, off] of [11.6, 13.3, 15].entries())
      out.push(beside(loop, share + i * 0.004, off, { kind: 'bale', size: 1.6 }));
  // single bales every 17 m along the fence's outside, bar the bends' threes
  for (const share of sharesOf(0.005, 0.975, 32))
    if (![0.17, 0.3, 0.7, 0.84, 0.98, 0.02, 0.985].some((bend) => Math.abs(bend - share) < 0.02))
      out.push(beside(loop, share, 11.6, { kind: 'bale', size: 1.6 }));
  // the start: feather flags down both sides, the PA mast, the timing hut
  const flags = ['#c8302c', '#2b56b5', '#e2c13a', '#2f9d57'];
  sharesOf(0.945, 0.055, 9).forEach((share, i) => {
    out.push(beside(loop, share, 8.6, { kind: 'flag', size: 1, col: flags[i % 4] }));
    out.push(beside(loop, share, -8.6, { kind: 'flag', size: 1, col: flags[(i + 2) % 4] }));
  });
  out.push(beside(loop, 0.03, 15, { kind: 'pylon', size: 1.4 }));
  // the farm gate in the hedge, where the paddock opens
  out.push(beside(loop, 0.6, 66, { kind: 'gate', size: 1 }, Math.PI / 2));
  out.push(beside(loop, 0.955, 22, { kind: 'official_box', size: 4 }));
  // an oak ring far out (it sets how far the floor reaches: the grey floor edge stays out of sight)
  for (const share of sharesOf(0, 0.97, 34))
    out.push(beside(loop, share, 96, { kind: 'tree', size: 5 }));
  return [...out, ...meetPaddock(loop)];
}

/**
 * The paddock field: transporters, gazebos, food vans, portable toilets, the first aid tent.
 * @param loop the kidney's lap
 * @returns the props
 */
function meetPaddock(loop: Point[]): Landmark[] {
  const out: Landmark[] = [];
  const vans = ['#c8302c', '#2b56b5', '#e8e6e0', '#2f9d57'];
  sharesOf(0.55, 0.66, 4).forEach((share, i) => {
    out.push(beside(loop, share, 44, { kind: 'truck', size: 2.5, len: 14, col: vans[i] }, 0));
    out.push(beside(loop, share, 33, { kind: 'gazebo', size: 5, col: vans[(i + 1) % 4] }));
  });
  out.push(beside(loop, 0.6, 24, { kind: 'gazebo', size: 5, col: '#eceae4' }));
  out.push(beside(loop, 0.53, 26, { kind: 'gazebo', size: 4, col: '#2f9d57' }));
  out.push(beside(loop, 0.69, 30, { kind: 'cabin', size: 2.3, len: 5, col: '#e8e6e0',
    seed: 1 }, Math.PI / 2));
  out.push(beside(loop, 0.7, 36, { kind: 'cabin', size: 2.3, len: 5, col: '#2b56b5',
    seed: 1 }, Math.PI / 2));
  sharesOf(0.715, 0.725, 3).forEach((share) =>
    out.push(beside(loop, share, 30, { kind: 'cabin', size: 1.3, len: 1.3, col: '#3b82f6' })));
  return out;
}

/**
 * The caravans of the paddock and the litter of the day.
 * @param loop the kidney's lap
 * @returns the loose objects
 */
export function meetLitter(loop: Point[]): Litter[] {
  const out: Litter[] = [];
  for (const share of sharesOf(0.57, 0.66, 4)) {
    const spot = offsetAt(loop, share, 56);
    out.push({ at: spot.at, kind: 'caravan', rot: spot.rot + Math.PI / 2 });
  }
  const bin = offsetAt(loop, 0.7, 31);
  out.push({ at: bin.at, kind: 'bin' });
  return out;
}

/**
 * The real roster cars standing in the paddock and on the bank's field, the spectators'.
 * @param loop the kidney's lap
 * @returns the parked cars
 */
export function meetParked(loop: Point[]): Parked[] {
  const hatches = ['yawris-xp90', 'pugoat-106', 'coarsa-c', 'fiester-mk7', 'fyat-uno11',
    'renolt-cleo12', 'seat-ibiza', 'honder-jass'];
  const out: Parked[] = [];
  sharesOf(0.13, 0.37, 8).forEach((share, i) => {
    const spot = offsetAt(loop, share, CARS_M);
    out.push({ at: spot.at, rot: spot.rot + Math.PI / 2, car: hatches[i % hatches.length] });
  });
  sharesOf(0.56, 0.65, 3).forEach((share, i) => {
    const spot = offsetAt(loop, share, 37);
    out.push({ at: spot.at, rot: spot.rot, car: ['seven-420r', 'yawris-xp90', 'fiester-mk7'][i] });
  });
  return out;
}

/**
 * The hedgerow round the field, tree rows of oaks inside it and a copse (data.rows, data.woods).
 * @param loop the kidney's lap
 * @returns the rows and the woods
 */
export function meetRows(loop: Point[]): Pick<VenueData, 'rows' | 'woods'> {
  const ring = (offset: number, from: number, until: number): Point[] =>
    sharesOf(from, until, 40).map((share) => offsetAt(loop, share, offset).at);
  return { rows: [{ pts: ring(70, 0.02, 0.48) }, { pts: ring(70, 0.52, 0.98) },
    { pts: ring(48, 0.1, 0.3) }],
  woods: [{ pts: [...ring(84, 0.2, 0.3), ...ring(64, 0.3, 0.2)] }] };
}

/**
 * The hedge round the field: bush strips along the lap's far side, a gap at the paddock's gate.
 * @param loop the kidney's lap
 * @returns the pads (m, as the venue's pads)
 */
export function meetHedges(loop: Point[]): NonNullable<VenueSpec['pads']> {
  const out: NonNullable<VenueSpec['pads']> = [];
  for (const share of sharesOf(0, 0.99, 96)) {
    if (share > 0.585 && share < 0.615) continue;
    const spot = offsetAt(loop, share, 66);
    out.push({ at: spot.at, w: 11, h: 2.2, rot: spot.rot, surface: 'bush' });
  }
  return out;
}
