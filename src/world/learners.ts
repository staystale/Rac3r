// world/learners.ts - LEARNER TRAFFIC AS LEVEL DATA (Level.learners): the closed loops the level's
// slow traffic drives, how many cars each carries and which cars. The traffic reads it
// (ai/trafficLoop.ts); a level without it has none. The Test Centre lays it (levels/tclearners.ts).

/** One loop: a closed polyline in the driving order, every point in the lane the cars keep to. */
export interface LearnerLoop {
  // world m, one point about every 1.5 m (the first is not repeated at the end)
  pts: [number, number][];
  // how many cars start on it
  cars: number;
  // whether its cars may park in the level's bays (the loop must be the level's ring)
  parks: boolean;
}

/** The level's learner traffic. */
export interface Learners {
  loops: LearnerLoop[];
  // roster cars (bay sized) the cars are drawn from
  carIds: string[];
  // the share of the cars wearing L plates
  plateShare: number;
  // m/s, the least and the most a car cruises at (learner pace)
  paceMps: [number, number];
}
