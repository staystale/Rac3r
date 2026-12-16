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
import { isAtFault, takeFault } from '../contactfault.ts';
import { shareInBox } from '../world/pitpick.ts';
import { rulesSeen } from '../guide.ts';
import { LEVEL } from '../world/state.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import { advanceSteps, newStepState, stepAnchor, stepLines, pitBoxOf } from './steps.ts';
import { examinerSays } from './examiner.ts';
import { keepFailed, keepFailValue, keepMinorTexts, newKeepState, stepKeepLeft }
  from './keepleft.ts';
import type { KeepState } from './keepleft.ts';
import type { StepState } from './steps.ts';
import type { PitBox } from '../world/pitlane.ts';
import type { Mission, MissionSheet, MissionWhy, SheetLine } from './types.ts';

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
// ?tcfault: after a learner's at-fault hit what the shove knocks on is not counted (off the road, a
// speed spell, a cone, a car it pushes you into) for SHOVE_BASE_S plus the time the car's own
// grip takes to take out the speed change of the hit (deltaV / SHOVE_DECEL_MS2, a tyre's braking
// about 5 m/s2), at most SHOVE_MAX_S. Measured: tools/scratch/ee-tcfault.mjs 'shove'
const SHOVE_BASE_S = 0.5, SHOVE_DECEL_MS2 = 5, SHOVE_MAX_S = 3;
// the most rule names the sheet's one row lists while they are all kept
const MAX_TOUCH_LABELS = 3;

/** One run's counters. */
interface Run {
  mission: Mission; t: number; hits0: number; touches0: number; coneBase: Set<object>;
  resets: number; still: number; share: number; fast: number; slow: number; off: number;
  offMax: number; topKmh: number; overMax: number; hitsSeen: number; prevKmh: number;
  struck: number;
  // ?tcfault: the hits a learner car made on you (not counted), and the touches seen so far
  learnerHits: number; touchesSeen: number; lastContact: string;
  // the sim time the shove window lasts to, the car's velocity last step, and whether the window
  // kept anything off the run
  shoveUntil: number; prevVx: number; prevVy: number; knockOn: boolean;
  // a wheel-off spell that began in the window is the shove's until the wheels are back on
  offCarried: boolean;
  // a test's minor faults: the tops (km/h) of each spell over the limit, each wheel-off spell
  spell: number; speedTops: number[]; offTops: number[]; offCounted: boolean;
  hinted: Set<string>; sheet: MissionSheet | null; doneAt: number; shown: boolean;
  steps: StepState;
  // ?tcexaminer: keeping left
  keep: KeepState;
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
  TEST_CENTRE_MISSIONS.find((one) => one.id === missionId) ?? null;

/** @returns the walkthrough's rules key of the mission being run (guide.ts RULES), or null */
export const missionKey = (): string | null => (chosen && LEVEL.id === chosen.levelId
  ? chosen.id : null);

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
  run = null;
  const mission = chosen;
  if (!mission || shared.mode !== 'session' || LEVEL.id !== mission.levelId) return;
  const { x, y, heading } = mission.start;
  reset(game.car, x, y, heading);
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  run = { mission, t: 0, hits0: game.car.dmgHits || 0, touches0: game.car.dmgTouches || 0,
    coneBase: new Set(movedCones()), resets: 0, still: 0, share: 0, fast: 0, slow: 0, off: 0,
    offMax: 0, topKmh: 0, overMax: -Infinity, hitsSeen: game.car.dmgHits || 0, prevKmh: 0,
    struck: 0, learnerHits: 0, lastContact: '', shoveUntil: 0, prevVx: 0, prevVy: 0,
    knockOn: false, offCarried: false, touchesSeen: game.car.dmgTouches || 0, spell: 0,
    speedTops: [], offTops: [], offCounted: false, hinted: new Set(),
    sheet: null,
    doneAt: 0, shown: false, steps: newStepState(x, y), keep: newKeepState() };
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

/**
 * @returns the step a steps goal is at: the car's share, heading off, advisories, and the hits
 * counted against the run, the hits a learner made on it and the numbers of its last contact
 * with a learner (tools)
 */
export const missionProgress = (): { step: number; share: number; angleDeg: number;
  advice: string[]; hits: number; learnerHits: number; lastContact: string } | null => (run ? {
  step: run.steps.index, share: run.steps.share, angleDeg: run.steps.angleDeg,
  advice: [...run.steps.advice.values()], hits: (game.car.dmgHits || 0) - run.hits0,
  learnerHits: run.learnerHits, lastContact: run.lastContact } : null);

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
  run.sheet = makeSheet(run, why);
  run.doneAt = performance.now();
}

