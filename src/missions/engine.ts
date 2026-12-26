// missions/engine.ts - THE MISSION ENGINE (docs/specs/test-centre.md section 3). A
// mission is DATA (missions/types.ts); this runs one in its level: put the car on the start,
// count the rules'
// numbers from what the game already measures (the damage hits, the cones knocked, RESET, the
// wheels' ground, the speed, the lap counter, the footprint share in a box), end it on the first
// rule broken or when the goal is met, and hand the end sheet to the results screen
// (menu/missionsheet.ts). No HUD banner: the goal is painted on the road and the hints are the
// walkthrough's own cards. Restart is free: startMission() makes the state anew each time.
import { game, shared } from '../game/state.ts';
import { reset } from '../vehicle.ts';
import { FIX } from '../core/fixes.ts';
import { shareInBox } from '../world/pitpick.ts';
import { rulesSeen } from '../guide.ts';
import { LEVEL } from '../world/state.ts';
import { headlightsWanted } from '../world/daylight.ts';
import { recordPass } from '../story/store.ts';
import { DRIVING_TEST_ID } from '../story/save.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import { ARDS_MISSIONS, lapText } from './ardsdata.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import { beginLesson, clearLesson, endLesson, stepAdvanced } from './advancedglue.ts';
import type { LessonId, LessonState } from './advanced.ts';
import { ardsConeHits, clearArdsCones, conesAllowed, isOverCones, layArdsCones, stepArdsCones }
  from './ardscones.ts';
import { isOffGround } from './instructorplan.ts';
import { advanceSteps, newStepState, stepAnchor, stepLines, pitBoxOf } from './steps.ts';
import { failWords } from './sheetwords.ts';
import { newExaminerState, stepExaminer } from './examinerwatch.ts';
import { newSignalState, stepSignals } from './signals.ts';
import { beginInstructor, endInstructor, instructorLine, stepInstructor }
  from './instructorglue.ts';
import type { ExaminerState } from './examinerwatch.ts';
import type { SignalState } from './signals.ts';
import { keepFailed, keepFailValue, keepMinorTexts, newKeepState, stepKeepLeft }
  from './keepleft.ts';
import type { KeepState } from './keepleft.ts';
import type { StepState } from './steps.ts';
import type { PitBox } from '../world/pitlane.ts';
import type { ExaminerRoute, Mission, MissionSheet, MissionWhy, SheetLine } from './types.ts';

// m: a nose this far past the box's end is over the line (an advisory), and this far a fail
const OVERRUN_TOL_M = 0.15, OVERRUN_FAIL_M = 0.8;
// m: a cone shoved this far off its spot is knocked, nearer and still standing it was brushed
const CONE_MOVED_M = 1;
// s: over the limit this long in all is worth an advisory; a wheel off the road this long too
const ADVISE_SPEED_S = 0.5, ADVISE_ROAD_S = 0.1;
// km/h: a car under this was standing still: a hit on it was the other one's doing
const STANDING_KMH = 2;
// m/s: a learner slower than this is standing still
const STANDING_MPS = 1;
// km/h in a mile an hour
const KMH_PER_MPH = 1.609344;
// km/h to m/s
const KMH = 3.6;
// the most rule names the sheet's one row lists while they are all kept
const MAX_TOUCH_LABELS = 3;

/** One run's counters. */
interface Run {
  mission: Mission; t: number; hits0: number; touches0: number; coneBase: Set<object>;
  cuts0: number; lapS: number;
  resets: number; still: number; share: number; fast: number; slow: number; off: number;
  offMax: number; topKmh: number; overMax: number; hitsSeen: number; prevKmh: number;
  struck: number;
  // a test's minor faults: the tops (km/h) of each spell over the limit, each wheel-off spell
  spell: number; speedTops: number[]; offTops: number[]; offCounted: boolean;
  hinted: Set<string>; sheet: MissionSheet | null; doneAt: number; shown: boolean;
  steps: StepState;
  // ?advlicence: the lesson's state, and the instructor's closing line for the sheet
  lesson: LessonState | null; praise: string | null;
  // ?tcexaminer: keeping left, the signals judged, what the examiner says
  keep: KeepState; signals: SignalState; exam: ExaminerState;
}

// the mission chosen at launch (null: no mission), and the run in progress
let chosen: Mission | null = null;
let run: Run | null = null;

/**
 * Chooses the mission the next restart runs (a launch's option).
 * @param missionId the mission id, or null / '' for none
 */
export function setMission(missionId: string | null | undefined): void {
  chosen = missionId ? missionById(missionId) : null;
  if (!chosen) run = null;
}

/** @returns the mission chosen (a launch's), or null */
export const chosenMission = (): Mission | null => chosen;

/** @returns the missions of a level, in order */
export const missionsOf = (levelId: string): Mission[] =>
  TEST_CENTRE_MISSIONS.filter((one) => one.levelId === levelId);

