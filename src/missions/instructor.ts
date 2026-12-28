// missions/instructor.ts - THE ARDS INSTRUCTOR'S CUES (?instructor=1): what he says, and when.
// ADVICE ONLY: it reads what the driver does (one CueSample per sim step) against the speeds the
// AI's own plan holds for the car (missions/instructorplan.ts) and picks a line from
// missions/instructorlines.ts. It changes nothing: not the car, the AI, the target or the judging.
//
// MANNERS: one cue at a time; it stays up for the examiner box's reading time; a QUIET_GAP_S gap
// after each; an idea has its own cooldown and never repeats a wording just used; a cue that is
// wanted but whose moment has passed (its ttl) is dropped, never said late; the braking cues wait
// until the car is out of the corner, so nothing covers the road where the driver is busy.
// The wording is picked by missions/wording.ts. Pure: no imports from the game, so
// tools/instructorcheck.mjs runs it on a seeded lap.
import { INSTRUCTOR_LINES } from './instructorlines.ts';
import type { CueIdea } from './instructorlines.ts';
import type { PlanView } from './instructorplan.ts';
import { newWordMemory, pickWording } from './wording.ts';

/** A car near the player, in the player's frame. */
export interface NearCar { id: number; alongM: number; lateralM: number }

/** What the instructor sees each sim step. */
export interface CueSample {
  dt: number;   // s
  speedMps: number; throttle: number; brake: number;   // pedals 0..1
  wheelSpinMps: number;   // m/s the driven wheels run ahead of the road
  slipDeg: number;   // angle between where the car points and where it goes, degrees
  offRoadM: number;   // m the car's centre is past the road's edge (0 on the road)
  plan: PlanView;
  cars: NearCar[];   // cars within about 30 m; alongM is ahead of the player when positive
  isLapStarted: boolean;   // the lap that counts has begun
  conesHit: number;   // cones you knocked this lap
  isLastCone?: boolean;   // one more cone is one too many
  isNearTime?: boolean;   // the last clean lap was only just over the time
  // ?praise, on the lap that counts: its clock and the time to beat, s
  lapClock?: { lapS: number; targetS: number };
  isPraising?: boolean;   // ?praise
  lapsTooSlow: number;   // clean laps over the time so far (open track: you just go again)
}

/** One cue as it was said (the tools read the log). */
export interface CueRecord { idea: CueIdea; text: string; fromS: number; untilS: number }

/** What the instructor remembers (one run). */
export interface CueState {
  now: number; acc: number;
  active: CueRecord | null; gapUntil: number; gapS: number;
  pending: Map<CueIdea, number>;   // idea -> the time its moment is over
  lastSaid: Map<CueIdea, number>;
  log: CueRecord[]; timers: Record<string, number>;
  paceEma: number; movingS: number; ratios: number[];
  lastCorner: number; lastApexIdx: number; lateIdea: CueIdea | null;
  goodRun: number;   // good corners in a row
  // the lap in hand: the plan's share where it began, and its clock, s
  lapFrom: number; lapSeenS: number;
  praised: number; praiseTries: number; passTries: number; lastBadS: number;
  wasStarted: boolean; slowSaid: number; conesSeen: number;
  coachedAt: number;   // when the last coaching line was said
  fromPits: boolean; outLapSaid: boolean; prevAlong: Map<number, number>;
}

// s of quiet after a cue's time is up before the next may start
export const QUIET_GAP_S = 5;
// the rebuilt advanced lessons' (?advlessons2, ideas named les...): a shorter quiet gap, so the
// next
// thing is said in time to act on; an idea may be said again after this many s
export const LESSON_GAP_S = 1;
const LESSON_COOLDOWN_S = 8;
// s: the analysis runs this often (the samples between are only summed)
const TICK_S = 0.1;
// the coaching lines on what the driver has half right (ideas named lesNear...): one waits this
// many s (it is asked for again while it holds), and one follows another by at least this many s
const NEAR_TTL_S = 1.2;
export const COACH_GAP_S = 8;
// s a wanted cue waits for the voice and the gap before it is dropped
const TTL_S: Partial<Record<CueIdea, number>> = { whoa: 1.5, offTrack: 2, gentle: 2, room: 2,
  throttle: 2, pace: 4, brakeEarlier: 6, brakeLater: 6, praise: 5, praiseRun: 5,
  praiseTime: 1, passed: 4, timedLap: 10,
  holdUp: 3, cone: 2, brakeNow: 1.5, advLights: 4, advFaster: 4, advSlowDark: 4, advCaught: 4,
  advDriftMore: 4, advDriftFar: 4, lesSkidFoot: 1.5, lesSkidSlide: 10,
  lesSkidInto: 1.5, lesSkidCounter: 1, lesSkidPower: 2, lesDriftInto: 1.5, lesDriftTurn: 1.5,
  lesDriftHalf: 2, lesDriftCounter: 1, lesDriftHold: 1, lesDriftPower: 2, lesDriftQuick: 1.5 };
