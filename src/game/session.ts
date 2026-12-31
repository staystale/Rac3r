// session.ts — Session: lap timing, reset, restart, records and the race flow.
import { FIX } from '../core/fixes.ts';
import { warmPictures } from './hubcars.ts';
import { splashIfDry } from './fuel.ts';
import { vergeBack } from '../highway/vergeback.ts';
import { hazardsAfterReset } from './resethazard.ts';
import { lineUpCrashBench } from './crashbench.ts';
import { hwLevel } from './state.ts';
import { reset } from '../vehicle.ts';
import { resetHighway, roadFrame, roadPose, roadSpan, rehome, playerOutM }
  from '../highway.ts';
import { bayBehind } from '../highway/laybys.ts';
import { shoulderOff } from '../highway/road.ts';
import { HW_SLOT_STEP_M, clearFinishLine, createHwFlow, hwGridSpan } from '../highwayrace.ts';
import { createRaceFlow } from '../raceflow.ts';
import { repair, resetBill } from '../damage.ts';
import { SPAWN, LEVEL } from "../world/state.ts";
import { nearestPointIndex } from "./nearestpoint.ts";
import { atGradeCrossing } from "../world/gradecross.ts";
import { drivenFrom, noteDriven, restartDriven } from "./drivenspot.ts";
import { clearWear } from "../world/wear.ts";
import { startWeather } from "../world/weather.ts";
import { climateOf, setLevelClimate } from "../world/clock.ts";
import { menuSun } from './menuworld.ts';
import { resetTrackside } from "../world/barriers.ts";
import { resetPuddles } from "../world/puddles.ts";
import { resetCoverField } from "../world/coverfield.ts";
import { layLevelLiquids } from "../world/levelliquids.ts";
import { resetRace, resetStage } from './rules.ts';
import { onTrack } from "../world/tyrewall.ts";
import { clearOfUnder, trackSpotOf } from "../world/trackunder.ts";
import { jokerLane, lanePose, laneSpot } from "../world/joker.ts";
import {
  FREE_STEP_M, firstFree, lapStepBack, respawnBehind,
} from './resetspot.ts';
import { useRigPose } from './resetspot.ts';
import { pitResetSpot, resetPitStop } from './pitstop.ts';
import { resetGhost, saveGhostBest } from './ghostrun.ts';
import { circuitTrailer, followedTrailer, placeTrailer, rigInset } from './rigreset.ts';
import type { RigPose } from './rigreset.ts';
import { resetCar, armStart, startHeld, startAtOf } from './order.ts';
import { fitRollGreen } from './rollgrid.ts';
import { lineUpInPieces } from './fieldahead.ts';
import { finishOf } from '../highway/finish.ts';
import { gridPos, spawnAI } from './grid.ts';
import { warmTheGrid } from './warmgrid.ts';
import { isOpenTrackRun, layOpenTrack, openFieldSize } from './opentrack.ts';
import { clearRigSpot, isTowing, slotBackM } from './gridlen.ts';
import { shared, game } from './state.ts';
import { noteMissionReset, startMission } from '../missions/engine.ts';
import { missionStaysLoaded, restartMissionInPlace } from '../missions/inplace.ts';
import { noteDriftReset, startDriftQual } from './driftqual.ts';
import { noteCarReset } from '../audiocrash.ts';
import { noteDriverReset } from './codriverreact.ts';
import { keepStoryTyreWear, noteStoryDamage, noteStoryRestart, storyRunNow, storyTyreWear }
  from '../story/storyrun.ts';
import { trafficStyleOf } from '../ai/trafficStyle.ts';
import { flushRaceSounds } from './crashsounds.ts';
import { refitTrailer, type Tractor } from '../physics/trailer.ts';
import { clearThrownLoad } from '../world/loadthrow.ts';
import { saveProfile } from '../menu/profile.ts';
import { restartPoliceGame } from './police.ts';
import {
  loadScreenOn, loadingNow, noteFieldDone, noteFieldQueued, readyStages, runLoading,
} from './loading.ts';
import type { GameCar, PlaceCar } from './state.ts';
import type { TrackPoint } from '../world/types.ts';
import { beginRaceReport } from '../ui/reportrace.ts';

/**
 * Updates the furthest point reached along the circuit, from the car's nearest track point.
 * @param closestPt the nearest track point
 * @param car the car
 * @param total the circuit length
 * @returns the track distance of the nearest point
 */
