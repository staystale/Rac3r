// missions/lessonlay2.ts - WHERE THE LESSONS AS A TRAINING COURSE LAY THEIR THINGS (?clearlessons):
// data
// only, m on the Test Centre (y down, heading 0 east, a quarter turn clockwise on screen is south).
// Lesson 1's second set of cones, lesson 2's lane and box (run down the screen), lesson 3's limit
// ring and lesson 4's lap of the south-east block, with the road's centre line for its area.
import type { ConeSpot } from './ardscones.ts';
import type { Point } from '../world/types.ts';

/** @returns the points of an arc about a centre, every 10 degrees */
export const arc = (centreX: number, centreY: number, radius: number, fromDeg: number,
  toDeg: number): Point[] => {
  const out: Point[] = [], steps = Math.ceil(Math.abs(toDeg - fromDeg) / 10);
  for (let i = 0; i <= steps; i++) {
    const angle = (fromDeg + (toDeg - fromDeg) * i / steps) * Math.PI / 180;
    out.push([centreX + radius * Math.cos(angle), centreY + radius * Math.sin(angle)]);
  }
  return out;
};

/**
 * Lesson 1, THE WEAVE: after the cluster in the middle (y 88) two groups of three cones, one each
 * side
 * of the middle with a gap between (measured, tools/scratch/n67-weave.mjs: the car is back on the
 * middle
 * 18 m after the cluster with a miss of 0.4 m, 1.0 m after a dab of brake; the gap's half width is
 * that
 * miss, the car's half width and a cone's foot, with spare), then the path's end.
 */
export const WEAVE_LAY = { groupY: 108, halfGapM: 2.2, groupR: 0.7, endY: 118 };

/** @returns the two groups' cones (three each, one each side of the gap) round x */
export function weaveGroups(middleX: number): ConeSpot[] {
  const { groupY, halfGapM, groupR } = WEAVE_LAY, out: ConeSpot[] = [];
  for (const side of [-1, 1]) {
    const centre = middleX + side * (halfGapM + groupR);
    out.push({ x: centre, y: groupY - groupR },
      { x: centre - groupR * 0.87, y: groupY + groupR / 2 },
      { x: centre + groupR * 0.87, y: groupY + groupR / 2 });
  }
  return out;
}

/**
 * Lesson 2, the lane and the box, run down the screen (south): a coned lane 12 m wide, as long as
 * the tarmac allows (y 83 to 150), so there is a run up to the handbrake's speed, then a box 38 m wide.
 * The pull is just past its gate. The turn's footprint (tools/scratch/n67-box.mjs): at 20 to 25 mph
 * 16 to 23 m on from the pull and 14 to 17 m to the side the turn leans to.
 */
export const LANE_LAY = { x: 150, startY: 86, gateY: 110, laneHalfM: 6, boxHalfM: 19,
  boxEndY: 146, pullY: 115, stepM: 3.5 };

/** @returns the cones of the lane and the box: the gate's two posts first, then the rest */
export function laneCones(): ConeSpot[] {
  const { x, startY, gateY, laneHalfM, boxHalfM, boxEndY, stepM } = LANE_LAY;
  const out: ConeSpot[] = [{ x: x - laneHalfM, y: gateY }, { x: x + laneHalfM, y: gateY }];
  for (let posY = startY + 2; posY < gateY - 1; posY += stepM) {
    out.push({ x: x - laneHalfM, y: posY }, { x: x + laneHalfM, y: posY });
  }
  for (let posY = gateY + stepM; posY <= boxEndY; posY += stepM) {
    out.push({ x: x - boxHalfM, y: posY }, { x: x + boxHalfM, y: posY });
  }
  for (let posX = x - boxHalfM + stepM; posX < x + boxHalfM - 1; posX += stepM) {
    out.push({ x: posX, y: boxEndY });
    if (Math.abs(posX - x) > laneHalfM + 1) out.push({ x: posX, y: gateY });
  }
  return out;
}

/**
 * Lesson 3's ring as a training course: ONE edge, the painted ring with the outer cones stood on it
 * (the
 * area ends there). The largest circle the apron holds (tarmac y 83 to 150, x to 190): middle (155,
 * 116),
 * radius 33. A good drift reaches 31 to 34 m from the middle (tools/scratch/n67-ring.mjs).
 */
export const RING2 = { x: 155, y: 116, rOut: 33, nOut: 24 };

/** The ring's limit, m: the painted line and the outer cones. */
export const RING_LIMIT_M = RING2.rOut;

/**
 * Lesson 4, ONE LAP of the south-east block, all left turns, in the left lane: the spine south, the
 * bottom roundabout's first exit (left), east along the ring's south side, the long rounded corner,
 * north up the east side, left into Park Street, west along it, left onto the spine, the stop box.
 * Cut from the real roads (tools/scratch/n67-route.mjs): the ring's centre line offset 1.9 m left.
 */
export const NIGHT2_ROUTE: Point[] = [
  [2, 66], [2, 100], [2, 146], ...arc(0, 165, 16, -83, -12), [26, 163.1], [60, 163.1],
  [100, 163.1], [150.5, 163.1], [161.7, 162.6], [174.6, 158.4], [185.5, 150.5], [193.4, 139.6],
  [197.6, 126.7], [198.1, 115.7], [198.1, 90], ...arc(190, 71.3, 8.1, 0, -90), [120, 63.3],
  [40, 63.3],
  ...arc(9.9, 71.3, 8, -90, -180), [1.9, 92], [1.9, 104],
];

/** The road's centre line for the same lap (the area: the road's width and a margin round it). */
export const NIGHT2_ROAD: Point[] = [
  [0, 66], [0, 146], ...arc(0, 165, 14, -90, -10), [28, 165], [100, 165], [150.5, 165],
  [162.7, 164.5], [176.6, 160.4], [187.5, 152.5], [195.4, 141.6], [199.6, 128.7], [200, 62],
  [199, 62], [100, 62], [0, 62], [0, 104],
];

/** Where the lap starts on the spine (the car is put there, heading south), m. */
export const NIGHT2_START_Y = 66;

/** The stop box at the end of the lap on the spine (middle, heading south), m. */
export const NIGHT2_BOX = { x: 2, y: 92, len: 8, wid: 4 };

/** Half the road's width, m, and the margin kept past its edge (a wheel on the grass is forgiven).
 * */
export const ROAD_HALF_M = 4, ROAD_MARGIN_M = 1.5;

/** Where each left turn of the lap begins, and the idea that calls it ahead (?clearlessons). */
export const NIGHT2_TURNS: { at: [number, number]; idea: string }[] = [
  { at: [2, 146], idea: 'lesLapRound' }, { at: [150.5, 163.1], idea: 'lesLapLong' },
  { at: [198.1, 71.3], idea: 'lesLapPark' }, { at: [9.9, 63.3], idea: 'lesLapSpine' },
];