/** @returns the car's nose is well past the far end of the stop box */
function overran(active: Run): boolean {
  return active.mission.goal.kind === 'stop' && active.overMax > OVERRUN_FAIL_M;
}

/**
 * The first rule this step broke, or null.
 * @param active the run
 * @returns why, or null
 */
function brokenRule(active: Run): MissionWhy | null {
  const { rules } = active.mission, car = game.car;
  if (rules.contact && (car.dmgHits || 0) > active.hits0) return 'contact';
  if (rules.cones && conesTouched(active).knocked > 0) return 'cones';
  if (rules.reset && active.resets > 0) return 'reset';
  if (rules.speed && active.fast > rules.speed.graceS) return 'speed';
  if (rules.road && active.off > rules.road.graceS) return 'road';
  return brokenLaterRule(active);
}

/** @returns why the run fails on keeping left, its minor faults or an overrun, or null */
function brokenLaterRule(active: Run): MissionWhy | null {
  const { rules } = active.mission;
  if (rules.keepLeft && keepFailed(active.keep, rules.keepLeft)) return 'wrongside';
  if (rules.minors !== undefined && minorTexts(active).length >= rules.minors) return 'minors';
  return overran(active) ? 'overrun' : null;
}

/**
 * The goal is met this step.
 * @param active the run
 * @returns true when met
 */
function goalMet(active: Run): boolean {
  const goal = active.mission.goal;
  if (goal.kind === 'lap') return shared.lapState.lap >= 2;
  if (goal.kind === 'steps') return active.steps.index >= goal.steps.length;
  return active.still >= goal.stillS && active.share >= goal.minShare;
}

/**
 * The car's latest contact (contactfault.ts), always taken off the car, so a note never outlives
 * the step after its contact.
 * @param active the run
 * @returns 'learner' when a roaming learner is at fault for it, 'car' for any other contact with a
 * car, null for none (?tcfault only)
 */
function takeContactKind(active: Run): 'learner' | 'car' | null {
  const note = takeFault(game.car);
  if (!FIX.tcfault || !note) return null;
  const world = game.traffic.roamWorld();
  if (!world || !world.cars.some((roamCar) => roamCar.car === note.other)) return 'car';
  const isYours = isAtFault(note.own, note.far);
  // (what the numbers were, for the tools)
  if ((game.car.dmgHits || 0) > active.hitsSeen) {
    active.lastContact = 'a learner: you closed ' + note.own.toFixed(2) + ' m/s, it closed '
      + note.far.toFixed(2) + ' m/s: ' + (isYours ? 'yours' : 'its fault');
  }
  return isYours ? 'car' : 'learner';
}

/** @returns the shove window of a learner's hit is open (?tcfault) */
const isShoved = (active: Run): boolean => active.t < active.shoveUntil;

/**
 * Opens (or lengthens) the shove window of a learner's at-fault hit.
 * @param active the run
 */
function openShove(active: Run): void {
  const car = game.car;
  const deltaV = Math.hypot(car.vx - active.prevVx, car.vy - active.prevVy);
  const seconds = Math.min(SHOVE_MAX_S, SHOVE_BASE_S + deltaV / SHOVE_DECEL_MS2);
  active.shoveUntil = Math.max(active.shoveUntil, active.t + seconds);
  if ((game.car.dmgHits || 0) > active.hitsSeen) {
    active.lastContact += ' (dv ' + deltaV.toFixed(2) + ' m/s, window '
      + seconds.toFixed(2) + ' s)';
  }
}

/**
 * A hit on a car that was standing still is the other car's doing: it is not counted against the
 * run (an advisory on the sheet says so).
 * @param active the run
 */
function noteStruck(active: Run): void {
  const kind = takeContactKind(active);
  const hitsNow = game.car.dmgHits || 0, touchesNow = game.car.dmgTouches || 0;
  if (kind === 'learner') openShove(active);
  // (in the window a car it pushes you into is the shove's too)
  const carried = kind === 'car' && isShoved(active);
  if (carried && hitsNow > active.hitsSeen) active.knockOn = true;
  if (kind === 'learner' || carried) {
    // (?tcfault: a learner's hit on you is no hit and no touch of yours; the sheet notes it)
    active.touches0 += touchesNow - active.touchesSeen;
    active.hits0 += hitsNow - active.hitsSeen;
    // (a scrape with no hit is noted once)
    if (kind === 'learner') {
      active.learnerHits += hitsNow > active.hitsSeen ? hitsNow - active.hitsSeen
        : (touchesNow > active.touchesSeen && !active.learnerHits ? 1 : 0);
    }
    active.hitsSeen = hitsNow;
  }
  active.touchesSeen = touchesNow;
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
 * The road rule's counting for one step (nothing counts while a learner's shove carries the car).
 * @param active the run
 * @param dt the step, s
 * @param shoved the shove window is open
 */
