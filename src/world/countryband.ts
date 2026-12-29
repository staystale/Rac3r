// world/countryband.ts - WHERE THE FLOOR'S OWN GROUND CARRIES ON (?openedge): a ragged band, up
// to BAND_REACH_M wide, just outside the floor where the countryside takes the floor's base
// ground at that edge (the base: tall grass stays tall grass; where zones meet the edge, their
// surface: the lab's sand and tarmac) before it gives way to the fields, so the floor's edge
// is not a ruler line. It is the ground field's idea (world/groundfield.ts): a grid of cells
// (BAND_CELL_M), noise deciding how far each row of cells goes and a hash dithering the cells at
// its end. The same function paints (cell zones, bandZonesIn) and drives (isBandPoint), so what
// the tyres feel is what is drawn; nothing is stored but the cell's zones, made with the cell.
import { FX0, FX1, FY0, FY1 } from './bounds.ts';
import { LEVEL } from './state.ts';
import { fractal, hash3 } from './groundfield.ts';
import { zoneOf } from './countryfields.ts';
import type { Box } from './countryfields.ts';
import { zoneAt } from './zones.ts';
import { biomeOf } from './countrybiome.ts';
import { groundSurface } from './countrybiomefields.ts';
import { hasOpenEdge } from './openedge.ts';
import type { Surface, Zone } from './types.ts';

// m: a cell of the band (the dither's grain; the rows' height)
export const BAND_CELL_M = 1.5;
// cells: the least a row goes solid, the noise's share on top of it, and the cells past that
// which are dithered (a hash with a chance that falls cell by cell)
const SOLID_MIN = 6, SOLID_SPAN = 11, DITHER_CELLS = 8;
// the chance the first dithered cell is base; it falls to 0 over DITHER_CELLS
const DITHER_CHANCE = 0.75;
// m: the noise's feature size along the edge, and its octaves
const NOISE_M = 70, NOISE_OCTAVES = 2;
// m: the widest the band can be (a solid row of up to SOLID_MIN + SOLID_SPAN cells and the dither)
export const BAND_REACH_M = (SOLID_MIN + SOLID_SPAN + DITHER_CELLS) * BAND_CELL_M;
// sides: east, west, south, north; then the four corners
const SIDES = 4;
// m inside the floor's edge where the floor's own ground is read
const INSET_M = 0.05;

let saltId = '', saltValue = 0;
/** The noise salt of the level (a number from its id), kept while the level stays. */
function levelSalt(): number {
  if (saltId !== LEVEL.id) {
    saltId = LEVEL.id;
    saltValue = 0;
    for (let i = 0; i < saltId.length; i++) {
      saltValue = (saltValue * 31 + saltId.charCodeAt(i)) % 100003;
    }
  }
  return saltValue;
}

/**
 * How many cells of a row go solid (6 to 17): noise along the edge and a roll per row.
 * @param side 0..3 the side, 4..7 a corner
 * @param row the row's index along the side
 * @returns the cells
 */
function solidCells(side: number, row: number): number {
  const salt = levelSalt();
  const noise = fractal(row * BAND_CELL_M, side * 1000, NOISE_M, NOISE_OCTAVES, salt);
  // (a roll per row adds a cell now and then: the end of the solid run is never a straight line)
  const jitter = hash3(row, side, salt + 3) < 0.5 ? 0 : 1;
  return SOLID_MIN + Math.floor(noise * SOLID_SPAN) + jitter;
}

// the grounds a road or a slab is made of: they end at the floor's edge, they do not carry on
const MAN_MADE = new Set(['tarmac', 'racetarmac', 'concrete', 'broken', 'kerb', 'lab', 'wood']);

// the grounds that are grass: on a biome level the band does not carry these on (a green stripe
// between the floor and a desert), it carries the biome's own edge ground
const GRASS = new Set(['grass', 'grassShort', 'grassLong']);

const rowSurfaces = new Map<number, Surface | null>();
let surfacesOf: object | null = null;

/**
 * Where a row meets the floor's edge, just inside it (a corner's: at the corner).
 * @param side 0..3 the side, 4..7 a corner
 * @param row the row's index along the side
 * @returns [x, y], m
 */
