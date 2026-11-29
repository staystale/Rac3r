// highway/hillflat.ts - THE CLIMBING HIGHWAY'S GROUND, FLAT ACROSS (?hillflat; owner 11-29: "Yes ?
// No stutter"): under ?hillgrade the ground off the road is the road's rise where it lies beside
// it, level across - no hillside. The hill climbs' hillside (highway/hillground.ts hillClimbOf)
// laid each road point into ~2000 cells (MEASURED ~1.9 ms a point on the laptop, ~21 points a
// second at top speed: a 53-66 ms frame every ~10 s on the owner's phone). Here the road window's
// points go into a coarse grid once each, built again only when the window moves (a few hundred
// points). A ground point off the road takes the road distance of the window's points within
// REACH_M of it, each weighted (1 - d / REACH_M)^2: beside a straight road that is the point's own
// road distance (flat across); where two stretches of road both lie near (inside a bend) it blends
// between them, and the weights fall to nothing at REACH_M, so there is never a step. Past every
// point's REACH_M: the nearest point's. From the road's edge out over EASE_M it eases from the road
// lookup's own rise (that lookup's nearest segment is not always the nearest near its reach:
// MEASURED a 1.9 m step 39 m across without the ease). The road distance is read at the corners of
// a CORNER_M grid, kept in blocks, and blended between them (a ground tile asks thousands of
// points: MEASURED 7 us a point read afresh, 16 s of 150 s at top speed); a block is read again
// only when a point the window dropped or added lies within REACH_M of it (the window adds its new
// stretch ~1100 m ahead and drops ~450 m behind: never near the car's ground).

/** The road the ground is read from: its points, STEP m apart, with their road distance. */
export interface FlatRoad { _hw: { pts: { x: number; y: number; s: number }[] } }

// m: a grid cell's side; how far a road point weighs in a ground point's road distance; the ease
// from the road lookup's rise past the road's edge
const CELL_M = 75, REACH_M = 150, EASE_M = 8;
// the rings of cells within REACH_M
const RINGS = Math.ceil(REACH_M / CELL_M);
// m: the corner grid the road distance is read at; corners a block's side
const CORNER_M = 8, BLOCK_N = 16;

type Points = FlatRoad['_hw']['pts'];

/** The grid of one window of the road: point indices per cell, the window it was built for (its
 * points' places kept, to find what the next window drops), and the corners' road distances. */
interface FlatGrid { cells: Map<number, number[]>; pts: Points | null; count: number;
  firstS: number; lastS: number; kept: { x: number; y: number; s: number }[];
  blocks: Map<number, Float64Array> }

const KEY_ROW = 1 << 16, KEY_MID = 1 << 15;
const keyOf = (cellX: number, cellY: number) => (cellX + KEY_MID) * KEY_ROW + cellY + KEY_MID;

/**
 * Whether the grid is the road window's now (the same points, the same ends).
 * @param grid the grid
 * @param pts the window's points
 * @returns it is
 */
const isCurrent = (grid: FlatGrid, pts: Points) => grid.pts === pts
  && grid.count === pts.length && grid.firstS === pts[0].s
  && grid.lastS === pts[pts.length - 1].s;

/**
 * Builds the grid again for the window's points (the window moved: a few hundred points).
 * @param grid the grid
 * @param pts the window's points
 */
function rebuildGrid(grid: FlatGrid, pts: Points): void {
  forgetNear(grid, pts);
  grid.cells.clear();
  for (let i = 0; i < pts.length; i++) {
    const key = keyOf(Math.floor(pts[i].x / CELL_M), Math.floor(pts[i].y / CELL_M));
    const list = grid.cells.get(key);
    if (list) list.push(i);
    else grid.cells.set(key, [i]);
  }
  grid.pts = pts;
  grid.count = pts.length;
  grid.firstS = pts[0].s;
  grid.lastS = pts[pts.length - 1].s;
  grid.kept = pts.map((point) => ({ x: point.x, y: point.y, s: point.s }));
}

/**
 * Forgets the corners' road distances a window change reaches: every block within REACH_M of a
 * point the new window dropped or added (all of them for another road).
 * @param grid the grid (still the old window's)
 * @param pts the new window's points
 */
function forgetNear(grid: FlatGrid, pts: Points): void {
  if (grid.pts !== pts) {
    grid.blocks.clear();
    return;
  }
  const changed = [...grid.kept.filter((point) => point.s < pts[0].s),
    ...pts.filter((point) => point.s > grid.lastS)];
  if (!changed.length) return;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const point of changed) {
    minX = Math.min(minX, point.x); maxX = Math.max(maxX, point.x);
    minY = Math.min(minY, point.y); maxY = Math.max(maxY, point.y);
  }
  const side = CORNER_M * BLOCK_N;
  for (const key of grid.blocks.keys()) {
    const blockX = Math.floor(key / KEY_ROW) - KEY_MID, blockY = (key % KEY_ROW) - KEY_MID;
    if (blockX * side > maxX + REACH_M || (blockX + 1) * side < minX - REACH_M
      || blockY * side > maxY + REACH_M || (blockY + 1) * side < minY - REACH_M) continue;
    grid.blocks.delete(key);
  }
}

