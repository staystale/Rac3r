// order.ts — The start lights, the rolling start, track cuts and the race order.
import { finishOf } from '../highway/finish.ts';
import { reset, PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import { createAutoDriver } from '../ai/autodrive.ts';
import { HW_GREEN, HW_LINE_M, HW_ROLL_PACE, hwSlot } from '../highwayrace.ts';
import { roadFrame } from '../highway.ts';
import { FIX } from '../core/fixes.ts';
import { createAIDriver } from '../ai/circuit.ts';
import { aiTraits } from '../ai/traits.ts';

import { LEVEL } from "../world/state.ts";
import { onLaneGrid } from "./lanereach.ts";
import { onTrack, queriesAt, querySubtrack } from "../world/tyrewall.ts";
import { atGradeCrossing } from "../world/gradecross.ts";
import { inTrackUnderpass, queryLevelOf } from "../world/trackunder.ts";
import { onGround } from "../world/crossinggeo.ts";
import { STAGE_GAP_S, GRID_STEP, gridColumn } from './grid.ts';
import { slotBackM } from './gridlen.ts';
import { armRollGrid } from './rollgrid.ts';
import { stagePosition } from './stagepos.ts';
import { setStartLights } from '../world/startlights.ts';
import type { RaceFlow } from '../raceflow.ts';
import { formationInput, holdSpeed, roadFormationInput } from '../ai/formation.ts';
import { shared, game, hwLevel } from './state.ts';
import { firstFree, lapAhead, lapStepBack } from './resetspot.ts';
import { noteDriven, restartDriven } from './drivenspot.ts';
import type { GameCar, CutRun, FormKeeper } from './state.ts';
import type { CarInput } from '../vehicle.ts';

export const resetCar = reset;
// START LIGHTS (requirement: all races started by lights that clearly go red to green, maybe a
// countdown; "circuits with ROLLING starts: the game controls ALL cars, AI and player, until the
// start, then releases them"). Any race (VS AI or the RX race): three reds light one per second
// with 3-2-1, then GREEN + GO!. Every car is held until GREEN (the
// same for player and AI). Rolling start (LEVEL.rollingStart, the
// ovals): the grid starts 120 m further back, the game drives every car up to ROLL_PACE
// in grid order behind red lights, and it goes green as the front car crosses the line. Sim time
// (rule 5: what the cars do). Solo practice: no lights.
export const START_STEP = 1.0, ROLL_PACE = 16, ROLL_BACK = 120;
// m/s2 the formation's pace rises at from the grid (16 m/s in 6.4 s; MEASURED,
// headless: every car but the tractor reaches 16 m/s in 1.5-4.9 s at its best throttle, the Mini
// 7.7 s at the old 0.55), and the throttle each car may use to hold it
const ROLL_ACCEL = 2.5, ROLL_HOLD_THROTTLE = 1;

/**
 * The formation's pace now: rising at ROLL_ACCEL from the start's clock to ROLL_PACE.
 * @returns m/s
 */
const rollPaceNow = () => Math.min(FIX.rollspeed && LEVEL.endless ? HW_ROLL_PACE : ROLL_PACE,
  ROLL_ACCEL * game.start.t);
export function armStart() {
  // 4 = top; only where there is a track to drive (the Lab the game boots on has none)
  shared.autoDrv = shared.settings.autopilot && LEVEL.subtrack
    ? createAIDriver(LEVEL, aiTraits(4, 0, 1)) : null;
  // (a highway run with a finish starts behind the lights solo too - its clock
  // from the green)
  const active = shared.mode !== 'menu' && (shared.race.on || shared.aiCount > 0
    || (!!LEVEL.endless && !!finishOf(shared.hwFinish))),
    isRolling = active && (!!LEVEL.rollingStart || !!LEVEL.endless) && !!LEVEL.subtrack;
  game.start = { on: active, t: 0, tGreen: isRolling ? Infinity : 4 * START_STEP,
    tGreen0: isRolling ? undefined : 4 * START_STEP, rolling: isRolling, green: !active };
  if (isRolling) setRollingGreen();
}
/**
 * A rolling start's green time, where it is known at the start: the highway's (its line has no lap
 * to cross: green HW_GREEN s in, everyone already rolling in formation - highwayrace.js;
 * ?rollspeed: at its line, as a circuit's - stepRoadGreen), or ?rollgrid's (the marker, the
 * pole, at the line).
 */
function setRollingGreen() {
  const known = armRollGrid(game.start, ROLL_BACK, ROLL_PACE, ROLL_ACCEL)
    ?? (LEVEL.endless && !FIX.rollspeed ? HW_GREEN : null);
  if (known !== null) game.start.tGreen = game.start.tGreen0 = known;
}
// (no car goes before its green - owner 11-22: "jump starts shouldn't be possible, like all other
// events"; was START_EARLY 0.12 s, "free to go at green or a split second before")
export const startHeld = () => game.start.on && !game.start.green
  && game.start.t < game.start.tGreen;
// a car's own release: everyone at the green, except a RALLY STAGE: a later starter (slot k > 0
// behind you) goes k x STAGE_GAP_S after your green
export const startAtOf = (car: GameCar) => (game.start.tGreen0 ?? game.start.tGreen) + (LEVEL.stage
  ? (car._slot || 0) * STAGE_GAP_S : 0);
export const carHeld = (car: GameCar) => game.start.on && !game.start.rolling
  && game.start.t < startAtOf(car);
// cap a driver's output at the rolling-start pace (the highway's; a circuit's cars drive in
// formation, formationWant)
export function atPace(out: CarInput, car: GameCar) {
  const speed = Math.hypot(car.vx, car.vy);
  // (the pace held as a speed, as the formation's)
  return { ...out, ...holdSpeed(speed, rollPaceNow()), handbrake: 0, reverse: 0 };
}
/**
 * THE FORMATION (ai/formation.ts): a car's controls in its own grid slot before a circuit's
 * rolling-start green - the player's and every AI's alike (the highway's racers hold their own
 * formation, highwayrace.ts).
 * @param car the car
 * @param slot its grid slot (0 = pole)
 * @param keeper keeps the car's scripted driver (formDrv: the start, or the AI entry)
 * @returns the controls, or null (not rolling, or the highway)
 */
export function formationWant(car: GameCar, slot: number, keeper: FormKeeper) {
  // (?rollgrid places the cars: game/rollgrid.ts)
  if (!game.start.rolling || game.start.markerS0 !== undefined) return null;
  // (the highway's too - its race driver holds no lane before the green)
  if (LEVEL.endless) {
    const level = hwLevel();
    return roadFormationInput(car, hwSlot(level, slot), game.poleCar || game.car, level,
      rollPaceNow(), ROLL_HOLD_THROTTLE);
  }
  keeper.formDrv ??= createAutoDriver(LEVEL.subtrack!);
  return formationInput(car, keeper.formDrv,
    { columnM: gridColumn(slot), backM: slotBackM(slot, GRID_STEP) },
    game.poleCar || game.car, LEVEL.subtrack!, rollPaceNow(), ROLL_HOLD_THROTTLE);
}
/**
 * A rolling start's green: when the FRONT car (the player, pole) crosses the line; reds shown
 * from 1 s.
 * @param startState the start's state (game.start)
 */
function stepRollingGreen(startState: typeof game.start) {
  const pole = game.poleCar || game.car, total = LEVEL.subtrack!.totalDist,
    near = pole === game.car ? null : querySubtrack(LEVEL.subtrack!, pole.x, pole.y),
    dist = near ? near.trackDist : game.trackD;
  // an AI pole out of the track's range (dist Infinity, trackDist 0 - the 0 read as the line)
  // holds its last place, as the race order does; green waits for the real line
  const isLost = near !== null && !isFinite(near.dist);
  if (isLost) return;
  if (startState.prevD != null && dist != null && startState.prevD > total - 60 && dist < 60
    && startState.t > 2) startState.tGreen = startState.t;
  startState.prevD = dist;
}

/**
 * ?rollspeed: the highway's green - when the pole car crosses a line HW_LINE_M m up the road from
 * where it stood on the grid (the road has no lap to cross).
 * @param startState the start's state (game.start; lineS, the line's road distance, set here)
 */
function stepRoadGreen(startState: typeof game.start) {
  const pole = game.poleCar || game.car;
  const frame = roadFrame(hwLevel(), pole.x, pole.y, pole._hwf ? pole._hwf.s : null);
  if (!frame) return;
  startState.lineS ??= frame.s + HW_LINE_M;
  if (frame.s >= startState.lineS) startState.tGreen = startState.t;
}

// s the gantry's green stays lit after a green (render/eventglows.ts: its glow's)
const GANTRY_GREEN_S = 3;

/**
 * The start gantry's lights now (world/startlights.ts): the next green not yet
 * past - yours, and on a rally stage each later starter's - its reds one a START_STEP before it,
 * then its green for GANTRY_GREEN_S; a rolling start's reds until its green.
 */
function stepStartLights() {
  const start = game.start;
  if (!start.on || LEVEL.endless) {
    setStartLights(false, 0, false);
    return;
  }
  let next = start.tGreen0 ?? start.tGreen;
  if (LEVEL.stage) for (const entry of game.ai) {
    const due = startAtOf(entry.car);
    if ((entry.car._slot ?? 0) > 0 && start.t < due + GANTRY_GREEN_S
      && (start.t >= next + GANTRY_GREEN_S || due < next)) next = due;
  }
  if (start.t >= next + GANTRY_GREEN_S) {
    setStartLights(true, 0, false);
    return;
  }
  const isGreen = start.t >= next;
  // (a rolling start's green has no time yet: its reds lit from the start)
  const reds = isGreen ? 0 : Math.max(0, Math.min(3, isFinite(next)
    ? Math.floor((start.t - (next - 3 * START_STEP)) / START_STEP) + 1
    : Math.floor(start.t / START_STEP)));
  setStartLights(true, reds, isGreen);
}

export function stepStart(dt: number) {
  stepStartLights();
  // the clock keeps running after green so the HUD can take the lights away 1.2 s later
  // (requirement: race start lights don't vanish — it stopped at green)
  const startState = game.start;
  if (!startState.on) return;
  startState.t += dt;
  if (startState.green) return;
  // (?rollgrid: the green's time is known from the start - armStart)
  const timed = startState.markerS0 !== undefined;
  if (startState.rolling && !LEVEL.endless && !timed) stepRollingGreen(startState);
  else if (startState.rolling && FIX.rollspeed && !timed) stepRoadGreen(startState);
  if (startState.t >= startState.tGreen) startState.green = true;
}
// RACE ORDER (requirement: the lap counter area should keep track of what place you are).
// Each car's distance round the lap, UNWRAPPED across the line (a car behind the line on the grid
// starts slightly negative), from the nearest centreline point; ranked.
export function progressOf(car: GameCar) {
  // (the reset's record moved only by driving - game/drivenspot.ts)
  noteDriven(LEVEL, LEVEL.subtrack!, car);
  // on a bridge over it or in a tunnel under it the car is not on the lap: held where it left -
  // but in the lap's own underpass (a figure of eight) it is on the road below
  if (!onGround(car) && !inTrackUnderpass(car)) return car._prog;
  // (on the ground never the road below a crossover, in the underpass only it: trackunder.ts)
  const was = queriesAt(queryLevelOf(car));
  const sub = LEVEL.subtrack!, total = sub.totalDist, near = querySubtrack(sub, car.x, car.y),
    along = near.trackDist;
  queriesAt(was);
  if (car._prog === undefined) {
    if (near.dist > sub.width / 2 + 2) return undefined;   // not on the lap yet
    // (from the car's own line: a split start's other half counts its laps from its own)
    const fromLine = (((along - (car._origin || 0)) % total) + total) % total;
    car._prog = fromLine > total / 2 ? fromLine - total : fromLine;
    car._lastQ = along;
    return car._prog;
  }
  // out of the track's range (querySubtrack: dist Infinity, trackDist 0 — that 0 dragged the
  // progress back to the line): hold it there; and where the lap crosses itself on the ground
  // (either leg the nearest - world/gradecross.ts), taken up again past it
  if (atGradeCrossing(LEVEL, car.x, car.y)) return car._prog;
  if (!isFinite(near.dist)) {
    trackCut(car, near, 0);
    return car._prog;
  }
  let delta = along - car._lastQ!;   // (set with _prog)
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  // (no jump guard: crossing an infield, the nearest centreline point JUMPS to the far side in one
  // step — that jump IS the cut)
  if (trackCut(car, near, delta) === 'reset') return car._prog;
  car._prog += delta;
  car._lastQ = along;
  return car._prog;
}
// TRACK CUTS (requirement: a time penalty for skipping track in rally / rallycross — and a forced
// reset when skipping too large of a section in normal races). While a car is wholly OFF the road
// (centre > half width + CUT_OFF) it banks the track progress it gains BEYOND the distance
// it actually drives — the NET over the whole excursion, so going wide 50 m and cutting 50 m back
// gains nothing (a clamp at 0 lost a 300 m Thruston cut: the progress only jumps on rejoining,
// after the drive had been subtracted). Back on the road: gain >= CUT_MIN -> a cut. RX race / rally
// stage (timed): +1 s per CUT_PER_S m gained, at least 2 s, into the result. A circuit race: gain
// >= CUT_RESET -> the car is put back where it left the road, progress and all; smaller cuts pass.
// Free practice: nothing. CUT_MIN 8 -> 15 m: normal racing clipped one Castle Kum / Thruston inside
// at 8-10 m (~0.3 s), MEASURED (racecheck4) — not a cut
export const CUT_OFF = 1.0, CUT_MIN = 15, CUT_RESET = 25, CUT_PER_S = 5;
/**
 * Whether a point is within reach (half width + 1 m) of any of the level's lanes.
 * @param x world x, m
 * @param y world y, m
 * @returns true when on a lane
 */
export function onLane(x: number, y: number) {
  return onLaneGrid(LEVEL.lanes || [], x, y);
}
/**
 * Whether track cuts count for this car right now (race flow running, or the stage underway).
 * @param car the car
 * @returns true when a cut would be judged
 */
export function cutsLive(car: GameCar) {
  return game.flow ? game.flow.state !== 'done'
    && game.start.t >= (game.start.tGreen0 ?? game.start.tGreen) : LEVEL.stage && car === game.car
      && shared.stage.state === 'running';
}
/**
 * Charges a finished cut as a time penalty (race or stage).
 * @param car the car that cut
 * @param cut the finished excursion
 */
export function penaliseCut(car: GameCar, cut: CutRun) {
  const pen = Math.max(2, Math.round(cut.gain / CUT_PER_S));
  car._cutPen = (car._cutPen || 0) + pen;
  if (car === game.car) {
    if (LEVEL.stage) shared.stage.pen += pen;
    game.notice = { text: 'TRACK CUT +' + pen + ' s', at: performance.now() };
  }
}
/**
 * Puts a car that cut big back where it left the road (free practice).
 * @param car the car that cut
 * @param cut the finished excursion
 */
export function putBackCut(car: GameCar, cut: CutRun) {
  const sub = LEVEL.subtrack!;
  // (yours: a car in the way - the next free spot behind)
  const dist = car === game.car ? firstFree(cut.q!, (spotAt) => {
    const onRoad = onTrack(sub, spotAt, 0, {});
    return { x: onRoad.x, y: onRoad.y, heading: onRoad.rot };
  }, lapStepBack(sub)) : cut.q!;
  const point = onTrack(sub, dist, 0, {});
  resetCar(car, point.x, point.y, point.rot);
  car._prog = dist === cut.q || cut.prog === undefined ? cut.prog
    : cut.prog + lapAhead(sub, cut.q!, dist);
  car._lastQ = dist;
  restartDriven(car, dist, 0);
  if (car === game.car) {
    shared.lastOnTrack = { dist, off: 0 };
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(car);
    game.notice = { text: 'TRACK CUT — PUT BACK', at: performance.now() };
  }
  else {
    const entry = game.ai.find((x) => x.car === car);
    if (entry) entry.drv.relocate();
  }
}
/**
 * Judges a car's excursion off the road: tracks it, and penalises or puts back on return.
 * @param car the car
 * @param near the car's nearest-road query
 * @param delta the progress jump this step
 * @returns 'reset' when the car was put back
 */
export function trackCut(car: GameCar, near: { dist: number }, delta: number) {
  if (!cutsLive(car)) {
    car._cut = null;
    return;
  }
  // LANES ARE NOT CUTS (requirement: the track cut triggers on joker laps — it shouldn't, a
  // specific exclusion; the only time penalty there is the event's, for missing or multiple
  // jokers): on the joker lane, the RX start lane or a pit lane the car is on a legal road, and an
  // excursion that touched one is dropped whole.
  if (onLane(car.x, car.y)) {
    car._cut = null;
    return;
  }
  if (near.dist > LEVEL.subtrack!.width / 2 + CUT_OFF) {
    // where it left the road
    if (!car._cut) car._cut = { gain: 0, prog: car._prog, q: car._lastQ };
    car._cut.gain += delta - Math.hypot(car.vx, car.vy) * PHYSICS_STEP_SECONDS;
    return;
  }
  const cut = car._cut;
  car._cut = null;
  // the step back onto the road (often the big jump)
  if (cut) cut.gain += delta - Math.hypot(car.vx, car.vy) * PHYSICS_STEP_SECONDS;
  if (!cut || cut.gain < CUT_MIN) return;
  car._cuts = (car._cuts || 0) + 1;
  // [m gained, where] for the tools
  (car._cutLog || (car._cutLog = [])).push([+cut.gain.toFixed(1), Math.round(cut.q!)]);
  if (shared.race.on || LEVEL.stage) penaliseCut(car, cut);
  else if (cut.gain >= CUT_RESET) {
    putBackCut(car, cut);
    return 'reset';
  }
}
export function stepOrder() {
  const all = [game.car, ...game.ai.map((entry) => entry.car)];
  for (const car of all) progressOf(car);
  // still on the start lane = behind everyone on the lap, ordered by how far down the lane they are
  const spawn = LEVEL.spawn,
    key = (car: GameCar) => (car._prog === undefined
      ? -1e6 + (car.x - spawn.x) * Math.cos(spawn.heading)
        + (car.y - spawn.y) * Math.sin(spawn.heading)
      : car._prog);
  const mine = key(game.car);
  game.position = 1 + all.filter((car) => car !== game.car && key(car) > mine).length;
  // (a stage's place from the times so far - game/stagepos.ts)
  if (LEVEL.stage && game.flow)
    game.position = stagePosition(game.flow as RaceFlow);
}