/** @returns a mission by its id, or null */
export const missionById = (missionId: string): Mission | null =>
  TEST_CENTRE_MISSIONS.find((one) => one.id === missionId)
    ?? ARDS_MISSIONS.find((one) => one.id === missionId)
    ?? ADV_MISSIONS.find((one) => one.id === missionId) ?? null;

/** @returns the walkthrough's rules key of the mission being run (guide.ts RULES), or null */
export const missionKey = (): string | null => (chosen && !chosen.lent
  && (!chosen.advanced || FIX.advlessons2) && LEVEL.id === chosen.levelId ? chosen.id : null);

/** @returns the run's finished sheet, once the sheet is due; null otherwise */
export function dueSheet(): MissionSheet | null {
  if (!run || !run.sheet || run.shown) return null;
  return performance.now() - run.doneAt >= SHEET_DELAY_MS ? run.sheet : null;
}
// ms: how long the world shows the end before its sheet comes up
const SHEET_DELAY_MS = 900;
/** The sheet has been put up (once). */
export function sheetShown(): void {
  if (run) run.shown = true;
}

/**
 * RESTART's field: the counters from nothing and the car on the mission's start. Called every
 * time the event starts, so a retry leaves nothing of the last run behind.
 */
export function startMission(): void {
  // (a mission started again: its start cards come up again, ?tcmissions2)
  const again = run !== null;
  run = null;
  shared.cutsJudged = false;
  game.coneTally = undefined;
  clearArdsCones();
  clearLesson();
  const mission = chosen;
  if (!mission || shared.mode !== 'session' || LEVEL.id !== mission.levelId) return;
  const { x, y, heading } = mission.start;
  if (!mission.lent) {
    reset(game.car, x, y, heading);
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  }
  shared.cutsJudged = !!mission.rules.cuts;
  if (mission.rules.courseCones) layArdsCones();
  run = newRun(mission);
  if (mission.advanced) run.lesson = beginLesson(mission.id as LessonId);
  if (FIX.instructor) beginInstructor(mission);
  if (again && wantsStartCards(mission)) shared.rulesPending = mission.id;
}

/** @returns a restarted driving mission brings its start cards up again (?tcmissions2) */
function wantsStartCards(mission: Mission): boolean {
  const setting = shared.settings.rules;
  const wantsCards = setting === '1' || (setting !== '0' && !navigator.webdriver);
  return FIX.tcmissions2 && !mission.lent && !mission.advanced && wantsCards;
}

/**
 * A run's counters from nothing.
 * @param mission the mission
 * @returns the run
 */
function newRun(mission: Mission): Run {
  const { x, y } = mission.start;
  return { mission, t: 0, cuts0: game.car._cuts || 0, lapS: 0, hits0: game.car.dmgHits || 0,
    touches0: game.car.dmgTouches || 0,
    coneBase: new Set(movedCones()), resets: 0, still: 0, share: 0, fast: 0, slow: 0, off: 0,
    offMax: 0, topKmh: 0, overMax: -Infinity, hitsSeen: game.car.dmgHits || 0, prevKmh: 0,
    struck: 0, spell: 0, speedTops: [], offTops: [], offCounted: false, hinted: new Set(),
    sheet: null,
    doneAt: 0, shown: false, steps: newStepState(x, y), keep: newKeepState(), lesson: null,
    praise: null,
    signals: newSignalState(), exam: newExaminerState() };
}

/** @returns the cones that have been touched (moved, however little) */
function movedCones(): object[] {
  return game.cones.list.filter((obj) => obj.kind === 'cone' && (obj.moved || obj.down > 0.5));
}

/**
 * The cones this run touched.
 * @param active the run
 * @returns how many were knocked (toppled or shoved) and how many only brushed
 */
function conesTouched(active: Run): { knocked: number; brushed: number } {
  let knocked = 0, brushed = 0;
  for (const obj of movedCones() as typeof game.cones.list) {
    if (active.coneBase.has(obj)) continue;
    const shoved = Math.hypot(obj.x - (obj.hx ?? obj.x), obj.y - (obj.hy ?? obj.y)) > CONE_MOVED_M;
    if (obj.down > 0.5 || shoved) knocked++;
    else brushed++;
  }
  return { knocked, brushed };
}

/** The RESET button was used (game/session.ts doReset). */
export function noteMissionReset(): void {
  if (run && !run.sheet) run.resets++;
}

/** @returns the step a steps goal is at: the car's share, heading off, advisories (tools) */
export const missionProgress = (): { step: number; share: number; angleDeg: number;
  advice: string[] } | null => (run ? { step: run.steps.index, share: run.steps.share,
  angleDeg: run.steps.angleDeg, advice: [...run.steps.advice.values()] } : null);

