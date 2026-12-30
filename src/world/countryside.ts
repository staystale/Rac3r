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
//
// THE LAND FRAME (?flyfields; docs/specs/story-fly.md): the lattice is read at world + offset with
// a seed. A level's own frame is its id's seed and no offset; the Story fly gives the level it
// flies to the leaving level's seed and an offset further along the trip, so both lie on one
// land. The fly's pictures of that land are painted with a Land set for the painting only
// (withLand): the ground physics never sees it.
import { FX0, FX1, FY0, FY1, RUNOFF_W } from './bounds.ts';
import { LEVEL } from './state.ts';
import { SURFACES } from './surfaces.ts';
import { seededRng } from './blend.ts';
import { seeded } from './levels/tcgeo.ts';
import { FIX } from '../core/fixes.ts';
import { layPiece, MIN_FIELD_M, outsideAll, outsideParts, zoneOf } from './countryfields.ts';
import { biomeOf, GROUNDS } from './countrybiome.ts';
import { cropsShare, landBetween, mixTrees } from './countryblend.ts';
import { climateOf } from './clock.ts';
import type { Climate } from './clock.ts';
import { groundSurface } from './countrybiomefields.ts';
import type { Biome } from './countrybiome.ts';
import { hasEdgeBand, hasOpenEdge } from './openedge.ts';
import { levelGroundBoxes } from './countrykeep.ts';
import { BAND_REACH_M, bandZonesIn } from './countryband.ts';
import { HEDGE_W } from '../highway/fieldkinds.ts';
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
const BIOME_WHOLE_M = 300;
const BIOME_GONE_M = 1100;
// m of the way's end where only a few dry fields are left among the green: farmland to join to
const LAST_MIX_M = 200;
// m the countryside of a biome level reaches (the green fields have the last of it)
const BIOME_MARGIN_M = 1200;
// m the countryside reaches with ?flyfields: the Story fly crosses it for as long as the next level
// needs, and its pictures are painted far from the level (game/flyfields.ts STUDIO_M)
const ENDLESS_MARGIN_M = 60000;
// ?flyworld: on a green level the trees alone may differ from the farmland's (their season, the
// share of firs): theirs is whole to the first, gone by the second, m past the floor's edge
const TREES_FROM_M = 30, TREES_GONE_M = 230;
// the share of trees that are firs (by seed) on a level without its own (Level.firShare)
export const FIR_SHARE = 0.4;

/** Where a level lies on the land: the lattice's seed, and its place at world 0, 0, m. */
export interface LandFrame { seed: number; offX: number; offY: number }

/** The countryside of one level. */
interface CountrySide extends LandFrame {
  level: unknown;
  floor: Box;
  ring: Box;
  /** the box the lift's coarse picture of the countryside covers */
  near: Box;
  /** the lattice rows it has (all, but in a joined land), and the land that has the others */
  rowFrom: number;
  rowTo: number;
  other: CountrySide | null;
  /** the share of firs among its trees (?flyfields: it goes with the land), or undefined */
  firShare: number | undefined;
  /** the climate its trees show the season of (?flyworld) */
  climate: Climate;
  /** its floor is the level's now up: the floor's own ground carries on past its edge */
  isAtFloor: boolean;
  /** its fields come right up to it (Level.isParkInFields): no ground left bare, no lane cut */
  isPark: boolean;
  keep: Box[];
  biome: Biome | null;
  base: Zone;
  cells: Map<number, CountryCell | null>;
}
let side: CountrySide | null = null;
// the land the Story fly paints with now (withLand), or null: the level's own
let painted: CountrySide | null = null;
// the frame given to a level the Story fly goes to; dropped once that level has been left
let given: { levelId: string; frame: LandFrame; isUp: boolean } | null = null;

/** A land the Story fly holds (the countryside of a level, moved or joined to another's). */
export type Land = CountrySide;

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

/**
 * The frame of the level now up: the one the Story fly gave it, or its own.
 * @returns the frame
 */
