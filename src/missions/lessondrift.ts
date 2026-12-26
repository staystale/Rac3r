// missions/lessondrift.ts - LESSON 3, DRIFT CONTROL (?advlessons2): a wider ring than the first
// lesson's, more cones, a little faster; the teacher talks the player round: feather the throttle
// to build speed, turn in and power to get the back out, steer into it, counter steer when it is
// too much. PURE (the node check runs it on the car physics). Numbers: NUM; the ring: RING_LAY.
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { conesDown, failLesson, holdFor, say, slipOf, speedOf, turnBetween } from './lessoncore.ts';
import { RING_LAY } from './lessonlay.ts';

// s a car stood still part-way through is a stall; rad of slip that is too much; m outside the
// lane's middle that a car with no slide is running wide; rad of orbit that is halfway
const STALL_S = 1.5, TOO_MUCH_RAD = 1.25, WIDE_M = 4, HALF_RAD = 2.6;

/** The slide chain's counters and the words that go with it. */
function chainStep(state: LessonState, isSlide: boolean, dt: number): void {
  const { mem } = state;
  if (isSlide) {
    mem.slideS += dt;
    mem.chain += dt;
    mem.gap = 0;
    mem.best = Math.max(mem.best, mem.chain);
    return;
  }
  mem.gap += dt;
  if (mem.gap > NUM.LINK_GAP_S) mem.chain = 0;
  if (mem.gap > 0.3) say(state, 'lesDriftHold', false, 8);
}

/** The words before and during the slide, from what the car does. */
function coach(state: LessonState, sample: LessonSample, speed: number, slip: number): void {
  const { mem } = state, radius = Math.hypot(sample.x - RING_LAY.x, sample.y - RING_LAY.y);
  const isBuilt = speed >= NUM.L3_BUILD_MPS;
  if (!isBuilt && mem.begun !== 1 && state.t > 3) say(state, 'lesDriftFeather');
  const noSlideS = holdFor(state, 'noslide', isBuilt && slip < NUM.SLIDE_RAD && mem.begun !== 1,
    sample.dt);
  if (noSlideS > NUM.L3_UNDER_S && radius > RING_LAY.R + WIDE_M) {
    say(state, 'lesDriftTurn', false, 8);
  }
  else if (noSlideS > NUM.L3_UNDER_S) say(state, 'lesDriftPower', false, 8);
  if (slip > TOO_MUCH_RAD) say(state, 'lesDriftCounter', false, 4);
  if (mem.begun === 1 && mem.chain > 1 && slip < 0.45) say(state, 'lesDriftInto', false, 8);
  if ((mem.orbit ?? 0) > HALF_RAD) say(state, 'lesDriftHalf');
}

/** Round the island: ticked or not, and why (by the sheet's own three lines, nothing else). */
function verdict(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  if (conesDown(sample) > NUM.L3_CONES_MAX) failLesson(state, 'cones');
  else if (mem.orbit >= NUM.DRIFT_ORBIT_RAD) {
    if (mem.best >= NUM.DRIFT_CHAIN_S) state.done = true;
    else failLesson(state, 'short');
  } else if (mem.wt > NUM.DRIFT_TIMEOUT_S) failLesson(state, 'short');
}

/**
 * One step of lesson 3.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepDriftTwo(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = speedOf(sample), slip = slipOf(sample);
  const isSpun = slip > NUM.SPIN_RAD && speed > NUM.SPIN_MPS;
  const isSlide = slip > NUM.SLIDE_RAD && speed >= NUM.L3_MPS && !isSpun;
  if (holdFor(state, 'spin', isSpun, sample.dt) >= NUM.DRIFT_SPIN_S) failLesson(state, 'spin');
  if (mem.begun === 1 && holdFor(state, 'lost', speed < NUM.SPIN_MPS, sample.dt) >= STALL_S) {
    failLesson(state, 'lost');
  }
  if (isSlide && mem.begun !== 1) {
    Object.assign(mem, { begun: 1, wt: 0, slideS: 0, chain: 0, best: 0, gap: 0, orbit: 0,
      orbitSigned: 0, last: NaN });
    say(state, 'lesDriftInto', true);
  }
  coach(state, sample, speed, slip);
  if (state.t > NUM.DRIFT_TIMEOUT_S) failLesson(state, 'short');
  if (mem.begun !== 1) return;
  mem.wt += sample.dt;
  const angle = Math.atan2(sample.y - RING_LAY.y, sample.x - RING_LAY.x);
  if (!Number.isNaN(mem.last)) mem.orbitSigned += turnBetween(mem.last, angle);
  mem.last = angle;
  mem.orbit = Math.abs(mem.orbitSigned);
  chainStep(state, isSlide, sample.dt);
  verdict(state, sample);
}

/** @returns the sheet's lines for lesson 3 */
export function driftTwoLines(state: LessonState): LessonLine[] {
  const { mem, fail } = state, isClean = fail?.key !== 'spin' && fail?.key !== 'cones';
  const degrees = Math.round((mem.orbit ?? 0) * 180 / Math.PI);
  const timeLine: LessonLine[] = fail?.key === 'short' && state.t > NUM.DRIFT_TIMEOUT_S ? [{
    label: 'ROUND THE ISLAND IN ' + NUM.DRIFT_TIMEOUT_S + ' S', ok: false, value: 'OUT OF TIME' }]
    : [];
  return [{ label: 'SLIDE HELD', ok: (mem.best ?? 0) >= NUM.DRIFT_CHAIN_S,
    value: (mem.best ?? 0).toFixed(1) + ' S OF ' + NUM.DRIFT_CHAIN_S },
  { label: 'ROUND THE ISLAND', ok: (mem.orbit ?? 0) >= NUM.DRIFT_ORBIT_RAD,
    value: degrees + ' OF 300 DEG' },
  { label: 'NO SPIN, CONES UP', ok: isClean, value: isClean ? 'YES' : fail?.why ?? 'NO' },
  ...timeLine];
}
