// missions/engine.ts - THE MISSION ENGINE (?tcmissions, docs/specs/test-centre.md section 3). A
// mission is DATA (missions/types.ts); this runs one in its level: put the car on the start,
// count the rules'
// numbers from what the game already measures (the damage hits, the cones knocked, RESET, the
// wheels' ground, the speed, the lap counter, the footprint share in a box), end it on the first
// rule broken or when the goal is met, and hand the end sheet to the results screen
// (menu/missionsheet.ts). No HUD banner: the goal is painted on the road and the hints are the
// walkthrough's own cards. Restart is free: startMission() makes the state anew each time.
import { game, shared } from '../game/state.ts';
import { reset } from '../vehicle.ts';
import { shareInBox } from '../world/pitpick.ts';
import { FIX } from '../core/fixes.ts';
import { rulesSeen } from '../guide.ts';
import { LEVEL } from '../world/state.ts';
import { TEST_CENTRE_MISSIONS } from './testcentre.ts';
import { advanceSteps, newStepState, stepAnchor, stepLines, pitBoxOf } from './steps.ts';
import type { StepState } from './steps.ts';
import type { PitBox } from '../world/pitlane.ts';
import type { Mission, MissionSheet, MissionWhy, SheetLine } from './types.ts';

// m: a nose this far past the box's end is overrun (half a painted line's width and a little)
const OVERRUN_TOL_M = 0.15;
// km/h to m/s
const KMH = 3.6;
// the most rule names the sheet's one row lists while they are all kept
const MAX_TOUCH_LABELS = 3;

/** One run's counters. */
interface Run {
  mission: Mission; t: number; hits0: number; cones0: number; resets: number;
  still: number; share: number; fast: number; off: number; offMax: number; topKmh: number;
  hinted: Set<string>; sheet: MissionSheet | null; doneAt: number; shown: boolean;
  steps: StepState;
}

// the mission chosen at launch (null: no mission), and the run in progress
let chosen: Mission | null = null;
let run: Run | null = null;

/**
 * Chooses the mission the next restart runs (a launch's option).
 * @param missionId the mission id, or null / '' for none
 */
export function setMission(missionId: string | null | undefined): void {
  chosen = FIX.tcmissions && missionId ? missionById(missionId) : null;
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
  run = { mission, t: 0, hits0: game.car.dmgHits || 0, cones0: game.cones.knocked, resets: 0,
    still: 0, share: 0, fast: 0, off: 0, offMax: 0, topKmh: 0, hinted: new Set(), sheet: null,
    doneAt: 0, shown: false, steps: newStepState(x, y) };
}

/** The RESET button was used (game/session.ts doReset). */
export function noteMissionReset(): void {
  if (run && !run.sheet) run.resets++;
}

/** @returns the step a steps goal is at, with the car's share and heading off there (tools) */
export const missionProgress = (): { step: number; share: number; angleDeg: number } | null =>
  run ? { step: run.steps.index, share: run.steps.share, angleDeg: run.steps.angleDeg } : null;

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

/** @returns the car's nose is past the far end of the stop box */
function overran(active: Run): boolean {
  return active.mission.goal.kind === 'stop' && nosePast(active.mission) > OVERRUN_TOL_M;
}

/**
 * The first rule this step broke, or null.
 * @param active the run
 * @returns why, or null
 */