export function advanceTrackProgress(closestPt: TrackPoint, car: GameCar, total: number) {
  const curDist = closestPt.dist;
  game.trackD = curDist;
  const off = (car.x - closestPt.x) * closestPt.nx + (car.y - closestPt.y) * closestPt.ny;
  if (Math.abs(off) <= LEVEL.subtrack!.width / 2) shared.lastOnTrack = { dist: curDist, off };
  if (shared.trackProgress === 0 && curDist < total * 0.20) {
    shared.trackProgress = curDist;
  } else if (curDist > shared.trackProgress && curDist - shared.trackProgress < total * 0.30) {
    shared.trackProgress = curDist;
  }
  return curDist;
}

/**
 * Runs the lap timer: starts it, notes the halfway mark and counts the finish-line crossing.
 * @param curDist the track distance of the car's nearest point
 * @param total the circuit length
 * @param speed the car's speed
 */
export function stepLapTiming(curDist: number, total: number, speed: number) {
  // Start timing when vehicle moves off the grid
  if (!shared.lapState.started && speed > 0.8 && !startHeld()) {
    shared.lapState.started = true;
    shared.lapState.lap = 1;
    shared.lapState.lapTime = 0;
  }

  if (shared.lapState.started) {
    if (shared.trackProgress > total * 0.45) {
      // (the halfway mark: no beep - owner 12-07, the checkpoint beep is for real checkpoints only,
      // the Dakar gates: game/gates.ts)
      shared.lapState.halfway = true;
    }
    // Crossing start/finish line: car completed circuit (> 75%) and wraps back across line (<
    // 15%)
    if (shared.lapState.halfway && shared.trackProgress > total * 0.75 && curDist < total * 0.15) {
      shared.lapState.lastTime = shared.lapState.lapTime;
      if (shared.lapState.bestTime === null || shared.lapState.lapTime < shared.lapState.bestTime) {
        shared.lapState.bestTime = shared.lapState.lapTime;
      }
      shared.lapState.lap++;
      shared.lapState.lapTime = 0;
      shared.lapState.halfway = false;
      shared.trackProgress = curDist;
    }
  }
}

/**
 * Tracks the car's progress along the circuit and its lap timing.
 * @param car the player car
 * @param dt the step in seconds
 */
export function updateRecoveryTracking(car: GameCar, dt: number) {
  const speed = Math.hypot(car.vx, car.vy);

  // 1. If level has a subtrack, update track progress (the furthest point reached along the
  // circuit)
  if (LEVEL.subtrack) {
    const pts = LEVEL.subtrack!.pts;
    const total = LEVEL.subtrack!.totalDist;
    // (the nearest point through a grid - game/nearestpoint.ts: a scan of every point each sim
    // step was 0.5-1.0 ms a frame on SPIKES PEAK's 12 km; passed 11-22)
    let closestPt = null, closestD2 = Infinity;
    const near = nearestPointIndex(LEVEL.subtrack!, car.x, car.y);
    if (near.index >= 0) [closestPt, closestD2] = [pts[near.index], near.dist2];
    // (where the lap crosses itself on the ground either leg is the nearest: the progress held
    // there - world/gradecross.ts)
    if (closestPt && closestD2 < (LEVEL.subtrack!.width * 1.6) ** 2
      && !atGradeCrossing(LEVEL, car.x, car.y)) {
      const curDist = advanceTrackProgress(closestPt, car, total);
      stepLapTiming(curDist, total, speed);
    }

    if (shared.lapState.started) {
      shared.lapState.lapTime += dt;
    }
    // (the reset's record moved only by driving - game/drivenspot.ts; stepped here
    // too, in free driving with no race order to step it)
    noteDriven(LEVEL, LEVEL.subtrack!, car);
    if (car._lastOn) shared.lastOnTrack = { ...car._lastOn };
  }
}

export const RESET_BACK = 4;          // m behind the exit point
export const RESET_ANG = [5, 15];     // deg back toward the road, random in this range
// RESET IN (passed 11-03; owner: "place cars just a tiny bit more on the road / track so f1 cars
// don't
// get stuck after resetting"): the centre moves in from the edge so all four wheels stand on the
// road - half the car's track, plus its rear's swing out at the reset angle, plus this margin
const RESET_IN_MARGIN = 0.15;

