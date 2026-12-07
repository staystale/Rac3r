// highway/hillground.ts - A HILL CLIMB'S GROUND, kept for the hill-climb track type (owner 11-22:
// a hill climb is its own track type, a single real road - not an endless road; built on the
// endless road first as SPIKES PEAK and taken off it, this code waits for the new type): the road
// rises along its length (the track's own rise, passed in), and the ground off it is the hillside
// between the road's parts - blended from the nearest point of each part of the road within BLEND_M
// (inverse distance), on a grid of CELL_M cells built as the road is laid, eased in from the
// road's rise over EASE_M past its edge (heights from the nearest point alone made a cliff halfway
// between two switchback legs). DROPS: past the verge on the outside of a bend tighter than
// DROP_R_M, where no other part of the road comes near, the ground falls away DROP_M - over the
// edge is a fall (the world's reset). MEASURED on the endless road's generated climb (3 seeds): no
// slope between the road's parts past 0.75 (worst 0.56-0.62).
import type { HwLevel } from './hwtypes.ts';

/** A road the hillside is laid along: its points, STEP m apart, with their road distance. */
export interface HillRoad { _hw: { pts: { x: number; y: number; s: number }[] } }
import { STEP } from './presets.ts';
import { REACH } from './gorge.ts';

// the hill climb's name (a parody; the owner's pick 11-22)
export const HILL_NAME = 'SPIKES PEAK';

// m: a grid cell's side; how far a road point shapes the ground; the parts of the road one cell
// keeps apart (one nearest point each), m along the road; the ease from the road's rise to the
// hillside past its edge
const CELL_M = 4, BLEND_M = 100, PART_M = 60, EASE_M = 8;
// the far ground's weight in a cell (tiny: only where no part reaches)
const FAR_WEIGHT = 1e-7;
// the FAIR far ground's weight in a cell: a cell leans on it more and more over the last half of
// BLEND_M (to all of it at BLEND_M), so the hillside meets the far ground with no step
const FAIR_FAR_WEIGHT = 0.003;
// m: the drop's depth, the verge before it, the width it falls over; the bends that have one
// (their radius under this, m)
const DROP_M = 25, DROP_VERGE_M = 1.5, DROP_FALL_M = 3, DROP_R_M = 150;
// m: no drop where another part of the road (this far along it) comes within DROP_CLEAR_M; a drop
// eased in and out over DROP_EASE_M of road; it eases back up over DROP_BACK_M before the reach
const DROP_APART_M = 150, DROP_CLEAR_M = 120, DROP_EASE_M = 40, DROP_BACK_M = 12;

/** A grid cell: per part of the road its nearest point's distance and rise; its blended height. */
interface Cell { parts: number[]; dists: number[]; rises: number[]; height: number | null }

/** One road's hillside: its cells, its far rows, the road distance laid up to, the road's rise
 * (m at a road distance) and the road it was laid for. */
interface Hillside { cells: Map<number, Cell>; rows: Map<number, { sum: number; count: number }>;
  laidS: number; riseAt: (dist: number) => number; road: object | null;
  // the furthest road distance asked about, and how far past it the road is laid (a whole set
  // road laid at once is seconds of work: it is laid as it is driven)
  askedS: number; aheadM: number;
  // the index of the first road point not yet laid
  cursor?: number;
  // the FAIR far ground: the road's mean rise on a coarse grid (FAR_CELL_M cells), or null
  coarse: Map<number, { sum: number; count: number }> | null }

// m: a far row's depth up the screen (FAR GROUND: past the hillside, the road's average rise
// along each row - the hill rising as the road climbs up the screen)
const FAR_ROW_M = 20;
// m: a coarse far-ground cell's side (the FAIR far ground: the road's mean rise in the cells round
// a point, so far from every part of the road the ground keeps the height of the nearest road, not
// the mean of whatever lies on its world-y row - a cliff of tens of m beside a zigzag road), and
// how many rings of cells are searched for the nearest laid one
const FAR_CELL_M = 100, FAR_RINGS = 40;