function brokenRule(active: Run): MissionWhy | null {
  const { rules } = active.mission, car = game.car;
  if (rules.contact && (car.dmgHits || 0) > active.hits0) return 'contact';
  if (rules.cones && game.cones.knocked > active.cones0) return 'cones';
  if (rules.reset && active.resets > 0) return 'reset';
  if (rules.timeS && active.t > rules.timeS) return 'time';
  if (rules.speed && active.fast > rules.speed.graceS) return 'speed';
  if (rules.road && active.off > rules.road.graceS) return 'road';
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
 * Counts one step of the car against the rules' numbers.
 * @param active the run
 * @param dt the step, s
 */
function count(active: Run, dt: number): void {
  const { rules, goal } = active.mission, car = game.car, kmh = Math.hypot(car.vx, car.vy) * KMH;
  active.t += dt;
  active.topKmh = Math.max(active.topKmh, kmh);
  if (rules.speed && kmh > rules.speed.kmh) active.fast += dt;
  if (rules.road) {
    const surfs = (car.wheelSurf || []) as { id?: string }[];
    const isOff = surfs.some((ground) => ground && ground.id !== undefined
      && !rules.road!.surfaces.includes(ground.id));
    active.off = isOff ? active.off + dt : 0;
    active.offMax = Math.max(active.offMax, active.off);
  }
  if (goal.kind === 'stop') {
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
  done: 'PASSED', contact: 'FAILED: YOU HIT SOMETHING', cones: 'FAILED: YOU HIT A CONE',
  reset: 'FAILED: YOU USED RESET', time: 'FAILED: OUT OF TIME',
  overrun: 'FAILED: PAST THE END OF THE BOX', speed: 'FAILED: OVER THE SPEED LIMIT',
  road: 'FAILED: OFF THE ROAD', lines: 'FAILED: YOU CROSSED A LINE',
  gate: 'FAILED: YOU MISSED A GATE',
};

/**
 * The touch rules' lines: one row while they are all kept, else a row for each one broken.
 * @param active the run
 * @param why why it ended
 * @returns the lines
 */
function touchLines(active: Run, why: MissionWhy): SheetLine[] {
  const { rules, goal } = active.mission;
  const hits = (game.car.dmgHits || 0) - active.hits0, cones = game.cones.knocked - active.cones0;
  const touch: SheetLine[] = [];
  if (rules.contact) touch.push({ label: 'HITS', value: String(hits || 'NONE'), ok: !hits });
  if (rules.cones) touch.push({ label: 'CONES', value: String(cones || 'NONE'), ok: !cones });
  if (rules.reset) touch.push({ label: 'RESET', value: active.resets ? 'USED' : 'NOT USED',
    ok: !active.resets });
  if (goal.kind === 'steps' && goal.steps.some((one) => one.kind === 'park' && one.keepOut)) {
    const crossed = why === 'lines';
    touch.push({ label: 'LINES', value: crossed ? 'CROSSED' : 'NONE', ok: !crossed });
  }
  if (!touch.every((line) => line.ok)) return touch.filter((line) => !line.ok);
  // (a long list of rules would push the sheet's table wider than a phone held upright)
  return [touch.length > MAX_TOUCH_LABELS ? { label: 'THE RULES', value: 'ALL KEPT', ok: true }
    : { label: touch.map((line) => line.label).join(' · '), value: 'NONE', ok: true }];
}

/**
 * The sheet's lines: the goal's, the touch rules (one row while they are all kept), then the
 * road, speed and time rules, each marked ok or not.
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
  if (rules.road) out.push({ label: 'OFF THE ROAD', value: active.offMax.toFixed(1) + ' S (MAX '
    + rules.road.graceS + ' S)', ok: why !== 'road' });
  if (rules.speed) out.push({ label: 'OVER ' + rules.speed.kmh + ' KM/H', value: active.fast
    .toFixed(1) + ' S (MAX ' + rules.speed.graceS + ' S)', ok: why !== 'speed' });
  // (one rounding for the time everywhere: a tenth)
  out.push({ label: 'TIME', value: active.t.toFixed(1) + ' S' + (rules.timeS ? ' OF ' + rules.timeS
    + ' S' : ''), ok: why !== 'time' });
  return out;
}

/**
 * The end sheet of a run.
 * @param active the run
 * @param why why it ended
 * @returns the sheet
 */
function makeSheet(active: Run, why: MissionWhy): MissionSheet {
  const mission = active.mission;
  return { id: mission.id, title: mission.title, pass: why === 'done', why,
    headline: HEADLINE[why], lines: linesOf(active, why), timeS: active.t,
    next: why === 'done' ? mission.next ?? null : null };
}
