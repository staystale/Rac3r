// missions/lessonlay.ts - WHERE THE REBUILT LESSONS LAY THEIR THINGS (?advlessons2): data only, m
// on the Test Centre (y down, heading 0 east, a quarter turn clockwise on screen is south). The
// skid
// lesson's run-up and stopping distance are measured (tools/scratch/n27-measure.mjs: the AE86 is at
// 40 mph after 56 m from rest on dry road, and stops from 40 mph in 44 m on the puddle).
import { FIX } from '../core/fixes.ts';
import type { ConeSpot } from './ardscones.ts';
import { RING2, arc, weaveGroups } from './lessonlay2.ts';
import type { Point } from '../world/types.ts';

/** The skid lesson: the road down, the white line, the cone, the barrier. */
export const SKID_LAY = {
  // the car starts at rest here, nose south, 54 m of dry road before the line
  x: -100, startY: 15, lineY: 58, coneY: 82, barrierY: 122, barrierXs: [-106, -103, -100, -97, -94],
  // the pan the slides are caught on (the barrier stands on it)
  panX: -100, panY: 95,
};

/**
 * The skid lesson as a path (?lessonpath): two rows of cones from the access road to the white
 * line (the road is 7 m wide), widening on the water to a path of half width wideM, a tight
 * cluster of three cones in the middle (centre clusterY, radius clusterR) and the path's end. The
 * room either side of the cluster is measured (tools/scratch/n61-dodge.mjs): the AE86 gets 2.8 to
 * 3.3 m to the side in the 30 m after the line when it steers at once and lifts, a little less
 * after a pause, nothing while the brake holds its front wheels.
 */
export const PATH_LAY = {
  x: -100, startY: 24, lineY: 58, roadM: 3.5, wideM: 5, wideToY: 82, clusterY: 88,
  clusterR: 0.7, endY: FIX.clearlessons ? 118 : 112, stepM: 3,
};

/** The cones of the weave: the cluster's three and the two groups' six, then the rows
 * (?clearlessons). */
export const WEAVE_CONES = FIX.clearlessons ? 9 : 3;

/** @returns half the path's width at this y, m */
export function pathHalfAt(posY: number): number {
  const { lineY, roadM, wideM, wideToY } = PATH_LAY;
  if (posY <= lineY) return roadM;
  return posY >= wideToY ? wideM : roadM + (wideM - roadM) * (posY - lineY) / (wideToY - lineY);
}

/** @returns the path's cones: the cluster first (three), then the two rows from the road's start */
export function pathCones(): ConeSpot[] {
  const { x, startY, clusterY, clusterR, endY, stepM } = PATH_LAY;
  const out: ConeSpot[] = [{ x, y: clusterY - clusterR },
    { x: x - clusterR * 0.87, y: clusterY + clusterR / 2 },
    { x: x + clusterR * 0.87, y: clusterY + clusterR / 2 }];
  if (FIX.clearlessons) out.push(...weaveGroups(x));
  for (let posY = startY; posY <= endY; posY += stepM) {
    const half = pathHalfAt(posY);
    out.push({ x: x - half, y: posY }, { x: x + half, y: posY });
  }
  return out;
}

/**
 * The handbrake lesson: the gate in the west wall of a coned box on the dry apron. The box is
 * big because the AE86's handbrake turn is: measured at 11 m/s, a half turn with the lock held and
 * the throttle on takes 20 to 25 m on and 20 to 30 m to the side (tools/scratch/_n27dbg.mjs).
 * It stands on the east part of the apron: the west part has the level's own cone rows (y 100
 * and y 124 to 131).
 */
export const BOX_LAY = {
  startX: 88, y: 120, gateX: 118, gateHalfM: 6, pullX: 130, backX: 172, halfM: 22,
  // (?lessonpath) the pull zone: this far either side of the pull line, m; the guide cones' rows
  zoneM: 5, guideFromX: 106, guideStepM: 3,
};

/** The drift lesson's ring (a wider ring than the first lesson's, with more cones). */
export const RING_LAY = FIX.clearlessons
  ? { x: RING2.x, y: RING2.y, rIn: 11, rOut: RING2.rOut, R: 19, nIn: 9, nOut: RING2.nOut }
  : { x: 165, y: 117, rIn: 11, rOut: 27, R: 19, nIn: 9, nOut: 16 };

/** The cones of the skid lesson: the one to steer round, then the barrier. */
export function skidCones(): ConeSpot[] {
  return [{ x: SKID_LAY.x, y: SKID_LAY.coneY },
    ...SKID_LAY.barrierXs.map((x) => ({ x, y: SKID_LAY.barrierY }))];
}

/** @returns the cones that guide the way in and out of the gate: a row each side (?lessonpath) */
export function boxGuideCones(): ConeSpot[] {
  const { gateX, gateHalfM, y, guideFromX, guideStepM } = BOX_LAY, out: ConeSpot[] = [];
  for (let x = guideFromX; x < gateX - guideStepM; x += guideStepM) {
    out.push({ x, y: y - gateHalfM }, { x, y: y + gateHalfM });
  }
  return out;
}