/**
 * Whether a mission (?advlessons2: the advanced lessons, the driving tests, the ARDS legs) waits
 * for its walkthrough cards: the cards open when the camera's fly-in lands, and until then the
 * mission's clock and the car stand still (game/loop.ts), so the player loses no time to the
 * cards. A restart has no cards, so it starts at once.
 * @returns true while the mission is held for the cards
 */
export const missionWaitsForCards = (): boolean => FIX.advlessons2 && !!run && !run.sheet
  && !!(shared.rulesPending || shared.guidePending) && !!shared.renderer?.flying;

/** @returns the advanced lesson's state of the run, or null (tools) */
export const lessonStateNow = (): LessonState | null => run?.lesson ?? null;

/** @returns the seconds the run has been going, in sim time (tools) */
export const missionSeconds = (): number => (run ? run.t : 0);

/** @returns the mission is running (its sheet not yet made) */
export const missionRunning = (): boolean => !!run && !run.sheet;

/** @returns the goal's box as the pit-box shape shareInBox reads */
function boxOf(mission: Mission): PitBox | null {
  const goal = mission.goal;
  return goal.kind === 'stop' ? pitBoxOf(goal.box) : null;
}

/**
 * How far the car's nose is past the far end of a stop box, m (negative: short of it).
 * @param mission the mission (a stop goal)
 * @returns m past the end
 */
function nosePast(mission: Mission): number {
  const goal = mission.goal;
  if (goal.kind !== 'stop') return -Infinity;
  const car = game.car, box = goal.box;
  const noseX = car.x + Math.cos(car.heading) * car.spec.len / 2 - box.x,
    noseY = car.y + Math.sin(car.heading) * car.spec.len / 2 - box.y;
  return noseX * Math.cos(box.heading) + noseY * Math.sin(box.heading) - box.len / 2;
}

/**
 * Ends the run: its sheet is made now, the world stands still behind it.
 * @param why why it ended
 */
function finish(why: MissionWhy): void {
  if (!run) return;
  // (?story: a pass is written into the Story save; the driving test earns the licence, and
  // as the lessons before it are optional, passing it ticks them all)
  const isLicence = why === 'done' && recordPass(run.mission.id);
  const lap = shared.lapState;
  const isLapDone = why === 'done' || why === 'slow';
  run.lapS = isLapDone && lap.lastTime !== null ? lap.lastTime : lap.lapTime;
  shared.cutsJudged = false;
  if (why === 'done' && run.mission.id === DRIVING_TEST_ID) {
    for (const lesson of missionsOf(run.mission.levelId)) recordPass(lesson.id);
  }
  if (run.lesson) run.praise = endLesson(run.lesson, why);
  run.sheet = makeSheet(run, why, isLicence);
  if (FIX.instructor) endInstructor(run.mission, why);
  run.doneAt = performance.now();
}

/** @returns the car's nose is well past the far end of the stop box */
function overran(active: Run): boolean {
  return active.mission.goal.kind === 'stop' && active.overMax > OVERRUN_FAIL_M;
}

/** @returns a cone too many was knocked (the driving test: any; the race licence test: a few) */
function conesFail(active: Run): boolean {
  const { rules } = active.mission;
  return (!!rules.cones && conesTouched(active).knocked > 0)
    || (!!rules.courseCones && isOverCones());
}

/**
 * The first rule this step broke, or null.
 * @param active the run
 * @returns why, or null
 */
function brokenRule(active: Run): MissionWhy | null {
  const { rules } = active.mission, car = game.car;
  if (rules.contact && (car.dmgHits || 0) > active.hits0) return 'contact';
  if (conesFail(active)) return 'cones';
  if (rules.reset && active.resets > 0) return 'reset';
  if (rules.cuts && (car._cuts || 0) > active.cuts0) return 'cut';
  if (rules.speed && active.fast > rules.speed.graceS) return 'speed';
  if (rules.road && active.off > rules.road.graceS) return 'road';
  return brokenLaterRule(active);
}

/** @returns why the run fails on keeping left, its minor faults or an overrun, or null */
function brokenLaterRule(active: Run): MissionWhy | null {
  const { rules } = active.mission;
  if (rules.keepLeft && keepFailed(active.keep, rules.keepLeft)) return 'wrongside';
  // (signal faults never fail a test alone, ?tcexaminer: one minor of another kind is needed)
  const minors = minorTexts(active).length;
  if (rules.minors !== undefined && minors >= rules.minors
    && minors > active.signals.faults.length) return 'minors';
  return overran(active) ? 'overrun' : null;
}

/**
 * The goal is met this step.
 * @param active the run
 * @returns true when met
 */
function goalMet(active: Run): boolean {
  const goal = active.mission.goal;
  // (open track: lap 1 is the out lap from the pits, never judged; each lap from the line is)
  if (goal.kind === 'lap') return shared.lapState.lap >= (shared.openTrack ? 3 : 2);
  if (goal.kind === 'steps') return active.steps.index >= goal.steps.length;
  if (goal.kind === 'lesson') return !!active.lesson?.done;
  return active.still >= goal.stillS && active.share >= goal.minShare;
}

