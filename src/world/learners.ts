// world/learners.ts - LEARNER TRAFFIC AS LEVEL DATA (Level.learners): who roams the level's roads
// and how. The traffic reads it (ai/trafficRoam.ts); a level without it has none. The roads
// themselves are the level's own lanes and ring (ai/roadGraph.ts reads them); only the cars, the
// pace and the pattern of parking and waking are named here. The Test Centre lays it
// (levels/tclearners.ts).

/** The setup's TRAFFIC slider (0..1) at its middle and its default: the level's own numbers. */
export const TRAFFIC_SHARE_MID = 0.5;

/** The level's learner traffic. */
export interface Learners {
  // roster cars (bay sized) the roaming cars are drawn from
  carIds: string[];
  // the share of the cars wearing L plates
  plateShare: number;
  // m/s, the least and the most a car cruises at (learner pace)
  paceMps: [number, number];
  // how many cars are on the move at once: the least and the most (the site's trickle)
  moving: [number, number];
  // the chance that a leg of a trip ends in a bay (else a road point passed through)
  parkShare: number;
  // s a car that has parked and wakes itself waits, the least and the most; the share of parked
  // cars that wake themselves (the others stay until another car's parking wakes one)
  waitS: [number, number];
  selfWakeShare: number;
  // s after one car parks that another parked car wakes: the least and the most
  wakeAfterS: [number, number];
  // (optional) m a car keeps to the left of the road's middle, in place of the road width's own
  // (a street with cars parked along both kerbs: 0)
  keepLeftM?: number;
  // (optional) the paint a model always wears (a white van), by roster id
  paintOf?: Record<string, string>;
  // (optional) s a car stays out of view after it has left it, the least and the most, before it
  // comes into view again (a quiet street: the road is a loop, so without it a car comes round
  // every lap)
  visitGapS?: [number, number];
  // (optional) the chance that a car's visit is followed by a police car passing (it only drives
  // by: lights, a siren and a higher pace; never two in a row), and its siren level, 0..1, of
  // the chase siren's
  // the engine sound of the cars passing, 0..1 of the usual level (a quieter street)
  soundScale?: number;
  policeShare?: number;
  copSirenScale?: number;
  // (optional) how many cars are on the move when the traffic starts (else moving's draw)
  startMoving?: number;
  // (optional, read when the traffic starts) true: no learner cars this time
  off?: boolean;
  // (optional) m a parked car must be from you to wake (unset: 20; a home, where your own car
  // stands by the road: 0)
  wakeAwayM?: number;
  // (optional) true: a car that has left the view comes back as another model in another paint,
  // never one of the last three (ai/roamFresh.ts)
  freshCar?: boolean;
  // (optional) a cul-de-sac's visit: the road in from out of view, then ONE lap of the ring, then
  // out. A car goes between two places: the turning circle out of view (awayAt) and a place on
  // the far side of the ring (roundAt); a leg that parks is the only other
  visit?: { awayAt: [number, number]; roundAt: [number, number] };
}
