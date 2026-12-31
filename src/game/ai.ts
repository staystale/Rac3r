// ai.ts — Stepping the AI cars: injury, driving, joker and stuck handling.
import { carSurfMu } from '../physics/axlegrip.ts';
import { aiFuel, fuelOn, fuelStep } from './fuel.ts';
import { coolCap } from './cooldown.ts';
import { hazardsAfterReset } from './resethazard.ts';
import { restartDriven } from './drivenspot.ts';
import { hwLevel } from './state.ts';
import { aiRigSpot } from './airigspot.ts';
import { placeTrailer } from './rigreset.ts';
import { isTowing } from './gridlen.ts';
import { step, reset, assertFinite } from '../vehicle.ts';
import { hwPutBack } from '../highwayrace.ts';
import { roadFrame } from '../highway.ts';
import { hit, hitRoll, repair, tooInjured, applyBurst, stepDamage } from '../damage.ts';
import { rolling, tripCheck, stepRoll } from '../roll.ts';
import { isTipping, stepTipping, tipEase, tipSave } from '../physics/tip.ts';
import { LEVEL } from "../world/state.ts";
import { applyGround } from "../world/wear.ts";
import { clampWorld } from "../world/crossings.ts";
import { sameLevel } from "../world/crossinggeo.ts";
import { crossedJoker } from './rules.ts';
import { onTrack } from "../world/tyrewall.ts";
import { clearOfUnder, trackSpotOf } from "../world/trackunder.ts";
import { startHeld, carHeld } from './order.ts';
import { restOnGround } from '../ai/formation.ts';
import { queueInput, startFromLine } from './stagequeue.ts';
import { RESET_BACK, RESET_ANG, onScreen } from './session.ts';
import { openLaps, openPitCtx, stepOpenTrack } from './opentrack.ts';
import { shared, game } from './state.ts';
import { tandemAskFor } from './tandem.ts';
import { activeLamps } from '../world/lamps.ts';
import { addFeaturesNear, addSolidsAhead } from './aisolids.ts';
import {
  behindRecord, freeLapSpot, freeShoulderSpot, stuckWatchFires, lostTrailerTooLong,
} from './aistuck.ts';
import type { AiEntry, HurtEntry } from './state.ts';
import type { CarInput } from '../vehicle.ts';
import type { RaceFlow } from '../raceflow.ts';
import { stepAIRange } from '../physics/lowrange.ts';
import { addSimMs, simNow } from '../ui/simclock.ts';
import { aiPitPutBack, pitRule, pitsOn } from './pitstop.ts';
import { hitchTrailer, towedBodies, type Tractor } from '../physics/trailer.ts';
import { aiTrailers, mendAiRig, stepRigTrailer } from './rigstep.ts';

// AI RESET (requirement: reset AI should reset like the player's, at the edge of the track):
// RESET_BACK m behind the last point it was on the road, centred on the edge it left by (half on /
// half off), nose RESET_ANG deg back toward the road — as doReset does for you. No record (never on
// the road yet): the nearest centreline point, as before.
/**
 * Where across the road a put-back AI car is set and how its nose is turned: half on the edge it
 * left by, turned back toward the road (as your reset does); on a stage's stuck put-back on the
 * centre line, nose along the road (a car set back on the edge it came off sat there and was put
 * back again, 76 times: tools/scratch/ga-trace.mjs).
 * @param width the road's width, m
 * @param side the edge it left by, -1 or 1
 * @param ang the turn back toward the road, radians
 * @param behind it is the stuck put-back
 * @returns the offset across (m), the nose turn (radians) and the offset recorded as last on road
 */
function putBackPlace(width: number, side: number, ang: number, behind: boolean) {
  const centred = !!LEVEL.stage && behind;
  return { across: centred ? 0 : side * width / 2, turn: centred ? 0 : -side * ang,
    off: centred ? 0 : side * (width / 2 - 0.5) };
}