/** @returns the style of the highway traffic this launch asked for (today's when none) */
const trafficStyleNow = () => trafficStyleOf(shared.trafficStyle ?? '');

/**
 * How far in from the road's edge a reset puts the car's centre.
 * @param ang the reset angle, rad
 * @returns m in from the edge
 */
function resetInset(ang: number): number {
  const spec = game.car.spec;
  return (spec.trackWidth || 1.5) / 2 + spec.lr * Math.sin(ang) + RESET_IN_MARGIN;
}

/**
 * RESET IN THE JOKER LANE (requirement: reset should put you back on the joker lane
 * where you last came off, like any other section of track): RESET_BACK m behind the last spot
 * the car was on the lane, centred on the edge it left by, nose turned back toward the lane. Was:
 * the circuit reset, which put the car back on the main road before the joker.
 * @param place puts the car down
 * @returns true when the car was put back on the joker lane
 */
function resetOnJoker(place: PlaceCar) {
  const lane = LEVEL.joker ? jokerLane(LEVEL) : null;
  let spot = game.lastOnJoker;
  if (!lane || !spot) return false;
  // never ahead of where the car is now along the lane
  const here = laneSpot(lane, game.car.x, game.car.y);
  if (here.along < spot.along) spot = here;
  const side = Math.sign(spot.off) || (Math.random() < 0.5 ? -1 : 1), half = lane.width / 2;
  let along = Math.max(0, spot.along - RESET_BACK);
  const ang = (RESET_ANG[0] + Math.random() * (RESET_ANG[1] - RESET_ANG[0])) * Math.PI / 180;
  const off = Math.max(0, half - resetInset(ang));
  // the lane's +normal is (-ty, tx); a heading turned positive turns the nose toward it
  const poseAt = (spotAt: number) => {
    const onLane = lanePose(lane, spotAt);
    return { x: onLane.x - onLane.ty * side * off, y: onLane.y + onLane.tx * side * off,
      heading: onLane.heading - side * ang };
  };
  // a car in the way: the next free spot back down the lane
  along = firstFree(along, poseAt,
    (spotAt) => (spotAt > 0 ? Math.max(0, spotAt - FREE_STEP_M) : null));
  const { x, y, heading } = poseAt(along);
  place(game.car, x, y, heading);
  game.lastOnJoker = { along, off: side * (half - 0.5) };
  // the jump is not a crossing of the joker line
  game.jokerPrev = { x, y };
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  return true;
}

/**
 * On the endless roads (owner 11-09, passed: "Resetting should start up in the hard shoulder
 * only"): RESET_BACK m back from the car's own road distance - from the other carriageway too -
 * on our hard shoulder (the verge or a lay-by on a road with no hard shoulder), facing up the
 * road, the first spot free of cars from there back (game/resetspot.ts firstFree); the other
 * traffic cleared from round it, the police left. Too far off the road to say where you are: the
 * guard's spot from the car's road distance (resetspot.ts respawnBehind) - never the circuits'
 * nearest edge, which on a twin carriageway can be the other one's.
 * @param place puts the car
 * @returns true when it did (on an endless road, always)
 */
function resetOnShoulder(place: PlaceCar): boolean {
  if (!LEVEL.endless) return false;
  const level = hwLevel(), here = roadFrame(level, game.car.x, game.car.y, null);
  const floor = roadSpan(level).s0 + 20;
  const shoulderSpot = (dist: number) => vergeBack(level, dist, floor)
    ?? bayBehind(level, dist, undefined, floor) ?? { s: dist, off: shoulderOff(level) };
  let pose, trailerPose = null;
  // (a towing rig's trailer following the road back from the shoulder spot)
  const rig = isTowing(game.car);
  const trailerAt = (tractor: RigPose, spot: { s: number; off: number }) => followedTrailer(
    game.car, tractor, (along) => roadPose(level, along, spot.off), spot.s);
  if (here) {
    if (rig) useRigPose((tractor, spot) => trailerAt(tractor, spot as { s: number; off: number }));
    const spot = firstFree(shoulderSpot(here.s - RESET_BACK), (tried) => {
      const onRoad = roadPose(level, tried.s, tried.off);
      return { x: onRoad.x, y: onRoad.y, heading: onRoad.h };
    }, (tried) => (tried.s - FREE_STEP_M > floor ? shoulderSpot(tried.s - FREE_STEP_M) : null));
    useRigPose(null);
    pose = roadPose(level, spot.s, spot.off);
    if (rig) trailerPose = trailerAt({ x: pose.x, y: pose.y, heading: pose.h }, spot);
    rehome(level, spot.s);
  } else pose = respawnBehind(level, level._hw.q?.s ?? Infinity, 0);
  place(game.car, pose.x, pose.y, pose.h);
  if (rig) placeTrailer(game.car as Tractor, trailerPose);
  game.traffic.clearAround(pose.x, pose.y, 30, true);
  shared.lastOnTrack = null;
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  return true;
}