// s before an idea may be said again (an idea not listed is said once a run)
const COOLDOWN_S: Partial<Record<CueIdea, number>> = { whoa: 12, brakeEarlier: 25,
  brakeLater: 25, pace: 30, throttle: 20, gentle: 18, offTrack: 15, room: 20, praise: 25,
  praiseRun: 40, praiseTime: 30,
  passed: 15, holdUp: 25, cone: 20, failSlow: 30, nearSlow: 30, nearCones: 20,
  brakeNow: 4, advLights: 12, advFaster: 15,
  advSlowDark: 12, advDriftMore: 15, advDriftFar: 10, lesNearHbCone: 999, lesNearDriftCone: 999,
  lesNearNightCone: 999, lesNearIsland: 60 };
// who wins when several are wanted: lower first
const PRIORITY: Partial<Record<CueIdea, number>> = { failContact: 0, failCut: 0, failSlow: 0,
  nearSlow: 0, nearCones: 1, failCones: 0, failRoad: 0, failReset: 0, failRolled: 0,
  lesNightLights: 0, cone: 2,
  start: 0,
  outLap: 1, timedLap: 1, whoa: 1, offTrack: 2, gentle: 3, holdUp: 3, room: 4, brakeEarlier: 4,
  brakeLater: 5, throttle: 6, passed: 6, pace: 7, praise: 9,
  praiseTime: 8, praiseRun: 8 };
// the advanced licence's cues (missions/advanced.ts) rank here: before the ordinary advice
const LESSON_PRIORITY = 1;
// much too fast: the speed over the plan's here, the least speed (m/s), a corner this much slower
// ahead, held this long (s)
const WHOA_RATIO = 1.2, WHOA_MIN_MPS = 10, WHOA_SLOW_AHEAD = 0.8, WHOA_SUSTAIN_S = 0.3;
// the speed through an apex over the plan's: over LATE the braking was late, under EARLY early
// (after being at pace), between the PRAISE pair a good corner
const LATE_RATIO = 1.12, EARLY_RATIO = 0.72, PRAISE_LOW = 0.93, PRAISE_HIGH = 1.06;
// below pace: the average speed over the plan's, under this for this long (s); the average's time
// constant (s)
const PACE_RATIO = 0.75, PACE_SUSTAIN_S = 4, PACE_TAU_S = 5;
// s of moving before the pace is judged
const PACE_WARM_S = 10;
// a place counts for the pace only above these plan and own speeds, m/s
const PACE_MIN_PLAN_MPS = 8, PACE_MIN_MPS = 3;
// coasting: pedals under this, plan speed this much over the car's, for this long (s)
const COAST_PEDAL = 0.05, COAST_PLAN_RATIO = 1.25, COAST_SUSTAIN_S = 1.5, COAST_MIN_MPS = 8;
// wheelspin (m/s) or a slide (deg) with the throttle down, held this long (s)
const SPIN_MPS = 3, SLIDE_DEG = 14, SPIN_THROTTLE = 0.5, SLIDE_THROTTLE = 0.3;
const SPIN_SUSTAIN_S = 0.35;
// wheels off: m past the edge, held this long (s)
const OFF_ROAD_M = 0.3, OFF_SUSTAIN_S = 0.4;
// behind a car: its tail within CLOSE m is a bumper, within HELD_UP m is held up; to the side m
const CLOSE_M = 5, HELD_UP_M = 22, SIDE_M = 2.8;
// s sat close behind before the cue: right on the bumper, and held up
const ROOM_SUSTAIN_S = 1.5, HOLD_UP_SUSTAIN_S = 5;
// a pass may be advised only where the plan holds this share of the car's speed for this far (m)
// and the corner is further than this (m): never in or just before a corner
const PASS_ROOM_RATIO = 0.9, PASS_ROOM_M = 90, PASS_MIN_RADIUS_M = 150;
// the least speed (m/s) for the traffic cues
const TRAFFIC_MIN_MPS = 5;
// a pass: a car this far ahead, and then this far behind, within this much to the side (m)
const PASS_AHEAD_M = 2.5, PASS_LATERAL_M = 6;
// at most this many praises in a run
const PRAISE_MAX = 2;
// ?praise: good corners in a row for THREE GOOD ONES; the shares of the lap (the plan's time) from
// and to which BANG ON TIME may be said; past the last share no praise is asked for: the lap is
// about to end
// s without a bad moment before ON TIME may be said
const CALM_S = 6;
const RUN_OF_GOOD = 3, HALF_FROM = 0.48, HALF_TO = 0.6, PRAISE_UNTIL = 0.92;
// a pass is called one time in this many
const PASS_EVERY = 2;
// s of ratios kept (one per tick) to tell a late-then-slow corner from a slow one
const HISTORY_N = 40;