/**
 * Puts an AI car back on the road, mended, its hazards on.
 * @param entry the AI entry
 * @param behind the stuck put-back (the highway's off-road one; the crash, roll and
 *   injury ones too): on a lap or stage
 *   never ahead of where the car is, the next free spot behind a car in the way; on the highway
 *   its spot past every car, the traffic too (game/aistuck.ts)
 */
export function aiReset(entry: HurtEntry, behind = false) {
  const car = entry.car, sub = LEVEL.subtrack!;
  // (put back from the pit lane, before its entrance - game/pitstop.ts aiPitPutBack)
  const pitRec = aiPitPutBack(car);
  const rec = pitRec ?? (behind && !LEVEL.endless ? behindRecord(sub, car) : car._lastOn);
  hazardsAfterReset(car);
  // the HIGHWAY: 15 m back from where it was, on the hard shoulder, facing up the road, rolling
  // (highwayrace.ts hwPutBack)
  if (LEVEL.endless) {
    const all = [game.car, ...game.ai.map((other) => other.car),
      ...game.traffic.cars].filter((other) => other !== car),
        frame = car._hwf ?? roadFrame(hwLevel(), car.x, car.y, null),
        spot = hwPutBack(hwLevel(), (frame ? frame.s : 0) - 15, all);
    const speed = Math.max(12, 0.5 * Math.hypot(car.vx, car.vy));
    const point = behind ? freeShoulderSpot(car, hwLevel(), spot, speed) : spot;
    reset(car, point.x, point.y, point.h);
    car.vx = Math.cos(point.h) * speed;
    car.vy = Math.sin(point.h) * speed;
    car._hwf = null;
    entry.drv.relocate();
    repair(car);
    // (its trailer lined up behind it now, mended and refilled, as the circuit's)
    mendAiRig(car as unknown as Tractor);
    entry.hurtWait = null;
    return;
  }
  if (rec) {
    const side = Math.sign(rec.off) || (Math.random() < 0.5 ? -1 : 1),
      ang = (RESET_ANG[0] + Math.random() * (RESET_ANG[1] - RESET_ANG[0])) * Math.PI / 180;
    let dist = clearOfUnder(sub, (rec.dist - RESET_BACK + sub.totalDist) % sub.totalDist);
    // (a towing rig along the road, inside the edge, its trailer following it)
    if (isTowing(car)) {
      const spot = aiRigSpot(car, sub, side, dist, behind), point = onTrack(sub, spot.dist,
        spot.across, {});
      reset(car, point.x, point.y, point.rot);
      car._lastOn = { dist: spot.dist, off: side * (sub.width / 2 - 0.5) };
      restartDriven(car, spot.dist, side * (sub.width / 2 - 0.5));
      entry.drv.relocate();
      repair(car);
      mendAiRig(car as unknown as Tractor);
      placeTrailer(car as unknown as Tractor, spot.trailer);
      entry.hurtWait = null;
      return;
    }
    const place = putBackPlace(sub.width, side, ang, behind);
    if (behind) dist = freeLapSpot(car, sub, dist, place.across, place.turn);
    const point = onTrack(sub, dist, place.across, {});
    reset(car, point.x, point.y, point.rot + place.turn);
    car._lastOn = { dist: dist, off: place.off };
    restartDriven(car, dist, place.off);
  } else {
    const nearest = trackSpotOf(sub, car.x, car.y, car)!;   // a circuit has points
    reset(car, nearest.x, nearest.y, nearest.heading);
  }
  entry.drv.relocate();
  repair(car);
  mendAiRig(car as unknown as Tractor);
  entry.hurtWait = null;
}
/**
 * Starts the pause-then-reset of a too-injured AI car, and resets it when the pause is over.
 * @param entry the AI entry
 * @param dt the step in seconds
 */
