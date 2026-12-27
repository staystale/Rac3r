// missions/advanced.ts - THE ADVANCED LICENCE'S FOUR TICKS (?advlicence; docs/specs/advanced-
// licence.md). A checklist, not a test: each lesson is ticked only when the skill was really done.
// PURE: no imports from the game, so tools/scratch/advancedcheck.mjs runs it on the car physics.
// It reads one LessonSample a step and answers done, failed (why, and the tip that follows from
// it) or still going; the cues it wants are handed to the instructor (missions/instructor.ts).
// THE NUMBERS are in the one table NUM below; those marked CHOICE are the owner's to set, the
// others are the game's own (ai/driftScore.ts, ai/driftRun.ts, render/lamptypes.ts, measured).
import { FIX } from '../core/fixes.ts';
import type { CueIdea } from './instructorlines.ts';

/** The four lessons' ids (the marks in save.done). */
export const ADV_IDS = ['adv1', 'adv2', 'adv3', 'adv4'] as const;
export type LessonId = typeof ADV_IDS[number];

// s a car stood still part-way through a lesson before it is a stall (a spin that stopped)
const STALL_S = 1.5;

/** THE ONE TABLE. */
export const NUM = {
  // a slide counts from this angle between the nose and the travel, rad (driftScore ANGLE_MIN)
  SLIDE_RAD: 0.26,
  // a spin: the nose this far off the travel, rad, at over this speed, m/s (driftRun RULES)
  SPIN_RAD: 1.22, SPIN_MPS: 3,
  // slides within this many s are one chain (driftScore LINK_GAP_S)
  LINK_GAP_S: 0.6,
  // DRIFT (CHOICE): least speed of a slide, m/s (30 km/h); the chain, s (a person on a phone);
  // the share of the time since the slide began; the orbit round the island, rad (300 deg); the
  // spin's time, s (driftRun RULES.spinS); the cones you may knock of the 20
  DRIFT_MPS: 30 / 3.6, DRIFT_CHAIN_S: 3, DRIFT_SHARE: 0.6, DRIFT_ORBIT_RAD: 5.236,
  DRIFT_SPIN_S: 1.5, DRIFT_CONES_MAX: 5, DRIFT_TIMEOUT_S: 90, DRIFT_FAR_RAD: 1.05,
  // SKID (CHOICE): a slide to catch, rad (15 deg) at over this speed; caught = under this angle
  // for this long, s; a slide still going after SKID_LONG_S is not caught; a spin's time, s
  SKID_MIN_MPS: 5, SKID_CALM_RAD: 0.1, SKID_CALM_S: 0.5, SKID_LONG_S: 6, SKID_SPIN_S: 0.4,
  // the wet stop (CHOICE): through the line at over this speed, m/s (40 km/h); the pedal over
  // BRAKE_PEDAL within REACT_S s of the signal; stopped = under STILL_MPS for STILL_S
  STOP_MIN_MPS: 40 / 3.6, BRAKE_PEDAL: 0.5, REACT_S: 1.0, STILL_MPS: 0.5, STILL_S: 0.5,
  // HANDBRAKE (CHOICE): the pull counts at over this speed, m/s, with the input over HB_PEDAL;
  // the heading turns between these, rad (140 and 270 deg); moving back the way it came at over
  // AWAY_MPS within HB_WITHIN_S + 2 s of the pull
  HB_MIN_MPS: 6, HB_PEDAL: 0.5, HB_MIN_RAD: 2.443, HB_MAX_RAD: 4.712, AWAY_MPS: 3, HB_WITHIN_S: 9,
  // NIGHT AND WET: lights on within this many s and kept (lights off over this many s in all
  // fails); a dark object shows at SIGHT_M m (the lamps' reach, lamptypes.ts); the speed that
  // stops inside it on wet road with 1 s to react (measured 49 km/h); the nose stops between
  // STOP_NEAR_M and STOP_FAR_M behind the parked car's tail
  LIGHTS_S: 5, LIGHTS_OFF_MAX_S: FIX.lessonpath ? 0.1 : 1.5,
  SIGHT_M: 32, SAFE_MPS: 49 / 3.6, STOP_NEAR_M: 1,
  STOP_FAR_M: 14,
  // THE REBUILT LESSONS (?advlessons2), all CHOICE unless marked. SKID: at the white line at least
  // this fast, m/s (34 mph; the AE86 flat out from the top of the road is 39.6 mph there,
  // measured), the pedal over BRAKE_PEDAL within REACT_S after it, braking over this speed before
  // the line counts as too early, slides to catch
  // (?lessonpath: 35 mph, the one figure every line, card and sheet of the lesson says)
  L1_LINE_MPS: (FIX.lessonpath ? 35 : 34) * 0.44704, L1_EARLY_MPS: 8, L1_CATCHES: 2,
  // HANDBRAKE: through the gate at least this fast, m/s (21 mph; the AE86 needs about 10 m/s to
  // turn 140 deg, measured), the handbrake counts over L2_PULL_MPS; the turn between L2_MIN_RAD
  // (120 deg) and this, rad (300 deg); the nose within this of out of the gate at the gate line,
  // rad (60 deg); from the pull to the gate line out, s; the time for both turns, s; cones that
  // may fall; the s before the end the clock is called
  // (?lessonpath: 20 mph for both, the one figure the lesson says: a proper pull turns the AE86
  // from 20 to 30 mph, measured, tools/scratch/n61-entry.mjs)
  L2_GATE_MPS: FIX.lessonpath ? 20 * 0.44704 : 9.5,
  L2_PULL_MPS: FIX.lessonpath ? 20 * 0.44704 : 9,
  L2_MIN_RAD: 2.094, L2_MAX_RAD: 5.236, L2_OUT_RAD: 1.047,
  L2_OUT_S: 12, L2_TIME_S: 70, L2_CONES_MAX: 2, L2_WARN_S: 10,
  // DRIFT: the slide counts from this speed, m/s (30 km/h, as the first lesson's: in the real game
  // the S13 slides round the wider ring at 9 to 10 m/s, and with 40 km/h as the least the chain
  // held 1.2 to 2.0 s of the 4 in four tries), the cones that may fall of the 25
  // a car stood still this many s part-way round has stopped
  L3_MPS: 30 / 3.6, L3_CONES_MAX: 7, L3_BUILD_MPS: 8, L3_UNDER_S: 2, L3_STALL_S: 1.5,
  // NIGHT LAP: the time allowed, s (1.15 times the game's own driver's clean lap), cones that may
  // fall, m off the route that is lost, the box's size, m past the box that is too far, m
  // (?clearlessons: 120 s for the 600 m lap: calm 79 s, normal 67 s, quick 61 s in node)
  L4_TIME_S: FIX.clearlessons ? 120 : 52, L4_CONES_MAX: 3, L4_LOST_M: 25, L4_BOX_LEN_M: 8,
  L4_BOX_WID_M: 4, L4_WARN_S: 20,
  L4_PAST_BOX_M: 6,
};

