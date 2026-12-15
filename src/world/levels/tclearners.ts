// world/levels/tclearners.ts - THE TEST CENTRE'S LEARNER TRAFFIC (Level.learners): two loops of
// slow cars, as data. LOOP A is the outer ring, clockwise (the left lane, 2 m left of the road's
// middle); its cars park in the bays. LOOP B is the spine loop: the ring's top straight east and
// down the east side to the bottom roundabout, three-quarters round it, up the spine through the
// centre roundabout, and round the top roundabout from the south to join the ring where it left -
// so loop A's cars give way to loop B's at the top roundabout.
import { arcPoints, hermiteCurve, lineSteps } from './tcgeo.ts';
import { RING_BOTTOM, RING_TOP, CENTRE_ROUND, ringPoints } from './tcroads.ts';
import type { Roundabout } from './tcroads.ts';
import type { Learners } from '../learners.ts';
import type { Point } from '../types.ts';

// m left of a road's middle the cars keep; m between the loops' points
const LANE_LEFT_M = 2, STEP_M = 1.5;
// the cars: bay-sized hatchbacks; the share with plates; the pace, m/s (about 27-32 km/h)
const CAR_IDS = ['hatch-fwd', 'kiya-pickanto', 'mini-fwd'];
const PLATE_SHARE = 0.8, PACE_MPS: [number, number] = [7.5, 9];
// how many cars start on each loop
const RING_CARS = 5, SPINE_CARS = 3;
// m: a spine's ends are met by a flare of this length (from the road to the circle)
const SPINE_END_M = 20;

/** The point on a roundabout's circle at an angle (degrees, the screen's: clockwise grows). */
const onCircle = (round: Roundabout, deg: number): Point =>
  arcPoints(round.at, round.radiusM, deg, deg, 1)[0];

/** The unit direction clockwise (on the screen) round a circle at an angle. */
const clockwiseAt = (deg: number): Point => [-Math.sin((deg * Math.PI) / 180),
  Math.cos((deg * Math.PI) / 180)];

/** The index of the point nearest a place. */
function nearestOf(pts: Point[], place: Point): number {
  let best = 0, bestDist = Infinity;
  pts.forEach((point, i) => {
    const dist = Math.hypot(point[0] - place[0], point[1] - place[1]);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  return best;
}

/** Resamples a closed polyline to a point about every STEP_M. */
function evenly(pts: Point[]): Point[] {
  const out: Point[] = [pts[0]], count = pts.length;
  let since = 0;
  for (let i = 1; i <= count; i++) {
    const from = pts[i - 1], end = pts[i % count];
    since += Math.hypot(end[0] - from[0], end[1] - from[1]);
    if (since >= STEP_M && i < count) {
      out.push(end);
      since = 0;
    }
  }
  return out;
}

/** A closed loop moved LANE_LEFT_M to the left of its way (the way it is driven). */
function leftLane(pts: Point[]): Point[] {
  const count = pts.length;
  return pts.map((point, i) => {
    const before = pts[(i + count - 2) % count], after = pts[(i + 2) % count];
    const dx = after[0] - before[0], dy = after[1] - before[1], size = Math.hypot(dx, dy) || 1;
    return [point[0] + (dy / size) * LANE_LEFT_M, point[1] - (dx / size) * LANE_LEFT_M] as Point;
  });
}

/** Loop B's middle line (see the header). */
function spineLoop(ring: Point[]): Point[] {
  const first = nearestOf(ring, onCircle(RING_TOP, 250));
  const last = nearestOf(ring, onCircle(RING_BOTTOM, 70));
  const bottom = RING_BOTTOM, centre = CENTRE_ROUND, top = RING_TOP;
  const spineEnd = (round: Roundabout, sign: number): Point =>
    [round.at[0], round.at[1] + sign * (round.radiusM + SPINE_END_M)];
  const south = (round: Roundabout): Point => spineEnd(round, 1);
  const north = (round: Roundabout): Point => spineEnd(round, -1);
  const north0: Point = [0, -1];
  return [
    ...ring.slice(first, last),
    ...arcPoints(bottom.at, bottom.radiusM, 70, 225, 4).slice(0, -1),
    ...hermiteCurve(onCircle(bottom, 225), clockwiseAt(225), north(bottom), north0, STEP_M, 1.2)
      .slice(0, -1),
    ...lineSteps(north(bottom), south(centre), STEP_M).slice(0, -1),
    ...hermiteCurve(south(centre), north0, onCircle(centre, 115), clockwiseAt(115), STEP_M, 1.2)
      .slice(0, -1),
    ...arcPoints(centre.at, centre.radiusM, 115, 225, 4).slice(0, -1),
    ...hermiteCurve(onCircle(centre, 225), clockwiseAt(225), north(centre), north0, STEP_M, 1.2)
      .slice(0, -1),
    ...lineSteps(north(centre), south(top), STEP_M).slice(0, -1),
    ...hermiteCurve(south(top), north0, onCircle(top, 115), clockwiseAt(115), STEP_M, 1.2)
      .slice(0, -1),
    ...arcPoints(top.at, top.radiusM, 115, 245, 4).slice(0, -1),
  ];
}

/**
 * The Test Centre's learner traffic.
 * @returns the data
 */
export function testCentreLearners(): Learners {
  const ring = ringPoints();
  return {
    loops: [
      { pts: leftLane(ring), cars: RING_CARS, parks: true },
      { pts: leftLane(evenly(spineLoop(ring))), cars: SPINE_CARS, parks: false },
    ],
    carIds: CAR_IDS, plateShare: PLATE_SHARE, paceMps: PACE_MPS,
  };
}