const KEY_ROW = 1 << 16, KEY_MID = 1 << 15;
const keyOf = (cellX: number, cellY: number) => (cellX + KEY_MID) * KEY_ROW + cellY + KEY_MID;

/**
 * Adds one road point to the cells round it (each keeps, per part of the road, the nearest point).
 * @param side the hillside
 * @param point the road point (its place and road distance)
 * @param rise its rise, m
 */
function layPoint(side: Hillside, point: { x: number; y: number; s: number }, rise: number) {
  const part = Math.floor(point.s / PART_M), reach = Math.ceil(BLEND_M / CELL_M);
  const baseX = Math.round(point.x / CELL_M), baseY = Math.round(point.y / CELL_M);
  for (let cellX = baseX - reach; cellX <= baseX + reach; cellX++) {
    for (let cellY = baseY - reach; cellY <= baseY + reach; cellY++) {
      const dist = Math.hypot(cellX * CELL_M - point.x, cellY * CELL_M - point.y);
      if (dist > BLEND_M) continue;
      const key = keyOf(cellX, cellY);
      let cell = side.cells.get(key);
      if (!cell) side.cells.set(key, (cell = { parts: [], dists: [], rises: [], height: null }));
      const slot = cell.parts.indexOf(part);
      if (slot < 0) {
        cell.parts.push(part);
        cell.dists.push(dist);
        cell.rises.push(rise);
      } else if (dist < cell.dists[slot]) {
        cell.dists[slot] = dist;
        cell.rises[slot] = rise;
      } else continue;
      cell.height = null;
    }
  }
}

/**
 * A cell's height: its parts' rises, each weighted by its nearest point's inverse distance (less
 * BLEND_M's), and the far ground's a little. (By the inverse distance squared each part held its
 * rise out to the middle and the hillside fell in a band there: 118 of 1125 points between two
 * parts past a 0.75 slope, _hillclimb.mjs - now linear between two parts.)
 * @param cell the cell
 * @param far the far ground there, m
 * @returns m
 */
function cellHeight(cell: Cell, far: number, farWeight = FAR_WEIGHT): number {
  if (cell.height !== null) return cell.height;
  // (each part's weight falls to none at BLEND_M, where the far ground takes over: no step)
  let sum = farWeight * far, weights = farWeight;
  for (let i = 0; i < cell.parts.length; i++) {
    const weight = Math.max(0, 1 / Math.max(1, cell.dists[i]) - 1 / BLEND_M);
    sum += weight * cell.rises[i];
    weights += weight;
  }
  return (cell.height = sum / weights);
}

/**
 * The hillside's height at a point, bilinear between the four cells round it (a cell not laid: the
 * far ground).
 * @param side the hillside
 * @param x world x, m
 * @param y world y, m
 * @returns m
 */
function hillsideAt(side: Hillside, x: number, y: number): number {
  const gridX = x / CELL_M, gridY = y / CELL_M, cellX = Math.floor(gridX),
    cellY = Math.floor(gridY), fracX = gridX - cellX, fracY = gridY - cellY;
  const corner = (offX: number, offY: number) => side.cells.get(keyOf(cellX + offX, cellY + offY));
  const coarse = side.coarse, row = farAt.bind(null, side);
  // (the fair far ground is read at the cell's own place, since the cell's height is kept)
  const heightAt = (offX: number, offY: number) => {
    const cell = corner(offX, offY);
    const far = coarse ? farFair(coarse, (cellX + offX) * CELL_M, (cellY + offY) * CELL_M)
      : row(y);
    return cell ? cellHeight(cell, far, coarse ? FAIR_FAR_WEIGHT : FAR_WEIGHT) : far;
  };
  return (heightAt(0, 0) * (1 - fracX) + heightAt(1, 0) * fracX) * (1 - fracY)
    + (heightAt(0, 1) * (1 - fracX) + heightAt(1, 1) * fracX) * fracY;
}