/** Where things are on the Test Centre (m): the wet pan, the stop, the dark car. */
export const PLACE = {
  pan: { x: -100, y: 95 },
  // the drift ring on the dry apron of the coned course (x 24..194, y 84..150): an island of 8
  // cones round the centre, a fence of 12, the lane between them (radius R); dry ground all through
  drift: { x: 165, y: 117, rIn: 10, rOut: 22, R: 16, nIn: 8, nOut: 12 },
  // the wet stop runs SOUTH down the pan's access road (x -100, dry, from y 4 to 48) onto the pan
  // (its edge is y 55): the car starts at rest at the top, 54 m of dry run before the line (the
  // AE86 needs 28 m to 45 km/h, measured: tools/scratch/advrunup.mjs); the line, the marker cone,
  // the barrier and its five cones' x
  stop: { x: -100, startY: 4, lineY: 58, markerY: 78, barrierY: 100,
    barrierXs: [-106, -103, -100, -97, -94] },
  // the dark parked car (a north-kerb bay of Park Street, nose east), its length along the road
  dark: { x: 135.1, y: 57.6, lenM: 3.62 },
};

/** What a lesson reads of the car and the world each step. */
export interface LessonSample {
  dt: number; x: number; y: number; heading: number; vx: number; vy: number; yawRate: number;
  throttle: number; brake: number; handbrake: number; carLenM: number;
  lightsOn: boolean; isDark: boolean;
  // (?lessonpath) the front axle's distance ahead of the car's middle, m
  frontM?: number;
  // (?clearlessons) the touches the car has had in the game (any hit of its body, however slow)
  touches?: number;
  // (?advlessons2) the front wheels are locked by the brake
  frontLocked?: boolean;
  knocked: boolean[];   // the lesson's cones, in the order they are laid: you knocked it
}

