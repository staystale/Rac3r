// missions/lessonpath.ts - LESSON 1 AS A PATH (?lessonpath): 35 mph at the white line, the brake
// only once the front wheels are over it, then round the cone cluster either side and on to the
// end of the cone path without leaving it. PURE (the node check runs it on the car physics). The
// numbers are in NUM (advanced.ts), the places in PATH_LAY (lessonlay.ts).
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { MPS_PER_MPH, conesDown, failLesson, holdFor, say, slipOf, speedOf }
  from './lessoncore.ts';
import { PATH_LAY, WEAVE_CONES, pathHalfAt } from './lessonlay.ts';
import { WEAVE_LAY } from './lessonlay2.ts';

// s of braking before the line that is too early; m before the line the foot is asked for; s
// standing before the nudge on
const EARLY_HOLD_S = 0.3, FOOT_M = 22, IDLE_S = 3;
// m from the cluster the brake is asked to be eased off (the front wheels locked cannot steer)
const EASE_M = 16;
// rad of slip on the water that is the back stepping out, and for how long, s
const WATER_SLIP_RAD = 0.3, WATER_SLIP_S = 0.2;
// m past the cluster's middle where it counts as passed (the instructor's box may come back)
const CLUSTER_PAST_M = 3;
// the cones: the cluster's three first, then the path's
const CLUSTER = WEAVE_CONES;

/** @returns the y of the car's front axle (the line is judged by it) */
const frontY = (sample: LessonSample): number =>
  sample.y + Math.sin(sample.heading) * (sample.frontM ?? sample.carLenM / 2);

/** Before the line: the foot down, and no brake until the front wheels are over it. */
function runUp(state: LessonState, sample: LessonSample, speed: number): void {
  const isEarly = sample.brake >= NUM.BRAKE_PEDAL && speed > NUM.L1_EARLY_MPS;
  if (isEarly) say(state, 'lesSkidEarly', true, 4);
  if (holdFor(state, 'early', isEarly, sample.dt) >= EARLY_HOLD_S) failLesson(state, 'early');
  const toLine = PATH_LAY.lineY - frontY(sample);
  if (toLine < FOOT_M && speed < NUM.L1_LINE_MPS && sample.throttle < 0.9) {
    say(state, 'lesPathFoot', false, 1);
  }
  if (frontY(sample) < PATH_LAY.lineY || sample.vy <= 0) return;
  state.mem.lineMps = speed;
  if (speed < NUM.L1_LINE_MPS) {
    failLesson(state, 'slow', null, Math.floor(speed / MPS_PER_MPH) + ' MPH');
    return;
  }
  state.mem.crossed = 1;
  // (?praise: the 35 is praised in the same breath as the next thing to do)
  say(state, FIX.praise ? 'lesPathBrakeP' : 'lesPathBrake', true);
}

/** The words on the water: COUNTER STEER when the back steps out, the brake asked to be eased. */
function waterWords(state: LessonState, sample: LessonSample, speed: number): void {
  const isSlip = slipOf(sample) > WATER_SLIP_RAD && speed > NUM.SKID_MIN_MPS;
  if (holdFor(state, 'watersl', isSlip, sample.dt) >= WATER_SLIP_S) {
    say(state, 'lesCounterSkid', true, 6);
  }
  // (the brake held with the wheels locked while the cones are near: it cannot steer)
  if (sample.frontLocked && sample.brake > 0.1 && Math.abs(PATH_LAY.clusterY - sample.y) < EASE_M
    && sample.y < PATH_LAY.clusterY) say(state, 'lesPathEase', false, 3);
}

/** After the line: round the cluster, inside the path, to its end. */
function throughPath(state: LessonState, sample: LessonSample, speed: number): void {
  // (?testprogress: the brake after the line, for the progress box)
  if (sample.brake >= NUM.BRAKE_PEDAL) state.mem.braked = 1;
  const { x, clusterY, endY } = PATH_LAY, side = Math.abs(sample.x - x);
  if (sample.knocked.slice(0, CLUSTER).some(Boolean)) failLesson(state, 'cone');
  // (?clearlessons: any cone fails, the area rule keeps the car in; else a path cone down, or the
  // car's middle past the row of them)
  if (FIX.clearlessons) {
    if (conesDown(sample, CLUSTER) > 0) failLesson(state, 'cone');
  } else if (conesDown(sample, CLUSTER) > 0 || side > pathHalfAt(sample.y)) {
    failLesson(state, 'path');
  }
  waterWords(state, sample, speed);
  if (holdFor(state, 'idle', speed < NUM.STILL_MPS && sample.y < endY, sample.dt) > IDLE_S) {
    say(state, 'lesPathGo', false, 6);
  }
  // (?clearlessons: past the cluster the way back in through the gap is said)
  if (FIX.clearlessons && sample.y > clusterY + CLUSTER_PAST_M) say(state, 'lesWeaveBack', true);
  const lastY = FIX.clearlessons ? WEAVE_LAY.groupY : clusterY;
  if (sample.y > lastY + CLUSTER_PAST_M) state.mem.passedCluster = 1;
  if (sample.y >= endY) state.done = true;
}

/** @returns whether the instructor's box is away: over the line until the cluster is passed */
export const isBoxAway = (state: LessonState): boolean => state.id === 'adv1'
  && state.mem.crossed === 1 && state.mem.passedCluster !== 1;

/**
 * One step of lesson 1 as a path.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepPathTwo(state: LessonState, sample: LessonSample): void {
  const speed = speedOf(sample);
  if (state.mem.crossed !== 1) runUp(state, sample, speed);
  else throughPath(state, sample, speed);
}

/** @returns the sheet's lines for lesson 1 as a path */
export function pathTwoLines(state: LessonState): LessonLine[] {
  const { mem, fail } = state, lineMps = mem.lineMps;
  const speed = lineMps === undefined ? '-' : Math.floor(lineMps / MPS_PER_MPH) + ' MPH';
  const brakedEarly = fail?.key === 'early';
  return [{ label: 'SPEED AT THE LINE', ok: mem.crossed === 1,
    value: speed + ' (' + Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH) + ' NEEDED)' },
  { label: 'BRAKE AFTER THE LINE', ok: !brakedEarly && mem.crossed === 1,
    value: brakedEarly ? 'TOO EARLY' : mem.crossed === 1 ? 'OK' : 'NOT YET' },
  { label: 'ROUND THE CONES', ok: state.done,
    value: fail?.key === 'cone' ? 'HIT' : state.done ? 'CLEAR' : 'NOT YET' },
  { label: 'STAY IN THE PATH', ok: state.done,
    value: fail?.key === 'path' ? 'LEFT IT' : state.done ? 'DONE' : 'NOT YET' }];
}