/** The cones of the handbrake box: the gate's two posts first, then the walls. */
export function boxCones(): ConeSpot[] {
  const { gateX, gateHalfM, backX, halfM, y } = BOX_LAY, out: ConeSpot[] = [
    { x: gateX, y: y - gateHalfM }, { x: gateX, y: y + gateHalfM }];
  for (let x = gateX + 6; x < backX; x += 6) {
    out.push({ x, y: y - halfM }, { x, y: y + halfM });
  }
  for (let across = -halfM; across <= halfM; across += 6) out.push({ x: backX, y: y + across });
  return out;
}

/** The cones of the drift ring: the island, then the fence. */
export function ringCones(): ConeSpot[] {
  const { x, y, rIn, rOut, nIn, nOut } = RING_LAY, out: ConeSpot[] = [];
  for (let i = 0; i < nIn; i++) {
    const turn = i / nIn * 2 * Math.PI;
    out.push({ x: x + rIn * Math.cos(turn), y: y + rIn * Math.sin(turn) });
  }
  for (let i = 0; i < nOut; i++) {
    const turn = i / nOut * 2 * Math.PI;
    out.push({ x: x + rOut * Math.cos(turn), y: y + rOut * Math.sin(turn) });
  }
  return out;
}

// ---- the night lap ----
// the lap in the left lane: the spine south, left along Park Street, left up the east side to the
// east roundabout (first exit), west along the cross road over the hill to the centre roundabout
// (first exit), south down the spine to the box. The roads are the driving test's (testcentre.ts).
/** The lap's line, in order (the left lane, m). */
export const NIGHT_ROUTE: Point[] = [
  [2, 22], [2, 48], [3.5, 56], [8, 59.6], [20, 60.2], [150, 60.2], [186, 60.2], [196, 58.5],
  [201, 50], [202.5, 30], [202, 20], ...arc(200, 0, 14, 90, 180).slice(1), [180, 2], [100, 2],
  [30, 2], ...arc(0, 0, 17, 0, 90).slice(1), [2, 24], [2, 46],
];

/** The stop box at the end of the lap (middle, heading south), m. */
export const NIGHT_BOX = { x: 2, y: 44, len: 8, wid: 4 };

/** The cones laid on the lap's straights (a staggered pair each: weave them). */
export const NIGHT_CONES: ConeSpot[] = [
  { x: 56, y: 58.6 }, { x: 70, y: 61.6 }, { x: 84, y: 58.6 },
  { x: 120, y: 3.2 }, { x: 106, y: 0.8 }, { x: 92, y: 3.2 },
];

/**
 * The calls of the lap, in order: the idea said, the route point (an index of NIGHT_ROUTE) it
 * speaks of, and the metres before that point it is said at (a call comes early enough to act on).
 */
export const NIGHT_CALLS: { idea: string; point: number; leadM: number }[] = [
  { idea: 'lesNightLeft1', point: 2, leadM: 40 },
  { idea: 'lesNightLeft2', point: 6, leadM: 60 },
  { idea: 'lesNightRound1', point: 10, leadM: 45 },
  { idea: 'lesNightAlong', point: 20, leadM: 0 },
  { idea: 'lesNightRound2', point: 22, leadM: 60 },
  { idea: 'lesNightBox', point: 32, leadM: 4 },
];

/**
 * The calls of the lap with ?lessonpath: one instruction each, where it is needed (the cones are on
 * the road from x 56 and from x 120 on the way back).
 */
export const NIGHT_CALLS_P: { idea: string; point: number; leadM: number }[] = [
  { idea: 'lesNightP1', point: 2, leadM: 40 }, { idea: 'lesNightP2', point: 5, leadM: 125 },
  { idea: 'lesNightP3', point: 6, leadM: 60 }, { idea: 'lesNightRound1', point: 10, leadM: 45 },
  { idea: 'lesNightAlong', point: 20, leadM: 0 }, { idea: 'lesNightP5', point: 21, leadM: 50 },
  { idea: 'lesNightRound2', point: 22, leadM: 60 }, { idea: 'lesNightP6', point: 32, leadM: 4 },
];

/** The route as points a metre or two apart (the reader finds where the car is on it). */
export function denseRoute(points: Point[], stepM: number): { pts: Point[]; along: number[] } {
  const pts: Point[] = [], along: number[] = [], total = routeDistances(points);
  for (let i = 0; i < points.length - 1; i++) {
    const [fromX, fromY] = points[i], [toX, toY] = points[i + 1], length = total[i + 1] - total[i];
    const parts = Math.max(1, Math.ceil(length / stepM));
    for (let part = 0; part < parts; part++) {
      pts.push([fromX + (toX - fromX) * part / parts, fromY + (toY - fromY) * part / parts]);
      along.push(total[i] + length * part / parts);
    }
  }
  pts.push(points[points.length - 1]);
  along.push(total[total.length - 1]);
  return { pts, along };
}

/** The route's cumulative distance at each point, m. */
export function routeDistances(points: Point[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) {
    out.push(out[i - 1] + Math.hypot(points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1]));
  }
  return out;
}