/** @returns the goal is a lap with a time to beat */
const isTimedLap = (goal: Mission['goal']): boolean => goal.kind === 'lap'
  && goal.targetS !== undefined;

/** @returns a timed lap was finished over its target time */
function isLapTooSlow(active: Run): boolean {
  const goal = active.mission.goal;
  return goal.kind === 'lap' && goal.targetS !== undefined
    && (shared.lapState.lastTime ?? Infinity) > goal.targetS;
}

/**
 * A hit on a car that was standing still is the other car's doing: it is not counted against the
 * run (an advisory on the sheet says so).
 * @param active the run
 */
function noteStruck(active: Run): void {
  const hitsNow = game.car.dmgHits || 0;
  if (hitsNow <= active.hitsSeen) return;
  if (active.prevKmh < STANDING_KMH) {
    active.struck += hitsNow - active.hitsSeen;
    active.hits0 += hitsNow - active.hitsSeen;
  }
  active.hitsSeen = hitsNow;
}

/**
 * A test counts each spell over the limit and each spell with a wheel off the road as one minor
 * fault (not their totals): the top speed of each spell is kept.
 * @param active the run
 * @param kmh the car's speed, km/h
 * @param dt the step, s
 */
function countSpells(active: Run, kmh: number, dt: number): void {
  const { speed } = active.mission.rules;
  if (speed && kmh > speed.adviseKmh) {
    active.spell += dt;
    if (active.spell >= ADVISE_SPEED_S && active.spell - dt < ADVISE_SPEED_S) {
      active.speedTops.push(kmh);
    }
    if (active.spell >= ADVISE_SPEED_S) {
      active.speedTops[active.speedTops.length - 1] = Math.max(
        active.speedTops[active.speedTops.length - 1], kmh);
    }
  } else active.spell = 0;
  const adviseS = active.mission.rules.road?.adviseS ?? ADVISE_ROAD_S;
  if (active.off === 0) active.offCounted = false;
  else if (active.off >= adviseS && !active.offCounted) {
    active.offCounted = true;
    active.offTops.push(active.off);
  } else if (active.offCounted) active.offTops[active.offTops.length - 1] = active.off;
}

/**
 * The road rule's counting for one step.
 * @param active the run
 * @param dt the step, s
 */
function countRoad(active: Run, dt: number): void {
  const road = active.mission.rules.road;
  if (!road) return;
  const surfs = (game.car.wheelSurf || []) as { id?: string }[];
  const isOff = road.allWheels ? surfs.length > 0 && surfs.every((ground) =>
    isOffGround(ground?.id)) : surfs.some((ground) => ground && ground.id !== undefined
    && !road.surfaces.includes(ground.id));
  active.off = isOff ? active.off + dt : 0;
  active.offMax = Math.max(active.offMax, active.off);
}

/**
 * The speed and the road rules' counting for one step.
 * @param active the run
 * @param kmh the car's speed, km/h
 * @param dt the step, s
 */
function countRoadAndSpeed(active: Run, kmh: number, dt: number): void {
  const { rules } = active.mission;
  const overFail = !!rules.speed && kmh > rules.speed.failKmh;
  const overAdvise = !!rules.speed && kmh > rules.speed.adviseKmh;
  if (overFail) active.fast += dt;
  if (overAdvise) active.slow += dt;
  countRoad(active, dt);
  if (rules.minors !== undefined) countSpells(active, kmh, dt);
}

/** @returns the places of the cars standing still: the parked cars and the learners at rest */
function stoppedCars(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = game.traffic.parked.map((entry: { car: { x: number;
    y: number } }) => entry.car);
  const world = game.traffic.roamWorld();
  for (const roamCar of world ? world.cars : []) {
    if (Math.hypot(roamCar.car.vx, roamCar.car.vy) < STANDING_MPS) out.push(roamCar.car);
  }
  return out;
}

/**
 * Keeping left, one step (?tcexaminer; missions/keepleft.ts).
 * @param active the run
 * @param dt the step, s
 */
function countKeepLeft(active: Run, dt: number): void {
  const rule = active.mission.rules.keepLeft, car = game.car;
  if (!rule) return;
  stepKeepLeft(active.keep, LEVEL, { x: car.x, y: car.y, vx: car.vx, vy: car.vy,
    heading: car.heading, halfWidthM: car.spec.wid / 2 }, stoppedCars(), dt, rule);
}

/**
 * Counts one step of the car against the rules' numbers.
 * @param active the run
 * @param dt the step, s
 */