/**
 * CIRCUITS (requirement: reset doesn't work nicely — always behind / in line with where the
 * player LEFT the track, half on half off as if corrected, a random close angle pointing back on,
 * NOT on the racing line). Was: the nearest CENTRELINE point, dead straight — on the racing line,
 * and sometimes level with or past where you went off. Now: RESET_BACK m behind the last
 * point the car was on the road, centre on the EDGE it left by (half on / half off), nose turned
 * RESET_ANG deg back toward the road. tools/resetcheck.mjs.
 * @param place puts the car down
 * @returns true when the car was put back on the circuit
 */
function resetOnCircuit(place: PlaceCar) {
  if (!LEVEL.subtrack) return false;
  // (run dry - a splash and the time penalty: game/fuel.ts)
  splashIfDry(game.car);
  const sub = LEVEL.subtrack!;
  // (?pitstops: a reset on the pit lane goes back to its entrance - game/pitstop.ts)
  const pitSpot = pitResetSpot(RESET_BACK);
  let rec = pitSpot ?? shared.lastOnTrack;
  if (!rec) {
    const point = trackSpotOf(sub, game.car.x, game.car.y, game.car, shared.trackProgress);
    if (point) rec = { dist: point.dist,
      off: (game.car.x - point.x) * point.nx + (game.car.y - point.y) * point.ny };
  }
  if (!rec) return false;
  // never ahead of where the car is now
  if (!pitSpot) rec = drivenFrom(LEVEL, sub, rec, game.car);
  const side = Math.sign(rec.off) || (Math.random() < 0.5 ? -1 : 1);
  let dist = clearOfUnder(sub, (rec.dist - RESET_BACK + sub.totalDist) % sub.totalDist);
  const ang = (RESET_ANG[0] + Math.random() * (RESET_ANG[1] - RESET_ANG[0])) * Math.PI / 180;
  // (a towing rig along the road, its whole width inside the edge - game/rigreset.ts)
  const rig = isTowing(game.car), turn = rig ? 0 : ang;
  const across = side * (rig ? rigInset(game.car, sub.width / 2)
    : Math.max(0, sub.width / 2 - resetInset(ang)));
  if (rig) useRigPose((pose, spot) => circuitTrailer(game.car, sub, across, pose, spot as number));
  // a car in the way: the next free spot behind
  dist = firstFree(dist, (spotAt) => {
    const onRoad = onTrack(sub, spotAt, across, {});
    return { x: onRoad.x, y: onRoad.y, heading: onRoad.rot - side * turn };
  }, lapStepBack(sub));
  useRigPose(null);
  const point = onTrack(sub, dist, across, {});
  // +heading turns the nose toward +normal, so a car on the +side turns by -ang to point back
  // across the road
  place(game.car, point.x, point.y, point.rot - side * turn);
  if (rig) placeTrailer(game.car as Tractor, circuitTrailer(game.car, sub, across,
    { x: point.x, y: point.y, heading: point.rot }, dist));
  shared.lastOnTrack = { dist: dist, off: side * (sub.width / 2 - 0.5) };
  restartDriven(game.car, dist, side * (sub.width / 2 - 0.5));
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  return true;
}

/**
 * The breadcrumb a reset off any road goes back to: ~2 s back, or the first
 * older one free of cars (the oldest when none is).
 * @returns its index
 */
function freeCrumb(): number {
  const crumbs = shared.breadcrumbs;
  return firstFree(Math.max(0, crumbs.length - 5), (spotAt) => crumbs[spotAt],
    (spotAt) => (spotAt > 0 ? spotAt - 1 : null));
}