/** @returns whether an idea is ?praise's own: any advice cuts in on it, and on its gap */
const isGivingWay = (idea: CueIdea): boolean => idea === 'praiseRun' || idea === 'praiseTime';

/** @returns whether an idea is coaching on what is half right (the rebuilt lessons) */
const isCoaching = (idea: CueIdea): boolean => idea.startsWith('lesNear');

/** @returns a fresh state */
function newState(fromPits: boolean): CueState {
  return { now: 0, acc: 0, active: null, gapUntil: 0, gapS: QUIET_GAP_S, pending: new Map(),
    lastSaid: new Map(), log: [], timers: {}, paceEma: 1, movingS: 0, ratios: [],
    lastCorner: -1, lastApexIdx: -1, lateIdea: null, goodRun: 0,
    lapFrom: -1, lapSeenS: 0, praised: 0, praiseTries: 0, passTries: 0,
    lastBadS: -1e9, wasStarted: false, slowSaid: 0, conesSeen: 0, coachedAt: -COACH_GAP_S,
    fromPits, outLapSaid: false, prevAlong: new Map() };
}

/** The helpers the detectors use. */
interface Tools {
  want: (idea: CueIdea) => void;
  hold: (key: string, isOn: boolean, dt: number) => number;
}

/** The instructor: begin a run, step it, read the line. */
export interface Instructor {
  begin: (opts: { fromPits: boolean; result?: CueIdea | null; gapS?: number }) => void;
  step: (sample: CueSample) => void;
  line: () => string | null;
  state: () => CueState;
  // the advanced licence's lessons: a cue from outside (urgent: it cuts in at once), and the
  // clock moving on with nothing sampled (the manners are the same)
  cue: (idea: CueIdea, isUrgent?: boolean) => void;
  advance: (dt: number) => void;
  // the words of an idea for the result sheet: those he said this run, else a fresh pick
  wordsOf: (idea: CueIdea) => string;
}

/**
 * The instructor.
 * @param random a 0..1 source for the wordings (the game's, or a seeded one)
 * @param readingS the seconds a line stays up (the examiner box's reading time)
 * @returns the instructor
 */
