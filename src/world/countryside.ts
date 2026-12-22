// world/countryside.ts - THE COUNTRYSIDE ROUND A LEVEL (?flylive): beyond the floor, farmland
// instead of the grey of nothing - a patchwork of fields with hedges and trees and the odd lane,
// in the game's own ground style: the highway's field kinds (highway/fieldkinds.ts), its hedge
// squares (highway/hedgesquares.ts) and its tree prop, painted by the same ground, patch and prop
// painters as everything else. It is only DRAWN: nothing here is a zone, a patch or a prop of the
// level, so no car, no AI and no sim step reads it, and the level's data is untouched.
//
// A LATTICE of field lines, each line jittered by its index (seeded by the level's id), makes the
// cells; a cell is laid when asked for (the view, or the overview's whole rectangle), kept in a
// small cache, and cut back from the floor, its run-off and its fence. The cost follows the view,
// not the size of the ring.
import { FX0, FX1, FY0, FY1, RUNOFF_W } from './bounds.ts';
import { LEVEL } from './state.ts';
import { SURFACES } from './surfaces.ts';
import { seededRng } from './blend.ts';
import { seeded } from './levels/tcgeo.ts';
import { FIX } from '../core/fixes.ts';
import { FIELD_T, FIELD_SURF, HEDGE_W, pickW } from '../highway/fieldkinds.ts';
import { hedgeSquares } from '../highway/hedgesquares.ts';
import type { Patch, Prop, Surface, Zone } from './types.ts';

/** A rectangle, m. */
export interface Box { x0: number; y0: number; x1: number; y1: number }
/** One cell of the countryside: its zones (painted in this order), hedge squares and trees. */
export interface CountryCell { zones: Zone[]; bushes: Patch[]; trees: Prop[] }

// m the countryside reaches past the floor (the Story fly's peak view is ~170 x 290 m and it
// crosses the countryside for a few seconds)
export const COUNTRY_MARGIN_M = 700;
// m between the field lines on average; each line moves up to a quarter of it either way
const PITCH_M = 150, JITTER = 0.5;
// m the first fields keep from the floor's edge: the run-off, its fence and a gap
const KEEP_OFF_M = RUNOFF_W + 10;
// m of ground between two fields (their hedges stand in it), and past a lane's edge
const GAP_M = 8, LANE_GAP_M = 14;
// m a lane is wide; the share of the lattice lines that are lanes
const LANE_M = 6, LANE_SHARE = 0.22;
// m the least a field or a lane keeps after it is cut back
const MIN_FIELD_M = 24, MIN_LANE_M = 12;
// the hedge's squares are this much bigger and further apart than the highway's: seen from high up
const HEDGE_SCALE = 1.8;
// the trees in a hedge: the least and the most to a field
const TREES_MIN = 2, TREES_MORE = 4;
// the cells kept (a view takes a few; the overview lays every cell once)
const CACHE_CELLS = 240;

/** The countryside of one level. */
interface CountrySide {
  level: unknown;
  floor: Box;
  ring: Box;
  keep: Box;
  seed: number;
  base: Zone;
  cells: Map<number, CountryCell | null>;
}
let side: CountrySide | null = null;

/** @returns true when the countryside is drawn: ?flylive, not on the endless road */
export const isCountryOn = (): boolean => FIX.flylive && !!LEVEL && !LEVEL.endless;

/**
 * Lays the countryside of the level now up (again when the level or its floor changed).
 * @returns the countryside, or null off
 */
function current(): CountrySide | null {
  if (!isCountryOn()) return null;
  const same = side && side.level === LEVEL && side.floor.x0 === FX0 && side.floor.x1 === FX1
    && side.floor.y0 === FY0 && side.floor.y1 === FY1;
  if (same) return side;
  const grow = (metres: number): Box => ({ x0: FX0 - metres, y0: FY0 - metres,
    x1: FX1 + metres, y1: FY1 + metres });
  const ring = grow(COUNTRY_MARGIN_M);
  side = { level: LEVEL, floor: { x0: FX0, y0: FY0, x1: FX1, y1: FY1 }, ring,
    keep: grow(KEEP_OFF_M),
    seed: seededRng(LEVEL.id + ':country')() * 1000, cells: new Map(),
    base: { x: (ring.x0 + ring.x1) / 2, y: (ring.y0 + ring.y1) / 2, w: ring.x1 - ring.x0,
      h: ring.y1 - ring.y0, surface: SURFACES.grass } };
  return side;
}