/**
 * The far ground at a world y: the road's average rise on that row up the screen, between rows
 * linear, past the laid ones the nearest.
 * @param side the hillside
 * @param y world y, m
 * @returns m
 */
function farAt(side: Hillside, y: number): number {
  const rowF = y / FAR_ROW_M, row = Math.floor(rowF), frac = rowF - row;
  const mean = (key: number): number | null => {
    const known = side.rows.get(key);
    return known ? known.sum / known.count : null;
  };
  const low = mean(row), high = mean(row + 1);
  if (low !== null && high !== null) return low + (high - low) * frac;
  if (low !== null || high !== null) return (low ?? high)!;
  // (off the laid rows: the nearest laid row's)
  let best = 0, bestGap = Infinity;
  for (const [key, known] of side.rows) {
    if (Math.abs(key - rowF) >= bestGap) continue;
    bestGap = Math.abs(key - rowF);
    best = known.sum / known.count;
  }
  return best;
}

/** The road distance the hillside is laid up to: all, or its lay-ahead past the furthest asked. */
const layLimit = (side: Hillside) => (side.aheadM === Infinity ? Infinity
  : side.askedS + side.aheadM);

/**
 * The index of the first road point past the laid distance: the kept cursor while it still marks
 * it (the road's points can be dropped from its start as it grows), else found by a scan back.
 * @param pts the road's points, in road distance order
 * @param side the hillside
 * @returns the index
 */
function cursorOf(pts: { s: number }[], side: Hillside): number {
  const kept = side.cursor;
  if (kept !== undefined && kept <= pts.length && (kept === 0 || pts[kept - 1].s <= side.laidS)
    && (kept === pts.length || pts[kept].s > side.laidS)) return kept;
  let first = pts.length;
  while (first > 0 && pts[first - 1].s > side.laidS) first--;
  return first;
}

/**
 * Adds a road point's rise to the coarse far-ground grid.
 * @param coarse the grid
 * @param x world x, m
 * @param y world y, m
 * @param rise the road's rise there, m
 */
function addCoarse(coarse: Map<number, { sum: number; count: number }>, x: number, y: number,
  rise: number): void {
  const key = keyOf(Math.floor(x / FAR_CELL_M), Math.floor(y / FAR_CELL_M));
  const known = coarse.get(key);
  if (known) {
    known.sum += rise;
    known.count++;
  } else coarse.set(key, { sum: rise, count: 1 });
}

/**
 * The fair far ground at a point: bilinear between the coarse cells round it; a cell with no road
 * takes the nearest laid cell's mean.
 * @param coarse the grid
 * @param x world x, m
 * @param y world y, m
 * @returns m
 */
function farFair(coarse: Map<number, { sum: number; count: number }>, x: number,
  y: number): number {
  const gridX = x / FAR_CELL_M - 0.5, gridY = y / FAR_CELL_M - 0.5;
  const cellX = Math.floor(gridX), cellY = Math.floor(gridY);
  const fracX = gridX - cellX, fracY = gridY - cellY;
  const meanAt = (colX: number, colY: number): number | null => {
    const known = coarse.get(keyOf(colX, colY));
    return known ? known.sum / known.count : null;
  };
  const nearest = (colX: number, colY: number): number => {
    for (let ring = 1; ring <= FAR_RINGS; ring++) {
      let sum = 0, count = 0;
      for (let offX = -ring; offX <= ring; offX++) for (let offY = -ring; offY <= ring; offY++) {
        if (Math.max(Math.abs(offX), Math.abs(offY)) !== ring) continue;
        const mean = meanAt(colX + offX, colY + offY);
        if (mean !== null) { sum += mean; count++; }
      }
      if (count) return sum / count;
    }
    return 0;
  };
  const cell = (colX: number, colY: number) => meanAt(colX, colY) ?? nearest(colX, colY);
  return (cell(cellX, cellY) * (1 - fracX) + cell(cellX + 1, cellY) * fracX) * (1 - fracY)
    + (cell(cellX, cellY + 1) * (1 - fracX) + cell(cellX + 1, cellY + 1) * fracX) * fracY;
}