/** One line of the lesson's result. */
export interface LessonLine { label: string; value: string; ok: boolean }

/** Why a lesson was missed: the rule with its figures, the rule alone, the next try's tip. */
export interface LessonFail { key: string; why: string; rule: string; tip: CueIdea }

/** A lesson in progress. */
export interface LessonState {
  id: LessonId; t: number; done: boolean; fail: LessonFail | null;
  cues: { idea: CueIdea; isUrgent: boolean }[];
  mem: Record<string, number>; lines: LessonLine[];
}

/**
 * @param lessonId the lesson
 * @param ticked the skid lesson's two parts already ticked in the save (the slide, the stop)
 * @returns a fresh state, its first cue the opening (the part still to do, for the skid lesson)
 */
export function newLesson(lessonId: LessonId, ticked: { slide?: boolean; stop?: boolean } = {}):
  LessonState {
  const state: LessonState = { id: lessonId, t: 0, done: false, fail: null, cues: [],
    mem: { caught: ticked.slide ? 1 : 0, stopped: ticked.stop ? 1 : 0 }, lines: [] };
  const skid: CueIdea = ticked.slide && !ticked.stop ? 'advLine' : ticked.stop && !ticked.slide
    ? 'advSlideNow' : 'advIntro1';
  const intro: Record<LessonId, CueIdea> = { adv1: skid, adv2: 'advIntro2', adv3: 'advIntro3',
    adv4: 'advIntro4' };
  state.cues.push({ idea: intro[lessonId], isUrgent: false });
  return state;
}

/** @returns the angle between the car's nose and its travel, rad (0 under 2 m/s) */
function slipRad(sample: LessonSample): number {
  const speed = Math.hypot(sample.vx, sample.vy);
  if (speed < 2) return 0;
  const across = sample.vx * Math.sin(sample.heading) - sample.vy * Math.cos(sample.heading);
  const along = sample.vx * Math.cos(sample.heading) + sample.vy * Math.sin(sample.heading);
  return Math.abs(Math.atan2(across, along));
}

/** Counts a time a condition holds in a row (kept in mem under key). */
function held(state: LessonState, key: string, isOn: boolean, dt: number): number {
  state.mem[key] = isOn ? (state.mem[key] ?? 0) + dt : 0;
  return state.mem[key];
}

// (the engine's rule: on its side or roof, missions/rolled.ts)
const ROLLED: { why: string; tip: CueIdea } = { why: 'YOU ROLLED IT', tip: 'advRolled' };

/**
 * ALL THE WAYS A LESSON FAILS, with what the sheet says and the tip the instructor opens the next
 * try with: one table, a tip for each lesson and each key (contact, reset and rolled are the
 * engine's rules).
 */
export const FAILS: Record<LessonId, Record<string, { why: string; tip: CueIdea }>> = {
  adv1: { spin: { why: 'YOU SPUN', tip: 'advSpun' },
    notcaught: { why: 'THE SLIDE WAS NOT CAUGHT', tip: 'advNotCaught' },
    late: { why: 'THE BRAKE CAME TOO LATE', tip: 'advLate' },
    cone: { why: 'YOU HIT A CONE', tip: 'advHitCone' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'advHitSkid' },
    reset: { why: 'YOU USED RESET', tip: 'advReset' }, rolled: ROLLED },
  adv2: { spun: { why: 'YOU SPUN ROUND', tip: 'advHbSpun' },
    short: { why: 'NOT ROUND AND AWAY', tip: 'advHbShort' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'advHitHb' },
    reset: { why: 'YOU USED RESET', tip: 'advReset' }, rolled: ROLLED },
  adv3: { spin: { why: 'YOU SPUN', tip: 'advSpun' }, lost: { why: 'YOU LOST IT', tip: 'advSpun' },
    cones: { why: 'TOO MANY CONES DOWN', tip: 'advDriftCones' },
    short: { why: 'THE SLIDE WAS NOT HELD LONG ENOUGH', tip: 'advDriftShort' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'advHitDrift' },
    reset: { why: 'YOU USED RESET', tip: 'advReset' }, rolled: ROLLED },
  adv4: { lights: { why: 'LIGHTS OFF', tip: 'advNoLights' },
    fast: { why: 'TOO FAST FOR YOUR LIGHTS', tip: 'advTooFast' },
    passed: { why: 'YOU DROVE PAST IT', tip: 'advPassed' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'advHit' },
    reset: { why: 'YOU USED RESET', tip: 'advReset' }, rolled: ROLLED },
};