export function stepAIInjury(entry: HurtEntry, dt: number) {
  const car = entry.car;
  // TOO INJURED (requirement: if an AI is too injured it should reset): back on the road, mended —
  // the bill keeps the cost
  // TOO INJURED: a pause before the reset so the crash PLAYS OUT (requirement: wait a moment, the
  // worse the damage the longer, max 2-3 s): 1 s + 2 s x severity (mean corner damage, + 0.4 for a
  // lost wheel), coasting on light brakes meanwhile
  if (entry.hurtWait == null && tooInjured(car)) {
    const dmg = car.dmg,
      sev = Math.min(1,
        (dmg[0] + dmg[1] + dmg[2] + dmg[3]) / 4 + (car.wheelOff && car.wheelOff.some(Boolean)
          ? 0.4 : 0));
    entry.hurtWait = 1 + 2 * sev;
    entry.hurtT = 0;
  }
  if (entry.hurtWait != null && (entry.hurtT = (entry.hurtT ?? 0) + dt) >= entry.hurtWait) {
    // (by your reset's rules, as the stuck put-back)
    aiReset(entry, true);
    entry.hurtWait = null;
    car._dmgResets = (car._dmgResets || 0) + 1;
  }
}

/**
 * Refreshes the loose objects (cones, tyres, bales) near an AI car, every 0.25 s.
 * @param entry the AI entry
 * @param dt the step in seconds
 */
export function refreshAIObstacles(entry: AiEntry, dt: number) {
  const car = entry.car;
  // loose objects (cones, tyres, bales) within 45 m, refreshed every 0.25 s — the AI steps
  // round them when it can (aidriver OBSTACLES)
  if (!((entry.obsT ?? 0) > 0)) {
    entry.obsT = 0.25;
    const near2 = 45 * 45;
    entry.obs = game.cones.list
      .filter((obj) => (obj.x - car.x) ** 2 + (obj.y - car.y) ** 2 < near2
        && !(obj.kind === 'banger' || obj.kind === 'caravan'))
      .map((obj) => ({ x: obj.x, y: obj.y, r: obj.r }));
    // the standing lamp posts near it, steered round off the road too (owner 11-04: "make them
    // avoid lamppost too in case they end up off track")
    for (const lamp of activeLamps()) {
      if (lamp.down || (lamp.x - car.x) ** 2 + (lamp.y - car.y) ** 2 >= near2) continue;
      entry.obs.push({ x: lamp.x, y: lamp.y, r: lamp.solid.r ?? 0.3, fixed: true });
    }
    // (Dakar: and the standing solids of the open ground ahead)
    if (LEVEL.dakar) {
      addSolidsAhead(car, entry.obs);
      addFeaturesNear(car, entry.obs);
    }
  }
  entry.obsT! -= dt;
}

/**
 * On the endless road: the racers read the cars by the road, and a two-way road's middle line keeps
 * them to their side for oncoming cars (ai/driverOncoming.ts); else nothing.
 * @returns the road context, or undefined
 */
function roadCtx(): { middleOff: number | null; hand: number } | undefined {
  if (!LEVEL.endless) return undefined;
  const geo = hwLevel()._hw.geo;
  return { middleOff: geo.median == null && geo.oncoming.length ? geo.oppL : null,
    hand: hwLevel()._hw.hand ?? 1 };
}

/**
 * Asks an AI driver for its controls this step.
 * @param entry the AI entry
 * @param dt the step in seconds
 * @returns the wanted controls
 */
