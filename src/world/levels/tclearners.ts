// world/levels/tclearners.ts - THE TEST CENTRE'S LEARNER TRAFFIC (Level.learners): slow cars that
// roam every road of the site (the roads are the level's own lanes and ring), park in its bays
// and wake again, as data. How many are on the move, how long they wait and how often a leg ends
// in a bay are numbers here.
import type { Learners } from '../learners.ts';

// the cars: bay-sized hatchbacks; the share with plates; the pace, m/s (about 27-32 km/h)
const CAR_IDS = ['hatch-fwd', 'kiya-pickanto', 'mini-fwd'];
const PLATE_SHARE = 0.8, PACE_MPS: [number, number] = [7.5, 9];
// cars on the move at once (the site's trickle); the chance a leg ends in a bay
const MOVING: [number, number] = [4, 7], PARK_SHARE = 0.45;
// s a parked car waits before it wakes itself, and the share that wake themselves; s after one
// car parks that another parked car wakes
const WAIT_S: [number, number] = [25, 150], SELF_WAKE_SHARE = 0.5;
const WAKE_AFTER_S: [number, number] = [8, 45];

/**
 * The Test Centre's learner traffic.
 * @returns the data
 */
export function testCentreLearners(): Learners {
  return { carIds: CAR_IDS, plateShare: PLATE_SHARE, paceMps: PACE_MPS, moving: MOVING,
    parkShare: PARK_SHARE, waitS: WAIT_S, selfWakeShare: SELF_WAKE_SHARE,
    wakeAfterS: WAKE_AFTER_S };
}