/**
 * ?licflow: RESET in a mission starts the attempt again from its start: the car mended, the cones
 * stood up, the tyres as warm as they were, the mission's counters and prompt as at the start.
 * @returns it did
 */
function resetMissionHere(): boolean {
  if (!FIX.licflow || !missionStaysLoaded()) return false;
  const keepT = game.car.tyreT ? game.car.tyreT.slice() : null;
  game.car.prevWheels = null;
  noteStoryDamage(game.car);
  repair(game.car);
  game.cones.reset();
  if (!restartMissionInPlace()) return false;
  // (?advlessons2: a RESET shows no card: the goal card is for a start, a restart and a retry)
  if (FIX.advlessons2) shared.rulesPending = null;
  if (keepT) game.car.tyreT = keepT;
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  return true;
}

/**
 * Tells everything that listens for a RESET (the co-drivers, a mission, a drift run).
 * @returns the RESET was taken by a mission that starts again where it stands (?licflow)
 */
function noteResetEverywhere(): boolean {
  noteCarReset();
  noteDriverReset();   // (the co-drivers say their reset line and call again)
  if (resetMissionHere()) return true;
  noteMissionReset();   // (a mission counts it)
  noteDriftReset();   // (RESET ends your run)
  return false;
}

/** RESET: the player's car back on the road (or a recent clear spot), mended. */
export function doReset() {
  if (!noteResetEverywhere()) resetToRoad();
}

/** The player's car back on the road (or a recent clear spot), mended. */
function resetToRoad() {
  // Safe track/free-roam recovery: places car back on nearest track edge or recent clear spot
  game.car.prevWheels = null;
  hazardsAfterReset(game.car);
  // (a Story run's bill takes what is hurt now: the reset mends it for free)
  noteStoryDamage(game.car);
  repair(game.car);   // DAMAGE: RESET mends the car (user); the repair bill keeps counting
  // (its trailer too, the same way - it is lined up behind the car again by
  // physics/trailer.ts hitchTrailer)
  // (the trailer as the race began - full load, full tank - and what it threw gone)
  if (refitTrailer(game.car as Tractor)) clearThrownLoad(game.cones, game.traffic);
  const trailer = (game.car as Tractor).trailer;
  if (trailer) repair(trailer);
  // RESET KEEPS TYRE HEAT (step 2): vehicle.js reset starts the tyres cold, which is
  // right for RESTART and a new car, but RESET is a recovery — you have not stopped driving. Put
  // the temperatures back afterwards.
  const keepT = game.car.tyreT ? game.car.tyreT.slice() : null;
  const resetKeepingTyres = (car: GameCar, x: number, y: number, heading: number) => {
    resetCar(car, x, y, heading);
    if (keepT) car.tyreT = keepT.slice();
  };
  // (a level with no known road - the Dakar desert - skips the circuit and shoulder snaps: the
  // car goes back on its own trail, below)
  if (!LEVEL.resetToTrail && (resetOnJoker(resetKeepingTyres)
    || resetOnShoulder(resetKeepingTyres) || resetOnCircuit(resetKeepingTyres))) {
    // (the camera jumps to the car here too, as on the crumb and spawn paths)
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
    return;
  }
  if (shared.breadcrumbs.length > 0) {
    // ~2 s back (a car in the way: the next older crumb free of cars)
    const safe = shared.breadcrumbs[freeCrumb()];
    resetKeepingTyres(game.car, safe.x, safe.y, safe.heading);
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
    return;
  }
  resetKeepingTyres(game.car, SPAWN.x, SPAWN.y, SPAWN.heading);
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
}

/**
 * Clears every car's track-cut state at the start of a run.
 */
export function clearCutCounts() {
  for (const car of [game.car, ...game.ai.map((entry) => entry.car)]) {
    car._cut = null;
    car._cutPen = 0;
    car._cuts = 0;
  }
}
/**
 * Creates the race flow for the current level: the highway's, a stage's, or a lap race's.
 * @returns the new flow
 */
