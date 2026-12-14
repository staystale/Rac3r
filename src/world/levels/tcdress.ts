// world/levels/tcdress.ts - THE TEST CENTRE'S DRESSING (testcentre.ts): the learner's office and
// cafe, the supermarket, the houses, the perimeter fence, the dual carriageway's central barrier,
// grey kerb lines, hedges and trees. Existing props only; every number is a place.
import { circleLoop, lineSteps, seeded } from './tcgeo.ts';
import { BIG_ROUNDABOUTS, CENTRE_ROUND, MINI, RING_BOTTOM, RING_EAST, RING_TOP, RING_WEST,
  ROAD_M } from './tcroads.ts';
import type { Barrier, Lane, Point, Prop, Subtrack } from '../types.ts';

/** A building: its centre, size, roof and words. */
const block = (x: number, y: number, width: number, height: number, roof: string,
  label = ''): Prop =>
  ({ kind: 'block', x, y, w: width, h: height, roof, ...(label ? { label } : {}) });
/** A house: a small block with a ridge. */
const house = (x: number, y: number): Prop =>
  ({ kind: 'block', x, y, w: 9, h: 8, roof: '#8a4b3a', house: true });

// the house rows: the loop's two inner rows (x), their y, Elm Road's two sides, the stub's pair
const LOOP_HOUSE_Y_M = [-166, -152, -138, -124, -110, -96, -82];
const ELM_HOUSE_Y_M = [26, 42, 58, 106, 122, 138, 154];

/** The buildings: the office with its cafe, the supermarket, the houses. */
export function buildingProps(): Prop[] {
  return [
    block(-150, -139, 48, 24, '#7b5a3c', "LEARNER'S OFFICE"),
    block(-120, -137, 16, 14, '#a8693a', 'CAFE'),
    block(146, -141, 60, 26, '#4a6fa5', 'SUPERMARKET'),
    ...LOOP_HOUSE_Y_M.flatMap((y) => [house(-268, y), house(-244, y)]),
    ...[-136, -104].map((y) => house(-221, y)), house(-222, -170),
    ...ELM_HOUSE_Y_M.flatMap((y) => [house(-270, y), house(-240, y)]),
  ];
}

// m: the fence's half sizes (inside the floor's edge), and the fence's own colour is the kind's
const FENCE_HALF_X_M = 292, FENCE_HALF_Y_M = 217;
// the dual carriageway's central barrier: x, and the y it runs between (short of the roundabouts)
const MEDIAN_X_M = 252, MEDIAN_Y_M = 148, MEDIAN_EDGE_M = 4.1;
// the kerb lines' colour (a pale pavement grey, not a race kerb) and the island's edge inset
const KERB_COLOUR = '#c4c7cc', ISLAND_INSET_M = ROAD_M / 2 + 0.3;

/**
 * The solid barriers (the perimeter fence, the median's jersey barrier) and the grey kerb lines
 * round the islands, the car parks and the median.
 * @returns the barriers
 */
export function dressBarriers(): Barrier[] {
  const fence: Point[] = [[-FENCE_HALF_X_M, -FENCE_HALF_Y_M], [FENCE_HALF_X_M, -FENCE_HALF_Y_M],
    [FENCE_HALF_X_M, FENCE_HALF_Y_M], [-FENCE_HALF_X_M, FENCE_HALF_Y_M],
    [-FENCE_HALF_X_M, -FENCE_HALF_Y_M]];
  const kerb = (pts: Point[]): Barrier => ({ kind: 'line', pts, col: KERB_COLOUR });
  const rect = (left: number, top: number, right: number, bottom: number): Barrier =>
    kerb([[left, top], [right, top], [right, bottom], [left, bottom], [left, top]]);
  const islands = BIG_ROUNDABOUTS.map((round) =>
    kerb(circleLoop(round.at, round.radiusM - ISLAND_INSET_M, 15)));
  return [
    { kind: 'fence', pts: fence },
    { kind: 'jersey', pts: [[MEDIAN_X_M, -MEDIAN_Y_M], [MEDIAN_X_M, MEDIAN_Y_M]] },
    kerb([[MEDIAN_X_M - MEDIAN_EDGE_M, -MEDIAN_Y_M], [MEDIAN_X_M - MEDIAN_EDGE_M, MEDIAN_Y_M]]),
    kerb([[MEDIAN_X_M + MEDIAN_EDGE_M, -MEDIAN_Y_M], [MEDIAN_X_M + MEDIAN_EDGE_M, MEDIAN_Y_M]]),
    kerb(circleLoop(MINI.at, 1.8, 30)),
    ...islands,
    rect(-190, -122, -100, -78), rect(-146, -72, -72, -29), rect(28, -148, 86, -104),
    rect(104, -122, 184, -60),
  ];
}