/** Ends the lesson as failed (the key is one of the lesson's in FAILS). */
function fail(state: LessonState, key: string): void {
  const way = FAILS[state.id][key];
  if (!state.fail && !state.done) {
    state.fail = { key, why: way.why, rule: way.why, tip: way.tip };
  }
}

/** Asks for a cue (the same idea at most once a second: the instructor has its own manners). */
function cue(state: LessonState, idea: CueIdea, isUrgent = false): void {
  const key = 'cue-' + idea;
  if (state.t - (state.mem[key] ?? -9) < 1 && !isUrgent) return;
  state.mem[key] = state.t;
  state.cues.push({ idea, isUrgent });
}

/** @returns the lesson's cones knocked, from index first on */
const knockedFrom = (sample: LessonSample, first: number): number =>
  sample.knocked.slice(first).filter(Boolean).length;

// ---- 1. SKID CONTROL: catch a slide on the wet pan, then the wet stop ----

/** The slide half: a slide of 15 deg or more, then the nose back under 6 deg and moving. */
function stepSlide(state: LessonState, sample: LessonSample, slip: number, speed: number): void {
  const { mem } = state;
  // (braking for the stop, or standing still, is not a slide)
  if (mem.armed === 1 || speed < 1) {
    mem.started = 0;
    held(state, 'slide', false, sample.dt);
    return;
  }
  const isSliding = slip >= NUM.SLIDE_RAD && speed >= NUM.SKID_MIN_MPS;
  const slideS = held(state, 'slide', isSliding, sample.dt);
  if (slideS > 0.15) mem.started = 1;
  mem.peak = Math.max(mem.peak ?? 0, slip);
  if (held(state, 'spin', slip >= NUM.SPIN_RAD && speed > NUM.SPIN_MPS, sample.dt)
    >= NUM.SKID_SPIN_S) fail(state, 'spin');
  const calmS = held(state, 'calm', mem.started === 1 && slip < NUM.SKID_CALM_RAD
    && speed >= NUM.SPIN_MPS, sample.dt);
  if (calmS >= NUM.SKID_CALM_S) {
    mem.caught = 1;
    cue(state, 'advCaught');
    if (mem.stopped !== 1) cue(state, 'advLine');
  } else if (slideS >= NUM.SKID_LONG_S) {
    fail(state, mem.peak >= NUM.SPIN_RAD ? 'spin' : 'notcaught');
  } else forgetStall(state, speed, sample.dt);
}

/** A slide that ended with the car standing is forgotten (it was not a slide to catch). */
function forgetStall(state: LessonState, speed: number, dt: number): void {
  const { mem } = state;
  if (mem.started === 1 && held(state, 'stall', speed < NUM.SPIN_MPS, dt) >= 1) {
    mem.started = 0;
    mem.peak = 0;
  }
}

/** Crossing the line south down the lane: the signal, or a word to go round and come faster. */
function stepStopLine(state: LessonState, sample: LessonSample, speed: number): void {
  const { stop } = PLACE, { mem } = state;
  const wasNorth = (mem.lastY ?? sample.y) < stop.lineY;
  mem.lastY = sample.y;
  if (!wasNorth || sample.y < stop.lineY || Math.abs(sample.x - stop.x) > 6 || sample.vy <= 0
    || mem.armed === 1) return;
  if (speed < NUM.STOP_MIN_MPS) {
    cue(state, 'advFaster');
    return;
  }
  mem.armed = 1;
  mem.armedAt = state.t;
  cue(state, 'brakeNow', true);
}