function count(active: Run, dt: number): void {
  const { goal } = active.mission, car = game.car, kmh = Math.hypot(car.vx, car.vy) * KMH;
  active.t += dt;
  noteStruck(active);
  active.prevKmh = kmh;
  active.topKmh = Math.max(active.topKmh, kmh);
  countRoadAndSpeed(active, kmh, dt);
  if (active.mission.rules.keepLeft) countKeepLeft(active, dt);
  if (goal.kind === 'stop') {
    active.overMax = Math.max(active.overMax, nosePast(active.mission));
    active.share = shareInBox(car, boxOf(active.mission)!);
    active.still = kmh < goal.maxKmh ? active.still + dt : 0;
  }
}

/** @returns the place a hint is measured from (a stop box, the step in hand), or null */
function hintAnchor(active: Run): { x: number; y: number } | null {
  const { goal } = active.mission;
  if (goal.kind === 'stop') return goal.box;
  const step = goal.kind === 'steps' ? goal.steps[active.steps.index] : undefined;
  return step ? stepAnchor(step) : null;
}

/**
 * The walkthrough's mid-run card, once, as the car nears the goal (a hint is a rules card, shown
 * on the same terms as the first ones: the setting, and not before it was seen).
 * @param active the run
 */
function hint(active: Run): void {
  const { hints } = active.mission;
  if (shared.guide.active) return;
  const anchor = hintAnchor(active);
  if (!anchor) return;
  const away = Math.hypot(game.car.x - anchor.x, game.car.y - anchor.y);
  for (const one of hints) {
    if (active.hinted.has(one.rules) || away > one.toGoalM
      || (one.step !== undefined && one.step !== active.steps.index)) continue;
    active.hinted.add(one.rules);
    const setting = shared.settings.rules;
    if (setting === '1' || (setting !== '0' && !rulesSeen(one.rules)
      && !navigator.webdriver)) shared.guide.openRules(one.rules);
  }
}

/**
 * The examiner's watching, one step (?tcexaminer): the signals judged, the way kept, and what he
 * says (missions/signals.ts, missions/examinerwatch.ts).
 * @param active the run
 * @param watch the mission's way and signal spots
 * @param dt the step, s
 */
function stepWatch(active: Run, watch: ExaminerRoute, dt: number): void {
  const car = game.car, { steps } = active;
  const signalCar = { t: active.t, indicator: car.indicator || 0, x: car.x, y: car.y,
    speedMps: Math.hypot(car.vx, car.vy), stepIndex: steps.index, hillPhase: steps.hillPhase,
    hillX: steps.hillX, hillY: steps.hillY,
    needsLights: headlightsWanted() && !car.lightsOn };
  stepSignals(active.signals, watch.spots, signalCar);
  const lines = active.mission.examiner;
  if (lines) stepExaminer(active.exam, lines, watch, active.signals, signalCar,
    { over: active.spell >= ADVISE_SPEED_S, dt, help: active.steps.help });
}

/**
 * One step of an advanced licence lesson (?advlicence): its reader, the skid lesson's slide
 * written down once it is caught, and why it failed.
 * @param active the run
 * @param dt the step, s
 * @returns 'lesson' when the lesson failed, else null
 */
function stepLessonRun(active: Run, dt: number): MissionWhy | null {
  const lesson = active.lesson;
  if (!lesson) return null;
  stepAdvanced(lesson, dt);
  return lesson.fail ? 'lesson' : null;
}

/**
 * One sim step of the running mission.
 * @param dt the step, s
 */
export function stepMission(dt: number): void {
  const active = run;
  if (!active || active.sheet || shared.mode !== 'session') return;
  count(active, dt);
  if (active.mission.rules.courseCones) {
    game.coneTally = { hits: stepArdsCones(shared.lapState.lap, dt), allowed: conesAllowed() };
  }
  const { goal } = active.mission;
  const broken = brokenRule(active) ?? stepLessonRun(active, dt)
    ?? (goal.kind === 'steps' ? advanceSteps(goal.steps, active.steps, dt) : null);
  if (FIX.tcexaminer && active.mission.watch) stepWatch(active, active.mission.watch, dt);
  if (FIX.instructor && !active.lesson) stepInstructor(active.mission, dt, active.exam.say);
  if (broken) finish(broken);
  else if (goalMet(active)) finishMet(active);
  else hint(active);
}

/** The goal is met: done, or too slow (open track: a clean lap over the time is not the one). */
function finishMet(active: Run): void {
  const isSlow = isLapTooSlow(active);
  if (!(shared.openTrack && isSlow)) finish(isSlow ? 'slow' : 'done');
}