function countRoad(active: Run, dt: number, shoved: boolean): void {
  const road = active.mission.rules.road;
  if (!road) return;
  const surfs = (game.car.wheelSurf || []) as { id?: string }[];
  const isOff = surfs.some((ground) => ground && ground.id !== undefined
    && !road.surfaces.includes(ground.id));
  if (shoved && isOff) active.offCarried = true;
  if (!isOff) active.offCarried = false;
  if (active.offCarried) active.knockOn = true;
  active.off = isOff && !active.offCarried ? active.off + dt : 0;
  active.offMax = Math.max(active.offMax, active.off);
}

/**
 * The speed and the road rules' counting for one step: nothing counts while a learner's shove
 * carries the car (?tcfault).
 * @param active the run
 * @param kmh the car's speed, km/h
 * @param dt the step, s
 * @param shoved the shove window is open
 */
function countRoadAndSpeed(active: Run, kmh: number, dt: number, shoved: boolean): void {
  const { rules } = active.mission;
  const overFail = !!rules.speed && kmh > rules.speed.failKmh;
  const overAdvise = !!rules.speed && kmh > rules.speed.adviseKmh;
  if (shoved && (overFail || overAdvise)) active.knockOn = true;
  if (overFail && !shoved) active.fast += dt;
  if (overAdvise && !shoved) active.slow += dt;
  countRoad(active, dt, shoved);
  if (rules.minors !== undefined) countSpells(active, shoved ? 0 : kmh, dt);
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
 * @param shoved a learner's shove carries the car
 */
function countKeepLeft(active: Run, dt: number, shoved: boolean): void {
  const rule = active.mission.rules.keepLeft, car = game.car;
  if (!rule) return;
  stepKeepLeft(active.keep, LEVEL, { x: car.x, y: car.y, vx: car.vx, vy: car.vy,
    heading: car.heading, halfWidthM: car.spec.wid / 2 }, stoppedCars(), dt, rule, shoved);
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
  const shoved = isShoved(active);
  active.prevKmh = kmh;
  active.prevVx = car.vx;
  active.prevVy = car.vy;
  active.topKmh = Math.max(active.topKmh, kmh);
  if (shoved) active.coneBase = new Set([...active.coneBase, ...movedCones()]);
  countRoadAndSpeed(active, kmh, dt, shoved);
  if (active.mission.rules.keepLeft) countKeepLeft(active, dt, shoved);
  if (goal.kind === 'stop') {
    active.overMax = Math.max(active.overMax, nosePast(active.mission));
    active.share = shareInBox(car, boxOf(active.mission)!);
    active.still = kmh < goal.maxKmh ? active.still + dt : 0;
  }
}

/**
 * The walkthrough's mid-run card, once, as the car nears the goal (a hint is a rules card, shown
 * on the same terms as the first ones: the setting, and not before it was seen).
 * @param active the run
 */
function hint(active: Run): void {
  const { goal, hints } = active.mission;
  if (goal.kind === 'lap' || shared.guide.active) return;
  const anchor = goal.kind === 'stop' ? goal.box : goal.steps[active.steps.index]
    && stepAnchor(goal.steps[active.steps.index]);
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
 * One sim step of the running mission.
 * @param dt the step, s
 */
export function stepMission(dt: number): void {
  const active = run;
  if (!active || active.sheet || shared.mode !== 'session') return;
  count(active, dt);
  const { goal } = active.mission;
  const broken = brokenRule(active)
    ?? (goal.kind === 'steps' ? advanceSteps(goal.steps, active.steps, dt) : null);
  if (broken) finish(broken);
  else if (goalMet(active)) finish('done');
  else hint(active);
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
};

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
 * The note of a learner's hit on you (?tcfault): shown, never counted.
 * @param active the run
 * @returns the note's line, or none
 */
function learnerNote(active: Run): SheetLine[] {
  if (!active.learnerHits) return [];
  const value = (active.learnerHits === 1 ? 'A LEARNER HIT YOU - NOT YOUR FAULT'
    : 'A LEARNER HIT YOU ' + active.learnerHits + ' TIMES - NOT YOUR FAULT')
    + (active.knockOn ? '. WHAT IT KNOCKED ON IS NOT COUNTED' : '');
  return [{ label: 'NOTE', value, ok: true, advisory: true, note: true }];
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
  } else if (rules.road && active.offMax >= ADVISE_ROAD_S) {
    out.push('A WHEEL OFF THE ROAD (' + active.offMax.toFixed(1) + ' S)');
  }
  if (isFinal && active.overMax > OVERRUN_TOL_M) out.push('NOSE OVER THE LINE');
  out.push(...keepMinorTexts(active.keep));
  out.push(...active.steps.advice.values());
  return out;
}

/** @returns the sheet's row for keeping left, when it failed the run */
function keepLine(active: Run, why: MissionWhy): SheetLine[] {
  const rule = active.mission.rules.keepLeft;
  return rule && why === 'wrongside' ? [{ label: 'KEEPING LEFT', ok: false,
    value: keepFailValue(active.keep, rule) }] : [];
}

/**
 * The sheet's lines: the goal's, the touch rules (one row while they are all kept), then the
 * road and speed rules, each marked ok or not.
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function linesOf(active: Run, why: MissionWhy): SheetLine[] {
  const { rules, goal } = active.mission, out: SheetLine[] = [];
  if (goal.kind === 'stop') {
    out.push({ label: 'IN THE BOX', value: Math.round(active.share * 100) + '% (NEED '
      + Math.round(goal.minShare * 100) + '%)', ok: active.share >= goal.minShare });
    out.push({ label: 'STOPPED', value: Math.min(active.still, goal.stillS).toFixed(1) + ' S OF '
      + goal.stillS + ' S', ok: active.still >= goal.stillS });
    if (why === 'overrun') out.push({ label: 'NOSE PAST THE END', value: 'YES', ok: false });
  } else if (goal.kind === 'steps') out.push(...stepLines(goal.steps, active.steps));
  else out.push({ label: 'THE LAP', value: why === 'done' ? 'DONE' : 'NOT FINISHED',
    ok: why === 'done' });
  out.push(...touchLines(active, why));
  // (a test shows the road and speed rows only when one of them failed it: room for the minors)
  const isTest = rules.minors !== undefined;
  if (rules.road && (!isTest || why === 'road')) {
    out.push({ label: 'OFF THE ROAD', value: active.offMax.toFixed(1) + ' S (MAX '
      + rules.road.graceS + ' S)', ok: why !== 'road' });
  }
  if (rules.speed && (!isTest || why === 'speed')) {
    out.push({ label: 'OVER ' + mphOf(rules.speed.failKmh) + ' MPH',
      value: active.fast.toFixed(1) + ' S (MAX ' + rules.speed.graceS + ' S)',
      ok: why !== 'speed' });
  }
  out.push(...keepLine(active, why));
  // (one rounding for the time everywhere: a tenth)
  out.push({ label: 'TIME', value: active.t.toFixed(1) + ' S', ok: true });
  if (rules.minors !== undefined) out.push({ label: 'MINOR FAULTS', ok: why !== 'minors',
    value: minorTexts(active).length + ' (FAIL AT ' + rules.minors + ')' });
  if (why === 'done' || rules.minors !== undefined) out.push(...advisoriesOf(active));
  out.push(...learnerNote(active));
  return out;
}

/**
 * The end sheet of a run.
 * @param active the run
 * @param why why it ended
 * @returns the sheet
 */
function makeSheet(active: Run, why: MissionWhy): MissionSheet {
  const mission = active.mission, lines = linesOf(active, why);
  const advice = lines.filter((line) => line.advisory && !line.note).length;
  const [one, many] = mission.rules.minors !== undefined
    ? [' MINOR FAULT', ' MINOR FAULTS'] : [' ADVISORY', ' ADVISORIES'];
  const headline = why === 'done' && advice ? 'PASSED, ' + advice + (advice === 1 ? one : many)
    : HEADLINE[why];
  return { id: mission.id, title: mission.title, pass: why === 'done', why, headline, lines,
    timeS: active.t, next: why === 'done' ? mission.next ?? null : null };
}

/**
 * What the examiner says now (?tcexaminer): the line of the step in hand, near its junction.
 * @returns the words, or null when there is none (or the guide's cards are up)
 */
export function examinerLine(): string | null {
  const active = run;
  if (!FIX.tcexaminer || !active || active.sheet || !active.mission.examiner) return null;
  const car = game.car;
  return examinerSays(active.mission.examiner, active.steps.index, active.t,
    { x: car.x, y: car.y, speedMps: Math.hypot(car.vx, car.vy) });
}

/** @returns the keeping-left numbers of the run (tools): m left of the centre line, the longest
 * spells over the line and on the wrong side, the minors so far */
export const keepProgress = (): { left: number; judged: boolean; wrongMax: number;
  wrongWayMax: number; minors: number[] } | null => (run ? { left: run.keep.left,
  judged: run.keep.judged, wrongMax: run.keep.wrongMax, wrongWayMax: run.keep.wrongWayMax,
  minors: [...run.keep.minorTops] } : null);