export function aiWant(entry: AiEntry, dt: number) {
  const car = entry.car;
  // what the AI knows: the other cars (to avoid / pass / cover), its lap (from the race order's
  // progress) and the race length (jokers)
  const total = LEVEL.subtrack!.totalDist, lap = LEVEL.endless || car._prog === undefined ? 1
    : Math.max(1, Math.floor(car._prog / total) + 1);
  refreshAIObstacles(entry, dt);
  // (a finished car's speed cap - game/cooldown.ts)
  const vMax = coolCap(entry);
  // (the highway racer also sees the TRAFFIC, and holds formation until the green)
  // (in a live tandem battle the car has its lead's or chase's own ask and no other
  // car in its way - game/tandem.ts)
  const tandem = tandemAskFor(entry);
  const want = entry.drv.drive(car, dt, () => (
    { obstacles: entry.obs,
      cars: tandem ? [] : [game.car, ...game.ai.map((other) => other.car),
        ...towedBodies(game.car),
        ...aiTrailers().filter((trailer) => !towedBodies(car).includes(trailer)),
        ...(LEVEL.endless ? game.traffic.ourSide : [])].filter((other) => other !== car
          && sameLevel(other, car)),
          hold: startHeld(), lap, road: roadCtx(),
          // (a drift event asks the drivers for drift - ai/driftEvent.ts)
          ...(LEVEL.drift ? { drift: tandem ?? LEVEL.drift } : {}),
          // (not crossed until the race order has placed it: the AI steps before stepOrder, so
          // on a race's first step _prog is still unset)
          crossed: car._prog !== undefined && car._prog >= 0, ...(vMax ? { vMax } : {}),
          // (?pitstops: the race's stops - ai/driverPits.ts)
          pits: game.openTrack ? openPitCtx()
            : { on: pitsOn(), compulsory: pitRule(), ...(fuelOn() ? { fuel: aiFuel } : {}) },
            laps: game.openTrack ? openLaps() : game.flow ? game.flow.laps
              : shared.race.on ? shared.race.laps : (LEVEL.joker && LEVEL.joker.laps) || 5 }));
  // waiting out the crash
  if (entry.hurtWait != null) return { steer: 0, throttle: 0, brake: 0.4, handbrake: 0 };
  return want;
}

/**
 * An AI driver's controls, asked for every few steps only while the race is seen from high up in
 * the Story fly (?flyworld; shared.thinkSteps): the cars take turns, each keeps what it wanted.
 * @param entry the AI entry
 * @param dt the step in seconds
 * @returns the wanted controls
 */
function easedWant(entry: AiEntry, dt: number): CarInput {
  const steps = shared.thinkSteps ?? 1;
  if (steps <= 1) {
    entry.easeWant = undefined;
    return aiWant(entry, dt);
  }
  entry.easeStep = (entry.easeStep ?? game.ai.indexOf(entry)) + 1;
  if (!entry.easeWant || entry.easeStep % steps === 0) {
    entry.easeWant = aiWant(entry, entry.easeWant ? dt * steps : dt);
  }
  return entry.easeWant;
}

/**
 * The controls an AI car steps with: its own, or held on the grid (in formation at a rolling
 * start, braked at a standing one).
 * @param entry the AI entry
 * @param want the wanted controls
 * @param held it is held on the grid
 * @returns the controls
 */
function heldInput(entry: AiEntry, want: CarInput, held: boolean): CarInput {
  // (a stage's queued car creeps up to its place - game/stagequeue.ts)
  const queued = held && LEVEL.stage ? queueInput(entry, want) : null;
  if (queued) return queued;
  // (a rolling start's cars are placed until the green - game/rollgrid.ts - and on the green step
  // they drive with their own controls, as yours does; a standing start's are braked)
  return held && !game.start.rolling
    ? { steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0 } : want;
}

/**
 * Steps an AI car's physics (or its roll), holding it on the grid before the start.
 * @param entry the AI entry
 * @param want the wanted controls
 * @param dt the step in seconds
 */