// the headline and the line's wording for each end
const HEADLINE: Record<MissionWhy, string> = {
  done: 'PASSED', contact: 'FAILED: YOU HIT SOMETHING', cones: 'FAILED: YOU KNOCKED A CONE',
  reset: 'FAILED: YOU USED RESET',
  overrun: 'FAILED: PAST THE END OF THE BOX', speed: 'FAILED: OVER THE SPEED LIMIT',
  road: 'FAILED: OFF THE ROAD', lines: 'FAILED: ACROSS THE NEXT BAY',
  gate: 'FAILED: YOU MISSED A GATE', botched: 'FAILED: BADLY PARKED',
  weave: 'FAILED: YOU DID NOT WEAVE THE CONES', minors: 'FAILED: TOO MANY MINOR FAULTS',
  wrongside: 'FAILED: YOU DROVE ON THE WRONG SIDE OF THE ROAD',
  cut: 'FAILED: TRACK LIMITS', slow: 'FAILED: TOO SLOW', lesson: 'NOT YET',
};

// (the race licence test's own words where the driving test's do not fit)
const LENT_HEADLINE: Partial<Record<MissionWhy, string>> = {
  cones: 'FAILED: TOO MANY CONES', road: 'FAILED: OFF THE TRACK',
};

/** @returns how the run ended, in words */
const headlineOf = (mission: Mission, why: MissionWhy): string =>
  (mission.lent && LENT_HEADLINE[why]) || HEADLINE[why];

/**
 * The touch rules' lines: one row while they are all kept, else a row for each one broken.
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function touchLines(active: Run, why: MissionWhy): SheetLine[] {
  const { rules, goal } = active.mission;
  const hits = (game.car.dmgHits || 0) - active.hits0, cones = conesTouched(active).knocked;
  const touch: SheetLine[] = [];
  if (rules.contact) touch.push({ label: 'HITS', value: String(hits || 'NONE'), ok: !hits });
  if (rules.cones) touch.push({ label: 'CONES', value: String(cones || 'NONE'), ok: !cones });
  if (rules.reset) touch.push({ label: 'RESET', value: active.resets ? 'USED' : 'NOT USED',
    ok: !active.resets });
  if (goal.kind === 'steps' && goal.steps.some((one) => one.kind === 'park' && one.keepOut)) {
    const crossed = why === 'lines';
    touch.push({ label: 'LINES', value: crossed ? 'ACROSS' : 'KEPT', ok: !crossed });
  }
  if (!touch.every((line) => line.ok)) return touch.filter((line) => !line.ok);
  // (a long list of rules would push the sheet's table wider than a phone held upright)
  return [touch.length > MAX_TOUCH_LABELS ? { label: 'THE RULES', value: 'ALL KEPT', ok: true }
    : { label: touch.map((line) => line.label).join(' \u00b7 '), value: 'NONE', ok: true }];
}

/** @returns km/h as whole miles an hour */
const mphOf = (kmh: number): number => Math.round(kmh / KMH_PER_MPH);

/**
 * The advisories of the touch rules: a light touch, a hit while standing still, cones brushed.
 * @param active the run
 * @returns the texts
 */
function touchAdvice(active: Run): string[] {
  const { rules } = active.mission, out: string[] = [];
  const touched = (game.car.dmgTouches || 0) > active.touches0;
  if (rules.contact && active.struck) out.push('HIT WHILE STANDING STILL: NOT COUNTED');
  else if (rules.contact && touched && (game.car.dmgHits || 0) === active.hits0) {
    out.push('A LIGHT TOUCH');
  }
  const { brushed } = conesTouched(active);
  if (rules.cones && brushed && rules.minors !== undefined) {
    for (let i = 0; i < brushed; i++) out.push('A CONE BRUSHED');
  } else if (rules.cones && brushed) {
    out.push(brushed === 1 ? 'A CONE BRUSHED' : brushed + ' CONES BRUSHED');
  }
  return out;
}

/**
 * The minor faults of a run that did not fail on them: a light touch, a cone brushed, a while
 * over the limit, a wheel off the road a moment, a nose over the line, a crooked park.
 * @param active the run
 * @returns the advisory lines
 */
function advisoriesOf(active: Run): SheetLine[] {
  // (a test's are its MINOR faults)
  const label = active.mission.rules.minors !== undefined ? 'MINOR' : 'ADVISORY';
  return minorTexts(active, true).map((text) => ({ label, value: text, ok: true,
    advisory: true }));
}

/**
 * Every minor fault or advisory of a run so far, as the texts the sheet lists.
 * @param active the run
 * @param isFinal the run is over (the nose over a line is listed then, not counted live)
 * @returns the texts
 */