/**
 * Lays the road points grown since the last call onto the hillside (up to its lay-ahead).
 * @param level the road
 * @param side the hillside
 */
function layNewRoad(level: HillRoad, side: Hillside) {
  const pts = level._hw.pts, limit = layLimit(side);
  // (from the kept cursor: a scan of the whole road on every height asked was ~1 ms a frame on
  // SPIKES PEAK; passed 11-22)
  const first = cursorOf(pts, side);
  let last = first;
  while (last < pts.length && pts[last].s <= limit) last++;
  side.cursor = last;
  for (let i = first; i < last; i++) {
    const rise = side.riseAt(pts[i].s);
    layPoint(side, pts[i], rise);
    const row = Math.round(pts[i].y / FAR_ROW_M), known = side.rows.get(row);
    if (known) {
      known.sum += rise;
      known.count++;
    } else side.rows.set(row, { sum: rise, count: 1 });
    if (side.coarse) addCoarse(side.coarse, pts[i].x, pts[i].y, rise);
  }
  if (last > first) side.laidS = Math.max(side.laidS, pts[last - 1].s);
}

/**
 * The hill climb's climb (world/types.ts Level.climb): on the road its own rise at its road
 * distance; past its edge eased into the hillside (the blended grid; none laid yet: the road's).
 * @param level the road (the endless road's level, or a set road's points)
 * @param riseAt the road's rise at a road distance, m (the track's own profile)
 * @param aheadM how far past the furthest road distance asked about the road is laid, m (the
 * endless road: all of it, as it grows)
 * @param fair the FAIR far ground (?stoneclear; always on the new WRC stages)
 * @returns the climb
 */
export function hillClimbOf(level: HillRoad, riseAt: (dist: number) => number,
  aheadM = Infinity, fair = false) {
  const side: Hillside = { cells: new Map(), rows: new Map(), laidS: -Infinity, riseAt,
    road: null, askedS: -Infinity, aheadM, coarse: fair ? new Map() : null };
  return (dist: number, x: number, y: number, outM: number): number => {
    // (a new road - a reset, another seed: laid afresh)
    if (side.road !== level._hw) Object.assign(side, { cells: new Map(), rows: new Map(),
      laidS: -Infinity, road: level._hw, askedS: -Infinity, cursor: undefined,
      coarse: fair ? new Map() : null });
    if (dist > side.askedS) side.askedS = dist;
    const pts = level._hw.pts;
    if (pts.length && pts[pts.length - 1].s > side.laidS && side.laidS < layLimit(side))
      layNewRoad(level, side);
    // (past the road lookup's reach: the hillside, the far ground past that)
    if (Number.isNaN(dist)) return hillsideAt(side, x, y);
    const road = riseAt(dist);
    if (outM <= 0) return road;
    const hill = hillsideAt(side, x, y);
    const ease = Math.min(1, outM / EASE_M), smooth = ease * ease * (3 - 2 * ease);
    return road + (hill - road) * smooth;
  };
}

/**
 * The road's curvature at a road distance (its nearest laid point), 1/m.
 * @param level the highway level
 * @param dist road distance, m
 * @returns 1/m (+ turning one way, - the other), 0 off the laid road
 */
function curvatureAt(level: HillRoad, dist: number): number {
  const pts = level._hw.pts;
  if (pts.length < 3) return 0;
  const i = Math.round((dist - pts[0].s) / STEP);
  if (i < 1 || i >= pts.length - 1) return 0;
  const before = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x),
    after = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
  return Math.atan2(Math.sin(after - before), Math.cos(after - before)) / STEP;
}

/**
 * The hill climb's ground off the road (world/types.ts Level.roadside): a DROP past the verge on
 * the outside of a bend tighter than DROP_R_M.
 * @param level the road
 * @param clearM no drop where another part of the road comes this near, m (DROP_CLEAR_M)
 * @returns the roadside (road distance, offset across - + the left -, half width), m
 */
