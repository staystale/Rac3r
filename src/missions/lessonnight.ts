// missions/lessonnight.ts - LESSON 4, NIGHT AND WET (?advlessons2): a TIMED lap of the Test
// Centre's own roads in the dark and the rain: lights on, every turn called early, a few cones to
// weave, stop in a marked box at the end. PURE (the node check runs it on the car physics).
// Numbers: NUM; the route, the calls and the box: lessonlay.ts.
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { conesDown, failLesson, holdFor, say, speedOf } from './lessoncore.ts';
import { NIGHT_BOX, NIGHT_CALLS, NIGHT_ROUTE, denseRoute, routeDistances } from './lessonlay.ts';
import type { CueIdea } from './instructorlines.ts';

// m between the route's dense points; points searched behind and ahead of where the car was
const DENSE_M = 2, BACK_N = 10, AHEAD_N = 40;
// s of seconds' driving that a call is early by (a call has at least its metres)
const LEAD_S = 4;
// s off the route before it is lost; s of seeing the lights off before the word; m of the end
// that must be reached before the box counts; m past the box that is too far
const LOST_S = 4, LIGHTS_WORD_S = 2, END_M = 40, PAST_BOX_M = 6;
const ROUTE = denseRoute(NIGHT_ROUTE, DENSE_M);
// where along the route (m) each call's point is
const ROUTE_AT_M = routeDistances(NIGHT_ROUTE);
const CALL_AT_M = NIGHT_CALLS.map((call) => ROUTE_AT_M[call.point]);

/** Finds where the car is on the route: the nearest dense point in a window round the last. */
function progress(state: LessonState, sample: LessonSample): number {
  const { mem } = state, from = Math.max(0, (mem.idx ?? 0) - BACK_N);
  const upTo = Math.min(ROUTE.pts.length - 1, (mem.idx ?? 0) + AHEAD_N);
  let best = from, bestDist = Infinity;
  for (let i = from; i <= upTo; i++) {
    const dist = Math.hypot(ROUTE.pts[i][0] - sample.x, ROUTE.pts[i][1] - sample.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  mem.idx = best;
  mem.offM = bestDist;
  return ROUTE.along[best];
}

/** The lights: asked for in the dark, and kept on. */
function stepLights(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  if (sample.lightsOn) mem.everOn = 1;
  if (!sample.isDark || sample.lightsOn) return;
  if (state.t > LIGHTS_WORD_S) say(state, 'lesNightLights', false, 10);
  if (state.t > NUM.LIGHTS_S) mem.offS = (mem.offS ?? 0) + sample.dt;
  if ((mem.offS ?? 0) > NUM.LIGHTS_OFF_MAX_S) failLesson(state, 'lights');
}

/** The calls: each when the car is its lead before the point it speaks of. */
function stepCalls(state: LessonState, alongM: number, speed: number): void {
  for (let i = 0; i < NIGHT_CALLS.length; i++) {
    const call = NIGHT_CALLS[i], pointM = CALL_AT_M[i];
    const lead = call.leadM > 0 ? Math.max(call.leadM, speed * LEAD_S) : 0;
    if (alongM >= pointM - lead && alongM < pointM + 30) say(state, call.idea as CueIdea);
  }
}

/** The end: all the car in the box, still, after the whole lap. */
function stepBox(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, lastAt = ROUTE.along[ROUTE.along.length - 1];
  const alongM = ROUTE.along[mem.idx ?? 0];
  if (alongM < lastAt - END_M) return;
  const halfLen = NIGHT_BOX.len / 2, halfWid = NIGHT_BOX.wid / 2;
  const isIn = Math.abs(sample.y - NIGHT_BOX.y) < halfLen && Math.abs(sample.x - NIGHT_BOX.x)
    < halfWid + 0.5;
  if (sample.y > NIGHT_BOX.y + halfLen + PAST_BOX_M) failLesson(state, 'box');
  if (isIn && holdFor(state, 'still', speed < NUM.STILL_MPS, sample.dt) >= NUM.STILL_S) {
    if (sample.isDark && mem.everOn !== 1) failLesson(state, 'lights');
    else state.done = true;
  }
}

/**
 * One step of lesson 4.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepNightTwo(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = speedOf(sample);
  stepLights(state, sample);
  const alongM = progress(state, sample);
  if (holdFor(state, 'lost', (mem.offM ?? 0) > NUM.L4_LOST_M, sample.dt) >= LOST_S) {
    failLesson(state, 'lost');
  }
  if (state.t > NUM.L4_TIME_S) failLesson(state, 'time');
  if (state.t > NUM.L4_TIME_S - NUM.L4_WARN_S) say(state, 'lesNightTime');
  if (conesDown(sample) > NUM.L4_CONES_MAX) failLesson(state, 'cones');
  stepCalls(state, alongM, speed);
  stepBox(state, sample, speed);
}

/** @returns the sheet's lines for lesson 4 */
export function nightTwoLines(state: LessonState): LessonLine[] {
  const { mem, fail } = state, lapDone = (mem.idx ?? 0) >= ROUTE.pts.length - 2;
  const isLit = fail?.key !== 'lights';
  return [{ label: 'LIGHTS ON BY ' + NUM.LIGHTS_S + ' S, KEPT ON', ok: isLit,
    value: isLit ? 'ON' : 'OFF' },
    { label: 'THE LAP', ok: lapDone, value: Math.round(ROUTE.along[mem.idx ?? 0]) + ' OF '
      + Math.round(ROUTE.along[ROUTE.along.length - 1]) + ' M' },
    { label: 'TIME', ok: fail?.key !== 'time',
      value: state.t.toFixed(0) + ' S OF ' + NUM.L4_TIME_S },
    { label: 'STOPPED IN THE BOX', ok: state.done, value: state.done ? 'YES' : 'NOT YET' }];
}