/** @returns the countryside's outer rectangle (the floor and its margin), or null when off */
export function countryRing(): Box | null {
  return current()?.ring ?? null;
}

/** @returns the ground under the whole countryside (the floor is painted over it), or null */
export function countryBase(): Zone | null {
  return current()?.base ?? null;
}

/**
 * Where the lattice line of an index is.
 * @param code the level's seed + the axis
 * @param index the line's index
 * @returns the place, m
 */
const lineAt = (code: number, index: number): number =>
  (index + (seeded(code + index * 3.71) - 0.5) * JITTER) * PITCH_M;

/**
 * Whether a lattice line is a lane.
 * @param code the level's seed + the axis
 * @param index the line's index
 * @returns true for a lane
 */
const isLane = (code: number, index: number): boolean =>
  seeded(code + index * 9.13 + 400) < LANE_SHARE;

/**
 * The largest piece of a box outside another (the box itself when they are apart).
 * @param box the box
 * @param keep the box to stay out of
 * @param least m the piece's sides keep at least
 * @returns the piece, or null when none is big enough
 */
function outsidePiece(box: Box, keep: Box, least: number): Box | null {
  const isApart = box.x1 <= keep.x0 || box.x0 >= keep.x1 || box.y1 <= keep.y0
    || box.y0 >= keep.y1;
  if (isApart) return box;
  const pieces: Box[] = [
    { ...box, x1: Math.min(box.x1, keep.x0) }, { ...box, x0: Math.max(box.x0, keep.x1) },
    { ...box, y1: Math.min(box.y1, keep.y0) }, { ...box, y0: Math.max(box.y0, keep.y1) }];
  let best: Box | null = null, bestArea = 0;
  for (const piece of pieces) {
    const wide = piece.x1 - piece.x0, high = piece.y1 - piece.y0;
    if (wide >= least && high >= least && wide * high > bestArea) {
      best = piece;
      bestArea = wide * high;
    }
  }
  return best;
}

/**
 * A box as a zone.
 * @param box the box
 * @param surface its surface
 * @param art its look (null: the surface's own)
 * @returns the zone
 */
const zoneOf = (box: Box, surface: Surface, art: string | null): Zone => ({
  x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2, w: box.x1 - box.x0, h: box.y1 - box.y0,
  surface, art });

/**
 * The trees standing in a field's hedge, at random places along its four sides.
 * @param field the field's box
 * @param rnd the cell's random stream
 * @returns the trees
 */
function hedgeTrees(field: Box, rnd: () => number): Prop[] {
  const trees: Prop[] = [];
  const wide = field.x1 - field.x0, high = field.y1 - field.y0;
  for (let count = TREES_MIN + Math.floor(rnd() * TREES_MORE); count > 0; count--) {
    const along = rnd(), edge = Math.floor(rnd() * 4), edgeAt = HEDGE_W / 2;
    const isSide = edge < 2;
    const sideX = field.x0 + along * wide, sideY = field.y0 + along * high;
    const x = isSide ? sideX : (edge === 2 ? field.x0 - edgeAt : field.x1 + edgeAt);
    const y = isSide ? (edge === 0 ? field.y0 - edgeAt : field.y1 + edgeAt) : sideY;
    trees.push({ kind: 'tree', x, y, s: 6 + rnd() * 3, seed: Math.floor(rnd() * 1000) });
  }
  return trees;
}

/**
 * The field of a cell: its border and its crop as zones, its hedge and its trees.
 * @param field the field's box
 * @param rnd the cell's random stream
 * @param cell the cell (added to)
 */
function layField(field: Box, rnd: () => number, cell: CountryCell): void {
  const kinds = FIELD_T.filter(([kind]) => kind !== 'yard');
  const [physics, art] = FIELD_SURF[pickW(rnd, kinds)];
  const surface = (SURFACES as Record<string, Surface>)[physics];
  const grown = { x0: field.x0 - HEDGE_W, y0: field.y0 - HEDGE_W, x1: field.x1 + HEDGE_W,
    y1: field.y1 + HEDGE_W };
  // (the border first: the crop is painted over it)
  cell.zones.push(zoneOf(grown, SURFACES.grassLong, 'hedgerow'), zoneOf(field, surface, art));
  cell.trees.push(...hedgeTrees(field, rnd));
  const plot = { centre: { x: (field.x0 + field.x1) / 2, y: (field.y0 + field.y1) / 2 },
    axisX: 1, axisY: 0, nx: 0, ny: 1, side: 1, fieldLen: field.x1 - field.x0,
    depth: field.y1 - field.y0, fieldId: Math.floor(rnd() * 1e9), dist: 0 };
  cell.bushes.push(...hedgeSquares(plot, cell.trees, HEDGE_SCALE));
}