function minorTexts(active: Run, isFinal = false): string[] {
  const { rules } = active.mission, out = touchAdvice(active);
  const isTest = rules.minors !== undefined;
  if (isTest && rules.speed) {
    for (const top of active.speedTops) out.push('OVER ' + mphOf(rules.speed.adviseKmh)
      + ' MPH (TOP ' + mphOf(top) + ' MPH)');
  } else if (rules.speed && active.slow >= ADVISE_SPEED_S) {
    out.push('OVER ' + mphOf(rules.speed.adviseKmh) + ' MPH FOR ' + active.slow.toFixed(1)
      + ' S (TOP ' + mphOf(active.topKmh) + ' MPH)');
  }
  if (isTest && rules.road) {
    for (const spell of active.offTops) {
      out.push('A WHEEL OFF THE ROAD (' + spell.toFixed(1) + ' S)');
    }
  } else if (rules.road && !rules.road.allWheels && active.offMax >= ADVISE_ROAD_S) {
    out.push('A WHEEL OFF THE ROAD (' + active.offMax.toFixed(1) + ' S)');
  }
  if (isFinal && active.overMax > OVERRUN_TOL_M) out.push('NOSE OVER THE LINE');
  out.push(...keepMinorTexts(active.keep));
  out.push(...active.steps.advice.values());
  out.push(...active.signals.faults);
  return out;
}

/** @returns the sheet's row for keeping left, when it failed the run */
function keepLine(active: Run, why: MissionWhy): SheetLine[] {
  const rule = active.mission.rules.keepLeft;
  return rule && why === 'wrongside' ? [{ label: 'KEEPING LEFT', ok: false,
    value: keepFailValue(active.keep, rule) }] : [];
}

/** @returns the sheet's row for the track limits (a mission that judges them) */
function cutLines(active: Run, why: MissionWhy): SheetLine[] {
  const { rules } = active.mission;
  const cones: SheetLine[] = rules.courseCones ? [{ label: 'CONES HIT', ok: why !== 'cones',
    value: ardsConeHits(why === 'done' || why === 'slow')
      + ' (' + conesAllowed() + ' ALLOWED)' }] : [];
  return rules.cuts ? [...cones, { label: 'TRACK LIMITS',
    value: why === 'cut' ? 'CUT' : 'KEPT', ok: why !== 'cut' }] : [];
}

/**
 * A timed lap's lines: your lap against the time to beat.
 * @param active the run
 * @param targetS the time to beat, s
 * @param why why it ended
 * @returns the lines
 */
function timedLapLines(active: Run, targetS: number, why: MissionWhy): SheetLine[] {
  const isLapDone = why === 'done' || why === 'slow';
  return [{ label: 'YOUR LAP', ok: why === 'done',
    value: isLapDone ? lapText(active.lapS) : 'NOT FINISHED' },
  { label: 'TIME TO BEAT', value: lapText(targetS), ok: true }];
}

/**
 * The sheet's lines for the goal itself.
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function goalLines(active: Run, why: MissionWhy): SheetLine[] {
  const { goal } = active.mission, out: SheetLine[] = [];
  if (goal.kind === 'stop') {
    out.push({ label: 'IN THE BOX', value: Math.round(active.share * 100) + '% (NEED '
      + Math.round(goal.minShare * 100) + '%)', ok: active.share >= goal.minShare });
    out.push({ label: 'STOPPED', value: Math.min(active.still, goal.stillS).toFixed(1) + ' S OF '
      + goal.stillS + ' S', ok: active.still >= goal.stillS });
    if (why === 'overrun') out.push({ label: 'NOSE PAST THE END', value: 'YES', ok: false });
  } else if (goal.kind === 'steps') out.push(...stepLines(goal.steps, active.steps));
  else if (goal.kind === 'lap' && goal.targetS !== undefined) {
    out.push(...timedLapLines(active, goal.targetS, why));
  } else out.push({ label: 'THE LAP', value: why === 'done' ? 'DONE' : 'NOT FINISHED',
    ok: why === 'done' });
  return out;
}

/**
 * An advanced licence lesson's lines: what is ticked and what is not and why, the numbers, and
 * the instructor's word (the tip that follows from what went wrong, or the praise).
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function lessonSheetLines(active: Run, why: MissionWhy): SheetLine[] {
  const lesson = active.lesson!, out: SheetLine[] = lesson.lines.map((line) => ({ label: line.label,
    value: line.value, ok: line.ok }));
  if (why === 'contact' || why === 'reset') {
    out.push({ label: why === 'reset' ? 'RESET' : 'HITS', value: why === 'reset' ? 'USED' : 'YES',
      ok: false });
  }
  if (active.praise) out.push({ label: 'ADVICE', value: active.praise, ok: true, advisory: true });
  return out;
}

/**
 * The sheet's lines: the goal's, the touch rules (one row while they are all kept), then the
 * road and speed rules, each marked ok or not.
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function linesOf(active: Run, why: MissionWhy): SheetLine[] {
  if (active.lesson) return lessonSheetLines(active, why);
  const { rules, goal } = active.mission, out: SheetLine[] = [];
  out.push(...goalLines(active, why));
  out.push(...touchLines(active, why));
  out.push(...cutLines(active, why));
  // (a test shows the road and speed rows only when one of them failed it: room for the minors)
  const isTest = rules.minors !== undefined;
  if (rules.road && (!isTest || why === 'road')) {
    out.push({ label: rules.road.allWheels ? 'OFF THE TRACK' : 'OFF THE ROAD',
      value: active.offMax.toFixed(1) + ' S (MAX '
      + rules.road.graceS + ' S)', ok: why !== 'road' });
  }
  if (rules.speed && (!isTest || why === 'speed')) {
    out.push({ label: 'OVER ' + mphOf(rules.speed.failKmh) + ' MPH',
      value: active.fast.toFixed(1) + ' S (MAX ' + rules.speed.graceS + ' S)',
      ok: why !== 'speed' });
  }
  out.push(...keepLine(active, why));
  // (one rounding for the time everywhere: a tenth; a timed lap says its time above)
  if (!isTimedLap(goal)) out.push({ label: 'TIME', value: active.t.toFixed(1) + ' S', ok: true });
  if (rules.minors !== undefined) out.push({ label: 'MINOR FAULTS', ok: why !== 'minors',
    value: minorTexts(active).length + ' (FAIL AT ' + rules.minors + ')' });
  if (why === 'done' || rules.minors !== undefined) out.push(...advisoriesOf(active));
  // (gentle advice on signalling: shown, never counted)
  out.push(...active.signals.advice.map((text) => ({ label: 'ADVICE', value: text, ok: true,
    advisory: true })));
  return out;
}

/** @returns which licence a pass earned, as the sheet's field (none when no licence came) */
function licenceFields(mission: Mission, isLicence: boolean): Partial<MissionSheet> {
  if (!isLicence) return {};
  if (mission.advanced) return { advancedLicence: true };
  return mission.lent ? { ardsLicence: true } : { licence: true };
}