function frameNow(): LandFrame {
  if (given && given.levelId === LEVEL.id) {
    given.isUp = true;
    return given.frame;
  }
  if (given?.isUp) given = null;
  return { seed: seededRng(LEVEL.id + ':country')() * 1000, offX: 0, offY: 0 };
}

/**
 * What the fields of the level now up are cut back from: an open edge's band (a park in fields has
 * none: the outermost field's hedge stands at its lawn) and the level's own ground past its floor,
 * or the run-off and its fence.
 * @param grow the floor's box grown by so many metres
 * @returns the boxes
 */
function keepOut(grow: (metres: number) => Box): Box[] {
  if (!hasOpenEdge()) return [grow(KEEP_OFF_M)];
  return [grow(hasEdgeBand() ? BAND_REACH_M : HEDGE_W), ...levelGroundBoxes(grow(0))];
}

function current(): CountrySide | null {
  if (painted) return painted;
  if (!isCountryOn()) return null;
  const same = side && side.level === LEVEL && side.floor.x0 === FX0 && side.floor.x1 === FX1
    && side.floor.y0 === FY0 && side.floor.y1 === FY1;
  if (same) return side;
  const grow = (metres: number): Box => ({ x0: FX0 - metres, y0: FY0 - metres,
    x1: FX1 + metres, y1: FY1 + metres });
  const biome = hasOpenEdge() ? biomeOf(LEVEL) : null;
  const near = grow(biome ? BIOME_MARGIN_M : COUNTRY_MARGIN_M);
  const ring = FIX.flyfields ? grow(ENDLESS_MARGIN_M) : near;
  side = { level: LEVEL, floor: { x0: FX0, y0: FY0, x1: FX1, y1: FY1 }, ring, near,
    rowFrom: -Infinity, rowTo: Infinity, other: null, isAtFloor: true,
    isPark: !!LEVEL.isParkInFields, ...frameNow(),
    firShare: FIX.flyfields ? LEVEL.firShare ?? FIR_SHARE : undefined, climate: climateOf(LEVEL),
    keep: keepOut(grow),
    cells: new Map(), biome,
    base: baseZone(ring, biome) };
  return side;
}