/**
 * Lays one cell of the lattice: its field (inset from the lines, more where a lane runs along
 * its side) and the lanes along its south and east lines, all cut back from the floor.
 * @param ground the countryside
 * @param col the cell's column
 * @param row the cell's row
 * @returns the cell, or null when nothing of it is left
 */
function layCell(ground: CountrySide, col: number, row: number): CountryCell | null {
  const { seed, ring, keep } = ground, codeX = seed, codeY = seed + 77;
  const cell: Box = { x0: lineAt(codeX, col), y0: lineAt(codeY, row),
    x1: lineAt(codeX, col + 1), y1: lineAt(codeY, row + 1) };
  const rnd = seededRng(`${seed}:${col},${row}`);
  const inset = (isLaneLine: boolean) => (isLaneLine ? LANE_GAP_M : GAP_M) / 2;
  const laneRows = [isLane(codeY, row), isLane(codeY, row + 1)];
  const laneCols = [isLane(codeX, col), isLane(codeX, col + 1)];
  const result: CountryCell = { zones: [], bushes: [], trees: [] };
  const inner = outsidePiece({ x0: Math.max(cell.x0 + inset(laneCols[0]), ring.x0),
    y0: Math.max(cell.y0 + inset(laneRows[0]), ring.y0),
    x1: Math.min(cell.x1 - inset(laneCols[1]), ring.x1),
    y1: Math.min(cell.y1 - inset(laneRows[1]), ring.y1) }, keep, MIN_FIELD_M);
  if (inner) layField(inner, rnd, result);
  const lanes: Box[] = [];
  if (laneRows[1]) lanes.push({ x0: cell.x0, x1: cell.x1, y0: cell.y1 - LANE_M / 2,
    y1: cell.y1 + LANE_M / 2 });
  if (laneCols[1]) lanes.push({ x0: cell.x1 - LANE_M / 2, x1: cell.x1 + LANE_M / 2, y0: cell.y0,
    y1: cell.y1 });
  for (const lane of lanes) {
    const piece = outsidePiece({ x0: Math.max(lane.x0, ring.x0), y0: Math.max(lane.y0, ring.y0),
      x1: Math.min(lane.x1, ring.x1), y1: Math.min(lane.y1, ring.y1) }, keep, MIN_LANE_M);
    if (piece) result.zones.push(zoneOf(piece, SURFACES.tarmac, null));
  }
  return result.zones.length ? result : null;
}

/**
 * Visits the cells of the countryside that touch a box, laying each when first asked for.
 * @param box the world box, m (the view, or the overview's rectangle)
 * @param visit called with each cell
 */
export function eachCountryCell(box: Box, visit: (cell: CountryCell) => void): void {
  const ground = current();
  if (!ground) return;
  const { ring, cells, seed } = ground;
  if (box.x1 < ring.x0 || box.x0 > ring.x1 || box.y1 < ring.y0 || box.y0 > ring.y1) return;
  const reach = Math.ceil(JITTER / 2) + 1;
  const col0 = Math.floor(Math.max(box.x0, ring.x0) / PITCH_M) - reach;
  const col1 = Math.floor(Math.min(box.x1, ring.x1) / PITCH_M) + reach;
  const row0 = Math.floor(Math.max(box.y0, ring.y0) / PITCH_M) - reach;
  const row1 = Math.floor(Math.min(box.y1, ring.y1) / PITCH_M) + reach;
  for (let col = col0; col <= col1; col++) {
    if (lineAt(seed, col + 1) < box.x0 || lineAt(seed, col) > box.x1) continue;
    for (let row = row0; row <= row1; row++) {
      if (lineAt(seed + 77, row + 1) < box.y0 || lineAt(seed + 77, row) > box.y1) continue;
      const key = (col + 4096) * 8192 + row + 4096;
      let cell = cells.get(key);
      if (cell === undefined) {
        if (cells.size >= CACHE_CELLS) cells.clear();
        cell = layCell(ground, col, row);
        cells.set(key, cell);
      }
      if (cell) visit(cell);
    }
  }
}