/** @returns a lesson's headline: ticked, or not yet and what stopped it */
function advancedHeadline(active: Run, why: MissionWhy): string {
  if (why === 'done') return 'TICKED';
  return 'NOT YET: ' + (active.lesson?.fail?.why ?? HEADLINE[why].replace('FAILED: ', ''));
}

/**
 * The end sheet of a run.
 * @param active the run
 * @param why why it ended
 * @param isLicence the driving licence was earned by this pass
 * @returns the sheet
 */
function makeSheet(active: Run, why: MissionWhy, isLicence: boolean): MissionSheet {
  const mission = active.mission, lines = linesOf(active, why);
  if (isLicence) lines.unshift({ label: mission.advanced ? 'ADVANCED LICENCE' : mission.lent
    ? 'ARDS RACE LICENCE' : 'DRIVING LICENCE', value: 'EARNED', ok: true });
  const advice = lines.filter((line) => line.advisory && line.label !== 'ADVICE').length;
  const [one, many] = mission.rules.minors !== undefined
    ? [' MINOR FAULT', ' MINOR FAULTS'] : [' ADVISORY', ' ADVISORIES'];
  const headline = mission.advanced ? advancedHeadline(active, why) : why === 'done' && advice
    ? 'PASSED, ' + advice + (advice === 1 ? one : many) : headlineOf(mission, why);
  const sheet: MissionSheet = { id: mission.id, title: mission.title, pass: why === 'done', why,
    headline, lines,
    timeS: active.t, next: why === 'done' ? mission.next ?? null : null,
    ...licenceFields(mission, isLicence),
    ...(mission.goal.kind === 'lap' && mission.goal.targetS !== undefined
      ? { targetS: mission.goal.targetS } : {}) };
  return FIX.licflow && why !== 'done' ? { ...sheet, ...failWords(sheet) } : sheet;
}

/**
 * What the examiner says now (?tcexaminer): the line of the step in hand, near its junction.
 * @returns the words, or null when there is none (or the guide's cards are up)
 */
export function examinerLine(): string | null {
  const active = run;
  if (active && !active.sheet && (active.mission.advanced
    || (FIX.instructor && active.mission.lent))) return instructorLine();
  if (!FIX.tcexaminer || !active || active.sheet || !active.mission.examiner) return null;
  return active.exam.say;
}

/** @returns the box's title: TEACHER in lessons 1 to 4, EXAMINER in the test (?tcexaminer) */
export const examinerTitle = (): string => (run?.mission.lent || run?.mission.advanced
  ? 'INSTRUCTOR'
  : run?.mission.teacher ? 'TEACHER' : 'EXAMINER');

/** @returns the keeping-left numbers of the run (tools): m left of the centre line, the longest
 * spells over the line and on the wrong side, the minors so far */
export const keepProgress = (): { left: number; judged: boolean; wrongMax: number;
  wrongWayMax: number; minors: number[] } | null => (run ? { left: run.keep.left,
  judged: run.keep.judged, wrongMax: run.keep.wrongMax, wrongWayMax: run.keep.wrongWayMax,
  minors: [...run.keep.minorTops] } : null);
