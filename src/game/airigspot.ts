// game/airigspot.ts - WHERE A PUT-BACK AI RIG STANDS (?rigputback). An AI tractor put back as a car
// (half over the road's edge, its nose turned back to the road) had its new trailer laid straight
// behind it, across the run-off and the wall: the first step's world clamp shoved the trailer
// 2.6-3.6 m off the pin, and the joint's position correction (JOINT_BETA / dt per metre of gap)
// threw the cab at 120-134 km/h and broke the pin on that very step (Old Wobbly, 4 times in 10 s).
// Here a rig is put as the player's rig is (game/rigreset.ts): along the road, its whole width
// inside the edge, the trailer following the road's line behind it, every corner on the road;
// where it does not fit, the next spot back along the lap.
import { circuitTrailer, rigInset } from './rigreset.ts';
import type { RigPose } from './rigreset.ts';
import { FREE_TRIES, lapStepBack, spotFree } from './resetspot.ts';
import type { SpotBody } from './resetspot.ts';
import { game } from './state.ts';
import { rigGeometry, towedBodies } from '../physics/trailer.ts';
import { onTrack } from '../world/tyrewall.ts';
import type { GameCar } from './state.ts';
import type { Subtrack } from '../world/types.ts';

/** A put-back rig's spot: the tractor's road distance and m across from the road's middle, and its
 * trailer's pose there (null: none fits, the trailer is laid straight behind). */
export interface RigSpot { dist: number; across: number; trailer: RigPose | null }

/**
 * The bodies a put-back rig keeps clear of: you, the field, and the trailers they tow.
 * @param car the rig put back (it and its trailer are left out)
 * @returns the bodies
 */
function othersOf(car: GameCar): SpotBody[] {
  const bodies: SpotBody[] = [];
  for (const other of [game.car, ...game.ai.map((entry) => entry.car)]) {
    if (other === car) continue;
    bodies.push(other, ...(towedBodies(other) as unknown as SpotBody[]));
  }
  return bodies;
}

/**
 * The spot a towing AI tractor is put back at: its trailer follows the road behind it, every corner
 * on the road, and (a put-back for a stuck rig) neither it nor its trailer touches another car;
 * else the next spot back along the lap, FREE_TRIES at most.
 * @param car the tractor
 * @param sub the road
 * @param side the road's side it left by, -1 or 1
 * @param from the road distance the reset starts from, m
 * @param behind keep clear of the other cars
 * @returns the spot
 */
export function aiRigSpot(car: GameCar, sub: Subtrack, side: number, from: number,
  behind: boolean): RigSpot {
  const across = side * rigInset(car, sub.width / 2), stepBack = lapStepBack(sub),
    geo = rigGeometry(car), others = behind ? othersOf(car) : [];
  let dist = from, trailer: RigPose | null = null;
  for (let tries = 0; tries < FREE_TRIES; tries++) {
    const point = onTrack(sub, dist, across, {}), pose = { x: point.x, y: point.y,
      heading: point.rot };
    trailer = circuitTrailer(car, sub, across, pose, dist);
    if (trailer && (!behind || (spotFree(pose, car.spec, others) && spotFree(trailer, geo,
      others)))) break;
    const back = stepBack(dist);
    if (back === null) break;
    dist = back;
  }
  return { dist, across, trailer };
}
