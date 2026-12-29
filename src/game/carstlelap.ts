// game/carstlelap.ts - THE CASTLE LAP (?carstle): on the owner's own Carstle track a whole lap by
// the game's own lap timer (game/session.ts stepLapTiming: the halfway mark and the line) counts
// when it is CLEAN: no reset (the car never jumped further than it can drive in a step) and no
// wall or car hit. A clean lap that beats the kept best is kept (story/carstlebest.ts). Read-only
// otherwise: it reads the car and the lap timer.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import { game, shared } from './state.ts';
import { noteCarstleLap } from '../story/carstlebest.ts';
import { autoSave, storyStore } from '../story/store.ts';

// the lap being driven: its number, whether it is still clean, the car's last place, the hits
let lapNumber = 0, isClean = true, prev: { x: number; y: number } | null = null;
let hitsAtStart = 0, touchesAtStart = 0;

/** One sim step: judges the lap, and keeps a clean finished lap. */
export function stepCarstleLap(): void {
  const lap = shared.lapState;
  // (only the Story's own laps, driven from EVENTS as a test drive: Test mode's laps are not kept)
  if (!FIX.carstle || !/^storyhub-carstle-[abc]-track$/.test(LEVEL.id) || !lap.started
    || !shared.testDrive) {
    lapNumber = 0;
    prev = null;
    return;
  }
  const car = game.car;
  if (lap.lap !== lapNumber) {
    if (lapNumber > 0 && isClean && lap.lastTime != null) keep(lap.lastTime);
    lapNumber = lap.lap;
    isClean = true;
    hitsAtStart = car.dmgHits ?? 0;
    touchesAtStart = car.dmgTouches ?? 0;
  }
  if (!isStepClean(car)) isClean = false;
}

/**
 * Whether this step is clean: the car did not jump (a reset) or hit a wall or a car.
 * @param car the car
 * @returns true when clean
 */
function isStepClean(car: typeof game.car): boolean {
  const speed = Math.hypot(car.vx, car.vy);
  const jumped = !!prev && Math.hypot(car.x - prev.x, car.y - prev.y)
    > speed * PHYSICS_STEP_SECONDS * 3 + 1;
  prev = { x: car.x, y: car.y };
  const hit = (car.dmgHits ?? 0) > hitsAtStart || (car.dmgTouches ?? 0) > touchesAtStart;
  return !jumped && !hit;
}

/**
 * Keeps a clean lap when it is the best.
 * @param timeS the lap's time, seconds
 */
function keep(timeS: number): void {
  const save = storyStore().save;
  if (save && noteCarstleLap(save, LEVEL.id, timeS, game.car.spec.id)) autoSave();
}
