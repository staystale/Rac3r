// world/countryground.ts - THE COUNTRYSIDE AS REAL GROUND (?openedge): past the floor's edge a
// wheel is on the countryside's own ground (world/countryside.ts): each field its surface (the
// highway's field kinds), a lane tarmac, the rest grass; a hedge is a bush patch (it drags and is
// flattened as the other levels' bushes are) and a tree's trunk is a solid box (world/barriers.ts
// solidsFromProps, treetrunks.ts). It asks the cell under the point, so the cost follows the
// cars, not the ring: the cell is laid once (the countryside's cache) and its bush grid and
// trunks are made the first time a wheel or a body asks for them.
import { edgeOut } from './bounds.ts';
import { hasEdgeBand, hasOpenEdge } from './openedge.ts';
import { SURFACES } from './surfaces.ts';
import { countryBase, countryCellAt, COUNTRY_LANE_SPILL_M } from './countryside.ts';
import type { CellAt, CountryCell } from './countryside.ts';
import { surfaceInZone } from './zones.ts';
import { bandSurfaceAt } from './countryband.ts';
import { solidsFromProps } from './barriers.ts';
import type { Patch, Solid, Surface } from './types.ts';

// m: a cell of the bush grid (the same as the level's patch grid, wear.ts PATCH_CELL)
const BUSH_CELL_M = 6;
// m from a cell's edge within which a body also meets the next cell's trunks
const NEIGHBOUR_M = 10;

/** What a countryside cell gives physics, made when first asked for. */
interface CellPhysics { bushes: Map<number, Patch[]>; solids: Solid[] }
const physicsOf = new WeakMap<CountryCell, CellPhysics>();
const neighbourHit: CellAt = { cell: null, x0: 0, y0: 0, x1: 0, y1: 0 };
const trunkList: Solid[] = [];
const bushKey = (cellX: number, cellY: number): number => cellX * 65536 + cellY;

/**
 * Whether a point is on the countryside: the edge is open and the point is past the floor.
 * @param x world x, m
 * @param y world y, m
 * @returns true when the countryside is its ground
 */
export const isCountryPoint = (x: number, y: number): boolean =>
  hasOpenEdge() && edgeOut(x, y) > 0;

/**
 * Files a cell's hedge patches in a grid of BUSH_CELL_M squares.
 * @param bushes the cell's hedge patches
 * @returns the grid
 */
function bushGridOf(bushes: Patch[]): Map<number, Patch[]> {
  const grid = new Map<number, Patch[]>();
  for (const bush of bushes) {
    // (a square patch is w x h, a round one reaches out to w: wear.ts patchAt)
    const reach = bush.sq ? Math.max(bush.w, bush.h) / 2 : bush.w;
    const fromX = Math.floor((bush.x - reach) / BUSH_CELL_M);
    const toX = Math.floor((bush.x + reach) / BUSH_CELL_M);
    const fromY = Math.floor((bush.y - reach) / BUSH_CELL_M);
    const toY = Math.floor((bush.y + reach) / BUSH_CELL_M);
    for (let cellX = fromX; cellX <= toX; cellX++) {
      for (let cellY = fromY; cellY <= toY; cellY++) {
        const key = bushKey(cellX, cellY), list = grid.get(key);
        if (list) list.push(bush);
        else grid.set(key, [bush]);
      }
    }
  }
  return grid;
}

/**
 * What a cell gives physics (made once).
 * @param cell the cell
 * @returns its bush grid and tree trunks
 */
function physicsFor(cell: CountryCell): CellPhysics {
  let physics = physicsOf.get(cell);
  if (!physics) {
    physics = { bushes: bushGridOf(cell.bushes), solids: solidsFromProps(cell.trees) };
    physicsOf.set(cell, physics);
  }
  return physics;
}

/**
 * The surface a cell's zones give at a point (the last laid is on top).
 * @param cell the cell (null: nothing laid)
 * @param x world x, m
 * @param y world y, m
 * @returns the surface, or null
 */
