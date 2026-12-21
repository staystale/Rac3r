// game/indicator.ts - THE INDICATOR'S SELF-CANCEL like a real stalk (?indcancel). The old rule
// cancelled as soon as the wheel was near centre after one hard lock, so a ring's gentle curve
// (and the roundabout's own steering) switched the lamp off mid-turn. Now:
//   - the lamp counts the TURN made its way (the heading change since it was put on);
//   - it cancels only when that turn reached TURN_MIN_RAD and the wheel is back near centre and the
//     car has stopped turning that way (the wheel UNWOUND), never while still turning;
//   - on a ROUNDABOUT (the level's road graph) it never cancels, the turn count restarts and the
//     8 s timer stands still: it stays on until the car is off the ring or the driver switches it
//     off.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { roadSideAt } from '../missions/roadside.ts';
import type { GameCar } from './state.ts';

// rad: a turn this big the signalled way counts as a real turn (about 30 degrees)
const TURN_MIN_RAD = 0.52;
// the wheel (-1..1) is back near centre under this
const UNWOUND_STEER = 0.08;
// rad/s: still turning the signalled way over this (about 6 degrees a second)
const STILL_TURNING_RPS = 0.1;
// s (wall clock): the lamp goes off by itself after this long, off a roundabout
const LAMP_MAX_S = 8;

/** @returns the angle in -pi..pi */
const wrapAngle = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/** @returns the car is on a roundabout of the level's roads */
function isOnRoundabout(car: GameCar): boolean {
  const side = roadSideAt(LEVEL, car.x, car.y, Math.cos(car.heading), Math.sin(car.heading));
  return !!side && side.isRound;
}

/**
 * The earlier rule (?indcancel off): off after the wheel was turned its way past 0.35 and came back
 * under 0.08, or after the timer.
 * @param car the player's car (lamp state changed)
 * @param steer the wheel, -1 left .. 1 right
 * @param wallDt the frame, s
 */
function stepOldCancel(car: GameCar, steer: number, wallDt: number): void {
  car.indT = (car.indT || 0) + wallDt;
  if (Math.sign(steer) === car.indicator && Math.abs(steer) > 0.35) car.indTurned = true;
  else if (car.indTurned && Math.abs(steer) < 0.08) car.indicator = 0;
  if (car.indT > LAMP_MAX_S) car.indicator = 0;
}

/**
 * One frame of the player's lamp (only while it is on): counts its turn and cancels it.
 * @param car the player's car (lamp state changed)
 * @param steer the wheel, -1 left .. 1 right
 * @param wallDt the frame, s
 */
export function stepIndicatorCancel(car: GameCar, steer: number, wallDt: number): void {
  if (!FIX.indcancel) {
    stepOldCancel(car, steer, wallDt);
    return;
  }
  const side = car.indicator ?? 0;
  const last = car.indHead ?? car.heading;
  const turnedRad = wrapAngle(car.heading - last) * side;
  car.indHead = car.heading;
  if (isOnRoundabout(car)) {
    car.indRad = 0;
    return;
  }
  car.indT = (car.indT ?? 0) + wallDt;
  car.indRad = Math.max(0, (car.indRad ?? 0) + turnedRad);
  const isStill = turnedRad / Math.max(wallDt, 1e-3) < STILL_TURNING_RPS;
  const isUnwound = Math.abs(steer) < UNWOUND_STEER && isStill;
  if (car.indRad >= TURN_MIN_RAD && isUnwound) car.indicator = 0;
  if (car.indT > LAMP_MAX_S) car.indicator = 0;
}