export function createInstructor(random: () => number, readingS: (text: string) => number):
  Instructor {
  let state = newState(false);
  // (kept from run to run, so a retry hears another wording)
  const memory = newWordMemory();
  const want = (idea: CueIdea): void => {
    if (!state.pending.has(idea)) {
      const lessonS = isCoaching(idea) ? NEAR_TTL_S : 6;
      state.pending.set(idea, state.now + (TTL_S[idea] ?? (idea.startsWith('les') ? lessonS : 3)));
    }
  };
  const hold = (key: string, isOn: boolean, dt: number): number => {
    state.timers[key] = isOn ? (state.timers[key] ?? 0) + dt : 0;
    return state.timers[key];
  };
  const pick = (idea: CueIdea): string => pickWording(INSTRUCTOR_LINES[idea], memory, random);
  const say = (idea: CueIdea): void => {
    const text = pick(idea);
    state.lastSaid.set(idea, state.now);
    if (isCoaching(idea)) state.coachedAt = state.now;
    state.active = { idea, text, fromS: state.now, untilS: state.now + readingS(text) };
    state.log.push(state.active);
  };
  const choose = (): void => {
    const shown = state.active;
    if (shown && state.now >= shown.untilS) {
      state.active = null;
      state.gapUntil = shown.untilS + state.gapS;
    }
    dropStale(state);
    const last = state.log.at(-1);
    if (last && isGivingWay(last.idea)
      && [...state.pending.keys()].some((idea) => idea !== 'praise' && !isGivingWay(idea))) {
      state.active = null;
      state.gapUntil = 0;
    }
    if (state.active || state.now < state.gapUntil || !state.pending.size) return;
    const rank = (idea: CueIdea): number => PRIORITY[idea] ?? LESSON_PRIORITY;
    const order = [...state.pending.keys()].sort((one, two) => rank(one) - rank(two));
    state.pending.delete(order[0]);
    say(order[0]);
  };
  const tools: Tools = { want, hold };
  return {
    begin: (opts) => {
      state = newState(opts.fromPits);
      state.gapS = opts.gapS ?? QUIET_GAP_S;
      if (opts.fromPits) want('start');
      if (opts.result) state.pending.set(opts.result, 8);
    },
    step: (sample) => {
      state.now += sample.dt;
      state.acc += sample.dt;
      if (state.acc < TICK_S) return;
      const dt = state.acc;
      state.acc = 0;
      watchRun(state, sample, dt, tools);
      choose();
    },
    line: () => (state.active ? state.active.text : null),
    state: () => state,
    cue: (idea, isUrgent = false) => {
      if (isUrgent) {
        state.active = null;
        state.gapUntil = 0;
        state.pending.clear();
      }
      want(idea);
      if (isUrgent) choose();
    },
    advance: (dt) => {
      state.now += dt;
      choose();
    },
    wordsOf: (idea) => state.log.filter((cue) => cue.idea === idea).pop()?.text ?? pick(idea),
  };
}

/**
 * Drops what is wanted but late, or said too lately.
 * @param state the state (changed)
 */
function dropStale(state: CueState): void {
  for (const [idea, until] of state.pending) {
    const saidAt = state.lastSaid.get(idea);
    const lessonGap = idea.startsWith('les') ? LESSON_COOLDOWN_S : Infinity;
    const gap = COOLDOWN_S[idea] ?? lessonGap;
    const isTooSoon = isCoaching(idea) && state.now - state.coachedAt < COACH_GAP_S;
    if (isTooSoon || state.now > until || (saidAt !== undefined && state.now - saidAt < gap)) {
      state.pending.delete(idea);
    }
  }
}

/**
 * The detectors of one analysis tick.
 * @param state the state
 * @param sample the sample
 * @param dt s
 * @param tools the helpers
 */
function watchRun(state: CueState, sample: CueSample, dt: number, tools: Tools): void {
  const ratio = trackPace(state, sample, dt);
  watchLapStart(state, sample, tools);
  watchClock(state, sample, tools);
  watchCorner(state, sample, tools);
  watchSpeed(state, sample, dt, ratio, tools);
  watchGrip(state, sample, dt, tools);
  watchTraffic(state, sample, dt, tools);
}

/**
 * Updates the pace average and the ratio history.
 * @param state the state
 * @param sample the sample
 * @param dt s since the last analysis
 * @returns the speed over the plan's
 */
function trackPace(state: CueState, sample: CueSample, dt: number): number {
  const { plan, speedMps } = sample;
  const ratio = plan.planMps > 0 ? speedMps / plan.planMps : 1;
  state.ratios.push(ratio);
  if (state.ratios.length > HISTORY_N) state.ratios.shift();
  if (plan.planMps < PACE_MIN_PLAN_MPS || speedMps < PACE_MIN_MPS) return ratio;
  // (the average starts from the first PACE_WARM_S of moving: not from a standing start)
  state.movingS += dt;
  if (state.movingS < PACE_WARM_S) {
    state.paceEma = ratio;
    return ratio;
  }
  state.paceEma += (ratio - state.paceEma) * Math.min(1, dt / PACE_TAU_S);
  return ratio;
}

