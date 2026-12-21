// game/loosefield.ts - ?coneskip: the cars the loose cones are stepped against, into lists that
// are kept and reused, not four new arrays a sim step (stepLooseCones in game/sim.ts). The cars
// and their ORDER are exactly those of looseField there: the player, its trailer, the AI cars,
// the AI trailers, the traffic within 60 m, those on the ground; the same filter on the
// player's trailer's wheelSpawn.
import { game } from './state.ts';
import { aiTrailers } from './rigstep.ts';
import { onGround } from '../world/crossinggeo.ts';
import type { Tractor } from '../physics/trailer.ts';
import type { TrafficVehicle } from '../ai/types.ts';

type Body = typeof game.car;
// m: traffic this near the player (each axis) knocks the loose litter too
const NEAR_TRAFFIC_M = 60;
const FIELD: (Body | TrafficVehicle)[] = [];
// the cars' velocities before the cones moved them: vx, vy per car
let startVelocity = new Float64Array(64);

/**
 * The cars the loose objects are stepped against this step, in the kept list.
 * @param tcars the traffic cars
 * @returns the list (kept: use it before the next call)
 */
export function looseFieldKept(tcars: TrafficVehicle[]) {
  FIELD.length = 0;
  const trailer = (game.car as Tractor).trailer as unknown as Body | null | undefined;
  // (a trailer has no wheels at its nose - its "front" corners are the kingpin's)
  if (trailer && trailer.wheelSpawn) trailer.wheelSpawn = trailer.wheelSpawn
    .filter((corner) => corner >= 2);
  addGround(game.car as Body);
  if (trailer) addGround(trailer);
  for (const entry of game.ai) addGround(entry.car as Body);
  for (const towed of aiTrailers()) addGround(towed as unknown as Body);
  for (const racer of tcars) {
    if (Math.abs(racer.x - game.car.x) < NEAR_TRAFFIC_M
      && Math.abs(racer.y - game.car.y) < NEAR_TRAFFIC_M) addGround(racer);
  }
  return FIELD;
}

/**
 * Adds a car to the field if it is on the ground.
 * @param car the car
 */
function addGround(car: Body | TrafficVehicle) {
  if (onGround(car)) FIELD.push(car);
}

/**
 * Notes every car's velocity (before the loose objects move them).
 * @param field the cars
 */
export function noteStartVelocities(field: { vx: number; vy: number }[]) {
  if (startVelocity.length < field.length * 2) startVelocity = new Float64Array(field.length * 4);
  for (let i = 0; i < field.length; i++) {
    startVelocity[i * 2] = field[i].vx;
    startVelocity[i * 2 + 1] = field[i].vy;
  }
}

/**
 * One car's noted vx.
 * @param index the car's place in the field
 * @returns vx
 */
export const startVelocityX = (index: number) => startVelocity[index * 2];
/**
 * One car's noted vy.
 * @param index the car's place in the field
 * @returns vy
 */
export const startVelocityY = (index: number) => startVelocity[index * 2 + 1];