function surfaceInCell(cell: CountryCell | null, x: number, y: number): Surface | null {
  if (!cell) return null;
  for (let i = cell.zones.length - 1; i >= 0; i--) {
    const surface = surfaceInZone(cell.zones[i], x, y);
    if (surface) return surface;
  }
  return null;
}

/**
 * The countryside's ground at a point: its field, lane or the grass between.
 * @param x world x, m
 * @param y world y, m
 * @returns the surface
 */
export function countrySurfaceAt(x: number, y: number): Surface {
  // (the floor's own ground carried on past its edge)
  const band = hasEdgeBand() ? bandSurfaceAt(x, y) : null;
  if (band) return band;
  const hit = countryCellAt(x, y);
  if (!hit) return SURFACES.grass;
  const own = surfaceInCell(hit.cell, x, y);
  if (own) return own;
  // (a lane is laid along its cell's south and east lines, half of it over the next cell)
  if (y - hit.y0 < COUNTRY_LANE_SPILL_M) {
    const above = countryCellAt(x, hit.y0 - 0.5, neighbourHit);
    const lane = above ? surfaceInCell(above.cell, x, y) : null;
    if (lane) return lane;
  }
  if (x - hit.x0 < COUNTRY_LANE_SPILL_M) {
    const left = countryCellAt(hit.x0 - 0.5, y, neighbourHit);
    const lane = left ? surfaceInCell(left.cell, x, y) : null;
    if (lane) return lane;
  }
  // (the ground under the whole countryside: grass, or the biome's base)
  return countryBase()?.surface ?? SURFACES.grass;
}

/**
 * The hedge patches near a point (the cell's bush grid; wear.ts patchAt and bushAt test them).
 * @param x world x, m
 * @param y world y, m
 * @returns the patches in the point's grid square, or undefined
 */
export function countryPatchesAt(x: number, y: number): Patch[] | undefined {
  const hit = countryCellAt(x, y);
  if (!hit || !hit.cell || !hit.cell.bushes.length) return undefined;
  return physicsFor(hit.cell).bushes.get(
    bushKey(Math.floor(x / BUSH_CELL_M), Math.floor(y / BUSH_CELL_M)));
}

/**
 * Adds solids to the reused trunk list.
 * @param solids the solids
 */
function addSolids(solids: Solid[]): void {
  for (let i = 0; i < solids.length; i++) trunkList.push(solids[i]);
}

/**
 * Which way a coordinate is near its cell's edge.
 * @param place the coordinate, m
 * @param low the cell's low edge, m
 * @param high the cell's high edge, m
 * @returns -1 near the low edge, 1 near the high edge, else 0
 */
const nearEdgeOf = (place: number, low: number, high: number): number =>
  place - low < NEIGHBOUR_M ? -1 : high - place < NEIGHBOUR_M ? 1 : 0;

/**
 * The tree trunks a body at a point can touch: its cell's, and the next cells' when it is near
 * the cell's edge (a reused list).
 * @param x world x, m
 * @param y world y, m
 * @returns the solids
 */
export function countrySolidsNear(x: number, y: number): Solid[] {
  trunkList.length = 0;
  const hit = countryCellAt(x, y);
  if (!hit) return trunkList;
  if (hit.cell) addSolids(physicsFor(hit.cell).solids);
  const nearX = nearEdgeOf(x, hit.x0, hit.x1), nearY = nearEdgeOf(y, hit.y0, hit.y1);
  const edgeX = nearX < 0 ? hit.x0 - 0.5 : hit.x1 + 0.5;
  const edgeY = nearY < 0 ? hit.y0 - 0.5 : hit.y1 + 0.5;
  if (nearX) addNeighbour(edgeX, y);
  if (nearY) addNeighbour(x, edgeY);
  if (nearX && nearY) addNeighbour(edgeX, edgeY);
  return trunkList;
}

/**
 * Adds the trunks of the cell at a point (not the shared answer).
 * @param x world x, m
 * @param y world y, m
 */
function addNeighbour(x: number, y: number): void {
  const next = countryCellAt(x, y, neighbourHit);
  if (next && next.cell) addSolids(physicsFor(next.cell).solids);
}
