// missions/lessondrift.ts - LESSON 3, DRIFT CONTROL (?advlessons2): a wider ring than the first
// lesson's, more cones, a little faster; the teacher talks the player round: feather the throttle
// to build speed, turn in and power to get the back out, steer into it, counter steer when it is
// too much. PURE (the node check runs it on the car physics). Numbers: NUM; the ring: RING_LAY.
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { coach, conesDown, failLesson, holdFor, say, slipOf, speedOf, turnBetween }
  from './lessoncore.ts';
import { RING_LAY } from './lessonlay.ts';

// rad of slip that is too much (57 deg, in time to save it: a spin is 70); m outside the
// lane's middle that a car with no slide is running wide; rad of orbit that is halfway
const TOO_MUCH_RAD = FIX.lessonpath ? 0.785 : 1, WIDE_M = 4, HALF_RAD = 2.6;
// (?lessonpath: COUNTER STEER from 45 deg, held this long, s: a good drift's entry overshoot is
// shorter; ?praise: the slide is praised once it has held this long, s)
const COUNTER_HOLD_S = 0.3, GOOD_HOLD_S = 2;
// PART OF IT RIGHT: this many s of the slide held, and a slide at all; nearly round, rad
// (240 deg); sideways but slow at over this, m/s, for so many s
// ?lessontips: going in faster than this, m/s (25 mph: about 20 is asked for), for this long, s
const QUICK_MPS = 11.2, QUICK_S = 0.5;
const NEAR_HOLD_S = 2, SOME_SLIDE_S = 0.7, NEAR_ORBIT_RAD = 4.19, CRAWL_MPS = 4, CRAWL_S = 0.6;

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
  if (mem.gap > 0.3) say(state, 'lesDriftHold', false, 1);
}

/** The word for a part that is right: held a while, nearly round, sideways but too slow. */
function halfCoach(state: LessonState, slip: number, speed: number, dt: number): void {
  const { mem } = state;
  const isCrawl = slip > NUM.SLIDE_RAD && slip < TOO_MUCH_RAD && speed > CRAWL_MPS
    && speed < NUM.L3_MPS;
  if (holdFor(state, 'crawl', isCrawl, dt) > CRAWL_S) coach(state, 'lesNearSpeed');
  if (mem.begun !== 1) return;
  const isHeld = mem.best >= NUM.DRIFT_CHAIN_S;
  if (isHeld && (mem.orbit ?? 0) > NEAR_ORBIT_RAD) coach(state, 'lesNearIsland');
}

/** Before the first slide: the speed to go in at, then turn in and give it the gas. */
function beginWords(state: LessonState, speed: number, slip: number, radius: number,
  dt: number): void {
  const isBuilt = speed >= NUM.L3_BUILD_MPS, isWaiting = state.mem.begun !== 1;
  if (!isBuilt && isWaiting && state.t > 3) say(state, 'lesDriftFeather');
  const isGripping = isWaiting && slip < NUM.SLIDE_RAD;
  const noSlideS = holdFor(state, 'noslide', isBuilt && isGripping, dt);
  const quickS = holdFor(state, 'quick', speed > QUICK_MPS && isGripping, dt);
  if (noSlideS > NUM.L3_UNDER_S && radius > RING_LAY.R + WIDE_M) {
    say(state, 'lesDriftTurn', false, 1);
  } else if (FIX.lessontips && quickS > QUICK_S) say(state, 'lesDriftQuick', false, 1);
  else if (noSlideS > NUM.L3_UNDER_S) say(state, 'lesDriftPower', false, 8);
}