/**
 * The road distance at one corner of the CORNER_M grid, read once and kept.
 * @param grid the grid
 * @param pts the window's points
 * @param cornerX corner index, x
 * @param cornerY corner index, y
 * @returns road distance, m
 */
function cornerS(grid: FlatGrid, pts: Points, cornerX: number, cornerY: number): number {
  const blockX = Math.floor(cornerX / BLOCK_N), blockY = Math.floor(cornerY / BLOCK_N);
  const key = keyOf(blockX, blockY);
  let block = grid.blocks.get(key);
  if (!block) grid.blocks.set(key, (block = new Float64Array(BLOCK_N * BLOCK_N).fill(NaN)));
  const slot = (cornerY - blockY * BLOCK_N) * BLOCK_N + (cornerX - blockX * BLOCK_N);
  if (Number.isNaN(block[slot]))
    block[slot] = weightedS(grid, pts, cornerX * CORNER_M, cornerY * CORNER_M);
  return block[slot];
}

/**
 * A ground point's road distance, blended between the corners round it.
 * @param grid the grid
 * @param pts the window's points
 * @param x ground point, m
 * @param y ground point, m
 * @returns road distance, m
 */
function blendedS(grid: FlatGrid, pts: Points, x: number, y: number): number {
  const fracX = x / CORNER_M, fracY = y / CORNER_M, cornerX = Math.floor(fracX),
    cornerY = Math.floor(fracY), blendX = fracX - cornerX, blendY = fracY - cornerY;
  return (cornerS(grid, pts, cornerX, cornerY) * (1 - blendX)
    + cornerS(grid, pts, cornerX + 1, cornerY) * blendX) * (1 - blendY)
    + (cornerS(grid, pts, cornerX, cornerY + 1) * (1 - blendX)
    + cornerS(grid, pts, cornerX + 1, cornerY + 1) * blendX) * blendY;
}

/**
 * A ground point's road distance: the weighted road distance of the window's points within
 * REACH_M of it; with none that near, the nearest point's.
 * @param grid the grid
 * @param pts the window's points
 * @param x ground point, m
 * @param y ground point, m
 * @returns road distance, m
 */
function weightedS(grid: FlatGrid, pts: Points, x: number, y: number): number {
  const baseX = Math.floor(x / CELL_M), baseY = Math.floor(y / CELL_M);
  let sum = 0, weights = 0;
  for (let cellX = baseX - RINGS; cellX <= baseX + RINGS; cellX++) {
    for (let cellY = baseY - RINGS; cellY <= baseY + RINGS; cellY++) {
      for (const i of grid.cells.get(keyOf(cellX, cellY)) ?? []) {
        const dist = Math.hypot(pts[i].x - x, pts[i].y - y);
        if (dist >= REACH_M) continue;
        const weight = (1 - dist / REACH_M) ** 2;
        sum += weight * pts[i].s;
        weights += weight;
      }
    }
  }
  if (weights > 0) return sum / weights;
  let best = 0, bestD2 = Infinity;
  for (const point of pts) {
    const dist2 = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (dist2 < bestD2) {
      bestD2 = dist2;
      best = point.s;
    }
  }
  return best;
}

/**
 * The climbing highway's climb (world/types.ts Level.climb): on the road the road's rise at its
 * road distance; off it the rise at the ground point's own road distance (weightedS), level across,
 * eased in from the road lookup's rise over EASE_M past the edge; past the road lookup's reach (no
 * road distance) that alone.
 * @param level the endless road's level
 * @param riseAt the road's rise at a road distance, m
 * @returns the climb
 */
export function hillFlatOf(level: FlatRoad, riseAt: (dist: number) => number) {
  const grid: FlatGrid = { cells: new Map(), pts: null, count: 0, firstS: NaN, lastS: NaN,
    kept: [], blocks: new Map() };
  return (dist: number, x: number, y: number, outM: number): number => {
    const road = Number.isFinite(dist) ? riseAt(dist) : NaN;
    if (outM <= 0) return road;
    const pts = level._hw.pts;
    if (!pts.length) return Number.isFinite(road) ? road : 0;
    if (!isCurrent(grid, pts)) rebuildGrid(grid, pts);
    const off = riseAt(blendedS(grid, pts, x, y));
    if (!Number.isFinite(road)) return off;
    const ease = Math.min(1, outM / EASE_M), smooth = ease * ease * (3 - 2 * ease);
    return road + (off - road) * smooth;
  };
}
