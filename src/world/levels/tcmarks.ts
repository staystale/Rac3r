// world/levels/tcmarks.ts - THE TEST CENTRE'S ROAD MARKINGS (testcentre.ts), to the UK way: the
// arms and the ring's centre dashes, hazard lines and double dashed give-way lines (tcarms.ts), a
// stop or give-way line across the approaching lane of every T-junction, the zebra with its
// zigzags, a white painted disc for the mini roundabout, edge lines on the dual carriageway only,
// the ring's start line. Plain white paint, no chequered flag. Where a road ends at a junction its
// marks end there.
import { circleLoop, dashesAlong } from './tcgeo.ts';
import { armMarks, giveWayAcross, markLine, ringMarks } from './tcarms.ts';
import { approachPaint, entryPaint, giveWayTriangle, ISLAND_LEN_M, ISLAND_START_M }
  from './tcukpaint.ts';
import { FIX } from '../../core/fixes.ts';
import type { Entry, Marks } from './tcarms.ts';
import { CENTRE_ROUND, MINI, RING_BOTTOM, RING_EAST, RING_TOP, RING_WEST } from './tcroads.ts';
import type { Cone, Paint, Point, Subtrack } from '../types.ts';

// the paint's widths, m
const CENTRE_LINE_M = 0.16, STOP_LINE_M = 0.4, EDGE_LINE_M = 0.16;

// m: the splitter island's reach from a roundabout entry's line, with a gap, when there is one
// (?tcexaminer): the centre line starts beyond it
// m: the ring's give-way triangle is this far left of the road's middle
const RING_TRIANGLE_OFF_M = 2;
const ISLAND_M = FIX.tcexaminer ? ISLAND_START_M + ISLAND_LEN_M + 1 : 0;

// the roads that run between roundabouts: one end, the other, the width of one lane, m
type Arm = [Parameters<typeof armMarks>[0], Parameters<typeof armMarks>[1], number, number?];
const ARM_ROADS: Arm[] = [
  [RING_TOP, CENTRE_ROUND, 4], [CENTRE_ROUND, RING_BOTTOM, 4], [RING_WEST, CENTRE_ROUND, 4],
  [CENTRE_ROUND, RING_EAST, 4], [RING_WEST, MINI, 3.5], [MINI, [-255, 165], 3.2, 10.8],
  [MINI, [-255, -62], 3], [[8, 62], [194, 62], 3.3],
];
// (?tclayout4: the feeder from the west roundabout to the crossroads; Elm Road and Oak Close each
// way from the crossroads, their centre dashes starting clear of it)
const ARM_ROADS_4: Arm[] = [
  [RING_TOP, CENTRE_ROUND, 4], [CENTRE_ROUND, RING_BOTTOM, 4], [RING_WEST, CENTRE_ROUND, 4],
  [CENTRE_ROUND, RING_EAST, 4], [RING_WEST, [-250, 0], 3.5], [[-255, 12], [-255, 165], 3.2, 10.8],
  [[-255, -9], [-255, -62], 3], [[8, 62], [194, 62], 3.3],
];

/** A line a driver stops or gives way at where a minor road meets a major one. */
interface JunctionLine { at: Point; headingRad: number; laneM: number; stop: boolean }
const HALF = Math.PI;
const JUNCTION_LINES: JunctionLine[] = [
  { at: [-100, -156], headingRad: -HALF / 2, laneM: 3, stop: true },
  { at: [-150, -8], headingRad: HALF / 2, laneM: 3, stop: true },
  { at: [-100, 8], headingRad: -HALF / 2, laneM: 3, stop: false },
  { at: [8, -133.5], headingRad: HALF, laneM: 3, stop: true },
  { at: [194, -90.55], headingRad: 0, laneM: 3, stop: true },
  { at: [8, 62], headingRad: HALF, laneM: 3.3, stop: true },
  { at: [192, 62], headingRad: 0, laneM: 3.3, stop: true },
  { at: [84, 70], headingRad: -HALF / 2, laneM: 3, stop: false },
  { at: [-255, -57], headingRad: -HALF / 2, laneM: 3, stop: false },
  { at: [-225, -120], headingRad: HALF, laneM: 3, stop: false },
];
// (?tclayout4) the west crossroads' two give-way approaches: the feeder (from the east, going west)
// and the west road (from the west, going east); Oak Close and Elm Road are the main road
const CROSSROADS_LINES: JunctionLine[] = [
  { at: [-247, 0], headingRad: HALF, laneM: 3.5, stop: false },
  { at: [-263, 0], headingRad: 0, laneM: 3, stop: false },
];

/** @returns the junctions' lines (with the west crossroads' own when ?tclayout4) */
const junctionLines = (): JunctionLine[] =>
  (FIX.tclayout4 ? [...JUNCTION_LINES, ...CROSSROADS_LINES] : JUNCTION_LINES);

/** The marks of the T-junctions: a solid line across the approach lane, or a give-way pair. */
function junctionMarks(): Paint[] {
  return junctionLines().flatMap((one) => {
    if (!one.stop) return giveWayAcross(one.at, one.headingRad, one.laneM);
    const leftX = Math.sin(one.headingRad), leftY = -Math.cos(one.headingRad);
    return [markLine([one.at, [one.at[0] + leftX * one.laneM, one.at[1] + leftY * one.laneM]],
      STOP_LINE_M)];
  });
}