export function hillRoadsideOf(level: HillRoad, clearM = DROP_CLEAR_M) {
  const open = new Map<number, boolean>();
  return (dist: number, offset: number, halfWidth: number): number => {
    const past = Math.abs(offset) - halfWidth - DROP_VERGE_M;
    if (past <= 0) return 0;
    const curv = curvatureAt(level, dist);
    // (the outside: the side the bend turns away from; + offset the left)
    if (Math.abs(curv) < 1 / DROP_R_M || Math.sign(offset) === Math.sign(curv)) return 0;
    const clear = dropClear(level, open, dist, clearM);
    if (clear <= 0) return 0;
    // (it falls past the verge, and eases back up before the road's lookup ends - as Deaf
    // Valley's gorges: no step at REACH)
    const fall = smooth(past / DROP_FALL_M), back = smooth((past - (REACH - DROP_VERGE_M
      - DROP_BACK_M - 2)) / DROP_BACK_M);
    return -DROP_M * fall * (1 - back) * clear;
  };
}

/** 0..1 eased (a smoothstep), clamped. */
const smooth = (share: number) => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

/**
 * Whether a drop may fall away at a road distance: none where another part of the road (more than
 * DROP_APART_M along it) comes within DROP_CLEAR_M - there the ground is the hillside to it (a drop
 * there met the other part's ground in a cliff) - eased in and out over DROP_EASE_M of road.
 * @param level the highway level
 * @param open the road points known clear (by road distance)
 * @param dist road distance, m
 * @param clearM the clearance asked, m
 * @returns 0..1
 */
function dropClear(level: HillRoad, open: Map<number, boolean>, dist: number, clearM: number):
  number {
  let clear = 1;
  for (let along = -DROP_EASE_M; along <= DROP_EASE_M; along += STEP) {
    if (!isOpenAt(level, open, Math.round((dist + along) / STEP) * STEP, clearM))
      clear = Math.min(clear, Math.abs(along) / DROP_EASE_M);
  }
  return clear;
}

/**
 * Whether no other part of the road comes near a road point (cached by its road distance).
 * @param level the highway level
 * @param open the cache
 * @param dist the road point's distance, m
 * @param clearM the clearance asked, m
 * @returns clear (off the laid road: not)
 */
function isOpenAt(level: HillRoad, open: Map<number, boolean>, dist: number, clearM: number):
  boolean {
  const known = open.get(dist);
  if (known !== undefined) return known;
  const pts = level._hw.pts, i = Math.round((dist - (pts[0]?.s ?? 0)) / STEP);
  if (i < 0 || i >= pts.length) return false;
  const here = pts[i];
  const clear = !pts.some((other) => Math.abs(other.s - here.s) > DROP_APART_M
    && Math.hypot(other.x - here.x, other.y - here.y) < clearM);
  // (only once the road past it is laid far enough to tell)
  if (pts[pts.length - 1].s > dist + DROP_APART_M + clearM) open.set(dist, clear);
  return clear;
}

// the WORST CORNERS (owner 11-22: barriers only there): armco on the outside of a bend tighter
// than this radius (m), this far off the road's edge (m)
const WORST_R_M = 55, ARMCO_GAP_M = 0.8;

/**
 * The hill climb's barriers (highway/dress.ts layWalls): armco on the outside of the worst corners
 * - the same side the drop falls away (hillRoadsideOf) -, nowhere else.
 * @param level the highway level
 * @returns the wall by road distance and side (dress.ts pointAt: + the side a positive curvature
 *   turns toward), or none
 */
export function hillWallOf(level: HwLevel) {
  return (dist: number, side: number): { kind: 'armco'; gap: number } | null => {
    const curv = curvatureAt(level, dist);
    return Math.abs(curv) > 1 / WORST_R_M && Math.sign(side) !== Math.sign(curv)
      ? { kind: 'armco', gap: ARMCO_GAP_M } : null;
  };
}