function edgePoint(side: number, row: number): [number, number] {
  const along = (side < 2 ? FY0 : FX0) + (row + 0.5) * BAND_CELL_M;
  if (side === 0) return [FX1 - INSET_M, along];
  if (side === 1) return [FX0 + INSET_M, along];
  if (side === 2) return [along, FY1 - INSET_M];
  if (side === 3) return [along, FY0 + INSET_M];
  const corner = side - SIDES;
  const atX = (corner & 1) ? FX1 - INSET_M : FX0 + INSET_M;
  const atY = (corner & 2) ? FY1 - INSET_M : FY0 + INSET_M;
  return [atX, atY];
}

/**
 * The ground that carries on past the floor's edge at a row: the level's ground just inside the
 * edge (at the row's middle) where it is natural (grass of every kind, dirt, mud, sand, gravel,
 * snow, bush); where it is a road or a slab (MAN_MADE) it ends cleanly at the edge, and the
 * level's natural base carries on in its place, if it has one.
 * @param side 0..3 the side, 4..7 a corner
 * @param row the row's index along the side
 * @returns the surface, or null where nothing carries on
 */
function edgeSurface(side: number, row: number): Surface | null {
  if (surfacesOf !== LEVEL) {
    rowSurfaces.clear();
    surfacesOf = LEVEL;
  }
  const key = side * 1000003 + row;
  let surface = rowSurfaces.get(key);
  if (surface === undefined) {
    const [atX, atY] = edgePoint(side, row);
    surface = zoneAt(atX, atY);
    if (MAN_MADE.has(surface.id)) surface = MAN_MADE.has(LEVEL.base!.id) ? null : LEVEL.base!;
    const biome = surface && GRASS.has(surface.id) && hasOpenEdge() ? biomeOf(LEVEL) : null;
    if (biome) surface = groundSurface(biome.edge);
    rowSurfaces.set(key, surface);
  }
  return surface;
}

/**
 * Whether one cell of a row is the floor's ground.
 * @param side 0..3 the side
 * @param row the row's index along the side
 * @param step the cell's index out from the floor's edge
 * @returns true when base
 */
function isBaseCell(side: number, row: number, step: number): boolean {
  const solid = solidCells(side, row);
  if (step < solid) return true;
  if (step >= solid + DITHER_CELLS) return false;
  const chance = DITHER_CHANCE * (1 - (step - solid) / DITHER_CELLS);
  return hash3(row, step, levelSalt() + side + 7) < chance;
}

/**
 * How far a coordinate is past the low and high edges of a span (0 inside).
 * @param place the coordinate, m
 * @param low the span's low edge, m
 * @param high the span's high edge, m
 * @returns the distance past, m
 */
const pastSpan = (place: number, low: number, high: number): number =>
  place > high ? place - high : place < low ? low - place : 0;

export function bandSurfaceAt(x: number, y: number): Surface | null {
  const outX = pastSpan(x, FX0, FX1), outY = pastSpan(y, FY0, FY1);
  if (outX >= BAND_REACH_M || outY >= BAND_REACH_M || (!outX && !outY)) return null;
  if (outX && outY) return cornerSurfaceAt(x > FX1 ? 1 : 0, y > FY1 ? 1 : 0, outX, outY);
  const side = outX ? (x > FX1 ? 0 : 1) : (y > FY1 ? 2 : 3);
  const row = Math.floor(outX ? (y - FY0) / BAND_CELL_M : (x - FX0) / BAND_CELL_M);
  const step = Math.floor((outX || outY) / BAND_CELL_M);
  return isBaseCell(side, row, step) ? edgeSurface(side, row) : null;
}

/**
 * The floor's own ground at a point past a corner of the floor.
 * @param east 1 past the east edge, 0 past the west
 * @param south 1 past the south edge, 0 past the north
 * @param outX m past the x edge
 * @param outY m past the y edge
 * @returns the surface, or null where the point is not in the corner's block
 */
function cornerSurfaceAt(east: number, south: number, outX: number, outY: number): Surface | null {
  const corner = SIDES + east + south * 2, cells = solidCells(corner, 0);
  const isIn = Math.floor(outX / BAND_CELL_M) < cells && Math.floor(outY / BAND_CELL_M) < cells;
  return isIn ? edgeSurface(corner, 0) : null;
}

/**
 * Whether two boxes overlap.
 * @param piece one box
 * @param box the other
 * @returns true when they do
 */