// the zebra crossing on the cross road's west leg: its middle, the stripes across the 8 m road
const ZEBRA_X_M = -60, ZEBRA_STRIPE_M = 0.55, ZEBRA_LONG_M = 3.2;
// the zigzag's start, end and half amplitude, m
const ZEBRA_DASH_M = 0.6, ZEBRA_GAP_M = 0.3, ZEBRA_LINE_M = 0.2;
const ZIGZAG_FROM_M = 14, ZIGZAG_TO_M = 3.2, ZIGZAG_SPREAD_M = 0.35, ZIGZAG_STEP_M = 1.6;

/** The zebra: eight stripes, a stop line each way and a zigzag each side of the road. */
function zebra(): Paint[] {
  const out: Paint[] = [];
  for (let i = 0; i < 8; i++) {
    const stripeY = -3.5 + i;
    out.push(markLine([[ZEBRA_X_M - ZEBRA_LONG_M / 2, stripeY],
      [ZEBRA_X_M + ZEBRA_LONG_M / 2, stripeY]], ZEBRA_STRIPE_M));
  }
  if (FIX.tclayout4) {
    // (the UK's zebra: a single broken give-way line across each approach, not a stop line)
    for (const [lineX, from, end] of [[-5.2, -4, 0], [5.2, 0, 4]]) {
      for (const dash of dashesAlong([[ZEBRA_X_M + lineX, from], [ZEBRA_X_M + lineX, end]],
        ZEBRA_DASH_M, ZEBRA_GAP_M)) out.push(markLine(dash, ZEBRA_LINE_M));
    }
  } else {
    out.push(markLine([[ZEBRA_X_M - 5.2, -4], [ZEBRA_X_M - 5.2, 0]], STOP_LINE_M));
    out.push(markLine([[ZEBRA_X_M + 5.2, 0], [ZEBRA_X_M + 5.2, 4]], STOP_LINE_M));
  }
  for (const sideY of [-3.2, 3.2]) {
    for (const way of [-1, 1]) {
      const pts: Point[] = [];
      for (let reach = ZIGZAG_TO_M, flip = 1; reach <= ZIGZAG_FROM_M; reach += ZIGZAG_STEP_M) {
        pts.push([ZEBRA_X_M + way * reach, sideY + flip * ZIGZAG_SPREAD_M]);
        flip = -flip;
      }
      out.push(markLine(pts, CENTRE_LINE_M));
    }
  }
  return out;
}

// the dual carriageway's edge lines (x of each, and the y they run between); the carriageway's
// west edge, where the slip roads join, has none
const DUAL_EDGES_X_M = [247.75, 256.25, 263.75], DUAL_EDGE_Y_M = 148;
// the mini roundabout's white disc: a circle drawn as a stroke this wide covers its middle
const MINI_DISC_RADIUS_M = 2.2;

/** The ring's start line, its middle on the road's: the lap counts there. */
export const RING_LINE = { x: -68, y: -165 };

/**
 * Every road marking of the level, and the roundabout entries they give way at.
 * @param ring the ring's subtrack
 * @returns the paint and the entries (for the GIVE WAY boards), and, with ?tcexaminer, the
 * keep-left bollards on the splitter islands
 */
export function roadMarkings(ring: Subtrack): Marks & { cones: Cone[] } {
  const paint: Paint[] = [markLine([[RING_LINE.x, RING_LINE.y - 4.2],
    [RING_LINE.x, RING_LINE.y + 4.2]], STOP_LINE_M)];
  const entries: Entry[] = [];
  const parts = [ringMarks(ring, ring.width / 2),
    ...(FIX.tclayout4 ? ARM_ROADS_4 : ARM_ROADS).map(([from, end, laneM, roadM]) =>
      armMarks(from, end, laneM, roadM, ISLAND_M))];
  for (const part of parts) {
    paint.push(...part.paint);
    entries.push(...part.entries);
  }
  paint.push(...junctionMarks(), ...zebra());
  if (!FIX.tclayout4) {
    paint.push(markLine(circleLoop(MINI.at, MINI_DISC_RADIUS_M / 2, 15), MINI_DISC_RADIUS_M));
  }
  for (const edgeX of DUAL_EDGES_X_M) {
    paint.push(markLine([[edgeX, -DUAL_EDGE_Y_M], [edgeX, DUAL_EDGE_Y_M]], EDGE_LINE_M));
  }
  // (?tcexaminer: UK arrows, triangles and the splitter islands)
  const ukMarks = FIX.tcexaminer ? entryPaint(parts.slice(1).flatMap((part) => part.entries)
    .filter((entry) => entry.centre !== MINI.at)) : { paint: [], cones: [] };
  if (FIX.tcexaminer) paint.push(...approachPaint(junctionLines()), ...ukMarks.paint);
  // (?tclayout4: the ring's own roundabout entries get their give-way triangle too)
  if (FIX.tcexaminer && FIX.tclayout4) {
    for (const entry of parts[0].entries) {
      const comes = Math.atan2(entry.centre[1] - entry.at[1], entry.centre[0] - entry.at[0]);
      paint.push(giveWayTriangle(entry.at, comes, RING_TRIANGLE_OFF_M));
    }
  }
  return { paint, entries, cones: ukMarks.cones };
}
