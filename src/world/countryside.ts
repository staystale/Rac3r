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
import { FX0, FX1, FY0, FY1, RUNOFF_W, edgeOut } from './bounds.ts';
import { LEVEL } from './state.ts';
import { SURFACES } from './surfaces.ts';
import { seededRng } from './blend.ts';
import { seeded } from './levels/tcgeo.ts';
import { FIX } from '../core/fixes.ts';
import { layPiece, outsideAll, zoneOf } from './countryfields.ts';
import { biomeOf, GROUNDS } from './countrybiome.ts';
import { groundSurface } from './countrybiomefields.ts';
import type { Biome } from './countrybiome.ts';
import { hasOpenEdge } from './openedge.ts';
import { levelGroundBoxes } from './countrykeep.ts';
import { BAND_REACH_M, bandZonesIn } from './countryband.ts';
import type { BiomePick, Box, CountryCell } from './countryfields.ts';
import type { Zone } from './types.ts';

export type { Box, CountryCell };

// m the countryside reaches past the floor (the Story fly's peak view is ~170 x 290 m and it
// crosses the countryside for a few seconds)
export const COUNTRY_MARGIN_M = 700;
// m between the field lines on average; each line moves up to a quarter of it either way
const PITCH_M = 150, JITTER = 0.8;
// m the first fields keep from the floor's edge: the run-off, its fence and a gap (?openedge: the
// fields start at the floor's edge)
const KEEP_OFF_M = RUNOFF_W + 10;
// m of ground between two fields (their hedges stand in it), and past a lane's edge
const GAP_M = 8, LANE_GAP_M = 14;
// m a lane is wide; the share of the lattice lines that are lanes
const LANE_M = 6, LANE_SHARE = 0.22;
// m the least a lane keeps after it is cut back (a field: countryfields.ts MIN_FIELD_M)
const MIN_LANE_M = 12;
// the cells kept (a view takes a few; the overview lays every cell once)
const CACHE_CELLS = 240;
// ?openedge: the biome is whole out to this far past the floor's edge, m, and gone (the neutral
// green fields) by the second: between, each piece is the biome with a chance that falls
const BIOME_WHOLE_M = 300, BIOME_GONE_M = 1100;
// m the countryside of a biome level reaches (the green fields have the last of it)
const BIOME_MARGIN_M = 1200;

/** The countryside of one level. */
interface CountrySide {
  level: unknown;
  floor: Box;
  ring: Box;
  keep: Box[];
  seed: number;
  biome: Biome | null;
  base: Zone;
  cells: Map<number, CountryCell | null>;
}
let side: CountrySide | null = null;

/** @returns true when the countryside is drawn: ?flylive or ?openedge, not on the endless road */
export const isCountryOn = (): boolean => (FIX.flylive || FIX.openedge) && !!LEVEL
  && !LEVEL.endless;

/**
 * Lays the countryside of the level now up (again when the level or its floor changed).
 * @returns the countryside, or null off
 */
/**
 * The ground under the whole countryside: grass, or on a biome level the biome's base ground (it
 * shows through the floor's dithered edge band and wherever no cell lays a fill).
 * @param ring the countryside's outer rectangle
 * @param biome the level's biome, or null
 * @returns the zone
 */
function baseZone(ring: Box, biome: Biome | null): Zone {
  const [surface, art] = biome ? GROUNDS[biome.base] : ['grass', null];
  return zoneOf(ring, biome ? groundSurface(surface!) : SURFACES.grass, art);
}

