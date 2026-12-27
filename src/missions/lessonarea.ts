// missions/lessonarea.ts - THE AREA OF EACH LESSON (?clearlessons): one rule for all four, each
// lesson's
// area given as data: leaving it ends the lesson at once ("LEFT THE AREA", the fail sheet with
// RETRY).
// Measured from the car's middle with a margin, so a wheel over the line is forgiven. PURE.
import type { LessonId, LessonSample, LessonState } from './advanced.ts';
import { failLesson } from './lessoncore.ts';
import { PATH_LAY, RING_LAY, pathHalfAt } from './lessonlay.ts';
import { LANE_LAY, NIGHT2_ROAD, RING_LIMIT_M, ROAD_HALF_M, ROAD_MARGIN_M } from './lessonlay2.ts';

// m past the line of an area that the car's middle may go: half the car's width and a little (a
// wheel over the line is forgiven, the whole car is not)
export const AREA_MARGIN_M = 1;

/** @returns the distance from a point to a polyline, m */
export function distanceToLine(pointX: number, pointY: number, line: number[][]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [fromX, fromY] = line[i - 1], [toX, toY] = line[i], dx = toX - fromX, dy = toY - fromY;
    const len2 = dx * dx + dy * dy || 1;
    const share = Math.max(0, Math.min(1, ((pointX - fromX) * dx + (pointY - fromY) * dy) / len2));
    best = Math.min(best, Math.hypot(pointX - fromX - dx * share, pointY - fromY - dy * share));
  }
  return best;
}

/**
 * @param lessonId the lesson
 * @param posX the car's middle
 * @param posY the car's middle
 * @returns whether the car is inside the lesson's area (with the margin)
 */
export function isInArea(lessonId: LessonId, posX: number, posY: number): boolean {
  if (lessonId === 'adv1') {
    return Math.abs(posX - PATH_LAY.x) <= pathHalfAt(posY) + AREA_MARGIN_M;
  }
  if (lessonId === 'adv2') {
    const { x, startY, gateY, laneHalfM, boxHalfM, boxEndY } = LANE_LAY, side = Math.abs(posX - x);
    const inLane = posY >= startY - 4 && posY <= gateY && side <= laneHalfM + AREA_MARGIN_M;
    const inBox = posY >= gateY - AREA_MARGIN_M && posY <= boxEndY + AREA_MARGIN_M
      && side <= boxHalfM + AREA_MARGIN_M;
    return inLane || inBox;
  }
  if (lessonId === 'adv3') {
    return Math.hypot(posX - RING_LAY.x, posY - RING_LAY.y) <= RING_LIMIT_M + AREA_MARGIN_M;
  }
  return distanceToLine(posX, posY, NIGHT2_ROAD) <= ROAD_HALF_M + ROAD_MARGIN_M;
}

/**
 * The touch rule (?clearlessons): any touch of the car's body ends the lesson, however slow (the
 * game's own count of them, damage.ts dmgTouches; a cone is not one: it is knocked, not struck).
 * @param state the lesson (changed)
 * @param sample the car now
 */
export function stepTouch(state: LessonState, sample: LessonSample): void {
  if (sample.touches === undefined) return;
  state.mem.touch0 ??= sample.touches;
  if (sample.touches > state.mem.touch0) failLesson(state, 'contact');
}

/**
 * The one out-of-area rule: the car's middle outside the lesson's area ends it.
 * @param state the lesson (changed)
 * @param sample the car now
 */
export function stepArea(state: LessonState, sample: LessonSample): void {
  if (!isInArea(state.id, sample.x, sample.y)) failLesson(state, 'area');
}