/** The timed lap's and the out lap's lines (the out lap only after a start from the pits). */
function watchLapStart(state: CueState, sample: CueSample, tools: Tools): void {
  if (sample.lapsTooSlow > state.slowSaid) tools.want(sample.isNearTime ? 'nearSlow' : 'failSlow');
  state.slowSaid = sample.lapsTooSlow;
  if (sample.conesHit > state.conesSeen) tools.want(sample.isLastCone ? 'nearCones' : 'cone');
  state.conesSeen = sample.conesHit;
  if (sample.isLapStarted && !state.wasStarted) tools.want('timedLap');
  state.wasStarted = sample.isLapStarted;
  if (state.fromPits && !sample.isLapStarted && !state.outLapSaid
    && sample.speedMps > PACE_MIN_MPS) {
    state.outLapSaid = true;
    tools.want('outLap');
  }
}

/** @returns how much of the lap in hand is done, by the plan's time (0..1), -1 off the timed lap */
function lapShareOf(state: CueState, sample: CueSample): number {
  return state.lapFrom < 0 ? -1 : (sample.plan.lapShare - state.lapFrom + 1) % 1;
}

/** ?praise: about half way round the timed lap, on time for the target: said; behind: silent. */
function watchClock(state: CueState, sample: CueSample, tools: Tools): void {
  const { lapClock, plan } = sample;
  if (!lapClock) {
    state.lapFrom = -1;
    return;
  }
  if (state.lapFrom < 0 || lapClock.lapS < state.lapSeenS) state.lapFrom = plan.lapShare;
  state.lapSeenS = lapClock.lapS;
  const share = lapShareOf(state, sample);
  if (state.now - state.lastBadS < CALM_S) return;
  if (share >= HALF_FROM && share <= HALF_TO && lapClock.lapS <= lapClock.targetS * share) {
    tools.want('praiseTime');
  }
}

/** The pace, the coasting and the much-too-fast cues. */
function watchSpeed(state: CueState, sample: CueSample, dt: number, ratio: number,
  tools: Tools): void {
  const { plan, speedMps, throttle, brake } = sample;
  const isTooFast = speedMps > WHOA_MIN_MPS && ratio > WHOA_RATIO && brake < 0.3
    && plan.minAheadMps < speedMps * WHOA_SLOW_AHEAD;
  if (tools.hold('whoa', isTooFast, dt) >= WHOA_SUSTAIN_S) {
    tools.want('whoa');
    state.lastBadS = state.now;
  }
  const isSlow = state.movingS >= PACE_WARM_S && state.paceEma < PACE_RATIO;
  if (tools.hold('pace', isSlow, dt) >= PACE_SUSTAIN_S) tools.want('pace');
  const isCoasting = throttle < COAST_PEDAL && brake < COAST_PEDAL && speedMps > COAST_MIN_MPS
    && plan.planMps > speedMps * COAST_PLAN_RATIO && plan.minAheadMps > speedMps;
  if (tools.hold('coast', isCoasting, dt) >= COAST_SUSTAIN_S) tools.want('throttle');
}

/** The wheelspin, slide and wheels-off cues. */
function watchGrip(state: CueState, sample: CueSample, dt: number, tools: Tools): void {
  const { speedMps, throttle } = sample;
  const isSpin = sample.wheelSpinMps > SPIN_MPS && throttle > SPIN_THROTTLE;
  const isSlide = sample.slipDeg > SLIDE_DEG && speedMps > WHOA_MIN_MPS
    && throttle > SLIDE_THROTTLE;
  if (tools.hold('spin', isSpin || isSlide, dt) >= SPIN_SUSTAIN_S) {
    tools.want('gentle');
    state.lastBadS = state.now;
  }
  if (tools.hold('off', sample.offRoadM > OFF_ROAD_M, dt) >= OFF_SUSTAIN_S) {
    tools.want('offTrack');
    state.lastBadS = state.now;
  }
}