function current(): CountrySide | null {
  if (!isCountryOn()) return null;
  const same = side && side.level === LEVEL && side.floor.x0 === FX0 && side.floor.x1 === FX1
    && side.floor.y0 === FY0 && side.floor.y1 === FY1;
  if (same) return side;
  const grow = (metres: number): Box => ({ x0: FX0 - metres, y0: FY0 - metres,
    x1: FX1 + metres, y1: FY1 + metres });
  const biome = hasOpenEdge() ? biomeOf(LEVEL) : null;
  const ring = grow(biome ? BIOME_MARGIN_M : COUNTRY_MARGIN_M);
  side = { level: LEVEL, floor: { x0: FX0, y0: FY0, x1: FX1, y1: FY1 }, ring,
    keep: hasOpenEdge() ? [grow(BAND_REACH_M), ...levelGroundBoxes(grow(0))] : [grow(KEEP_OFF_M)],
    seed: seededRng(LEVEL.id + ':country')() * 1000, cells: new Map(),
    biome,
    base: baseZone(ring, biome) };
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
 * The chance a piece is the neutral green fields, not the biome: 0 near the floor, 1 far out.
 * @param x world x, m
 * @param y world y, m
 * @returns the chance
 */
const greenChance = (x: number, y: number): number =>
  Math.max(0, Math.min(1, (edgeOut(x, y) - BIOME_WHOLE_M) / (BIOME_GONE_M - BIOME_WHOLE_M)));

/**
 * The biome of a piece: the level's, or (with a chance that grows with its distance) none.
 * @param biome the level's biome
 * @returns the choice
 */
const biomePick = (biome: Biome): BiomePick => (piece, rnd) =>
  (rnd() < greenChance((piece.x0 + piece.x1) / 2, (piece.y0 + piece.y1) / 2) ? null : biome);

/**
 * The biome's ground under a whole cell (the pieces and the gaps between them lie on it).
 * @param ground the countryside
 * @param cell the cell's box, m
 * @param result the cell (added to)
 */
function layBiomeFill(ground: CountrySide, cell: Box, result: CountryCell): void {
  const { ring, keep, biome } = ground;
  const box = outsideAll({ x0: Math.max(cell.x0, ring.x0), y0: Math.max(cell.y0, ring.y0),
    x1: Math.min(cell.x1, ring.x1), y1: Math.min(cell.y1, ring.y1) }, keep, MIN_LANE_M);
  if (!box) return;
  const [surface, art] = GROUNDS[biome!.base];
  result.zones.push(zoneOf(box, groundSurface(surface), art));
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
  const result: CountryCell = { zones: [], bushes: [], trees: [], band: [] };
  const { biome } = ground, isBiomeCell = !!biome
    && rnd() >= greenChance((cell.x0 + cell.x1) / 2, (cell.y0 + cell.y1) / 2);
  if (isBiomeCell) layBiomeFill(ground, cell, result);
  layPiece({ x0: Math.max(cell.x0 + inset(laneCols[0]), ring.x0),
    y0: Math.max(cell.y0 + inset(laneRows[0]), ring.y0),
    x1: Math.min(cell.x1 - inset(laneCols[1]), ring.x1),
    y1: Math.min(cell.y1 - inset(laneRows[1]), ring.y1) }, keep, rnd, result,
    biome ? biomePick(biome) : null);
  const lanes: Box[] = [];
  if (laneRows[1]) lanes.push({ x0: cell.x0, x1: cell.x1, y0: cell.y1 - LANE_M / 2,
    y1: cell.y1 + LANE_M / 2 });
  if (laneCols[1]) lanes.push({ x0: cell.x1 - LANE_M / 2, x1: cell.x1 + LANE_M / 2, y0: cell.y0,
    y1: cell.y1 });
  for (const lane of lanes) {
    const piece = outsideAll({ x0: Math.max(lane.x0, ring.x0), y0: Math.max(lane.y0, ring.y0),
      x1: Math.min(lane.x1, ring.x1), y1: Math.min(lane.y1, ring.y1) }, keep, MIN_LANE_M);
    if (piece) {
      const surface = isBiomeCell ? groundSurface(biome!.lane) : SURFACES.tarmac;
      result.zones.push(zoneOf(piece, surface, null));
    }
  }
  if (hasOpenEdge()) result.band = bandZonesIn(cell);
  return result.zones.length || result.band.length ? result : null;
}

/**
 * One cell of the lattice, laid when first asked for (the cache is cleared when full).
 * @param ground the countryside
 * @param col the cell's column
 * @param row the cell's row
 * @returns the cell, or null when nothing of it is left
 */
function cellOf(ground: CountrySide, col: number, row: number): CountryCell | null {
  const { cells } = ground, key = (col + 4096) * 8192 + row + 4096;
  let cell = cells.get(key);
  if (cell === undefined) {
    if (cells.size >= CACHE_CELLS) cells.clear();
    cell = layCell(ground, col, row);
    cells.set(key, cell);
  }
  return cell;
}

/**
 * Visits the cells of the countryside that touch a box, laying each when first asked for.
 * @param box the world box, m (the view, or the overview's rectangle)
 * @param visit called with each cell
 */
export function eachCountryCell(box: Box, visit: (cell: CountryCell) => void): void {
  const ground = current();
  if (!ground) return;
  const { ring, seed } = ground;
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
      const cell = cellOf(ground, col, row);
      if (cell) visit(cell);
    }
  }
}

// m of a lane laid over the next cell (half its width: layCell lays it along the cell's edge line)
export const COUNTRY_LANE_SPILL_M = LANE_M / 2;

/** The lattice cell round a point: what is laid in it and its box, m. */
export interface CellAt { cell: CountryCell | null; x0: number; y0: number; x1: number; y1: number }
const lastFound: CellAt = { cell: null, x0: 0, y0: 0, x1: -1, y1: -1 };
let lastGround: CountrySide | null = null;

/**
 * The lattice line (index) that a coordinate lies between: the lines move up to 0.4 pitch.
 * @param code the level's seed + the axis
 * @param place the coordinate, m
 * @returns the index of the cell's low line
 */
function lineBelow(code: number, place: number): number {
  let index = Math.floor(place / PITCH_M) - 1;
  while (lineAt(code, index + 1) <= place) index++;
  return index;
}

/**
 * The countryside cell under a point (laid when first asked for, from the countryside's cache),
 * for the ground physics. The last answer is kept: wheels ask again and again from one cell.
 * @param x world x, m
 * @param y world y, m
 * @param out where to put the answer (the shared one by default: it is the kept last answer)
 * @returns the cell, or null off the countryside or outside its ring
 */
export function countryCellAt(x: number, y: number, out: CellAt = lastFound): CellAt | null {
  const ground = current();
  if (!ground) return null;
  if (out === lastFound && lastGround === ground && x >= out.x0 && x < out.x1 && y >= out.y0
    && y < out.y1) return out;
  const { ring, seed } = ground;
  if (x < ring.x0 || x > ring.x1 || y < ring.y0 || y > ring.y1) return null;
  const col = lineBelow(seed, x), row = lineBelow(seed + 77, y);
  out.cell = cellOf(ground, col, row);
  out.x0 = lineAt(seed, col);
  out.x1 = lineAt(seed, col + 1);
  out.y0 = lineAt(seed + 77, row);
  out.y1 = lineAt(seed + 77, row + 1);
  if (out === lastFound) lastGround = ground;
  return out;
}
