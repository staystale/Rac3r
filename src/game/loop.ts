// loop.ts — The animation frame: fixed-step sim loop, interpolation and drawing.
import { fuelStep, showFuelGauge } from './fuel.ts';
import { hwLevel } from './state.ts';
import { PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import { takeMeterEvents } from '../ui/meter.ts';
import { hwFrames } from '../highwayrace.ts';
import { LEVEL } from "../world/state.ts";
import { WEATHER, stepWeather } from "../world/weather.ts";
import { stepClock } from "../world/clock.ts";
import { stepPuddles } from "../world/puddles.ts";
import { stepOil } from "../world/oil.ts";
import { stepCoverField } from "../world/coverfield.ts";
import { stepStage, stepJoker, stepRace } from './rules.ts';
import { stepGates } from './gates.ts';
import { stepStart } from './order.ts';
import { placeField } from './rollgrid.ts';
import { pitInput } from './pitstop.ts';
import { stepAI } from './ai.ts';
import { updateRecoveryTracking } from './session.ts';
import { stepGhost } from './ghostrun.ts';
import { stepLapRec } from './laprec.ts';
import { stepCarstleLap } from './carstlelap.ts';
import { stepResults } from './menuflow.ts';
import { holdRace, loadingNow, registerWarmFrame } from './loading.ts';
import { registerWorldStep, rollsOnThroughFlyIn } from './rollpreroll.ts';
import { aiTrailers } from './rigstep.ts';
import { takeMenuTaps } from '../menu/widgets.ts';
import { readNextSprite } from '../render/spritepixels.ts';
import { newBodyFrame } from '../render/rollbody.ts';
import { addSimMs, noteSimStep, simNow } from '../ui/simclock.ts';
import { addLayerMs, statFrameStart, statNow, takeFrameStats } from '../ui/gpustat.ts';
import { FLY_PHASE_NAMES } from '../render/flyview.ts';
import { noteFlyReport } from './flyreport.ts';
import { handColumns } from './flyhand.ts';
import {
  updateFpsMeter, readFrameInput, stepCarSignals, openGuideOnLanding, stepCarPhysics,
  hitchPlayerTrailer,
  stepEndlessHighway, updateAudio, dropBreadcrumb, stepRaceFlow, stepTrafficContacts,
  stepLooseCones, stepTyreMarks,
} from './sim.ts';
import { examinerLine, examinerTitle, stepMission } from '../missions/engine.ts';
import { talkNow } from '../story/chaltalk.ts';
import { missionWaitsForCards, syncInstructionSilence } from '../missions/guidepause.ts';
import { FIX } from '../core/fixes.ts';
import { stepFlyAhead } from './hubscene.ts';
import { stepNextTrack } from './nexttrack.ts';
import { stepDriftRun } from './driftqual.ts';
import { shared, game } from './state.ts';
import type { CarInput } from '../vehicle.ts';
// (cast: the renderer's and the HUD's car shapes are narrower than the traffic's and the
// highway flow's - one car type is TODO.md work)
import type { RenderGame } from '../render/types.ts';
import { isHomeLevel } from '../story/homes.ts';
import type { Tractor } from '../physics/trailer.ts';
import type { HudGame } from '../hud/hudtypes.ts';
import type { ReportFrame } from '../ui/report.ts';
import { sendRacePartial } from '../ui/reportrace.ts';
import { keepRunningRace } from '../story/storyrun.ts';

// 5 -> 12 (high-speed judder). MEASURED: frames over ~42 ms hit the 5-step cap and
// THREW AWAY sim time, so the car fell behind real time and hitched (drawn car vs a smooth path:
// worst 1.4 m at 200 km/h). wallDt is already capped at 0.1 s (12 steps), so this cannot become the
// "background tab lurch" the cap was guarding against.
export const MAX_STEPS = 12;                // per frame; drop the rest
// NO CATCH-UP SPIKE (passed 11-22): ms of sim steps a frame runs before the rest of its time
// carries to the next frames (MEASURED tools/scratch/_perfspikes.mjs, Moanaco with 19 AI on the
// laptop: the frames over 33 ms ran 5.3 steps on average (2.1 the rest) - a slow frame owed more
// steps, so the next was slow too: the catch-up spiral, p99 70-89 ms), the steps always run however
// slow, and the most time carried (s): more is dropped as before
const SIM_BUDGET_MS = 10, SIM_MIN_STEPS = 2, CARRY_MAX_S = 0.1;
// the MOBILE difficulty mode (menu/setup.ts DIFF[0], shared.aiDiff): the weather's notices show
// there only (the owner: no new banners; the game should show what happens)
const MOBILE_MODE = 0;

/**
 * Moves the player car to its interpolated draw pose, between its last two physics poses.
 * @returns the real pose to put back after drawing, or null if none was moved
 */
export function interpolateCar() {
  const car = game.car, prevPose = car._p;
  let keepPose = null;
  if (shared.started && prevPose && !shared.guide.active
    && Math.hypot(car.x - prevPose.x, car.y - prevPose.y) < 5) {
    const alpha = Math.max(0, Math.min(1, shared.acc / PHYSICS_STEP_SECONDS));
    keepPose = { x: car.x, y: car.y, h: car.heading };
    let dHeading = car.heading - prevPose.h;
    dHeading = Math.atan2(Math.sin(dHeading), Math.cos(dHeading));
    car.x = prevPose.x + (car.x - prevPose.x) * alpha;
    car.y = prevPose.y + (car.y - prevPose.y) * alpha;
    car.heading = prevPose.h + dHeading * alpha;
  }
  return keepPose;
}

/**
 * The player's trailer, if it tows one (physics/trailer.ts), drawn between its poses as
 * the AI are.
 * @returns it, or nothing
 */
function towed() {
  const trailer = (game.car as Tractor).trailer;
  return [...(trailer ? [trailer] : []), ...(aiTrailers() as unknown as typeof game.car[])];
}

/**
 * Moves the AI and traffic cars to their interpolated draw poses (same alpha as the player).
 * @returns [car, x, y, heading] entries to put back after drawing
 */
export function interpolateAiCars() {
  const aiKeep: [{ x: number; y: number; heading: number }, number, number, number][] = [];
  if (shared.started
    && !shared.guide.active) for (const aiCar of [...game.ai.map((entry) => entry.car),
      ...game.traffic.cars, ...towed()]) {
    const prev = aiCar._p;
    if (!prev || Math.hypot(aiCar.x - prev.x, aiCar.y - prev.y) > 5) continue;
    const alpha = Math.max(0, Math.min(1, shared.acc / PHYSICS_STEP_SECONDS));
    aiKeep.push([aiCar, aiCar.x, aiCar.y, aiCar.heading]);
    let dHeading = aiCar.heading - prev.h;
    dHeading = Math.atan2(Math.sin(dHeading), Math.cos(dHeading));
    aiCar.x = prev.x + (aiCar.x - prev.x) * alpha;
    aiCar.y = prev.y + (aiCar.y - prev.y) * alpha;
    aiCar.heading = prev.h + dHeading * alpha;
  }
  return aiKeep;
}

/**
 * One fixed physics step of the whole world, in the original order.
 * @param inp this frame's input
 * @returns false when the step must end the frame's stepping (the car was recovered)
 */
export function stepWorld(inp: CarInput) {
  const stepT0 = simNow();
  if (!stepPlayerPart(inp)) return false;
  const aiT0 = simNow();
  stepAI(PHYSICS_STEP_SECONDS);
  addSimMs('simAi', aiT0);
  stepRestOfWorld(inp);
  noteSimStep(stepT0);
  return true;
}

/**
 * The first part of a sim step: the player car, the rules, the highway, up to the AI.
 * @param inp this frame's input
 * @returns false when the step must end the frame's stepping (the car was recovered)
 */
function stepPlayerPart(inp: CarInput) {
  // The lab says what the ground under the car is doing; the car's own suspension answers.
  // Before step, so the load is right for the forces computed this step rather than one step
  // stale. remember the pose BEFORE this step, for the render interpolation below
  game.car._p = { x: game.car.x, y: game.car.y, h: game.car.heading };
  // ?rollgrid: the grid carried as one - every car placed on its slot this step (rollgrid.ts)
  placeField(PHYSICS_STEP_SECONDS);
  // ?pitstops: the limiter, the box, the hold for the work (game/pitstop.ts)
  // (its use and weight, the engine fading dry - game/fuel.ts)
  const physicsT0 = simNow();
  const driven = stepCarPhysics(fuelStep(game.car, pitInput(inp), PHYSICS_STEP_SECONDS));
  addSimMs('simPhysics', physicsT0);
  if (!driven) return false;
  const flowT0 = simNow();
  showFuelGauge();
  shared.lastGood.x = game.car.x;
  shared.lastGood.y = game.car.y;
  shared.lastGood.heading = game.car.heading;
  updateRecoveryTracking(game.car, PHYSICS_STEP_SECONDS);
  stepJoker(game, game.car);
  stepStage(game, PHYSICS_STEP_SECONDS);
  if (LEVEL.dakar) stepGates();   // the checkpoint gates (game/gates.ts)
  // GHOST CARS: record the lap / run, place the best's ghost (game/ghostrun.ts)
  stepGhost();
  // ?laprec: the lap recorder reads the step (game/laprec.ts)
  stepLapRec(inp);
  // ?carstle: a clean lap on your own castle track is kept when it is the best (game/carstlelap.ts)
  stepCarstleLap();
  // THE ENDLESS HIGHWAY: build ahead / drop behind; when the window moves, everything
  // remembered as a road distance moves with it
  if (LEVEL.endless && !stepEndlessHighway()) return false;
  stepRace(game, game.car, PHYSICS_STEP_SECONDS);
  dropBreadcrumb();
  stepStart(PHYSICS_STEP_SECONDS);
  // the HIGHWAY: every car's road frame (s, offset, speed along) once per step, for the racers,
  // the order and the countdowns
  if (LEVEL.endless && (game.ai.length || shared.settings.autopilot)) hwFrames(hwLevel(),
    [game.car, ...game.ai.map((entry) => entry.car), ...game.traffic.cars]);
  // (a solo run with a finish: only yours - the flow reads it to find the line)
  else if (LEVEL.endless && game.flow) hwFrames(hwLevel(), [game.car]);
  addSimMs('simFlow', flowT0);
  return true;
}

/**
 * The last part of a sim step: the race flow, the world's weather and clock, the traffic.
 * @param inp this frame's input
 */
function stepRestOfWorld(inp: CarInput) {
  const flowT0 = simNow();
  stepRaceFlow();
  stepMission(PHYSICS_STEP_SECONDS);
  stepDriftRun(PHYSICS_STEP_SECONDS, inp);   // (your run's judge)
  addSimMs('simFlow', flowT0);
  const worldT0 = simNow();
  // the weather (weather.ts): a change of sky is news on the HUD (on the MOBILE difficulty only)
  const news = stepWeather(PHYSICS_STEP_SECONDS);
  if (news && shared.aiDiff === MOBILE_MODE)
    game.notice = { text: news.text, good: news.good, at: performance.now() };
  // the game clock: runs in an event, the sky follows it
  // (?homeclock: it runs on the Story home screens too)
  const atHome = FIX.homeclock && !!shared.hub && isHomeLevel(LEVEL.id);
  stepClock(PHYSICS_STEP_SECONDS, shared.mode === 'session' || atHome, WEATHER.rain);
  stepPuddles(PHYSICS_STEP_SECONDS);
  stepCoverField(PHYSICS_STEP_SECONDS);
  // oil next to water runs into it (world/oil.ts)
  stepOil(PHYSICS_STEP_SECONDS);
  addSimMs('simWorld', worldT0);
  const tcars = game.traffic.cars;
  stepTrafficContacts(tcars);
  const conesT0 = simNow();
  stepLooseCones(tcars);
  addSimMs('simCones', conesT0);
  const marksT0 = simNow();
  stepTyreMarks(tcars);
  addSimMs('simMarks', marksT0);
}

/**
 * Whether the frame runs another sim step: time owed, under MAX_STEPS, and under the
 * sim's budget once SIM_MIN_STEPS have run.
 * @param steps the steps run this frame
 * @param simT0 performance.now when they began
 * @returns step on
 */
const mayStep = (steps: number, simT0: number) => shared.acc >= PHYSICS_STEP_SECONDS
  && steps < MAX_STEPS
  && !(steps >= SIM_MIN_STEPS && performance.now() - simT0 > SIM_BUDGET_MS);

/** One animation frame's timings (ms; wallDt in s). */
export interface Frame { now: number; wallDt: number; frameMs: number; meterSim: number }

/**
 * Whether the sim stands still this frame: a card up, the pause menu, the fly-in's hold, a held
 * race, or a mission waiting for its cards.
 * @param held the loading screen or fly-in holds the race
 * @returns true to take no step
 */
function isSimStopped(held: boolean): boolean {
  return shared.guide.active || shared.paused || !!shared.flyHold
    || (held && !rollsOnThroughFlyIn()) || missionWaitsForCards();
}

/**
 * The fixed-step sim loop: drains the accumulator in physics steps, up to MAX_STEPS.
 * @param inp this frame's input
 * @param wallDt the clamped wall-clock frame time in seconds
 * @returns ms the sim took this frame, when the meter is on, else 0
 */
export function runSimSteps(inp: CarInput, wallDt: number) {
  let meterSim = 0;
  // the loading screen and its fly-in hold the race: no step, no race time, the AI still; the
  // walkthroughs wait for the fly-in to land (game/loading.ts)
  const held = holdRace();
  game.raceHeld = held;
  if (!held) openGuideOnLanding();
  const stopped = isSimStopped(held);
  // (a mission's instruction cards stand the game still, and silent: ?tcmissions2)
  syncInstructionSilence();
  if (stopped) shared.acc = 0;
  if (shared.started && !stopped) {
    shared.acc += wallDt;
    let steps = 0;
    const simT0 = performance.now();   // tools: game.simMs / game.drawMs (smoothed ms per frame)
    while (mayStep(steps, simT0)) {
      if (!stepWorld(inp)) {
        shared.acc = 0;
        break;
      }
      shared.acc -= PHYSICS_STEP_SECONDS;
      steps++;
    }
    game.simMs = (game.simMs || 0) * 0.9 + (performance.now() - simT0) * 0.1;
    if (shared.meter) meterSim = performance.now() - simT0;
    if (steps >= MAX_STEPS) shared.acc = 0;      // fell behind: drop it, never catch up in a lurch
    // (what is carried, at most CARRY_MAX_S)
    shared.acc = Math.min(shared.acc, CARRY_MAX_S);
    game.stepsLastFrame = steps;
    game.car.brakeLight = inp.brake;
    // the handbrake, for its rear brakes' heat (render/brakeglow.ts)
    game.car.handbrakeOn = inp.handbrake ? 1 : 0;
    keepRunningRace(game.car);
  }
  return meterSim;
}

/**
 * Draws the meter's per-frame sample and overlay (in a session), and reports the frame
 * (?report=1, the menu's frames too: the owner's "main menu is still sluggish" is measured there).
 * @param frame this frame's timings
 */
export function drawMeter(frame: Frame & { drawT0: number }) {
  const tilesNow = shared.renderer.groundRenders, draw = performance.now() - frame.drawT0;
  const inMenu = shared.mode === 'menu';
  const events = takeMeterEvents();   // highway slides / overview repaints this frame
  if (!inMenu) {
    shared.meter!.add({ dt: frame.frameMs, sim: frame.meterSim, draw, steps: game.stepsLastFrame,
      tiles: tilesNow - shared.meterTiles, touches: shared.meterTouches,
      moving: Math.hypot(game.car.vx, game.car.vy) > 5.6,   // over 20 km/h
      slide: events.slide, overview: events.overview, dist: LEVEL._hw ? game.hwDist ?? 0 : 0 });
  }
  if (shared.reporter) reportFrame(frame, draw, tilesNow - shared.meterTiles, events.slide);
  shared.meterTouches = 0;
  shared.meterTiles = tilesNow;
  if (shared.settings.meterOverlay && !inMenu) {
    shared.meter!.draw(shared.renderer.ctx, shared.renderer.W, shared.renderer.H);
  }
}

/**
 * Adds the frame to the phone report: its timings, the zoom (css px per metre), this frame's GPU
 * uploads / mipmap builds, whether the menu was up and what its buttons did, and the texture
 * warm-up (main.ts) since the last frame.
 * @param frame this frame's timings
 * @param draw ms the draw took
 * @param tiles ground tiles painted this frame
 * @param slide highway slides this frame
 */
function reportFrame(frame: Frame, draw: number, tiles: number, slide: number) {
  const gpu = shared.renderer.gpuCounts || { uploads: 0, mipmaps: 0 };
  // (a race left for the menu is posted as far as it went)
  sendRacePartial(true);
  const taps = takeMenuTaps();
  const row: ReportFrame = [frame.frameMs, frame.meterSim, draw, game.stepsLastFrame, tiles,
    slide, shared.renderer.PPM, gpu.uploads - (shared.meterUploads || 0),
    gpu.mipmaps - (shared.meterMipmaps || 0), shared.mode === 'menu' ? 1 : 0, taps.ignored,
    Math.round(taps.handlerMs), Math.round(shared.warmMs || 0)];
  // (the GPU side, the layers, the fences - ui/gpustat.ts)
  row.push(...takeFrameStats(shared.renderer.ctx.canvas),
    FLY_PHASE_NAMES.indexOf(shared.renderer.flyView.stats.phase),
    shared.pacer.mode === 'free' ? 1 : 0, ...handColumns(),
    Math.round(shared.spriteReadMs || 0));
  shared.reporter!.add(row);
  shared.warmMs = 0;
  shared.spriteReadMs = 0;
  shared.meterUploads = gpu.uploads;
  shared.meterMipmaps = gpu.mipmaps;
}

/**
 * Draws one frame (world, HUD, overlays) at the interpolated poses, then restores the real poses.
 * @param frame this frame
 * @returns the performance.now the draw started at, for the draw-time smoothing
 */
export function renderFrame(frame: Frame) {
  // RENDER INTERPOLATION (requirement: at high speeds the camera / car judder). MEASURED in a real
  // browser at 200 km/h: the 120 Hz sim gave 2 steps on most frames but 3 or 5 on others, so
  // the car jumped up to 10 px on screen (sd 1.5 px per frame) and the camera chased the jumps.
  // Draw the car BETWEEN its last two physics poses, weighted by the leftover accumulator —
  // standard fixed-step practice. The sim itself is untouched. A teleport (RESET / RESTART / car
  // change) clears _p so nothing smears across the map.
  const car = game.car, keepPose = interpolateCar();
  // what this frame drew (tools: judder measurement)
  game.drawn = { x: car.x, y: car.y, t: frame.now };
  // the AI cars are drawn between their last two poses too (same alpha)
  const aiKeep = interpolateAiCars();
  const drawT0 = performance.now();
  try {
    shared.renderer.frame(game as unknown as RenderGame, frame.wallDt, frame.now / 1000);
    if (shared.mode !== 'menu' && !game.calm && !shared.settings.skipLayers.has('hud')) {
      const hudT0 = statNow();
      shared.hud.draw(shared.renderer.ctx, game as unknown as HudGame, shared.renderer.W,
        shared.renderer.H,
        frame.wallDt);
      addLayerMs('hud', hudT0);
    }
    if (shared.churn) shared.churn.step(frame.wallDt, shared.renderer.ctx);   // ?churn= only
    if (shared.meter) drawMeter({ ...frame, drawT0 });
  } finally {
    if (keepPose) {
      car.x = keepPose.x;
      car.y = keepPose.y;
      car.heading = keepPose.h;
    }
    for (const [aiCar, x, y, heading] of aiKeep) {
      aiCar.x = x;
      aiCar.y = y;
      aiCar.heading = heading;
    }
  }
  return drawT0;
}

/**
 * The teacher's, examiner's or instructor's box, and (?chaltalk) the challenger's in it.
 * @param view the renderer
 */
function drawSay(view: typeof shared.renderer): void {
  if (!(FIX.tcexaminer || FIX.instructor || FIX.advlicence || FIX.chaltalk)) return;
  const talk = FIX.chaltalk ? talkNow(!game.start.on || game.start.green) : null;
  const mission = examinerLine();
  shared.guide.say(view.ctx, mission ?? talk?.text ?? null,
    mission === null && talk ? talk.name : examinerTitle(),
    shared.hud.keepout(game as unknown as HudGame, view.W, view.H), view.W, view.H);
}

/**
 * One animation frame: input, the fixed-step sim, audio, then the draw.
 * @param now the requestAnimationFrame timestamp in ms
 */
export function loop(now: number) {
  // Rescheduled FIRST, so a throw anywhere below can never stop the game loop again.
  requestAnimationFrame(loop);
  // (the loading screen asks for the first tap: once the race behind the menu has run its warm-up
  // frames under the loading bar, it waits - nothing steps or draws, the page is light and the
  // tap that comes is the only thing happening)
  if (shared.tapGate) {
    shared.last = now;
    if (shared.tapWarmFrames <= 0) return;
    shared.tapWarmFrames--;
  }
  // (the report's frame start and how late it began - ui/gpustat.ts)
  statFrameStart(now);
  const frameMs = now - shared.last;   // the meter's dt, before the clamp below
  // whole display refreshes, not the browser's rounded timestamps (game/pacing.ts)
  const gameMs = shared.pacer.step(now, shared.last);
  if (shared.reporter) noteFlyReport(frameMs, gameMs, now);
  const wallDt = Math.min(0.1, gameMs / 1000);
  shared.last = now;
  updateFpsMeter(wallDt);

  const inp = readFrameInput(wallDt);
  game.in = inp;
  stepResults();
  stepCarSignals(inp, wallDt);

  // HUD taps are handled in `hudDown` at the moment of the touch, BEFORE the stick or the pedals
  // can claim the pointer — see input.ts. Nothing to do here; a tap that reaches this point hit the
  // world.
  shared.input.consumeTap();

  // ---- fixed-step sim
  const meterSim = runSimSteps(inp, wallDt);
  updateAudio();
  // nothing to draw behind the loading screen (the level is being built under it)
  if (loadingNow()) return;
  // (?flyfields: the Story fly's camera for this frame; its pictures cover the game: nothing to
  // draw under them)
  shared.flyStep?.(now, gameMs);
  if (shared.flyCovers) return;

  const drawT0 = renderFrame({ now, wallDt, frameMs, meterSim });
  game.drawMs = (game.drawMs || 0) * 0.9 + (performance.now() - drawT0) * 0.1;
  if (shared.tapStartFrames >= 0) shared.tapStartFrames++;   // (game/tapstart.ts)
  const view = shared.renderer;
  shared.guide.draw(view.ctx, game, shared.hud.layout(view.W, view.H), view.W, view.H, wallDt,
    view);
  drawSay(view);
  // one car sprite built since read back now, not in the frames of the crash that dents it
  // (render/spritepixels.ts); counted with the texture warm-up in the phone report
  const readT0 = performance.now();
  if (readNextSprite()) {
    const took = performance.now() - readT0;
    shared.warmMs = (shared.warmMs || 0) + took;
    shared.spriteReadMs = (shared.spriteReadMs || 0) + took;
  }
  // one rolled car's body may be made in the next frame (render/rollbody.ts)
  newBodyFrame();
  if (FIX.flyworld && !stepNextTrack()) stepFlyAhead(frameMs, performance.now() - now);
}

// (game/rollpreroll.ts steps the world with it under the loading cover)
registerWorldStep(stepWorld, hitchPlayerTrailer);
// (one frame drawn behind the loading screen, no time passing: game/loading.ts)
registerWarmFrame(() => renderFrame({ now: performance.now(), wallDt: 0, frameMs: 0,
  meterSim: 0 }));
