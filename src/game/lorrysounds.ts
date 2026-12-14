// game/lorrysounds.ts - THE LORRIES' AND BUSES' OWN SOUNDS (?lorrysounds): the air brake's hiss
// once as one comes to a stop, and the reverse beeper while one backs up. Yours, the AI racers'
// and the traffic's, each by its distance from you. A lorry or bus is a car whose class is Bus or
// Truck (carclass.ts), so a tractor unit with or without its trailer counts. Read only: nothing
// here changes the sim.
import { game } from './state.ts';
import { FIX } from '../core/fixes.ts';
import { carClassOf } from '../carclass.ts';
import { sfx, stopSfx } from '../audiosfx.ts';

/** The body of a vehicle this reads. */
interface Mover { x: number; y: number; vx: number; vy: number; heading: number;
  spec: { id: string } }

/** What is known of one lorry or bus between frames. */
interface LorryState {
  /** the model id isLorry was read for (a car's model can be swapped) */
  modelId: string;
  isLorry: boolean;
  /** true from moving fast until the air brake has sounded at the stop */
  wasMoving: boolean;
  /** s (performance clock) the beeper's next beep-pair may start; 0 when it is not beeping */
  beepAtS: number;
}

// m/s above which a lorry counts as moving (the stop that follows is worth a hiss), and below
// which it has stopped: a stop below 1 m/s after a run over 5 m/s, not a crawl in a queue
const MOVING_MPS = 5, STOPPED_MPS = 1;
// m/s of backward speed along its heading from which the beeper sounds (a rolling-back creep
// under it stays silent)
const REVERSING_MPS = -0.5;
// s one play of the beep file lasts (two beeps, each followed by a 0.5 s gap): the file is
// asked again each time it ends, so the beeping goes on
const BEEP_FILE_S = 2;
// how many beepers sound at once (the nearest), so a car park of buses is not a wall of beeps
const BEEPERS_MAX = 3;
// s the beeps fade over when the last reversing lorry stops
const BEEP_STOP_FADE_S = 0.05;

const STATES = new WeakMap<object, LorryState>();
// the nearest reversers of this frame, nearest first (reused)
const NEAR_CAR: (Mover | null)[] = new Array(BEEPERS_MAX).fill(null);
const NEAR_DIST_M: number[] = new Array(BEEPERS_MAX).fill(0);
// when each of the beeper plays now sounding ends, s (one per BEEPERS_MAX): a play that has begun
// is not cut when its lorry drops out of the nearest, so a new play waits for one to end
const PLAY_ENDS_S = new Float64Array(BEEPERS_MAX);
let anyBeeping = false;
// whether the last frame had a beeper: the beeping stops the frame the last one stops
let wasBeeping = false;

/**
 * The state of a vehicle, made the first time it is seen.
 * @param car the vehicle
 * @returns its state
 */
function stateOf(car: Mover): LorryState {
  let state = STATES.get(car);
  if (!state) {
    state = { modelId: '', isLorry: false, wasMoving: false, beepAtS: 0 };
    STATES.set(car, state);
  }
  if (state.modelId !== car.spec.id) {
    const type = carClassOf(car.spec.id)?.type;
    state.modelId = car.spec.id;
    state.isLorry = type === 'Bus' || type === 'Truck';
  }
  return state;
}

/**
 * Puts a reversing vehicle in the nearest list if it is among the nearest.
 * @param car the vehicle
 * @param distM its distance from you, m
 */
function offerBeeper(car: Mover, distM: number): void {
  let slot = BEEPERS_MAX;
  while (slot > 0 && (NEAR_CAR[slot - 1] === null || NEAR_DIST_M[slot - 1] > distM)) slot--;
  if (slot >= BEEPERS_MAX) return;
  for (let move = BEEPERS_MAX - 1; move > slot; move--) {
    NEAR_CAR[move] = NEAR_CAR[move - 1];
    NEAR_DIST_M[move] = NEAR_DIST_M[move - 1];
  }
  NEAR_CAR[slot] = car;
  NEAR_DIST_M[slot] = distM;
}

/**
 * One vehicle: the air brake as it stops, and its place among the reversers.
 * @param car the vehicle
 */
function stepVehicle(car: Mover): void {
  const state = stateOf(car);
  if (!state.isLorry) return;
  const distM = Math.hypot(car.x - game.car.x, car.y - game.car.y);
  const speedMps = Math.hypot(car.vx, car.vy);
  if (speedMps > MOVING_MPS) state.wasMoving = true;
  else if (speedMps < STOPPED_MPS && state.wasMoving) {
    state.wasMoving = false;
    sfx('airbrake', { distM, place: car });
  }
  const alongMps = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  if (alongMps < REVERSING_MPS) offerBeeper(car, distM);
  else state.beepAtS = 0;
}

/**
 * Takes a free place among the plays sounding, if one has ended.
 * @param nowS the time, s
 * @param endS when the new play ends, s
 * @returns true when there was room and the play is booked
 */
function bookPlay(nowS: number, endS: number): boolean {
  for (let place = 0; place < BEEPERS_MAX; place++) {
    if (PLAY_ENDS_S[place] > nowS) continue;
    PLAY_ENDS_S[place] = endS;
    return true;
  }
  return false;
}

/**
 * Starts the beep file again for each of the nearest reversers whose last play has ended, as long
 * as fewer than BEEPERS_MAX plays are sounding.
 * @param nowS the time, s
 */
function playBeepers(nowS: number): void {
  anyBeeping = false;
  for (let slot = 0; slot < BEEPERS_MAX; slot++) {
    const car = NEAR_CAR[slot];
    if (!car) continue;
    anyBeeping = true;
    const state = stateOf(car);
    if (nowS < state.beepAtS || !bookPlay(nowS, nowS + BEEP_FILE_S)) continue;
    state.beepAtS = nowS + BEEP_FILE_S;
    sfx('reverse-beep', { distM: NEAR_DIST_M[slot], place: car });
  }
}

/** One frame: every lorry and bus, yours, the field's and the traffic's. */
export function stepLorrySounds(): void {
  if (!FIX.lorrysounds) return;
  NEAR_CAR.fill(null);
  stepVehicle(game.car as unknown as Mover);
  for (const entry of game.ai) stepVehicle(entry.car as unknown as Mover);
  for (const slot of game.traffic.list) {
    if (!slot.parked) stepVehicle(slot.car as unknown as Mover);
  }
  playBeepers(performance.now() / 1000);
  if (wasBeeping && !anyBeeping) {
    stopSfx((event) => event === 'reverse-beep', BEEP_STOP_FADE_S);
    PLAY_ENDS_S.fill(0);
  }
  wasBeeping = anyBeeping;
}
