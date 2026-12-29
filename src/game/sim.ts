// sim.ts — The per-step world: car physics, highway, audio and contact stepping.
import { STOCK_RIM } from '../render/wheelface.ts';
import { TYRE_LOOK } from '../carpaint.ts';
import { brandColourOf, fittedBrandColour } from '../render/tyrebrand.ts';
import { treadOf } from '../render/treadlook.ts';
import { FIX } from '../core/fixes.ts';
import { realScale } from '../carreal.ts';
import { hwLevel, hwFlow } from './state.ts';
import { step, reset, assertFinite, PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import { stepHighway, highwayGuard, speedCamera } from '../highway.ts';
import { blocked } from '../highway/cuts.ts';
import { carContacts } from '../contact.ts';
import { hit, hitRoll, repair, applyBurst, stepDamage } from '../damage.ts';
import { rolling, tripCheck, stepRoll } from '../roll.ts';
import { stepTipping } from '../physics/tip.ts';
import { LEVEL } from "../world/state.ts";
import { headlightsWanted } from "../world/daylight.ts";
import { WEATHER } from "../world/weather.ts";
import { stepWetTrails } from "../wettrail.ts";
import { applyGround } from "../world/wear.ts";
import { clampWorld } from "../world/crossings.ts";
import { isPastResetLine } from "../world/openedge.ts";
import { crossingOf, onGround } from "../world/crossinggeo.ts";
import { stampCrossingMarks } from "../marks.ts";
import { stepTrackWear } from "../world/trackwear.ts";
import { takeThrownPlanks } from "../world/marshalbox.ts";
import { throwParts, stepParts, SPARE_CORNER } from "../world/debris.ts";
import { trackSpotOf } from "../world/trackunder.ts";
import { resetCar, startHeld, stepOrder } from './order.ts';
import { restOnGround } from '../ai/formation.ts';
import { doReset, onScreen } from './session.ts';
import { stepIndicatorCancel } from './indicator.ts';
import { shared, game } from './state.ts';
import { noteCircuitRoundEnd } from './eventend.ts';
import { endStoryRunAs, noteStoryFine, noteStoryTime, settleStoryRun, storyEndOf, noteStoryDamage }
  from '../story/storyrun.ts';
import { setCrowdScene } from '../audiocrowdwind.ts';
import { crowdSceneNow } from './crowdscene.ts';
import { stepAIInjury } from './ai.ts';
import { wakeStep } from '../physics/wake.ts';
import { roofFlapStep } from '../physics/roofflaps.ts';
import type { Car, CarInput } from '../vehicle.ts';
import { advanceWorldClock } from '../world/worldclock.ts';
import type { TrafficVehicle } from '../ai/types.ts';
import { noteTouches, notePoliceCamera, stepPoliceGame } from './police.ts';
import { isWallFlashing, stepAllLamps, stepFlashes } from './flashes.ts';
import { hitchTrailer, type Tractor } from '../physics/trailer.ts';
import { ROLL_CLEAR_S, respawnBehind } from './resetspot.ts';
import { stepSirens } from './sirens.ts';
import { stepAiEngines } from './aiengines.ts';
import { stepHomeSounds } from './homesounds.ts';
import { stepCrashSounds } from './crashsounds.ts';
import { stepLiquidSounds } from './liquidsounds.ts';
import { stepMoreSounds } from './moresounds.ts';
import { halfTrackAt } from '../world/wheels.ts';
import { aiTrailers, stepRigTrailer } from './rigstep.ts';
import { addSimMs, simNow } from '../ui/simclock.ts';
import {
  looseFieldKept, noteStartVelocities, startVelocityX, startVelocityY,
} from './loosefield.ts';
import { towedBodies } from '../physics/trailer.ts';

export function recoverCar(why: unknown) {
  if (shared.nanReports++ < 5)
    console.error('[car sim] car state went bad — recovered with a reset. Cause:', why,
      { ...game.car.t });
  game.car.x = shared.lastGood.x;
  game.car.y = shared.lastGood.y;
  game.car.heading = shared.lastGood.heading;
  clearBadWear(game.car);
  doReset();
}

/**
 * A plain guard: a tyre's wear left NaN by a bad step goes back to the set's wear
 * at the event's start (0 for a set with none) - nothing else clears it, and a NaN wear makes
 * every later step bad too.
 * @param car the car (tyreWear changed in place)
 */
function clearBadWear(car: Car) {
  const wear = car.tyreWear, start = car.tyreWearStart;
  if (!wear) return;
  for (let i = 0; i < wear.length; i++) {
    if (!Number.isFinite(wear[i])) wear[i] = start && Number.isFinite(start[i]) ? start[i] : 0;
  }
}

/**
 * The FPS meter: accumulates the clamped frame time and, every 0.4 s, publishes the average fps
 * and the worst recent window on `game`.
 * @param wallDt the clamped wall-clock frame time, in seconds
 */
export function updateFpsMeter(wallDt: number) {
  shared.fpsAcc += wallDt;
  shared.fpsN++;
  if (shared.fpsAcc > 0.4) {
    game.fps = shared.fpsN / shared.fpsAcc;
    shared.fpsAcc = 0;
    shared.fpsN = 0;
    // the WORST 0.4 s window of the last ~10 s (user: an FPS counter "in the corner
    // always" to spot issues while testing; a dip lasts a moment, so the corner keeps it on screen
    // for 10 s). hud.ts drawFps.
    if (game.fpsClear) {
      shared.fpsHist.length = 0;
      game.fpsClear = false;
    } else shared.fpsHist.push(game.fps);
    if (shared.fpsHist.length > 25) shared.fpsHist.shift();
    game.fpsLow = shared.fpsHist.length ? Math.min(...shared.fpsHist) : game.fps;
  }
}

/**
 * ?autopilot=1: the AI drives the player car; also caps the speed (?autopilot=<kmh>) and puts a
 * stuck car back on the track.
 * @param wallDt the clamped wall-clock frame time, in seconds
 * @returns the autopilot's input
 */
export function autopilotInput(wallDt: number) {
  const others = [...game.ai.map((rival) => rival.car), ...game.traffic.cars];
  const inp = { ...shared.autoDrv!.drive(game.car, wallDt, { cars: others, lap: 1, laps: 99 }),
    reverse: 0, shiftUp: false, shiftDown: false };
  // ?autopilot=<kmh>: cap the speed (phone judder: highway vs speed)
  if (shared.settings.autopilotKmh > 0) {
    const over = Math.hypot(game.car.vx, game.car.vy) - shared.settings.autopilotKmh / 3.6;
    if (over > 0) inp.throttle = 0;
    if (over > 10 / 3.6) inp.brake = 0.3;
  }
  shared.autoStill = Math.hypot(game.car.vx, game.car.vy) < 2 ? shared.autoStill + wallDt : 0;
  if (shared.autoStill > 3) {
    shared.autoStill = 0;
    if (LEVEL.endless) doReset();
    else {
      const spot = trackSpotOf(LEVEL.subtrack!, game.car.x, game.car.y, game.car)!;
      reset(game.car, spot.x, spot.y, spot.heading);
    }
    shared.autoDrv!.relocate();
  }
  return inp;
}

/**
 * The menu demo: the demo car drives itself; if it stops or strays it is put back on the track.
 * @param wallDt the clamped wall-clock frame time, in seconds
 * @returns the demo driver's input
 */
export function demoInput(wallDt: number) {
  const demo = shared.demo!;   // (called only with a demo driver)
  const inp = { ...demo.drive(game.car, wallDt,
    { cars: game.ai.map((entry) => entry.car), lap: 1, laps: 99 }), reverse: 0, shiftUp: false,
      shiftDown: false };
  shared.demoStill = Math.hypot(game.car.vx, game.car.vy) < 2 ? shared.demoStill + wallDt : 0;
  // TOO INJURED (owner 11-01): the camera car resets for damage as its rivals do -
  // the same pause, then back on the road and mended (game/ai.ts stepAIInjury)
  const entry = shared.demoHurt && shared.demoHurt.drv === shared.demo ? shared.demoHurt
    : (shared.demoHurt = { car: game.car, drv: demo, hurtWait: null, hurtT: 0 });
  entry.car = game.car;
  stepAIInjury(entry, wallDt);
  // the pause plays the crash out on light brakes, as the rivals' (game/ai.ts aiWant)
  if (entry.hurtWait != null) {
    Object.assign(inp, { steer: 0, throttle: 0, brake: 0.4, handbrake: 0 });
    shared.demoStill = 0;
  }
  if (shared.demoStill > 3 || ('lastDist' in demo.state && demo.state.lastDist > 30)) {
    shared.demoStill = 0;
    const spot = trackSpotOf(LEVEL.subtrack!, game.car.x, game.car.y, game.car)!;
    reset(game.car, spot.x, spot.y, spot.heading);
    demo.relocate();
  }
  return inp;
}

/** The stick's reach follows the player car's speed (core/steerfeel.ts THROW). */
function feedStickSpeed() {
  if (game.car) shared.input.speed = Math.hypot(game.car.vx, game.car.vy);
}

/**
 * The player's input held on the start grid: braked at a standing start; a rolling start's cars
 * are placed, not driven (game/rollgrid.ts), so your input stays live and counts from the green's
 * own step.
 * @param inp the sampled input
 * @returns the input the sim steps with
 */
function gridHeldInput(inp: CarInput): CarInput {
  if (shared.mode === 'menu' || !startHeld()) return inp;
  if (game.start.rolling) return inp;
  return { ...inp, throttle: 0, brake: 1, handbrake: 0, reverse: 0 };
}

/**
 * Reads this frame's player input: the touch / keyboard sample, overridden by the start-grid
 * hold, the ?autopilot driver or the menu demo driver (each also unsticks its car).
 * @param wallDt the clamped wall-clock frame time, in seconds
 * @returns the input the sim steps with
 */
export function readFrameInput(wallDt: number): CarInput {
  feedStickSpeed();
  let inp: CarInput = shared.input.update(wallDt);
  inp = gridHeldInput(inp);
  // ?autopilot=1: the AI drives the player car; the phone judder test (drops) needs no fingers
  // (through the held grid too on a rolling start - the cars are placed: counts from the green)
  const free = !startHeld() || game.start.rolling;
  if (shared.settings.autopilot && shared.mode !== 'menu' && free && shared.autoDrv)
    inp = autopilotInput(wallDt);
  // MENU: the demo car drives itself (src/ai/autodrive.ts — the same driver as the lap bench and
  // the AI seed). If it ever stops (stuck off the road), put it back on the track.
  if (shared.mode === 'menu' && shared.demo) inp = demoInput(wallDt);
  // ?storyhub: at home the vehicle stands, held (no one drives behind the menu)
  if (shared.mode === 'menu' && shared.hub) inp = { ...inp, steer: 0, throttle: 0, brake: 0,
    handbrake: 1, reverse: 0 };
  return inp;
}

/**
 * Indicators, the field's lights and the rolled-over notice, once per frame.
 * @param inp this frame's player input
 * @param wallDt the clamped wall-clock frame time, in seconds
 */
export function stepCarSignals(inp: CarInput, wallDt: number) {
  // INDICATORS cancel like a real stalk (game/indicator.ts)
  if (game.car.indicator) stepIndicatorCancel(game.car, inp.steer || 0, wallDt);
  updateFieldHeadlights();
  // (the tractor's trailer hitched, and in line after a reset - before the race too)
  hitchPlayerTrailer();
  if (game.car.roll && game.car.roll.phase !== 'rolling' && game.car.roll.phase !== 'none'
    && game.car.roll.phase !== 'tipping' && shared.mode === 'session')
    game.notice = { text: game.car.roll.phase === 'roof' ? 'ON YOUR ROOF — RESET'
      : 'ON YOUR SIDE — RESET', at: performance.now() };
}

/**
 * The field's headlights: by the light level (the player's LIGHTS button is their own).
 */
function updateFieldHeadlights() {
  const fieldLights = headlightsWanted();
  // (a racer flashing the traffic - its lights the other way a moment: game/flashes.ts)
  // (a parked car's lights are off with its engine: ai/standing.ts)
  for (const entry of game.ai) {
    entry.car.lightsOn = fieldLights !== isWallFlashing(entry.car) && !entry.car.engineOff;
  }
  for (const car of game.traffic.cars) car.lightsOn = fieldLights && !car.engineOff;
  // the car the menu's demo drives runs its lights as the field does (no one to press LIGHTS)
  // (?homecars: the car at home keeps its lights on by day too, so you see which is selected)
  const isHomeLit = !!FIX.homecars && !!shared.hub;
  if (shared.mode === 'menu') {
    game.car.lightsOn = (fieldLights || isHomeLit) && !game.car.engineOff;
  }
  // RAIN LIGHTS: every racer's rear rain light is on while it rains (road traffic has none)
  const raining = WEATHER.rain > 0;
  game.car.rainLight = raining;
  for (const entry of game.ai) entry.car.rainLight = raining;
}

/**
 * The guide waits for the fly-in to land on the car, then opens and PAUSES the sim until it
 * closes; the rules card queues behind it.
 */
export function openGuideOnLanding() {
  if (shared.guidePending && !shared.renderer.flying) {
    shared.guidePending = false;
    shared.guide.open();
  }
  else if (shared.rulesPending && !shared.guidePending && !shared.guide.active
    && !shared.renderer.flying) {
    const kind = shared.rulesPending;
    shared.rulesPending = null;
    shared.guide.openRules(kind);
  }
}

/** Hitches the player's trailer, or lines it up after a reset (physics/trailer.ts). */
export function hitchPlayerTrailer() {
  hitchTrailer(game.car as Tractor);
}

/**
 * The player's trailer for one step (hitched by stepCarSignals): game/rigstep.ts, as a traffic
 * rig's.
 * @param inp this step's player input (its brake works the trailer's brakes)
 */
function stepPlayerTrailer(inp: CarInput) {
  stepRigTrailer(game.car as Tractor, inp.brake, PHYSICS_STEP_SECONDS,
    { cones: game.cones, traffic: game.traffic, rnd: Math.random });
}

/**
 * One fixed physics step of the player car: the clamps, damage, ground and rollover, then the
 * car model. A non-finite result puts the car back on the track instead of ending the game.
 * @param inp this frame's player input
 * @returns false if the car had to be recovered (the caller drops the step backlog)
 */
export function stepCarPhysics(inp: CarInput) {
  try {
    // DAMAGE (damage.ts): the velocity change the clamps impose IS the impact
    const pv0x = game.car.vx, pv0y = game.car.vy;
    // the fence, buildings, barriers, trees ... or a bridge's or tunnel's walls
    // (the world's movers - a rail bridge's train - on the sim clock)
    advanceWorldClock(PHYSICS_STEP_SECONDS);
    // (?openedge: OPEN_EDGE_RESET_M past the floor edge the normal reset puts the car back)
    if (isPastResetLine(game.car.x, game.car.y)) doReset();
    const clampT0 = simNow();
    clampWorld(game.car, PHYSICS_STEP_SECONDS);
    hit(game.car, pv0x, pv0y);
    addSimMs('simClamp', clampT0);
    const groundT0 = simNow();
    applyGround(game.car, PHYSICS_STEP_SECONDS);
    addSimMs('simGround', groundT0);
    // (?rollgrid: carried on its slot - placed this step, not driven: game/rollgrid.ts)
    const carried = !!game.start.placed;
    // ROLLOVER (roll.ts): a rolling / overturned car has no tyres to drive on — the body
    // tumbles or slides; RESET rights it
    if (rolling(game.car)) stepRoll(game.car, PHYSICS_STEP_SECONDS,
      (kind, side, weight) => hitRoll(game.car, kind, side, weight));
    else if (carried) restOnGround(game.car);
    else {
      step(game.car, inp, PHYSICS_STEP_SECONDS);
      tripCheck(game.car, PHYSICS_STEP_SECONDS);
      stepTipping(game.car, PHYSICS_STEP_SECONDS);
    }
    // (the tractor's trailer on its pin)
    stepPlayerTrailer(inp);
    // a tyre burst (heat, wear, debris): a puncture, and news on the HUD
    // a tyre burst (heat, wear, debris): no written notice - the wheel and the tyre diagram
    // show it (owner: no banners)
    applyBurst(game.car);
    // the stingers, the tyres' air and metal on the ground
    stepDamage(game.car, PHYSICS_STEP_SECONDS);
    assertFinite(game.car);
  } catch (err) {
    recoverCar((err as Error).message);
    return false;
  }
  return true;
}

/**
 * The roadside litter and chevrons stream with the road: new ones in ahead, the ones behind out.
 */
export function streamHighwayLitter() {
  // the roadside LITTER + CHEVRONS (loose objects) stream with the road: new ones ahead in,
  // the ones behind out (a tyre knocked off its stretch goes with it — it never belonged to
  // the road it rolled onto)
  const hwData = hwLevel()._hw;
  const looseNew = hwData.looseNew!;   // (the highway keeps the list)
  if (looseNew.length) {
    game.cones.spawn(looseNew);
    looseNew.length = 0;
  }
  if (hwData.looseCut != null) {
    const cutAt = hwData.looseCut;
    game.cones.cull((cone) => cone._s == null || cone._s >= cutAt);
    hwData.looseCut = null;
  }
  if (hwData.goneFields && hwData.goneFields.size) {
    const gone = hwData.goneFields;
    game.cones.cull((cone) => cone.field == null || !gone.has(cone.field));
    gone.clear();
  }
  // (a junction laid back over road already streamed in takes its litter)
  if (hwData.clearedGround && hwData.clearedGround.length) {
    const ground = hwData.clearedGround;
    game.cones.cull((cone) => !blocked(ground, cone.x, cone.y, CLEARED_M));
    ground.length = 0;
  }
}
// m a loose object keeps off a junction's ground (its body)
const CLEARED_M = 1.5;

/**
 * The highway speed camera: a catch is a HUD card plus a fine on the session; the fastest and
 * the count are kept.
 */
export function caughtBySpeedCamera() {
  // SPEED CAMERA (highway.ts speedCamera): caught = a HUD card (hud.ts drawCamera) + the fine
  // on the session; fastest + count kept
  const cam = speedCamera(hwLevel(), game.car);
  if (cam) {
    game.camCaught = { ...cam, at: performance.now() };
    noteStoryFine({ kind: 'camera', what: 'SPEED CAMERA ' + cam.mph + ' MPH', amount: cam.fine,
      mph: cam.mph });
    game.camFines = (game.camFines || 0) + cam.fine;
    game.camCount = (game.camCount || 0) + 1;
    // in memory only: saveRecords writes it at a safe moment
    shared.camRecord.count = (shared.camRecord.count || 0) + 1;
    shared.camRecord.fines = (shared.camRecord.fines || 0) + cam.fine;
    if (!(shared.camRecord.fastest >= cam.kmh)) shared.camRecord.fastest = cam.kmh;
    shared.camDirty = true;
    game.camBest = shared.camRecord.fastest;
    // (a camera catching you is heat - game/police.ts)
    notePoliceCamera();
  }
}

/**
 * THE ENDLESS HIGHWAY, one step: slide the road window, the treadmill guard, the litter stream,
 * the speed camera and the distance records.
 * @returns false if the guard put the car back (the caller drops the step backlog)
 */
export function stepEndlessHighway() {
  const shift = stepHighway(hwLevel(), game.car);
  if (shift) {
    if (shared.lastOnTrack) shared.lastOnTrack.dist -= shift;
    if (game.trackD != null) game.trackD -= shift;
  }
  // THE TREADMILL GUARD (requirement: go backwards should reset you): wrong way / dropped back /
  // off the motorway -> put back in the left lane, rolling at 60 % of the speed you had (or 15
  // m/s), with the reason shown
  const why = highwayGuard(hwLevel(), game.car, PHYSICS_STEP_SECONDS);
  // the going-wide countdown
  const warn = hwLevel()._hw.warn;
  if (warn) game.notice = { text: warn, at: performance.now() };
  streamHighwayLitter();
  if (why) {
    // (from the car's own road distance, never ahead of it, the first spot free of cars from
    // there back, room kept ahead for the speed it rolls on at)
    const speed = Math.max(15, 0.6 * Math.hypot(game.car.vx, game.car.vy)),
      spot = respawnBehind(hwLevel(), hwLevel()._hw.q?.s ?? Infinity, speed * ROLL_CLEAR_S);
    // (a Story run's bill takes what is hurt before it is mended, as RESET does)
    noteStoryDamage(game.car);
    repair(game.car);
    resetCar(game.car, spot.x, spot.y, spot.h);
    game.car.vx = Math.cos(spot.h) * speed;
    game.car.vy = Math.sin(spot.h) * speed;
    // never put back into (or right behind) a traffic car (the police stay)
    game.traffic.clearAround(spot.x, spot.y, 30, true);
    shared.lastOnTrack = null;
    shared.breadcrumbs.length = 0;
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
    game.notice = { text: why, at: performance.now() };
    return false;
  }
  caughtBySpeedCamera();
  game.hwDist = hwLevel()._hw.driven || 0;
  if (game.hwDist > (game.hwBest || 0)) {
    game.hwBest = game.hwDist;
  }
  return true;
}

/**
 * The first frames of an error's stack, on one line: where it was thrown.
 * @param err the error
 * @returns up to three "function (file:line:column)" frames joined by " < "
 */
function stackHead(err: Error): string {
  const lines = (err.stack ?? '').split('\n').map((line) => line.trim());
  return lines.filter((line) => line.startsWith('at ') || line.includes('@')).slice(0, 3)
    .join(' < ');
}

/**
 * Engine and tyre sound, fenced off so a throw can never stop the frame.
 */
export function updateAudio() {
  // AFTER the sim, and fenced off. MEASURED: audio used to run first, and with a NaN car
  // its setTargetAtTime throws — which aborted every frame BEFORE the sim could run the recovery
  // above, so the car stayed broken forever. Sound is cosmetic; it must never be able to stop the
  // game.
  try {
    setCrowdScene(crowdSceneNow());
    shared.audio.update(game.car);
    stepSirens();
    stepAiEngines();
    stepHomeSounds();
    stepCrashSounds();
    stepLiquidSounds();
    stepMoreSounds();
  } catch (err) {
    // the message and the stack's first frames: which sound step, file and line threw
    if (shared.nanReports++ < 5) console.error('[car sim] audio.update threw:',
      (err as Error).message, '|', stackHead(err as Error));
  }
}

/**
 * Keeps a breadcrumb of the car's position and travel direction every 0.5 s of sim time.
 */
export function dropBreadcrumb() {
  // BREADCRUMBS for RESET on levels with no circuit. MEASURED BUG, (guide audit):
  // doReset read this list but nothing ever wrote to it, so RESET on The Lab sent you to the
  // spawn. Every 0.5 s of sim time while moving and grounded, keep where you were and the way
  // you were TRAVELLING (not facing — mid-spin those differ); RESET uses the one ~2 s back, so
  // the spot you are put on is not the one you just crashed at.
  shared.lastBreadcrumbTime += PHYSICS_STEP_SECONDS;
  if (shared.lastBreadcrumbTime >= 0.5 && Math.hypot(game.car.vx, game.car.vy) > 3
    && !game.car.air) {
    shared.lastBreadcrumbTime = 0;
    shared.breadcrumbs.push({ x: game.car.x, y: game.car.y,
      heading: Math.atan2(game.car.vy, game.car.vx) });
    if (shared.breadcrumbs.length > 12) shared.breadcrumbs.shift();
  }
}

/**
 * The running order for one sim step: the highway order, or the circuit order.
 */
export function stepRunningOrder() {
  if (LEVEL.endless) {
    const hwRace = hwFlow();
    if (hwRace) game.position = hwRace.order!();
  }
  else if ((game.ai.length || game.flow || LEVEL.stage || shared.cutsJudged) && LEVEL.subtrack) {
    stepOrder();
  }
}

/**
 * A highway race has just ended: a Story run over its line is paid at once (not when the table
 * opens), and its end and place go on its costs (?storycosts).
 */
function noteStoryRaceEnd() {
  if (!hwFlow()) {
    noteCircuitRoundEnd();
    return;
  }
  const flow = hwFlow(), place = flow?.myPlace ?? 0;
  const mine = flow?.results?.find((row) => row.player);
  if (flow?.endWhy === 'finish') {
    noteStoryTime(mine?.done ?? 0);
    settleStoryRun();
  }
  endStoryRunAs(storyEndOf(flow?.endWhy, place), game.car, place);
}

/**
 * Race flow for one sim step: the running order, then the flow state machine (finish, and the
 * highway end countdowns on the notice line).
 */
export function stepRaceFlow() {
  stepRunningOrder();
  if (game.flow && game.start.t >= (game.start.tGreen0 ?? game.start.tGreen)) {
    const was = game.flow.state;
    game.flow.step!(PHYSICS_STEP_SECONDS);   // (set as the flow is made)
    if (was !== 'done' && game.flow.state === 'done') {
      game.flowDoneAt = performance.now();
      noteStoryRaceEnd();
    }
    // the HIGHWAY's END COUNTDOWNS on the notice line (requirement: an AI reaching the edge of the
    // screen ahead starts a countdown)
    const flow = hwFlow();
    if (flow
      && flow.cdKind) game.notice = { text: (flow.cdKind === 'ahead' ? (flow.cdHold
        ? 'CLOSING IN  ' : 'CATCH THEM  ') : 'PULLING AWAY  ') + Math.max(1,
          Math.ceil(flow.cd!)), at: performance.now(), good: flow.cdKind === 'behind' };
  }
}

/**
 * A traffic rig's trailer for one step (ai/trafficRig.ts): the player's step
 * (game/rigstep.ts).
 * @param car the rig's tractor
 * @param brake its brake pedal
 * @param dt the step, s
 */
function stepTrafficRig(car: Tractor, brake: number, dt: number) {
  stepRigTrailer(car, brake, dt, { cones: game.cones, traffic: game.traffic, rnd: Math.random });
}

/**
 * TRAFFIC for one sim step, then the contact pass shared by you, the AI and the traffic.
 * @param tcars the traffic cars
 */
export function stepTrafficContacts(tcars: TrafficVehicle[]) {
  // TRAFFIC: driven after the AI (it reads where everyone is), then in the SAME contact pass as
  // you and the AI — full contact, damage
  const trafficT0 = simNow();
  if (tcars.length || game.traffic.want || game.traffic.parked.length) game.traffic.step(
    PHYSICS_STEP_SECONDS,
    { player: game.car, others: realCars(), visible: onScreen,
      held: startHeld(), stepRig: stepTrafficRig });
  addSimMs('simTraffic', trafficT0);
  // the wake (physics/wake.ts) on the racers on the ground; a car in the air, or alone, has none
  for (const racer of [game.car, ...game.ai.map((entry) => entry.car)])
    racer.dragMul = racer.wakeDown = 1;
  const trailer = (game.car as Tractor).trailer;
  // (a rig alone with its trailer off the pin is two bodies that meet)
  if (game.ai.length || tcars.length || trailer?.pinFree) {
    const racers = [game.car, ...(trailer ? [trailer] : []), ...game.ai.map((entry) => entry.car),
      ...(aiTrailers() as unknown as typeof game.car[])],
      all = tcars.length ? [...racers, ...tcars] : racers,
      startVel = all.map((racer) => [racer.vx, racer.vy]);
    const contactsT0 = simNow();
    carContacts(all);
    // (the drivers running into a car - their speed changed by it - a police car may
    // see)
    noteTouches(all, startVel);
    all.forEach((racer, i) => hit(racer, startVel[i][0], startVel[i][1]));
    if (game.ai.length) wakeStep(racers.filter(onGround));
    addSimMs('simContacts', contactsT0);
  }
  const lampsT0 = simNow();
  stepPoliceGame();
  // (every car's lamps on the sim clock - game/flashes.ts)
  stepAllLamps();
  // (your flashes at the car ahead of you)
  stepFlashes();
  // a stock car's roof flaps (physics/roofflaps.ts)
  for (const racer of [game.car, ...game.ai.map((entry) => entry.car)])
    roofFlapStep(racer, PHYSICS_STEP_SECONDS);
  addSimMs('simLamps', lampsT0);
}

/**
 * The cars the traffic and the AI see as real cars: the AI field, and the player's
 * trailer too (traffic drove through a rig's trailer - it saw only the cab).
 * @returns the cars
 */
export function realCars() {
  return [...game.ai.map((entry) => entry.car), ...towedBodies(game.car),
    ...(aiTrailers() as unknown as typeof game.car[])];
}

/**
 * The loose cones and tyres for one sim step, and the loose tyres a torn-off wheel throws.
 * @param tcars the traffic cars
 */
export function stepLooseCones(tcars: TrafficVehicle[]) {
  // cones are world state, so they advance on the SAME fixed step as the car (rule 5) (traffic
  // within 60 m of you knocks the litter too — a knocked tyre on the road is something they
  // then have to hit)
  {
    // (the field and its start velocities are kept lists, made once: game/loosefield.ts)
    const field = looseFieldKept(tcars);
    noteStartVelocities(field);
    // planks a smashed marshal hut threw out join the loose objects (world/marshalbox.ts)
    const planks = takeThrownPlanks();
    if (planks.length) game.cones.spawn(planks);
    game.cones.step(field.length === 1 ? field[0] : field, PHYSICS_STEP_SECONDS);
    field.forEach((racer, i) => hit(racer, startVelocityX(i), startVelocityY(i)));
    // DAMAGE: a torn-off wheel becomes a loose tyre, thrown from its corner with the car's
    // speed and outward
    for (const racer of field) while (racer.wheelSpawn && racer.wheelSpawn.length) {
      const corner = racer.wheelSpawn.shift()!, cosH = Math.cos(racer.heading),
        sinH = Math.sin(racer.heading), spare = corner === SPARE_CORNER,
          alongOff = spare ? -racer.spec.len / 2 : (corner < 2 ? racer.spec.lf : -racer.spec.lr),
            sideOff = spare ? 0 : (corner % 2 ? 1 : -1) * halfTrackAt(racer.spec, corner >= 2);
      // (the Defender's spare off its rear door - world/debris.ts spareOff)
      const out = spare ? 0 : (corner % 2 ? 1 : -1) * 4;
      game.cones.add({ x: racer.x + cosH * alongOff - sinH * sideOff,
        y: racer.y + sinH * alongOff + cosH * sideOff, vx: racer.vx * 0.85 - sinH * out,
          vy: racer.vy * 0.85 + cosH * out, ang: racer.heading,
            spin: (Math.random() - 0.5) * 8, ...looseRim(racer.spec, corner) });
    }
    // a knocked-off bumper / wing / panel joins them; the oldest past the cap fade
    throwParts(field, game.cones);
    stepParts(game.cones, PHYSICS_STEP_SECONDS);
  }
}

/**
 * a torn-off wheel shows its rim lying flat (render/wheelface.ts).
 * @param spec the car's spec
 * @param spec.rim its rim colour
 * @param spec.spokes its spoke pattern
 * @param spec.tyre its tyre (?tyrebrand: the loose wheel carries its brand; ?realtyres: always,
 *   with its tread)
 * @param spec.id its car
 * @param spec.len its length, m
 * @param corner the wheel (0, 1 front)
 * @returns the loose wheel's rim fields, or none
 */
function looseRim(spec: { id: string; len: number; rim?: string; spokes?: string;
  tyre?: { brand: string; id: string } | null }, corner: number) {
  // (its real tyre and rim - carpaint.ts TYRE_LOOK)
  const base = String(spec.id).split('#')[0], real = TYRE_LOOK[base];
  // (to the car's own scale - carreal.ts realScale)
  const scale = realScale(base, spec.len);
  const brand = FIX.realtyres ? fittedBrandColour(spec.tyre) : brandColourOf(spec.tyre);
  // (?realtyres: its contact is its drawn size, and its tread is its tyre's)
  const realOnly = FIX.realtyres && real
    ? { r: real.dia * scale / 2, tread: treadOf(spec.tyre) } : {};
  return { rimCol: spec.rim || STOCK_RIM, spokes: spec.spokes || '', ...(brand ? { brand } : {}),
    ...(real ? { wheelD: real.dia * scale, rimD: real.rim * scale,
      tyreW: (corner < 2 ? real.wF : real.wR) * scale } : {}), ...realOnly };
}

/**
 * Stamps one car's wheels: on the ground's marks, or on the bridge's or tunnel's it is on.
 * @param car the car
 */
function stampTyres(car: Car) {
  const way = crossingOf(car), wheels = game.marks.wheelsOf(car);
  if (way) stampCrossingMarks(way, wheels);
  else game.marks.stamp(wheels);
}

/**
 * The marks of the trailers' wheels, where they are drawn: the player's and the AI
 * rigs' as a car's (always, the ground's own tracks), a traffic rig's while it slides, as
 * traffic cars lay theirs (a damaged one that slips).
 * @param tcars the traffic cars
 */
function stampTrailers(tcars: TrafficVehicle[]) {
  for (const entry of game.ai) for (const trailer of towedBodies(entry.car))
    if (!rolling(trailer)) stampTyres(trailer);
  for (const racer of tcars) for (const trailer of towedBodies(racer))
    if (!rolling(trailer) && (trailer as { dmg?: unknown }).dmg && trailer.t.slipSpeedR > 0)
      stampTyres(trailer);
  for (const trailer of towedBodies(game.car)) if (!rolling(trailer)) stampTyres(trailer);
}

/**
 * Tyre marks for one sim step: the AI, skidding traffic and the player stamp the road.
 * @param tcars the traffic cars
 */
export function stepTyreMarks(tcars: TrafficVehicle[]) {
  for (const entry of game.ai) if (!rolling(entry.car)) stampTyres(entry.car);
  // a skidding / crashing traffic car marks the road
  for (const racer of tcars) if (!rolling(racer) && racer.dmg
    && (Math.abs(racer.t.slipR) > 0.1 || racer.t.lockedF
      || racer.t.lockedR)) game.marks.stamp(game.marks.wheelsOf(racer));
  game.marks.follow(game.car.x, game.car.y);
  // marks are stamped on the SIM step: a mark is world bookkeeping, not an animation
  if (!rolling(game.car)) stampTyres(game.car);
  stampTrailers(tcars);
  game.marks.fade(PHYSICS_STEP_SECONDS);
  // ?tracks: the stored passes near you change the ground, a little a step
  stepTrackWear(game.marks.tracks, game.car.x, game.car.y);
  stepWetTrails(PHYSICS_STEP_SECONDS);
}
