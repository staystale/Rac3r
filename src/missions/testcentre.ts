// missions/testcentre.ts - THE TEST CENTRE'S MISSIONS AS DATA (?tcmissions). Mission 1 starts in
// the forecourt (the north-west tarmac, x -190..-100, y -122..-78) and drives east 60 m to a
// painted stop box; mission 2 is a clean lap of the ring from the level's own spawn. Move a
// number to move a goal. The cards that walk the player through them are guide.ts RULES tc1 /
// tc2 (missions/cards.ts).
import type { Paint } from '../world/types.ts';
import type { Mission, MissionBox } from './types.ts';

// m: mission 1's run: from the start to the middle of the stop box
const RUN_M = 60, START_X_M = -185, FORECOURT_Y_M = -100;
// the stop box: 6 m long (the school car is 3.6 m), 3.4 m wide (the car 1.6 m)
const STOP_BOX: MissionBox = { x: START_X_M + RUN_M, y: FORECOURT_Y_M, heading: 0, len: 6,
  wid: 3.4 };
// the school car: the Kiya Pickanto, with its L plates (?tclicence)
const SCHOOL_CAR = 'kiya-pickanto';
// the ring's own start (world/levels/testcentre.ts SPAWN): the top straight, the left lane
const RING_START = { x: -80, y: -167, heading: 0 };
// km/h: the town limit (30 mph) a learner keeps to
const LIMIT_KMH = 50;

/**
 * The paint of a stop box: its rectangle and a pair of crossing hatch lines, so it reads as a
 * stop box and not a parking bay.
 * @param box the box
 * @returns the paint
 */
function stopBoxPaint(box: MissionBox): Paint[] {
  const left = box.x - box.len / 2, right = box.x + box.len / 2, top = box.y - box.wid / 2,
    bottom = box.y + box.wid / 2;
  return [
    { kind: 'box', x: box.x, y: box.y, w: box.len, h: box.wid, lw: 0.25, tone: 0.95 },
    { kind: 'line', x: left, y: top, pts: [[left, top], [right, bottom]], lw: 0.18, tone: 0.8 },
    { kind: 'line', x: left, y: bottom, pts: [[left, bottom], [right, top]], lw: 0.18, tone: 0.8 },
    // the far end: a thick stop line across the box's end
    { kind: 'line', x: right, y: top, pts: [[right, top - 0.4], [right, bottom + 0.4]], lw: 0.5,
      tone: 0.95 },
  ];
}

/** The Test Centre's missions, in order. */
export const TEST_CENTRE_MISSIONS: Mission[] = [
  {
    id: 'tc1', levelId: 'testcentre', title: 'PULL AWAY AND STOP',
    blurb: 'Pull away, drive 60 m, stop in the box', car: SCHOOL_CAR,
    start: { x: START_X_M, y: FORECOURT_Y_M, heading: 0 },
    goal: { kind: 'stop', box: STOP_BOX, minShare: 0.9, stillS: 1, maxKmh: 1 },
    rules: { contact: true, cones: true, reset: true, timeS: 90 },
    hints: [{ rules: 'tc1brake', toGoalM: 24 }],
    next: 'tc2', paint: stopBoxPaint(STOP_BOX),
  },
  {
    id: 'tc2', levelId: 'testcentre', title: 'A LAP WITHOUT TOUCHING ANYTHING',
    blurb: 'One clean lap of the ring, keep to 30', car: SCHOOL_CAR,
    start: RING_START, goal: { kind: 'lap' },
    rules: { contact: true, cones: true, reset: true,
      speed: { kmh: LIMIT_KMH, graceS: 2 }, road: { surfaces: ['tarmac'], graceS: 1 } },
    hints: [], paint: [],
  },
];

/**
 * The paint of every mission of a level (the level adds it with ?tcmissions).
 * @param levelId the level
 * @returns the paint
 */
export function missionPaintOf(levelId: string): Paint[] {
  return TEST_CENTRE_MISSIONS.filter((one) => one.levelId === levelId)
    .flatMap((one) => one.paint);
}