// hedge lines, each from a point to a point (m); a bush every HEDGE_GAP_M along it
const HEDGES: [Point, Point][] = [
  [[-190, -75], [-156, -75]], [[-154, 40], [-154, 150]], [[-46, 40], [-46, 150]],
  [[24, 154], [192, 154]], [[28, 150], [28, 86]], [[-286, 20], [-286, 170]],
  [[-286, -184], [-286, -68]], [[-226, 26], [-226, 100]], [[100, -62], [190, -62]],
  [[188, -150], [188, -128]],
];
const HEDGE_GAP_M = 3.5;

/** The bush spots of the hedges (a bush plan's beds). */
export function hedgeBeds(): Point[] {
  return HEDGES.flatMap(([from, end]) => lineSteps(from, end, HEDGE_GAP_M));
}

// m: how far a tree keeps off a road's edge, and its spacing round the perimeter
const TREE_CLEAR_M = 9, BELT_GAP_M = 15, BELT_INSET_M = 8;
/** Whether a point is at least a distance from every road. */
function farFromRoads(x: number, y: number, padM: number, roads: Point[][]): boolean {
  return roads.every((pts) => pts.every(([pointX, pointY], i) => {
    if (Math.hypot(pointX - x, pointY - y) > padM + 40) return true;
    const next = pts[i + 1];
    if (!next) return Math.hypot(pointX - x, pointY - y) > padM;
    const dx = next[0] - pointX, dy = next[1] - pointY, span = dx * dx + dy * dy || 1e-6;
    const along = Math.max(0, Math.min(1, ((x - pointX) * dx + (y - pointY) * dy) / span));
    return Math.hypot(pointX + dx * along - x, pointY + dy * along - y) > padM;
  }));
}

/**
 * The trees: a belt just inside the fence, one in the middle of each big roundabout's island, and
 * a few round the car parks and the pan; none within reach of a road.
 * @param lanes the lanes
 * @param ring the ring's subtrack
 * @returns the trees
 */
export function treeProps(lanes: Lane[], ring: Subtrack): Prop[] {
  const roads: Point[][] = [...lanes.map((lane) => lane.pts),
    ring.pts.map((point): Point => [point.x, point.y])];
  const islandRounds = [RING_TOP, RING_BOTTOM, CENTRE_ROUND, RING_EAST, RING_WEST];
  const spots: Point[] = islandRounds.map((round) => round.at);
  const sides: [Point, Point][] = [
    [[-FENCE_HALF_X_M + BELT_INSET_M, -FENCE_HALF_Y_M + BELT_INSET_M],
      [FENCE_HALF_X_M - BELT_INSET_M, -FENCE_HALF_Y_M + BELT_INSET_M]],
    [[FENCE_HALF_X_M - BELT_INSET_M, FENCE_HALF_Y_M - BELT_INSET_M],
      [-FENCE_HALF_X_M + BELT_INSET_M, FENCE_HALF_Y_M - BELT_INSET_M]],
    [[-FENCE_HALF_X_M + BELT_INSET_M, FENCE_HALF_Y_M - BELT_INSET_M],
      [-FENCE_HALF_X_M + BELT_INSET_M, -FENCE_HALF_Y_M + BELT_INSET_M]],
    [[FENCE_HALF_X_M - BELT_INSET_M, -FENCE_HALF_Y_M + BELT_INSET_M],
      [FENCE_HALF_X_M - BELT_INSET_M, FENCE_HALF_Y_M - BELT_INSET_M]],
  ];
  for (const [from, end] of sides) spots.push(...lineSteps(from, end, BELT_GAP_M));
  spots.push([-188, -64], [-188, -28], [-50, 40], [-50, 150], [24, 40], [196, 100], [100, -150],
    [96, -60], [-196, 60], [-196, 150], [-170, 100], [210, 120], [225, -190], [225, 190]);
  const out: Prop[] = [];
  spots.forEach(([x, y], index) => {
    const treeX = x + (seeded(index * 2.1) - 0.5) * 5;
    const treeY = y + (seeded(index * 4.7) - 0.5) * 5;
    const island = index < 5;
    if (!island && !farFromRoads(treeX, treeY, TREE_CLEAR_M, roads)) return;
    out.push({ kind: 'tree', x: island ? x : treeX, y: island ? y : treeY,
      s: 6 + seeded(index * 6.3) * 3, seed: index + 11 });
  });
  return out;
}