/** The stop half: brake in time, steer round the marker, stop short of the barrier. */
function stepWetStop(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  stepStopLine(state, sample, speed);
  if (mem.armed !== 1) return;
  const since = state.t - mem.armedAt;
  if (sample.brake >= NUM.BRAKE_PEDAL && mem.braked === undefined) mem.braked = since;
  if (mem.braked === undefined && since > NUM.REACT_S) fail(state, 'late');
  if (sample.y > PLACE.stop.markerY) mem.passed = 1;
  if (knockedFrom(sample, 0) > 0 || sample.y > PLACE.stop.barrierY + 3) fail(state, 'cone');
  const stillS = held(state, 'still', speed < NUM.STILL_MPS, sample.dt);
  if (stillS >= NUM.STILL_S && since > 1) {
    mem.stopped = 1;
    mem.armed = 0;
    cue(state, mem.passed === 1 ? 'advStopOk' : 'advStopShort');
    if (mem.caught !== 1) cue(state, 'advSlideNow');
  }
}

/** One step of lesson 1: the stop and the slide, either first; both ticked is the lesson. */
function stepSkid(state: LessonState, sample: LessonSample): void {
  const speed = Math.hypot(sample.vx, sample.vy), { mem } = state;
  if (mem.stopped !== 1) stepWetStop(state, sample, speed);
  if (mem.caught !== 1) stepSlide(state, sample, slipRad(sample), speed);
  if (mem.caught === 1 && mem.stopped === 1) state.done = true;
}

// ---- 2. HANDBRAKE TURNS ----

/** One step of lesson 2: pull, half turn, away the other way. */
function stepHandbrake(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = Math.hypot(sample.vx, sample.vy);
  const isPull = sample.handbrake >= NUM.HB_PEDAL;
  if (mem.pulled !== 1) {
    if (isPull && speed >= NUM.HB_MIN_MPS) {
      Object.assign(mem, { pulled: 1, t0: state.t, dirX: sample.vx / speed, dirY: sample.vy / speed,
        lastH: sample.heading, turned: 0, peak: 0 });
    } else if (isPull) cue(state, 'advHbSlow');
    return;
  }
  let delta = sample.heading - mem.lastH;
  delta -= Math.round(delta / (2 * Math.PI)) * 2 * Math.PI;
  mem.lastH = sample.heading;
  mem.turned += delta;
  mem.peak = Math.max(mem.peak, Math.abs(mem.turned));
  const since = state.t - mem.t0;
  const away = sample.vx * mem.dirX + sample.vy * mem.dirY < -NUM.AWAY_MPS;
  if (mem.peak > NUM.HB_MAX_RAD) fail(state, 'spun');
  else if (Math.abs(mem.turned) >= NUM.HB_MIN_RAD && away) {
    state.done = true;
    cue(state, 'advHbDone');
  } else if (since >= NUM.HB_WITHIN_S
    || held(state, 'stall', since > 1.5 && speed < NUM.STILL_MPS, sample.dt) >= STALL_S) {
    fail(state, 'short');
  }
}

// ---- 3. DRIFT CONTROL: the slide held round the island ----

/** One step of lesson 3. */
function stepDrift(state: LessonState, sample: LessonSample): void {
  const { mem } = state, ring = PLACE.drift, speed = Math.hypot(sample.vx, sample.vy);
  const slip = slipRad(sample);
  const isSpun = slip > NUM.SPIN_RAD && speed > NUM.SPIN_MPS;
  const isSlide = slip > NUM.SLIDE_RAD && speed >= NUM.DRIFT_MPS && !isSpun;
  if (held(state, 'spin', isSpun, sample.dt) >= NUM.DRIFT_SPIN_S) {
    fail(state, 'spin');
  }
  if (mem.begun === 1 && held(state, 'lost', speed < NUM.SPIN_MPS, sample.dt) >= STALL_S) {
    fail(state, 'lost');
  }
  if (isSlide && mem.begun !== 1) Object.assign(mem, { begun: 1, wt: 0, slideS: 0, chain: 0,
    best: 0, gap: 0, orbit: 0, last: NaN });
  if (mem.begun !== 1) {
    const idleS = held(state, 'idle', speed > NUM.SPIN_MPS, sample.dt);
    if (idleS > 15) cue(state, 'advDriftMore');
    return;
  }
  mem.wt += sample.dt;
  const angle = Math.atan2(sample.y - ring.y, sample.x - ring.x);
  if (!Number.isNaN(mem.last)) {
    let delta = angle - mem.last;
    delta -= Math.round(delta / (2 * Math.PI)) * 2 * Math.PI;
    mem.orbitSigned = (mem.orbitSigned ?? 0) + delta;
  }
  mem.last = angle;
  mem.orbit = Math.abs(mem.orbitSigned ?? 0);
  driftChain(state, isSlide, sample.dt, slip);
  driftVerdict(state, knockedFrom(sample, 0));
}

