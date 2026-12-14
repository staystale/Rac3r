// world/levels/tcmarks.ts - THE TEST CENTRE'S ROAD MARKINGS (testcentre.ts): white centre dashes
// on the straights, give-way lines at every roundabout entry, stop lines at every T-junction, the
// zebra crossing with its zigzags, the ring's start line. All plain white paint on tarmac: a
// road, not a race track (no chequered flag).
import { dashesAlong } from './tcgeo.ts';
import type { Paint, Point } from '../types.ts';

// m: a centre dash and its gap (a UK road's long dash and long gap, shortened for the screen)
const CENTRE_DASH_M = 4, CENTRE_GAP_M = 8;
// m: a give-way dash across the road and its gap
const GIVE_DASH_M = 1.3, GIVE_GAP_M = 0.7;
// the paint's width, m, and tone
const CENTRE_LINE_M = 0.16, STOP_LINE_M = 0.4, MARK_TONE = 0.9;

/** One line of paint through points. */
const line = (pts: Point[], widthM: number): Paint =>
  ({ kind: 'line', x: 0, y: 0, pts, lw: widthM, tone: MARK_TONE });

/** The dashes of a centre line from one point to another. */
const centreDashes = (from: Point, end: Point): Paint[] =>
  dashesAlong([from, end], CENTRE_DASH_M, CENTRE_GAP_M).map((dash) => line(dash, CENTRE_LINE_M));

// the centre lines: each a start and an end, m (the ring's straights between its roundabouts,
// the spine and the cross road short of their roundabouts, Park Street, Elm Road)
const CENTRE_LINES: [Point, Point][] = [
  [[-150, -165], [-95, -165]], [[95, -165], [150, -165]],
  [[200, -118], [200, -92]], [[200, 92], [200, 118]],
  [[150, 165], [95, 165]], [[-95, 165], [-150, 165]],
  [[-200, 118], [-200, 92]], [[-200, -92], [-200, -118]],
  [[0, -141], [0, -26]], [[0, 26], [0, 141]],
  [[-178, 0], [-68, 0]], [[-52, 0], [-26, 0]], [[26, 0], [178, 0]],
  [[8, 62], [196, 62]], [[-255, 12], [-255, 165]],
];

/** A give-way line across an arm: a row of dashes across the road at a point. */
function giveWayAt(spot: Point, acrossRad: number, roadM: number): Paint[] {
  const half = roadM / 2, dx = Math.cos(acrossRad), dy = Math.sin(acrossRad);
  const across: Point[] = [[spot[0] - dx * half, spot[1] - dy * half],
    [spot[0] + dx * half, spot[1] + dy * half]];
  return dashesAlong(across, GIVE_DASH_M, GIVE_GAP_M).map((dash) => line(dash, STOP_LINE_M));
}

// the roundabout entries: the point on the arm, the road's width, and whether the arm runs
// north-south (the line then lies east-west)
export const ENTRIES: [Point, number, boolean][] = [
  [[0, -139], 8, true], [[0, 139], 8, true],
  [[0, -25], 8, true], [[0, 25], 8, true], [[-25, 0], 8, false], [[25, 0], 8, false],
  [[176, 0], 8, false], [[-176, 0], 8, false], [[-224, 0], 7, false],
  [[-255, -12], 6, true], [[-255, 12], 10.8, true], [[-243, 0], 7, false], [[-267, 0], 6, false],
];

// the stop lines at the T-junctions: a start and an end, m (across the minor road)
const STOP_LINES: [Point, Point][] = [
  [[-103, -156], [-97, -156]], [[-153, -8], [-147, -8]], [[-103, 8], [-97, 8]],
  [[8, -136.5], [8, -130.5]], [[194, -93.55], [194, -87.55]], [[8, 56.5], [8, 67.5]],
  [[192, 56.5], [192, 67.5]], [[81, 70], [87, 70]], [[-258, -57], [-252, -57]],
  [[-225, -123], [-225, -117]],
];

// the zebra crossing on the cross road's west leg: its middle, the stripes across the 8 m road
const ZEBRA_X_M = -60, ZEBRA_STRIPE_M = 0.55, ZEBRA_LONG_M = 3.2;
// the zigzag's start, end and half amplitude, m
const ZIGZAG_FROM_M = 14, ZIGZAG_TO_M = 3.2, ZIGZAG_SPREAD_M = 0.35, ZIGZAG_STEP_M = 1.6;

/** The zebra: eight stripes, a stop line each way and a zigzag each side of the road. */
function zebra(): Paint[] {
  const out: Paint[] = [];
  for (let i = 0; i < 8; i++) {
    const stripeY = -3.5 + i;
    out.push(line([[ZEBRA_X_M - ZEBRA_LONG_M / 2, stripeY], [ZEBRA_X_M + ZEBRA_LONG_M / 2,
      stripeY]], ZEBRA_STRIPE_M));
  }
  out.push(line([[ZEBRA_X_M - 5.2, -4], [ZEBRA_X_M - 5.2, 0]], STOP_LINE_M));
  out.push(line([[ZEBRA_X_M + 5.2, 0], [ZEBRA_X_M + 5.2, 4]], STOP_LINE_M));
  for (const sideY of [-3.2, 3.2]) {
    for (const way of [-1, 1]) {
      const pts: Point[] = [];
      for (let reach = ZIGZAG_TO_M, flip = 1; reach <= ZIGZAG_FROM_M; reach += ZIGZAG_STEP_M) {
        pts.push([ZEBRA_X_M + way * reach, sideY + flip * ZIGZAG_SPREAD_M]);
        flip = -flip;
      }
      out.push(line(pts, CENTRE_LINE_M));
    }
  }
  return out;
}

/**
 * Every road marking of the level.
 * @returns the paint
 */
export function roadPaint(): Paint[] {
  const out: Paint[] = [line([[-68, -169.2], [-68, -160.8]], STOP_LINE_M)];
  for (const [from, end] of CENTRE_LINES) out.push(...centreDashes(from, end));
  for (const [spot, roadM, northSouth] of ENTRIES) {
    out.push(...giveWayAt(spot, northSouth ? 0 : Math.PI / 2, roadM));
  }
  for (const [from, end] of STOP_LINES) out.push(line([from, end], STOP_LINE_M));
  out.push(...zebra());
  return out;
}
