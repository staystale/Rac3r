// world/thinggrid.ts - A UNIFORM GRID OF THINGS BY THEIR BOXES, for the level builders' "is
// anything near this point" scans (?venuegrid: a venue's bush plan read every solid, prop, loose
// object and barrier segment for every spot it tried). Each thing goes into every cell its box
// (grown by its own reach) overlaps; a query visits the things in the cells round a point - each
// once - and the caller's own test decides, so the answer is exactly the full scan's (the grid
// only skips things too far away to pass it). The points' own grid: core/pointgrid.ts.
import { gridKey } from '../core/pointgrid.ts';
import { FIX } from '../core/fixes.ts';
import type { Prop } from './types.ts';

/** The grid: its cell size, its cells (key -> thing indices), the visit stamps. */
export interface ThingGrid {
  cellM: number;
  cells: Map<number, number[]>;
  stamps: Uint32Array;
  stamp: number;
}

/**
 * A grid of things, each by its box (min x, min y, max x, max y, m: grown by its own reach).
 * @param boxes one box a thing, in the things' order
 * @param cellM the cells' side, m
 * @returns the grid
 */
export function makeThingGrid(boxes: [number, number, number, number][], cellM: number): ThingGrid {
  const cells = new Map<number, number[]>();
  boxes.forEach(([minX, minY, maxX, maxY], index) => {
    for (let col = Math.floor(minX / cellM); col <= Math.floor(maxX / cellM); col++) {
      for (let row = Math.floor(minY / cellM); row <= Math.floor(maxY / cellM); row++) {
        const key = gridKey(col, row), list = cells.get(key);
        if (list) list.push(index);
        else cells.set(key, [index]);
      }
    }
  });
  return { cellM, cells, stamps: new Uint32Array(boxes.length), stamp: 0 };
}

/**
 * Every thing whose box comes within reach of a point, each visited once (the caller keeps what
 * it wants from them).
 * @param grid the grid
 * @param x world x
 * @param y world y
 * @param reach m round the point
 * @param visit called with each thing's index
 */
export function eachThingNear(grid: ThingGrid, x: number, y: number, reach: number,
  visit: (index: number) => void): void {
  anyThingNear(grid, x, y, reach, (index) => {
    visit(index);
    return false;
  });
}

/**
 * Whether any thing whose box comes within reach of a point passes a test (each thing tested at
 * most once).
 * @param grid the grid
 * @param x world x
 * @param y world y
 * @param reach m round the point
 * @param test the caller's test of a thing by its index
 * @returns true when one passes
 */
export function anyThingNear(grid: ThingGrid, x: number, y: number, reach: number,
  test: (index: number) => boolean): boolean {
  grid.stamp++;
  const cellM = grid.cellM;
  for (let col = Math.floor((x - reach) / cellM); col <= Math.floor((x + reach) / cellM); col++) {
    for (let row = Math.floor((y - reach) / cellM); row <= Math.floor((y + reach) / cellM);
      row++) {
      const list = grid.cells.get(gridKey(col, row));
      if (!list) continue;
      for (const index of list) {
        if (grid.stamps[index] === grid.stamp) continue;
        grid.stamps[index] = grid.stamp;
        if (test(index)) return true;
      }
    }
  }
  return false;
}

// m: the prop boxes' grid cells
const PROP_CELL_M = 16;

/**
 * A test of whether a point lies within a prop's square box (half its longer side, 2 m at the
 * least, plus pad, each way), over a list of props - by a grid of their boxes under ?venuegrid
 * (the same answers), else by every prop.
 * @param props the props (not changed while the test is used)
 * @param pad m round each box
 * @returns the test
 */
export function nearPropBoxes(props: Prop[], pad: number): (x: number, y: number) => boolean {
  const reachOf = (prop: Prop) => Math.max(prop.w || 2, prop.h || 2) / 2 + pad;
  const isIn = (prop: Prop, x: number, y: number) => {
    const reach = reachOf(prop);
    return Math.abs(prop.x - x) < reach && Math.abs(prop.y - y) < reach;
  };
  if (!FIX.venuegrid) return (x, y) => props.some((prop) => isIn(prop, x, y));
  const grid = makeThingGrid(props.map((prop) => {
    const reach = reachOf(prop);
    return [prop.x - reach, prop.y - reach, prop.x + reach, prop.y + reach];
  }), PROP_CELL_M);
  return (x, y) => anyThingNear(grid, x, y, 0, (index) => isIn(props[index], x, y));
}