const isOver = (piece: Box, box: Box): boolean => piece.x1 > box.x0 && piece.x0 < box.x1
  && piece.y1 > box.y0 && piece.y0 < box.y1;

/**
 * The zones of the rows of one side that lie in a box: rows of the same length make one
 * rectangle, then each dithered cell that is base is a square.
 * @param side 0..3 the side
 * @param rows the first and last row's index along the side
 * @param box the cell's box, m (only what lies in it is made)
 * @param out the zones (added to)
 */
function sideZones(side: number, rows: [number, number], box: Box, out: Zone[]): void {
  const isEast = side === 0, isSouth = side === 2, isSide = side < 2;
  const origin = isSide ? FY0 : FX0;
  const edge = side === 0 ? FX1 : side === 1 ? FX0 : side === 2 ? FY1 : FY0;
  const sign = isEast || isSouth ? 1 : -1;
  // the cells from step to step + steps out, over rows first..last
  const place = (first: number, last: number, step: number, steps: number): Box => {
    const near = edge + sign * step * BAND_CELL_M;
    const far = edge + sign * (step + steps) * BAND_CELL_M;
    const low = Math.min(near, far), high = Math.max(near, far);
    const start = origin + first * BAND_CELL_M, end = origin + (last + 1) * BAND_CELL_M;
    return isSide ? { x0: low, x1: high, y0: start, y1: end }
      : { x0: start, x1: end, y0: low, y1: high };
  };
  const take = (piece: Box, surface: Surface | null) => {
    if (surface && isOver(piece, box)) out.push(zoneOf(piece, surface, null));
  };
  let runFrom = rows[0], runSolid = solidCells(side, rows[0]);
  let runSurface = edgeSurface(side, rows[0]);
  for (let row = rows[0]; row <= rows[1]; row++) {
    const solid = solidCells(side, row), surface = edgeSurface(side, row);
    if (solid !== runSolid || surface !== runSurface) {
      take(place(runFrom, row - 1, 0, runSolid), runSurface);
      runFrom = row;
      runSolid = solid;
      runSurface = surface;
    }
    for (let step = solid; step < solid + DITHER_CELLS; step++) {
      if (surface && isBaseCell(side, row, step)) take(place(row, row, step, 1), surface);
    }
  }
  take(place(runFrom, rows[1], 0, runSolid), runSurface);
}

/**
 * The band's zones that lie in a box (a countryside cell's), in the floor's base surface.
 * @param box the box, m
 * @returns the zones (none off the band)
 */
export function bandZonesIn(box: Box): Zone[] {
  const out: Zone[] = [];
  const reach = BAND_REACH_M;
  const nearFloor = box.x1 > FX0 - reach && box.x0 < FX1 + reach && box.y1 > FY0 - reach
    && box.y0 < FY1 + reach;
  if (!nearFloor || !LEVEL.base) return out;
  const rowsOf = (low: number, high: number, origin: number): [number, number] => [
    Math.max(0, Math.floor((low - origin) / BAND_CELL_M)),
    Math.floor((high - origin) / BAND_CELL_M)];
  for (let side = 0; side < SIDES; side++) {
    const isSide = side < 2;
    const [first, last] = isSide ? rowsOf(box.y0, box.y1, FY0) : rowsOf(box.x0, box.x1, FX0);
    const length = isSide ? FY1 - FY0 : FX1 - FX0;
    const lastRow = Math.min(last, Math.ceil(length / BAND_CELL_M) - 1);
    if (lastRow >= first) sideZones(side, [first, lastRow], box, out);
  }
  cornerZones(box, out);
  return out;
}

/**
 * The corners' blocks (a square of solid cells at each corner of the floor).
 * @param box the box, m
 * @param out the zones (added to)
 */
function cornerZones(box: Box, out: Zone[]): void {
  for (let corner = 0; corner < SIDES; corner++) {
    const isEast = (corner & 1) === 1, isSouth = (corner & 2) === 2;
    const size = solidCells(SIDES + corner, 0) * BAND_CELL_M;
    const west = isEast ? FX1 : FX0 - size, north = isSouth ? FY1 : FY0 - size;
    const piece = { x0: west, y0: north, x1: west + size, y1: north + size };
    const surface = edgeSurface(SIDES + corner, 0);
    if (surface && isOver(piece, box)) out.push(zoneOf(piece, surface, null));
  }
}