/** @returns the box the lift's coarse picture covers (the floor and its margin), or null off */
export function countryRing(): Box | null {
  return current()?.near ?? null;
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

/** @returns the world x of a column's low line, m */
const colLine = (ground: LandFrame, col: number): number =>
  lineAt(ground.seed, col) - ground.offX;

/** @returns the world y of a row's low line, m */
const rowLine = (ground: LandFrame, row: number): number =>
  lineAt(ground.seed + 77, row) - ground.offY;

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
 * @param floor the level's floor, m
 * @param x world x, m
 * @param y world y, m
 * @returns the chance
 */
const greenChance = (floor: Box, x: number, y: number): number =>
  Math.max(0, Math.min(1, (metresOut(floor, x, y) - BIOME_WHOLE_M)
    / (BIOME_GONE_M - BIOME_WHOLE_M)));

/** @returns how far past a floor's edge a point is, m (negative on it) */
function metresOut(floor: Box, x: number, y: number): number {
  return Math.max(Math.max(x - floor.x1, floor.x0 - x), Math.max(y - floor.y1, floor.y0 - y));
}

/**
 * The land at a point: the level's biome, or (more likely further out) none, the green fields;
 * ?flyworld: a land between the two on the way (countryblend.ts).
 * @param biome the level's biome
 * @param floor the level's floor, m
 * @param x world x, m
 * @param y world y, m
 * @param dealt a dealt number, 0..1
 * @returns the biome, or null
 */
function biomeAt(biome: Biome, floor: Box, x: number, y: number, dealt: number): Biome | null {
  const gone = greenChance(floor, x, y);
  if (FIX.flyworld) return landBetween(biome, gone, dealt);
  return dealt < gone ? null : biome;
}

/**
 * The biome of a piece: the level's, or (with a chance that grows with its distance) none.
 * @param biome the level's biome
 * @param floor the level's floor, m
 * @returns the choice
 */
const biomePick = (biome: Biome, floor: Box): BiomePick => (piece, rnd) =>
  biomeAt(biome, floor, (piece.x0 + piece.x1) / 2, (piece.y0 + piece.y1) / 2, rnd());

/**
 * The ground under a whole cell of a biome level (the pieces and the gaps between them lie on it):
 * the biome's, or (?flyfields) grass under a green cell, so the green land the Story fly joins two
 * levels in has no biome's ground in its gaps.
 * @param ground the countryside
 * @param cell the cell's box, m
 * @param result the cell (added to)
 * @param land the biome whose ground it is, or null for grass
 */
function layFill(ground: CountrySide, cell: Box, result: CountryCell, land: Biome | null): void {
  const { ring, keep } = ground;
  const box = outsideAll({ x0: Math.max(cell.x0, ring.x0), y0: Math.max(cell.y0, ring.y0),
    x1: Math.min(cell.x1, ring.x1), y1: Math.min(cell.y1, ring.y1) }, keep, MIN_LANE_M);
  if (!box) return;
  if (!land) {
    result.zones.push(zoneOf(box, SURFACES.grass, null));
    return;
  }
  const [surface, art] = GROUNDS[land.base];
  result.zones.push(zoneOf(box, groundSurface(surface), art));
}

/**
 * Lays the fields of a cell: on the largest piece of it outside the level's ground, or round a park
 * on all of it.
 * @param ground the countryside
 * @param field the cell inside its lines, m
 * @param rnd the cell's random stream
 * @param result the cell (added to)
 */
function layFields(ground: CountrySide, field: Box, rnd: () => number, result: CountryCell): void {
  const { keep, biome } = ground, pick = biome ? biomePick(biome, ground.floor) : null;
  if (!ground.isPark) {
    layPiece(field, keep, rnd, result, pick);
    return;
  }
  for (const part of outsideParts(field, keep, MIN_FIELD_M, GAP_M)) {
    layPiece(part, [], rnd, result, pick);
  }
}

/**
 * What the trees of a cell are (their share of firs, and ?flyworld their climate), and ?flyworld
 * where the cell lies on the land and how much of the fly's own crops its fields may show.
 * @param ground the countryside
 * @param result the cell (changed)
 * @param outM m from the floor's edge to its middle
 */
function dressCell(ground: CountrySide, result: CountryCell, outM: number): void {
  const { firShare, floor } = ground;
  if (firShare === undefined) return;
  if (!FIX.flyworld) {
    for (const tree of result.trees) tree.firShare = firShare;
    return;
  }
  mixTrees(result.trees, { climate: ground.climate, firShare },
    { climate: 'north', firShare: FIR_SHARE }, (tree) => (ground.biome
      ? greenChance(floor, tree.x, tree.y)
      : (metresOut(floor, tree.x, tree.y) - TREES_FROM_M) / (TREES_GONE_M - TREES_FROM_M)));
  result.land = { offX: ground.offX, offY: ground.offY, crops: cropsShare(outM) };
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
  const { seed, ring } = ground, codeX = seed, codeY = seed + 77;
  const cell: Box = { x0: colLine(ground, col), y0: rowLine(ground, row),
    x1: colLine(ground, col + 1), y1: rowLine(ground, row + 1) };
  const rnd = seededRng(`${seed}:${col},${row}`);
  const inset = (isLaneLine: boolean) => (isLaneLine ? LANE_GAP_M : GAP_M) / 2;
  const laneRows = [isLane(codeY, row), isLane(codeY, row + 1)];
  const laneCols = [isLane(codeX, col), isLane(codeX, col + 1)];
  const result: CountryCell = { zones: [], bushes: [], trees: [], band: [] };
  const { biome, floor } = ground, middleX = (cell.x0 + cell.x1) / 2;
  const middleY = (cell.y0 + cell.y1) / 2;
  const own = biome && biomeAt(biome, floor, middleX, middleY, rnd());
  if (own || (biome && FIX.flyfields)) layFill(ground, cell, result, own);
  const field: Box = { x0: Math.max(cell.x0 + inset(laneCols[0]), ring.x0),
    y0: Math.max(cell.y0 + inset(laneRows[0]), ring.y0),
    x1: Math.min(cell.x1 - inset(laneCols[1]), ring.x1),
    y1: Math.min(cell.y1 - inset(laneRows[1]), ring.y1) };
  layFields(ground, field, rnd, result);
  dressCell(ground, result, metresOut(floor, middleX, middleY));
  const lanes: Box[] = [];
  if (laneRows[1]) lanes.push({ x0: cell.x0, x1: cell.x1, y0: cell.y1 - LANE_M / 2,
    y1: cell.y1 + LANE_M / 2 });
  if (laneCols[1]) lanes.push({ x0: cell.x1 - LANE_M / 2, x1: cell.x1 + LANE_M / 2, y0: cell.y0,
    y1: cell.y1 });
  layLanes(ground, lanes, own, result);
  if (hasEdgeBand() && ground.isAtFloor) result.band = bandZonesIn(cell);
  return result.zones.length || result.band.length ? result : null;
}

/**
 * Lays the lanes along a cell's south and east lines, cut back from the floor (a park's run up to
 * its lawn and over its own road).
 */
function layLanes(ground: CountrySide, lanes: Box[], land: Biome | null,
  result: CountryCell): void {
  const { ring, isPark } = ground, keep = isPark ? [ground.keep[0]] : ground.keep;
  const least = isPark ? LANE_M / 2 : MIN_LANE_M;
  for (const lane of lanes) {
    const piece = outsideAll({ x0: Math.max(lane.x0, ring.x0), y0: Math.max(lane.y0, ring.y0),
      x1: Math.min(lane.x1, ring.x1), y1: Math.min(lane.y1, ring.y1) }, keep, least);
    if (piece) {
      const surface = land ? groundSurface(land.lane) : SURFACES.tarmac;
      result.zones.push(zoneOf(piece, surface, null));
    }
  }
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
  for (let ground = current(); ground; ground = ground.other) visitCells(ground, box, visit);
}

/**
 * Visits the cells of one land that touch a box (its own rows only).
 * @param ground the countryside
 * @param box the world box, m
 * @param visit called with each cell
 */
function visitCells(ground: CountrySide, box: Box, visit: (cell: CountryCell) => void): void {
  const { ring, offX, offY } = ground;
  if (box.x1 < ring.x0 || box.x0 > ring.x1 || box.y1 < ring.y0 || box.y0 > ring.y1) return;
  const reach = Math.ceil(JITTER / 2) + 1;
  const col0 = Math.floor((Math.max(box.x0, ring.x0) + offX) / PITCH_M) - reach;
  const col1 = Math.floor((Math.min(box.x1, ring.x1) + offX) / PITCH_M) + reach;
  const row0 = Math.floor((Math.max(box.y0, ring.y0) + offY) / PITCH_M) - reach;
  const row1 = Math.floor((Math.min(box.y1, ring.y1) + offY) / PITCH_M) + reach;
  for (let col = col0; col <= col1; col++) {
    if (colLine(ground, col + 1) < box.x0 || colLine(ground, col) > box.x1) continue;
    for (let row = Math.max(row0, ground.rowFrom); row <= Math.min(row1, ground.rowTo); row++) {
      if (rowLine(ground, row + 1) < box.y0 || rowLine(ground, row) > box.y1) continue;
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
  const col = lineBelow(seed, x + ground.offX), row = lineBelow(seed + 77, y + ground.offY);
  out.cell = cellOf(ground, col, row);
  out.x0 = colLine(ground, col);
  out.x1 = colLine(ground, col + 1);
  out.y0 = rowLine(ground, row);
  out.y1 = rowLine(ground, row + 1);
  if (out === lastFound) lastGround = ground;
  return out;
}

/** @returns the land of the level now up (its frame, its fields), or null off */
export const landNow = (): Land | null => current();

/**
 * Gives a level the frame it lies in: from now (it is up) or when it is next up, until it is left.
 * @param levelId the level
 * @param frame its place on the land
 */
export function giveFrame(levelId: string, frame: LandFrame): void {
  given = { levelId, frame, isUp: false };
  side = null;
}

/**
 * How far past its floor's edge a land is the neutral green farmland (the Story fly joins there).
 * @param land the land
 * @returns m (0: its own land is the farmland)
 */
export function farmlandFrom(land: Land): number {
  if (land.biome) return BIOME_GONE_M - (FIX.flyworld ? LAST_MIX_M : 0);
  const isPlain = land.climate === 'north' && (land.firShare ?? FIR_SHARE) === FIR_SHARE;
  return FIX.flyworld && !isPlain ? TREES_GONE_M : 0;
}

/** @returns a box moved by dx, dy, m */
const movedBox = (box: Box, dx: number, dy: number): Box => ({ x0: box.x0 + dx, y0: box.y0 + dy,
  x1: box.x1 + dx, y1: box.y1 + dy });

/**
 * A land laid somewhere else in the world: the same fields, all moved.
 * @param land the land
 * @param dx how far east it is moved, m
 * @param dy how far south, m
 * @returns the moved land
 */
export function movedLand(land: Land, dx: number, dy: number): Land {
  return { ...land, isAtFloor: false, offX: land.offX - dx, offY: land.offY - dy,
    floor: movedBox(land.floor, dx, dy),
    ring: movedBox(land.ring, dx, dy), near: movedBox(land.near, dx, dy),
    keep: land.keep.map((box) => movedBox(box, dx, dy)),
    base: { ...land.base, x: land.base.x + dx, y: land.base.y + dy }, cells: new Map() };
}

/** A lattice line across a land (between two rows of fields): its row, world y (m), lane or not. */
export interface LandLine { row: number; y: number; isLane: boolean }

/**
 * The lattice lines across a land from a place on, the way the Story fly goes.
 * @param land the land
 * @param y world y, m
 * @param way +1 north (y falls), -1 south
 * @param count how many
 * @returns the lines, the nearest first
 */
export function linesFrom(land: Land, y: number, way: number, count: number): LandLine[] {
  const code = land.seed + 77, below = lineBelow(code, y + land.offY);
  return Array.from({ length: count }, (unused, index) => {
    const row = way > 0 ? below - index : below + 1 + index;
    return { row, y: rowLine(land, row), isLane: isLane(code, row) };
  });
}

/**
 * Two lands of one seed joined at a line: the first up to its line, then the second from its own
 * line on, in the second's place in the world. The two lines are both lanes or both not (the lane
 * is laid by the field north of it).
 * @param first the land flown over so far
 * @param firstLine its line
 * @param second the land flown to
 * @param secondLine its line
 * @param way +1 flying north (the second lies north of the line), -1 south
 * @returns the joined land
 */
export function joinedLand(first: Land, firstLine: LandLine, second: Land, secondLine: LandLine,
  way: number): Land {
  const start = movedLand(first, first.offX - second.offX, secondLine.y - firstLine.y);
  const base = { ...second.base, surface: SURFACES.grass, art: null };
  if (way > 0) {
    return { ...second, base, cells: new Map(), rowTo: secondLine.row - 1,
      other: { ...start, rowFrom: firstLine.row } };
  }
  return { ...second, base, cells: new Map(), rowFrom: secondLine.row,
    other: { ...start, rowTo: firstLine.row - 1 } };
}

/**
 * Runs a painting with another land in place of the level's own (for that call only).
 * @param land the land
 * @param paint the painting
 */
export function withLand(land: Land, paint: () => void): void {
  painted = land;
  try {
    paint();
  } finally {
    painted = null;
  }
}
