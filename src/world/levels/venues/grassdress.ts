// venues/grassdress.ts - THE DRESSING OF THE TWO GRASS OVALS (?grassovals), laid by shares of the
// lap and metres off it (venues/grassgeo.ts): the speedway night's pit tents, floodlights and
// grader, and the grass meeting's banks, crowd, paddock, bales, flags, hedges and oaks.
import { offsetAt } from './grassgeo.ts';
import { numberAtLoad } from '../../../core/atload.ts';
import type { VenueSpec } from '../../venue.ts';
import type { Point } from '../../types.ts';

// TEMPORARY: lamp counts to try (n30out, n30in)
const OUTER = numberAtLoad('n30out') || 14, INNER = numberAtLoad('n30in') ? numberAtLoad('n30in') - 1 : 6;
// m across: a speedway floodlight's pool (world/lamps.ts: a pylon with a long len is a wide light)
const POOL_M = numberAtLoad('n30pool') || 110;
type Landmark = NonNullable<VenueSpec['landmarks']>[number];
type Litter = NonNullable<VenueSpec['litter']>[number];
type Board = VenueSpec['boards'][number];

/**
 * Shares of a lap evenly from one to another.
 * @param from the first share
 * @param until the last share (included)
 * @param count how many
 * @returns the shares
 */
export const sharesOf = (from: number, until: number, count: number): number[] =>
  Array.from({ length: count }, (_item, i) => from + (until - from) * i / Math.max(1, count - 1));

/**
 * A prop beside the lap at a share and an offset, turned along it (plus a turn).
 * @param loop the lap
 * @param share the share
 * @param offsetM m to the outside (negative: inside)
 * @param base the prop's kind, size and the rest
 * @param turn radians added to the lap's way
 * @returns the landmark
 */
export function beside(loop: Point[], share: number, offsetM: number,
  base: Omit<Landmark, 'at'>, turn = 0): Landmark {
  const spot = offsetAt(loop, share, offsetM);
  return { ...base, at: spot.at, rot: Math.round((spot.rot + turn) * 1000) / 1000 };
}

/**
 * The speedway's dressing (with its floodlight pylons): the pit tents and
 * transporters in the west infield, the grader, catering and the fans.
 * @param loop the speedway's lap
 * @returns the props
 */
export function speedwayProps(loop: Point[]): Landmark[] {
  // the floodlight pylons round the bowl, 34 m apart (a pool is 34 m; a pylon prop is a lit lamp)
  const out: Landmark[] = sharesOf(0.02, 0.02 + (OUTER - 1) / OUTER, OUTER)
    .map((share) => beside(loop, share, 12.5, { kind: 'pylon', size: 2, len: POOL_M }));
  // and on the infield's grass 26 m in from the line (clear of the edge's Armco, which stands
  // before any solid within 14 m of its rim), so the pitch is in a pool too
  for (const [x, y] of [[-30, -26], [0, -26], [30, -26], [-30, 26], [0, 26], [30, 26]].slice(0, INNER))
    out.push({ at: [x, y], kind: 'pylon', size: 2, len: POOL_M });
  // the pits: a row of pop-up tents in team colours, the transporters behind them
  const tents = ['#c8302c', '#2b56b5', '#e8e6e0', '#d6a21e', '#2f9d57', '#e06a1a'];
  tents.forEach((col, i) => out.push({ at: [-57, -17 + i * 6.8], kind: 'gazebo', size: 5,
    col, rot: 0 }));
  out.push({ at: [-65, -12], kind: 'truck', size: 2.5, len: 14, rot: 1.5708, col: '#c8302c' });
  out.push({ at: [-65, 14], kind: 'truck', size: 2.5, len: 14, rot: 1.5708, col: '#2b56b5' });
  // the track team's grader and the catering
  out.push({ at: [50, -20], kind: 'grader', size: 2.5, len: 8.4, rot: 2.7 });
  out.push({ at: [-48, 22], kind: 'cabin', size: 2.3, len: 5, rot: 0.1, col: '#eceae4', seed: 1 });
  out.push({ at: [-42, 22], kind: 'cabin', size: 1.3, len: 1.3, rot: 0, col: '#3b82f6' });
  out.push({ at: [-40, 22], kind: 'cabin', size: 1.3, len: 1.3, rot: 0, col: '#3b82f6' });
  // fans along the pits' fence
  for (const share of sharesOf(0.52, 0.57, 3))
    out.push(beside(loop, share, 11.2, { kind: 'crowd', size: 3, len: 9,
      seed: Math.round(share * 90) }));
  return out;
}

/**
 * The speedway's loose objects: tyres by the pits and cones at the start.
 * @returns the litter
 */
export function speedwayLitter(): Litter[] {
  return [{ at: [-66, 24], kind: 'tyre' }, { at: [-65, 25], kind: 'tyre' },
    { at: [-66.5, 25.2], kind: 'tyre' }];
}

/**
 * The speedway's boards on its air fence, the register's brands.
 * @param loop the speedway's lap
 * @returns the boards
 */
export function speedwayBoards(loop: Point[]): Board[] {
  const labels = ['GULP', 'SPUM', 'KWIK FIB', 'CREEM OIL', 'MOANSTER', 'DUNFLOP', 'JCBEE',
    'FIRESTONED', 'HALFWORDS', 'PIRRELLY', 'KUM', 'CASTRAIT'];
  return labels.map((label, i): Board =>
    ({ at: offsetAt(loop, 0.04 + i / labels.length, 9.2).at, label, on: 'wall' }));
}