/** The corner cues: judged at the apex, shown once the car is out of the corner. */
function watchCorner(state: CueState, sample: CueSample, tools: Tools): void {
  const { plan } = sample;
  if (state.lastCorner >= 0 && plan.cornerId !== state.lastCorner && state.lateIdea) {
    tools.want(state.lateIdea);
    state.lateIdea = null;
  }
  if (plan.cornerId >= 0 && plan.apexIndex !== state.lastApexIdx
    && plan.index === plan.apexIndex) {
    state.lastApexIdx = plan.apexIndex;
    judgeApex(state, sample, tools);
  }
  state.lastCorner = plan.cornerId;
}

/** The car is at an apex: late, early, good, or nothing to say. */
function judgeApex(state: CueState, sample: CueSample, tools: Tools): void {
  const { plan, speedMps } = sample;
  const ratio = plan.apexMps > 0 ? speedMps / plan.apexMps : 1;
  const peak = Math.max(0, ...state.ratios);
  if (ratio > LATE_RATIO) {
    state.lateIdea = 'brakeEarlier';
    state.lastBadS = state.now;
  } else if (ratio < EARLY_RATIO && peak >= 0.95) {
    state.lateIdea = 'brakeLater';
  } else if (ratio >= PRAISE_LOW && ratio <= PRAISE_HIGH && state.now - state.lastBadS > 6
    && state.now > 8) {
    praiseCorner(state, sample, tools);
    return;
  }
  state.goodRun = 0;
}

/** A good corner: the third in a row is said so (?praise), else every other one, rarely. */
function praiseCorner(state: CueState, sample: CueSample, tools: Tools): void {
  const share = lapShareOf(state, sample);
  if (sample.isPraising && share > PRAISE_UNTIL) return;
  if (sample.isPraising && share >= 0 && ++state.goodRun === RUN_OF_GOOD) {
    state.goodRun = 0;
    tools.want('praiseRun');
    return;
  }
  if (state.praised >= PRAISE_MAX) return;
  state.praiseTries++;
  if (state.praiseTries % 2 === 0) {
    state.praised++;
    tools.want('praise');
  }
}

/** @returns the road ahead has room to pass: a straight, and no corner for PASS_ROOM_M */
function hasRoomToPass(sample: CueSample): boolean {
  const { plan, speedMps } = sample;
  return plan.cornerId < 0 && plan.radiusM > PASS_MIN_RADIUS_M
    && (plan.minAheadM > PASS_ROOM_M || plan.minAheadMps > speedMps * PASS_ROOM_RATIO);
}

/** The traffic cues: held up behind a slower car, on its bumper, and a clean pass. */
function watchTraffic(state: CueState, sample: CueSample, dt: number, tools: Tools): void {
  const { cars, speedMps } = sample;
  const isFast = speedMps > TRAFFIC_MIN_MPS;
  const ahead = cars.filter((car) => car.alongM > 0 && Math.abs(car.lateralM) < SIDE_M);
  const near = Math.min(Infinity, ...ahead.map((car) => car.alongM));
  const canPass = hasRoomToPass(sample);
  // (held up: sat behind it, not gaining, on a road with room - he wins over GIVE THEM ROOM)
  const isHeld = isFast && near < HELD_UP_M && near > 0;
  if (tools.hold('heldup', isHeld && canPass, dt) >= HOLD_UP_SUSTAIN_S) tools.want('holdUp');
  const isCrowding = isFast && near < CLOSE_M && !canPass;
  if (tools.hold('room', isCrowding, dt) >= ROOM_SUSTAIN_S) tools.want('room');
  const next = new Map<number, number>();
  for (const car of cars) {
    const before = state.prevAlong.get(car.id);
    next.set(car.id, car.alongM);
    const isPass = before !== undefined && before > PASS_AHEAD_M && car.alongM < -PASS_AHEAD_M
      && Math.abs(car.lateralM) < PASS_LATERAL_M && state.now - state.lastBadS > 3;
    if (isPass && ++state.passTries % PASS_EVERY === 0) tools.want('passed');
  }
  state.prevAlong = next;
}