export function buildFlow() {
  // the HIGHWAY: no laps — the race ends on the off-screen countdowns (highwayrace.js
  // createHwFlow); "on screen" = the renderer's real view
  if (LEVEL.endless) {
    // (the getaway counts only on the road - the car's middle inside its edge)
    return createHwFlow({ lv: hwLevel(), offRoad: () => playerOutM(hwLevel()) > 0,
      cars: [{ car: game.car, player: true }, ...game.ai.map((entry) => ({ car: entry.car }))],
        visible: (car) => onScreen(car.x, car.y), finish: finishOf(shared.hwFinish) });
  }
  if (LEVEL.stage) {
    // (you too timed from your green - flow.t 0 - not from crossing the line)
    game.car._stageStart = game.start.on ? 0 : undefined;
    return createRaceFlow({ cars: [{ car: game.car, player: true },
      ...game.ai.map((entry) => ({ car: entry.car })),
      ...(game.aiDone || []).map((car) => ({ car }))], total: LEVEL.subtrack!.totalDist, laps: 1,
        stage: { finish: LEVEL.stage.finish } });
  }
  // (a split start's: 1, the Race of Champions' one timed lap)
  const laps = shared.raceLaps || (LEVEL.joker && shared.race.on ? LEVEL.joker.laps || 5
    : LEVEL.splitStart ? 1 : 3);
  shared.race.laps = laps;
  return createRaceFlow({ cars: [{ car: game.car, player: true },
    ...game.ai.map((entry) => ({ car: entry.car }))], total: LEVEL.subtrack!.totalDist, laps,
      joker: shared.race.on ? LEVEL.joker : null });
}
// THE RACE (AI stage 4, src/raceflow.ts): any VS AI or RX race on a lap circuit (not a stage).
// Laps: setup, else 3 / the RX laps.
export function startFlow() {
  beginRaceReport();
  game.flow = null;
  game.flowShown = false;
  game.flowReported = false;
  game.car.num = 1;
  game.car._jokers = 0;
  game.car._slot = game.ai.length && !LEVEL.stage ? shared.gridSlot : 0;
  // your lights count to YOUR start
  if (LEVEL.stage && game.start.on) game.start.tGreen = startAtOf(game.car);
  clearCutCounts();
  // (a highway run with a finish has its flow solo too)
  // (a stage whose rivals are all home before your green still has its flow)
  if (game.openTrack || shared.mode !== 'session' || !LEVEL.subtrack
    || !(game.ai.length || game.aiDone?.length
    || shared.race.on
    || (LEVEL.endless && finishOf(shared.hwFinish)))) {
    if (LEVEL.endless) clearFinishLine(hwLevel());
    return;
  }
  game.flow = buildFlow();
}
// NO storage writes in the frame loop: a synchronous localStorage write can stall a phone frame
// (judder). The highway best and the speed camera record live in memory while driving and are
// saved here at safe moments: pause, restart, leaving a level, page hidden / closed.
// TYRE WEAR (the default): the player's set is kept per car in the profile; only
// the garage fits a new one. Only a set loaded from the profile is saved back (the menu's demo car
// never is), and only when the event is over (the results, back to the menu, another car): a
// RESTART puts the set back as it was at the event's start, a RESET keeps the race as it is
// (owner).
const carKey = (car: GameCar) => String(car.spec.id).split('#')[0];
/** Saves the player car's tyre wear into the profile. */
export function saveTyreWear() {
  const profile = shared.menu && shared.menu.profile, car = game.car;
  if (!profile || !car || !car.tyreWearOwned || !car.tyreWear) return;
  // (a Story event: the set on the owned car, not the profile's)
  if (storyRunNow()) {
    keepStoryTyreWear(car.tyreWear.map((wear) => Math.round(wear * 1000) / 1000));
    return;
  }
  profile.tyreWear = profile.tyreWear || {};
  profile.tyreWear[carKey(car)] = car.tyreWear.map((wear) => Math.round(wear * 1000) / 1000);
  saveProfile(profile);
}
/**
 * Puts the profile's set of tyres (their wear) on the player's car.
 * @param car the player's car
 */