/** The slide chain's counters and its cues. */
function driftChain(state: LessonState, isSlide: boolean, dt: number, slip: number): void {
  const { mem } = state;
  if (isSlide) {
    mem.slideS += dt;
    mem.chain += dt;
    mem.gap = 0;
    mem.best = Math.max(mem.best, mem.chain);
    if (mem.chain > 3 && mem.praised !== 1) {
      mem.praised = 1;
      cue(state, 'advDriftHold');
    }
  } else {
    mem.gap += dt;
    if (mem.gap > NUM.LINK_GAP_S) mem.chain = 0;
  }
  if (slip > NUM.DRIFT_FAR_RAD + 0.2) cue(state, 'advDriftFar');
}

/** Round the island: ticked or not, and why. */
function driftVerdict(state: LessonState, conesDown: number): void {
  const { mem } = state;
  if (conesDown > NUM.DRIFT_CONES_MAX) {
    fail(state, 'cones');
  } else if (mem.orbit >= NUM.DRIFT_ORBIT_RAD) {
    if (mem.best >= NUM.DRIFT_CHAIN_S && mem.slideS / mem.wt >= NUM.DRIFT_SHARE) {
      state.done = true;
      cue(state, 'advDriftDone');
    } else fail(state, 'short');
  } else if (mem.wt > NUM.DRIFT_TIMEOUT_S) {
    fail(state, 'short');
  }
}

// ---- 4. NIGHT AND WET DRIVE ----

/** Lights on within 5 s and kept: the time they were off. */
function stepLights(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  if (sample.lightsOn) mem.everOn = 1;
  if (!sample.isDark || sample.lightsOn) return;
  if (state.t > NUM.LIGHTS_S) mem.offS = (mem.offS ?? 0) + sample.dt;
  if (state.t > 2) cue(state, 'advLights');
  if ((mem.offS ?? 0) > NUM.LIGHTS_OFF_MAX_S) fail(state, 'lights');
}

/** The night drive's words, and the speed at the sight line (no faster than the lamps allow). */
function nightSight(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, sightX = PLACE.dark.x - PLACE.dark.lenM / 2 - NUM.SIGHT_M;
  if (sample.x > sightX - 25 && speed > NUM.SAFE_MPS * 1.05 && mem.sight === undefined) {
    cue(state, 'advSlowDark');
  }
  if (sample.x > sightX - 10 && mem.dark !== 1) {
    mem.dark = 1;
    cue(state, 'advDarkCar');
  }
  if (sample.x >= sightX && mem.sight === undefined) {
    mem.sight = speed;
    if (speed > NUM.SAFE_MPS) fail(state, 'fast');
  }
}

/** One step of lesson 4: lights, the speed at the sight line, stopping behind the dark car. */
function stepNight(state: LessonState, sample: LessonSample): void {
  const { mem } = state, { dark } = PLACE, speed = Math.hypot(sample.vx, sample.vy);
  const tailX = dark.x - dark.lenM / 2;
  const noseX = sample.x + Math.cos(sample.heading) * sample.carLenM / 2;
  stepLights(state, sample);
  if (sample.y <= 54 || sample.y >= 66) return;
  nightSight(state, sample, speed);
  if (noseX > tailX + 1) fail(state, 'passed');
  const gap = tailX - noseX;
  const isStill = held(state, 'still', speed < NUM.STILL_MPS, sample.dt) >= NUM.STILL_S;
  if (!isStill || mem.sight === undefined || gap < NUM.STOP_NEAR_M || gap > NUM.STOP_FAR_M) return;
  if (sample.isDark && mem.everOn !== 1) fail(state, 'lights');
  else {
    state.done = true;
    cue(state, 'advNightDone');
  }
}