export function stepAIPhysics(entry: AiEntry, want: CarInput, dt: number) {
  const car = entry.car;
  // (its trailer lined up again behind a car put back - physics/trailer.ts)
  const rig = car as unknown as Tractor;
  if (rig.trailer) hitchTrailer(rig);
  // (a stage's late starter queued off the road is placed on the line at its green)
  startFromLine(entry);
  let brake = 0;
  // (a held car is off at once: no start lights)
  const held = !entry.held && (LEVEL.stage ? carHeld(car) : startHeld());
  if (rolling(car)) {
    stepRoll(car, dt, (kind, side, weight) => hitRoll(car, kind, side, weight));
    // an overturned AI, once it has stopped: back on its wheels on the road (as a marshal
    // would), mended - not a held car
    // (by your reset's rules, as the stuck put-back)
    if (car.roll && car.roll.phase !== 'rolling' && car.roll.still > 1.5 && !entry.held)
      aiReset(entry, true);
  } else if (game.start.placed) restOnGround(car);
  else {
    // (up on two wheels it eases the steering and lifts, as a driver would: physics/tip.ts)
    // (its use and weight, the engine fading dry - game/fuel.ts)
    const input = fuelStep(car, heldInput(entry,
      isTipping(car) ? tipSave(want) : tipEase(car, want, entry.drv.traits.skill), held), dt);
    brake = input.brake;
    // (a two-speed box's AI takes low when bogged or slow on a steep climb - physics/lowrange.ts)
    stepAIRange(car, input.throttle, carSurfMu(car), dt);
    step(car, input, dt);
    if (!held) tripCheck(car, dt);
    stepTipping(car, dt);
    applyBurst(car);
  }   // start lights
  // (its trailer on the pin, as the player's - game/rigstep.ts)
  stepRigTrailer(rig, brake, dt,
    { cones: game.cones, traffic: game.traffic, rnd: Math.random });
  // the stingers, the tyres' air and metal on the ground, rolled or not
  stepDamage(car, dt);
}

/**
 * Counts an AI car through the joker gate, exactly as for the player (stepJoker).
 * @param entry the AI entry
 */
export function stepAIJoker(entry: AiEntry) {
  const car = entry.car;
  const joker = LEVEL.joker;
  // (the same LINE as the player's, stepJoker; once per lap of this car's own progress)
  if (joker) {
    const lapA = car._prog === undefined ? 0 : Math.floor(car._prog / LEVEL.subtrack!.totalDist);
    // a car reset earlier this step (a crash, a roll: reset() clears _p) was put there,
    // it did not cross the line - as the player's check (rules.ts: !!prev). MEASURED 11-03: on
    // Knobhill with 20 AI the null _p threw here, and recoverAI threw again on it out of the loop
    const prev = car._p;
    if (!prev) return;
    if (crossedJoker(joker, prev!.x, prev!.y, car.x, car.y) && entry.jLap !== lapA) {
      entry.jLap = lapA;
      car._jokers = car._jokers! + 1;   // (grid.ts zeroes it)
    }
  }
}

/**
 * The HIGHWAY: more than 8 m off the carriageway for 3 s (or 40 m out) - there is no lap to come
 * back to, so it is put back.
 * @param entry the AI entry
 * @param dt the step in seconds
 * @returns true when it must be put back
 */
function highwayOffTooLong(entry: AiEntry, dt: number): boolean {
  const car = entry.car;
  if (!LEVEL.endless || !car._hwf) return false;
  const out = Math.abs(car._hwf.off) - hwLevel()._hw.geo.hw;
  entry.offT = out > 8 ? (entry.offT || 0) + dt : 0;
  if (!(entry.offT > 3 || out > 40)) return false;
  entry.offT = 0;
  return true;
}

/**
 * Resets an AI car that is stuck: only a car truly stuck, put back behind on a free spot
 * (game/aistuck.ts), or one off the highway too long.
 * @param entry the AI entry
 * @param dt the step in seconds
 */
export function stepAIStuck(entry: AiEntry, dt: number) {
  const car = entry.car;
  const held = LEVEL.stage ? carHeld(car) : startHeld();
  // (the highway's off-road put-back clear of every car too, as the stuck one: two racers put back
  // in one step landed on one spot, the first's road frame cleared by its reset)
  // (?pitstops: an AI standing in its box is not stuck)
  const inBox = (entry.drv.state as { pit?: { phase: string } }).pit?.phase === 'stopped';
  const paused = held || inBox || entry.hurtWait != null;
  // (a trailer off its pin the usual wait puts its AI back, with a new trailer)
  if (stuckWatchFires(entry, paused, dt) || highwayOffTooLong(entry, dt)
    || lostTrailerTooLong(entry, paused, dt)) {
    aiReset(entry, true);
  }
}