export function loadTyreWear(car: GameCar) {
  const profile = shared.menu && shared.menu.profile;
  const saved = storyRunNow() ? storyTyreWear()
    : profile && profile.tyreWear && profile.tyreWear[carKey(car)];
  car.tyreWear = saved ? [...saved] : [0, 0, 0, 0];
  car.tyreWearStart = [...car.tyreWear];
  car.tyreWearOwned = true;
}
export function saveRecords() {
  saveGhostBest();
  try {
    if (!shared.testDrive && (game.hwBest | 0) > (shared.savedHwBest | 0)) {
      localStorage.setItem('rac3r.hwbest', String(game.hwBest | 0));
      shared.savedHwBest = game.hwBest;
    }
    if (shared.camDirty) {
      localStorage.setItem('rac3r.cams', JSON.stringify(shared.camRecord));
      shared.camDirty = false;
    }
  } catch { /* private mode: fine */ }
}
// what the camera can see right now (+ a margin): traffic only appears / goes OUTSIDE it
export function onScreen(x: number, y: number) {
  const margin = 14 * shared.renderer.PPM, screenX = shared.renderer.toScreenX(x),
    screenY = shared.renderer.toScreenY(y);
  return screenX > -margin && screenX < shared.renderer.W + margin && screenY > -margin
    && screenY < shared.renderer.H + margin;
}
/**
 * The field for a (re)start, once the player is on the spawn: the start lights, the AI on the grid
 * and you on your slot, the highway's traffic, the race flow.
 */
/**
 * The place shown until the running order's first step (game/order.ts, the highway's hwFlow
 * order) is your grid slot's on a circuit's grid or the highway's rolling start, not the restart's
 * P1.
 */
function showGridPlace() {
  if (game.ai.length && !LEVEL.stage) {
    game.position = shared.gridSlot + 1;
  }
}

/**
 * Puts YOU on the field: an open track's pit box or roadside, else your grid slot (any race grid
 * puts you on your slot too, pole included: on pole you stayed on the centreline spawn, out of
 * formation), else a spot clear for a solo rig.
 */
function putYouOnTheField() {
  if (game.openTrack) {
    layOpenTrack();
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  } else if (game.start.rolling || (game.ai.length && !LEVEL.stage)) {
    const slotPos = gridPos(game.ai.length ? shared.gridSlot : 0);
    reset(game.car, slotPos.x, slotPos.y, slotPos.h);
    if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  } else {
    // (a solo rig slid back to a spot clear for its trailer - game/gridlen.ts)
    const spot = clearRigSpot(game.car);
    if (spot) reset(game.car, spot.x, spot.y, spot.h);
  }
}

function startField() {
  game.openTrack = isOpenTrackRun();
  armStart();
  spawnAI(game.openTrack ? openFieldSize(LEVEL) : undefined);
  startDriftQual();   // (the field leaves the track, the qualifying begins)
  fitRollGreen();
  putYouOnTheField();
  warmTheGrid();
  showGridPlace();
  startMission();   // (the mission's start and counters)
  // (the menu race too - owner 11-07: "no traffic on menu highway races?")
  game.traffic.reset(LEVEL.endless ? hwLevel() : null, shared.trafficDensity,
    trafficStyleNow());
  // (a level's parked cars: Level.bays that name a car)
  if (LEVEL.bays) game.traffic.parkBays(LEVEL.bays);
  // (?homegarage: your home's cars on the Carstle's track, standing where the hub had them)
  if (FIX.homegarage && shared.homeStands) {
    game.traffic.parkYard(shared.homeStands);
    warmPictures();
  }
  // (its roaming learner cars, after the bay cars are parked)
  game.traffic.startRoam(LEVEL, shared.learnerShare);
  if (LEVEL.endless && game.start.rolling) {
    const [spanStart, spanEnd] = hwGridSpan(hwLevel(),
      game.ai.length + 1, slotBackM(game.ai.length, HW_SLOT_STEP_M));
    game.traffic.clearSpan(spanStart, spanEnd);
  }   // a clear road for the grid
  // the treadmill guard measures "dropped back" from the furthest point reached (the spawn): a
  // back-row grid slot is up to ~50 m behind it, which read as WRONG WAY 5 s into the race
  // (MEASURED, tools/_tfgame). Start the record where YOU start.
  if (LEVEL.endless && LEVEL._hw) {
    const frame = roadFrame(hwLevel(), game.car.x, game.car.y, null);
    if (frame) LEVEL._hw.best = Math.min(LEVEL._hw.best, frame.s);
  }
  startFlow();
}

/**
 * RESTART: the event from its start. Behind the loading screen (in a session)
 * unless a load is under way already (a START's own restart runs in its stages). A restart of a
 * session's race puts the race bus back to full level (the results turned it down).
 */