/**
 * One step of a lesson.
 * @param state the lesson (changed: done, fail, cues, lines)
 * @param sample the car and the world now
 */
export function stepLesson(state: LessonState, sample: LessonSample): void {
  if (state.done || state.fail) return;
  state.t += sample.dt;
  if (state.id === 'adv1') stepSkid(state, sample);
  else if (state.id === 'adv2') stepHandbrake(state, sample);
  else if (state.id === 'adv3') stepDrift(state, sample);
  else stepNight(state, sample);
  state.lines = linesOf(state);
}

/** @returns a line of the result */
const line = (label: string, isOk: boolean, value: string): LessonLine => ({ label, ok: isOk,
  value });

/** @returns degrees as text */
const degText = (rad: number | undefined): string => Math.round((rad ?? 0) * 180 / Math.PI)
  + ' DEG';

/** @returns the skid lesson's lines */
function skidLines(state: LessonState): LessonLine[] {
  const { mem, fail: why } = state;
  const isStopFail = why?.key === 'late' || why?.key === 'cone';
  const stopText = mem.stopped === 1 ? (mem.passed === 1 ? 'STOPPED AND STEERED' : 'STOPPED')
    : isStopFail ? why!.why : mem.armed === 1 ? 'NOT FINISHED' : 'NOT TRIED';
  const isSlideFail = why?.key === 'spin' || why?.key === 'notcaught';
  return [line('CATCH A SLIDE', mem.caught === 1, mem.caught === 1 ? 'CAUGHT'
    : isSlideFail ? why!.why : 'NOT YET'), line('WET STOP', mem.stopped === 1, stopText)];
}

/** @returns the handbrake lesson's lines */
function handbrakeLines(state: LessonState): LessonLine[] {
  const { mem, fail: why, done } = state;
  return [line('HANDBRAKE', mem.pulled === 1, mem.pulled === 1 ? 'PULLED' : 'NOT PULLED'),
    line('HALF TURN', done, done ? degText(mem.turned) : why?.why ?? 'NOT FINISHED')];
}

/** @returns the drift lesson's lines */
function driftLines(state: LessonState): LessonLine[] {
  const { mem, fail: why } = state, isClean = why?.key !== 'spin' && why?.key !== 'cones';
  return [line('SLIDE HELD', (mem.best ?? 0) >= NUM.DRIFT_CHAIN_S,
    (mem.best ?? 0).toFixed(1) + ' S OF ' + NUM.DRIFT_CHAIN_S),
  line('ROUND THE ISLAND', (mem.orbit ?? 0) >= NUM.DRIFT_ORBIT_RAD, degText(mem.orbit) + ' OF 300'),
  line('NO SPIN, CONES UP', isClean, isClean ? 'YES' : why?.why ?? 'NO')];
}

/** @returns the night drive's lines */
function nightLines(state: LessonState): LessonLine[] {
  const { mem, fail: why, done } = state;
  const speedText = mem.sight === undefined ? 'NOT REACHED' : Math.round(mem.sight * 3.6)
    + ' KM/H (' + Math.round(NUM.SAFE_MPS * 3.6) + ' MAX)';
  return [line('LIGHTS', why?.key !== 'lights', why?.key !== 'lights' ? 'ON' : 'OFF'),
    line('SPEED FOR YOUR LIGHTS', why?.key !== 'fast', speedText),
    line('STOPPED BEHIND IT', done, done ? 'YES' : why?.key === 'passed' ? 'DROVE PAST'
      : 'NOT YET')];
}

/** @returns the result's lines: what is ticked and what is not, and the numbers */
export function linesOf(state: LessonState): LessonLine[] {
  if (state.id === 'adv1') return skidLines(state);
  if (state.id === 'adv2') return handbrakeLines(state);
  return state.id === 'adv3' ? driftLines(state) : nightLines(state);
}