/**
 * Puts an AI car that broke back on the road, never allowing it to stop the game.
 * @param entry the AI entry
 */
export function recoverAI(entry: AiEntry) {
  const car = entry.car;
  // (reset this step, so no pose from before it - where it is now, the reset spot)
  const from = car._p ?? car;
  if (LEVEL.endless) {
    car.x = from.x;
    car.y = from.y;
    car.vx = car.vy = 0;
    try {
      aiReset(entry);
    } catch { /* next step */ }
    return;
  }
  const sub = LEVEL.subtrack!, nearest = trackSpotOf(sub, from.x, from.y, car)!;
  reset(car, nearest.x, nearest.y, nearest.heading);
  hazardsAfterReset(car);
  entry.drv.relocate();
  // (its trailer lined up behind it at once, not at the next step)
  mendAiRig(car as unknown as Tractor);
}

/**
 * Steps one AI car: clamps, injury, driver, physics, joker, stuck check.
 * @param entry the AI entry
 * @param dt the step in seconds
 */
export function stepAICar(entry: AiEntry, dt: number) {
  const car = entry.car;
  // (?rollgrid: a placed car's last pose is kept by its placing - game/rollgrid.ts)
  if (!game.start.placed) car._p = { x: car.x, y: car.y, h: car.heading };
  // DRIVER AIDS follow yours (requirement: in an event if you turn TCS on and off it should also
  // turn off for the AI): the same switch, on the cars that have that aid
  car.absOn = !!game.car.absOn && !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!game.car.tcsOn && !!(car.spec.aids && car.spec.aids.tcs);
  try {
    const v0x = car.vx, v0y = car.vy;
    const clampT0 = simNow();
    clampWorld(car, dt);
    hit(car, v0x, v0y);
    addSimMs('simClamp', clampT0);
    const injuryT0 = simNow();
    if (!entry.held) stepAIInjury(entry, dt);
    addSimMs('simAiRest', injuryT0);
    const groundT0 = simNow();
    applyGround(car, dt);
    addSimMs('simGround', groundT0);
    // (a finished car at a cruise - game/cooldown.ts)
    const thinkT0 = simNow();
    const want = entry.held || easedWant(entry, dt);
    addSimMs('simAiThink', thinkT0);
    // the AI's brake lights show its brakes
    car.brakeLight = game.start.placed ? 0 : want.brake;
    car.handbrakeOn = want.handbrake && !game.start.placed ? 1 : 0;
    const physicsT0 = simNow();
    stepAIPhysics(entry, want, dt);
    addSimMs('simAiPhysics', physicsT0);
    assertFinite(car);
    if (entry.held) return;
    const restT0 = simNow();
    // the JOKER gate, counted for every AI exactly as for the player (stepJoker)
    stepAIJoker(entry);
    stepAIStuck(entry, dt);
    addSimMs('simAiRest', restT0);
  // an AI car that breaks is put back on the road, never allowed to stop the game
  } catch {
    recoverAI(entry);
  }
}

/**
 * Steps every AI car one physics step.
 * @param dt the step in seconds
 */
export function stepAI(dt: number) {
  // a RALLY STAGE: a car 3 s past the finish has gone through the stop control — off the road, so
  // it never drives back into the queue
  const flow = game.flow as RaceFlow | null;   // (a stage runs the race flow, not the highway's)
  if (LEVEL.stage && flow) game.ai = game.ai.filter((entry) => {
    const flowRow = flow.entries.find((x) => x.car === entry.car);
    return !(flowRow && flowRow.finish != null && flow.t - flowRow.finish > 3);
  });
  for (const entry of game.ai) stepAICar(entry, dt);
  if (game.openTrack) stepOpenTrack(onScreen, dt);
}
