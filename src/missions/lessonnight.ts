// missions/lessonnight.ts - LESSON 4, NIGHT AND WET (?advlessons2): a TIMED lap of the Test
// Centre's own roads in the dark and the rain: lights on, every turn called early, a few cones to
// weave, stop in a marked box at the end. PURE (the node check runs it on the car physics).
// Numbers: NUM; the route, the calls and the box: lessonlay.ts.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { coach, conesDown, failLesson, holdFor, say, slipOf, speedOf } from './lessoncore.ts';
import { NIGHT_BOX, NIGHT_CALLS, NIGHT_CALLS_P, NIGHT_ROUTE, denseRoute, routeDistances }
  from './lessonlay.ts';
import type { CueIdea } from './instructorlines.ts';

// m between the route's dense points; points searched behind and ahead of where the car was
const DENSE_M = 2, BACK_N = 10, AHEAD_N = 40;
// s of seconds' driving that a call is early by (a call has at least its metres)
const LEAD_S = 4;
// s off the route before it is lost; s of seeing the lights off before the word; m of the end
// that must be reached before the box counts
const LOST_S = 4, LIGHTS_WORD_S = 2, END_M = 40;
// PART OF IT RIGHT: m of the lap left that is nearly in time; the speed past the box that is
// nearly a stop, m/s; m off the route, and s, before the word; s stood still outside the box
const NEAR_END_M = 80, NEAR_STOP_MPS = 4, STRAY_M = 12, STRAY_S = 1, SHORT_STOP_S = 0.8;
const ROUTE = denseRoute(NIGHT_ROUTE, DENSE_M);
// where along the route (m) each call's point is
const ROUTE_AT_M = routeDistances(NIGHT_ROUTE);
const CALLS = FIX.lessonpath ? NIGHT_CALLS_P : NIGHT_CALLS;
const CALL_AT_M = CALLS.map((call) => ROUTE_AT_M[call.point]);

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
  for (let i = 0; i < CALLS.length; i++) {
    const call = CALLS[i], pointM = CALL_AT_M[i];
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
  if (sample.y > NIGHT_BOX.y + halfLen + NUM.L4_PAST_BOX_M) {
    failLesson(state, 'box', speed < NEAR_STOP_MPS ? 'lesHalfBox' : null);
  }
  // (stopped, and not in it: which way to go)
  if (holdFor(state, 'outside', !isIn && speed < NUM.STILL_MPS, sample.dt) > SHORT_STOP_S) {
    coach(state, sample.y < NIGHT_BOX.y ? 'lesNearRoll' : 'lesNearBack');
  }
  if (isIn && holdFor(state, 'still', speed < NUM.STILL_MPS, sample.dt) >= NUM.STILL_S) {
    if (sample.isDark && mem.everOn !== 1) failLesson(state, 'lights');
    else state.done = true;
  }
}

// rad of slip on the wet that is the back stepping out; s it must last; the share of the time the
// lap is on time at its halfway; m of the lap that is halfway
const WET_SLIP_RAD = 0.3, WET_SLIP_S = 0.2, HALF_TIME_SHARE = 0.5;

/** (?lessonpath, ?praise) The back stepping out on the wet, and the halfway word when on time. */
function stepNightWords(state: LessonState, sample: LessonSample, speed: number,
  alongM: number): void {
  const isSlip = slipOf(sample) > WET_SLIP_RAD && speed > NUM.SKID_MIN_MPS;
  if (FIX.lessonpath && holdFor(state, 'wetslip', isSlip, sample.dt) >= WET_SLIP_S) {
    say(state, 'lesCounterNight', true, 8);
  }
  const halfM = ROUTE.along[ROUTE.along.length - 1] / 2;
  if (FIX.praise && alongM >= halfM && state.t <= NUM.L4_TIME_S * HALF_TIME_SHARE) {
    say(state, 'lesNightHalf');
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
  const leftM = ROUTE.along[ROUTE.along.length - 1] - alongM;
  if (holdFor(state, 'stray', (mem.offM ?? 0) > STRAY_M, sample.dt) > STRAY_S) {
    coach(state, 'lesNearRoute');
  }
  if (state.t > NUM.L4_TIME_S) failLesson(state, 'time', leftM < NEAR_END_M ? 'lesHalfLap' : null);
  if (state.t > NUM.L4_TIME_S - NUM.L4_WARN_S) say(state, 'lesNightTime');
  const down = conesDown(sample);
  if (down > NUM.L4_CONES_MAX) failLesson(state, 'cones', null, String(down));
  else if (down === NUM.L4_CONES_MAX) coach(state, 'lesNearNightCone');
  stepCalls(state, alongM, speed);
  if (FIX.lessonpath || FIX.praise) stepNightWords(state, sample, speed, alongM);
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