export function doRestart() {
  noteStoryRestart();   // (a Story highway run starts again: its resets and its pay too)
  if (shared.mode === 'session') shared.audio.setMenuRace(false);
  // (?licflow: a mission restarts where it stands, with no loading screen and no fly-in)
  if (FIX.licflow && !loadingNow() && missionStaysLoaded()) {
    restartNow(true);
    return;
  }
  if (loadScreenOn() && !loadingNow()) {
    runLoading(LEVEL.name, [{ key: 'restart', weight: 0.5, work: () => restartNow(false) },
      ...readyStages()]);
    return;
  }
  restartNow(false);
}

/** The restart's work: the weather, the car, the cones, the marks, the field, the fly-in. */
function restartNow(isInPlace: boolean) {
  saveRecords();
  flushRaceSounds();
  // the event's weather from its start (before the cars' tyres take the track temperature and the
  // AI plans its speeds for the wetness)
  // a snowy level's theme biases its weather (weather only: world/weather.ts)
  // the level's climate first (the local season, the sun's day length, the trees)
  setLevelClimate(climateOf(LEVEL), menuSun());
  startWeather(shared.weatherPlan && LEVEL.snowy ? { ...shared.weatherPlan, snowy: true }
    : shared.weatherPlan || null);
  resetTrackside();   // every lamp stands again, lit; every armco rail straight
  // a restart is the event from its start: the set as it was then (owner)
  if (game.car.tyreWearStart) game.car.tyreWear = [...game.car.tyreWearStart];
  if (LEVEL.endless) {
    resetHighway(hwLevel());
    game.hwDist = 0;
    game.camFines = 0;
    game.camCount = 0;
    game.camCaught = null;
  }   // the same motorway from the start again
  // (no stars, no card - game/police.ts; the stars only on an endless road)
  restartPoliceGame();
  // the FPS corner's 10 s LOW starts again: the level-load hitch is not a driving dip (MEASURED:
  // LOW 26 from the load)
  game.fpsClear = true;
  // Full level restart: resets car to spawn, stands cones up, clears marks and wear
  game.car._prog = undefined;
  game.position = 1;
  repair(game.car);
  resetBill(game.car);   // DAMAGE: a fresh car and a clean bill
  // (its trailer too, as every vehicle - owner 11-21)
  if (refitTrailer(game.car as Tractor)) clearThrownLoad(game.cones, game.traffic);
  const restartTrailer = (game.car as Tractor).trailer;
  if (restartTrailer) {
    repair(restartTrailer);
    resetBill(restartTrailer);
  }
  // the old field goes NOW: until the deferred spawnAI below builds the new grid, the last level's
  // AI (the menu demo's) stepped on this one - on a level with no racing line (the Lab family)
  // recoverAI threw on every step
  game.ai = [];
  // the field: the crash bench's (game/crashbench.ts, you in it), else the race grid
  // (counted for the loading screen, which paints the ground round the grid once it is done)
  noteFieldQueued();
  setTimeout(() => lineUpInPieces(() => {
    noteFieldDone();
    if (!lineUpCrashBench()) startField();
  }), 0);   // after this function has put the player on the spawn
  game.car.prevWheels = null;
  game.car.simTime = 0;
  shared.lapState.lap = 0;
  shared.lapState.lapTime = 0;
  shared.lapState.bestTime = null;
  shared.lapState.lastTime = null;
  shared.lapState.started = false;
  shared.lapState.halfway = false;
  reset(game.car, SPAWN.x, SPAWN.y, SPAWN.heading);
  resetGhost();
  resetPitStop();
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  game.cones.reset();
  game.marks.clear();
  clearWear();
  resetPuddles();   // the weather's puddles and snow at the start
  resetCoverField();   // or the cover field's, already settled (?coverfield=1)
  layLevelLiquids();   // the level's own oil, fuel and milk
  // open on the whole level, then ease in to the car. Not behind the menu:
  // MEASURED on the owner's phone (?report=1, the menu's first 1.5 s) the fly-in nobody sees there
  // cost a 113 ms frame (the whole-level picture) and a 121 ms one (28 GPU uploads at the handover)
  // (behind the loading screen it starts once the work is done: game/loading.ts)
  const behindMenu = shared.mode === 'menu';
  if (!isInPlace && !behindMenu && !loadingNow()) shared.renderer?.flyIn?.();
  shared.trackProgress = 0;
  shared.lastOnTrack = null;
  game.car._driven = null;
  resetRace(game);
  resetStage(game);
  shared.breadcrumbs.length = 0;
}