/** The words before and during the slide, from what the car does. */
function driftWords(state: LessonState, sample: LessonSample, speed: number, slip: number): void {
  const { mem } = state, radius = Math.hypot(sample.x - RING_LAY.x, sample.y - RING_LAY.y);
  beginWords(state, speed, slip, radius, sample.dt);
  // (about to spin: it cuts in, KEEP THE GAS ON is the wrong advice now)
  if (FIX.lessonpath) {
    if (holdFor(state, 'toomuch', slip > TOO_MUCH_RAD, sample.dt) >= COUNTER_HOLD_S) {
      say(state, 'lesCounterDrift', true, 8);
    }
  } else if (slip > TOO_MUCH_RAD) say(state, 'lesDriftCounter', true, 8);
  // (?praise: the slide held, while it is held and not about to be lost)
  if (FIX.praise && mem.chain > GOOD_HOLD_S && slip < TOO_MUCH_RAD) say(state, 'lesDriftGood');
  if (mem.begun === 1 && mem.chain > 1 && slip < 0.45) say(state, 'lesDriftInto', false, 1);
  if ((mem.orbit ?? 0) > HALF_RAD) say(state, 'lesDriftHalf');
  halfCoach(state, slip, speed, sample.dt);
}

/** The slide was not held long enough: how much of it there was. */
function failShort(state: LessonState): void {
  const best = state.mem.best ?? 0;
  const halfTip = best >= SOME_SLIDE_S ? 'lesHalfSlide' : null;
  failLesson(state, 'short', best >= NEAR_HOLD_S ? 'lesHalfHold' : halfTip,
    (Math.floor(best * 10) / 10).toFixed(1) + ' S');
}

/** Out of time: never slid, slid too short, or held it and did not get all the way round. */
function failTime(state: LessonState): void {
  const { mem } = state, isHeld = (mem.best ?? 0) >= NUM.DRIFT_CHAIN_S;
  if (isHeld || mem.begun !== 1) failLesson(state, 'time', isHeld ? 'lesHalfRound' : null);
  else failShort(state);
}

/** Round the island: ticked or not, and why (by the sheet's own three lines, nothing else). */
function verdict(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  const down = conesDown(sample);
  if (down === NUM.L3_CONES_MAX) coach(state, 'lesNearDriftCone');
  if (down > NUM.L3_CONES_MAX) failLesson(state, 'cones', null, String(down));
  else if (mem.orbit >= NUM.DRIFT_ORBIT_RAD) {
    if (mem.best >= NUM.DRIFT_CHAIN_S) state.done = true;
    else failShort(state);
  } else if (mem.wt > NUM.DRIFT_TIMEOUT_S) failTime(state);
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
  if (holdFor(state, 'spin', isSpun, sample.dt) >= NUM.DRIFT_SPIN_S) {
    failLesson(state, 'spin', (mem.best ?? 0) >= NEAR_HOLD_S ? 'lesHalfLost' : null);
  }
  if (mem.begun === 1
    && holdFor(state, 'lost', speed < NUM.SPIN_MPS, sample.dt) >= NUM.L3_STALL_S) {
    failLesson(state, 'lost');
  }
  if (isSlide && mem.begun !== 1) {
    Object.assign(mem, { begun: 1, wt: 0, slideS: 0, chain: 0, best: 0, gap: 0, orbit: 0,
      orbitSigned: 0, last: NaN });
    say(state, 'lesDriftInto', true);
  }
  driftWords(state, sample, speed, slip);
  if (state.t > NUM.DRIFT_TIMEOUT_S) failTime(state);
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
  const timeLine: LessonLine[] = fail?.key === 'time' ? [{
    label: 'ROUND THE ISLAND IN ' + NUM.DRIFT_TIMEOUT_S + ' S', ok: false, value: 'OUT OF TIME' }]
    : [];
  return [{ label: 'SLIDE HELD', ok: (mem.best ?? 0) >= NUM.DRIFT_CHAIN_S,
    value: (mem.best ?? 0).toFixed(1) + ' S OF ' + NUM.DRIFT_CHAIN_S },
  { label: 'ROUND THE ISLAND', ok: (mem.orbit ?? 0) >= NUM.DRIFT_ORBIT_RAD,
    value: degrees + ' OF 300 DEG' },
  { label: 'NO SPIN, CONES UP', ok: isClean, value: isClean ? 'YES' : fail?.rule ?? 'NO' },
  ...timeLine];
}
