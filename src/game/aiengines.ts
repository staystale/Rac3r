// game/aiengines.ts - WHICH OTHER CARS ARE HEARD, the game's side of
// audioaiengines.ts: every AI racer and every highway traffic car (police, trucks, the bus ...)
// within the engines' reach of your car, with what each voice reads - its rpm, gear and
// throttle as the sim has them (a driven car), or marked carried (a kinematic traffic car: its
// numbers are read from its speed) or parked (it idles). Silent on the menu, at pause, behind
// the loading screen and a walkthrough, as the sirens are. Read only: nothing here changes the
// cars or the sim.
import { AI_ENGINE_REACH_M } from '../audioaiengines.ts';
import type { EngineCandidate, EngineCar, EngineFrame } from '../audioaiengines.ts';
import { LEVEL } from '../world/state.ts';
import { game, shared } from './state.ts';
import { isSirenQuiet } from './sirens.ts';

// the most cars looked at (a 20-car grid, a busy road); the pool is reused every frame
const POOL_SIZE = 48;
const POOL: EngineCandidate[] = Array.from({ length: POOL_SIZE }, () => ({
  car: null as unknown as EngineCar, parked: false, isReal: true, distM: 0 }));
const FRAME: EngineFrame = { listener: { x: 0, y: 0, vx: 0, vy: 0 }, cars: POOL, count: 0 };

/**
 * Adds a car to the pool if it is within reach.
 * @param car the car
 * @param parked it idles
 * @param isReal its rpm, gear and throttle are the sim's
 * @param scale its share of the level (a home street's cars: Learners.soundScale)
 */
function consider(car: EngineCar, parked: boolean, isReal: boolean, scale = 1): void {
  if (FRAME.count >= POOL_SIZE) return;
  const distM = Math.hypot(car.x - FRAME.listener.x, car.y - FRAME.listener.y);
  if (distM >= AI_ENGINE_REACH_M) return;
  const slot = POOL[FRAME.count++];
  slot.car = car;
  slot.parked = parked;
  slot.isReal = isReal;
  slot.distM = distM;
  slot.scale = scale;
}

/**
 * The cars passing a home (ai/trafficRoam.ts, carried or driven, read from their speed), at the
 * home's share of the level.
 */
function considerPassers(): void {
  const scale = LEVEL?.learners?.soundScale ?? 1;
  for (const roamCar of game.traffic.roamWorld?.()?.cars ?? []) {
    if (!roamCar.car.engineOff) consider(roamCar.car as unknown as EngineCar, false, false, scale);
  }
}

/** One frame: the cars within the engines' reach, into the sound engine. */
export function stepAiEngines(): void {
  FRAME.count = 0;
  if (!isSirenQuiet()) {
    const you = game.car;
    FRAME.listener.x = you.x; FRAME.listener.y = you.y;
    FRAME.listener.vx = you.vx; FRAME.listener.vy = you.vy;
    // (a parked car's engine is off: ai/standing.ts)
    for (const entry of game.ai) {
      if (!entry.car.engineOff) consider(entry.car as unknown as EngineCar, false, true);
    }
    considerPassers();
    for (const slot of game.traffic.list) {
      // (a parked slot is a car taken away, not one that idles)
      if (slot.wreck || slot.parked || slot.car.engineOff) continue;
      consider(slot.car as unknown as EngineCar, slot.parked, !slot.kin);
    }
  }
  shared.audio.aiEngines(FRAME);
  // (the squealing cars among them)
  shared.audio.aiSqueals(FRAME);
}
