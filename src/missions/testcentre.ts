// missions/testcentre.ts - THE TEST CENTRE'S MISSIONS AS DATA (?tcmissions). Mission 1 starts in
// the forecourt (the north-west tarmac, x -190..-100, y -122..-78) and drives east 60 m to a
// painted stop box; mission 2 is a clean lap of the ring from the level's own spawn. Move a
// number to move a goal. The cards that walk the player through them are guide.ts RULES tc1 /
// tc2 (missions/cards.ts).
import type { Paint } from '../world/types.ts';
import type { Bay } from '../world/bays.ts';
import type { Mission, MissionBox, MissionStep } from './types.ts';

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
 * The paint of a marked box: its rectangle and a pair of crossing hatch lines, so it reads as a
 * mission's box and not an ordinary bay. The box lies along an axis (heading 0, 90, 180, 270).
 * @param box the box
 * @param endLine a thick stop line across the far end (a stop box has one)
 * @returns the paint
 */
function markedBoxPaint(box: MissionBox, endLine: boolean): Paint[] {
  const alongX = Math.abs(Math.cos(box.heading)) > 0.5;
  const width = alongX ? box.len : box.wid, height = alongX ? box.wid : box.len;
  const left = box.x - width / 2, right = box.x + width / 2, top = box.y - height / 2,
    bottom = box.y + height / 2;
  const out: Paint[] = [
    { kind: 'box', x: box.x, y: box.y, w: width, h: height, lw: 0.25, tone: 0.95 },
    { kind: 'line', x: left, y: top, pts: [[left, top], [right, bottom]], lw: 0.18, tone: 0.8 },
    { kind: 'line', x: left, y: bottom, pts: [[left, bottom], [right, top]], lw: 0.18, tone: 0.8 },
  ];
  // the far end: a thick stop line across the box's end
  if (endLine) out.push({ kind: 'line', x: right, y: top, lw: 0.5, tone: 0.95,
    pts: [[right, top - 0.4], [right, bottom + 0.4]] });
  return out;
}

// ---- mission 3, PARKING: the forward bay is car park A's (nose north, between two parked cars,
// x -112.2: the 9th bay of the row north of the aisle), the reverse bay car park B's (backed in,
// nose south, between two parked cars, x 50.8: the 5th bay of the north row), then the car pulls
// out to a box on B's entrance road. The bays are those of the level's own rows (tcparks.ts), and
// the level keeps them free (reserveMissionBays). m, radians.
const FWD_BAY: MissionBox = { x: -112.2, y: -46.95, heading: -Math.PI / 2, len: 5.5, wid: 2.8 };
const REV_BAY: MissionBox = { x: 50.8, y: -139.55, heading: Math.PI / 2, len: 4.8, wid: 2.4 };
const FINISH_BOX: MissionBox = { x: 24, y: -133.5, heading: Math.PI, len: 6, wid: 5 };
// the pass limits (docs/specs/test-centre.md 11): the share of the car inside the lines, the
// heading off the bay's, degrees (the AI parker stands within 0.4 m and 5 degrees)
const BAY_SHARE = 0.9, BAY_ANGLE_DEG = 8;
// m: the paint's slack: a car's edge over the line's paint still counts as in the bay
const LINE_TOL_M = 0.15;
// the bay beside a bay of a row (the row's step along it), m: a neighbour's box
const sideOf = (box: MissionBox, side: number): MissionBox => ({ ...box,
  x: box.x + Math.abs(Math.sin(box.heading)) * side * box.wid,
  y: box.y + Math.abs(Math.cos(box.heading)) * side * box.wid });
const bayStep = (label: string, box: MissionBox, backIn: boolean): MissionStep => ({
  kind: 'park', label, box, minShare: BAY_SHARE, maxAngleDeg: BAY_ANGLE_DEG, stillS: 1,
  maxKmh: 1, tolM: LINE_TOL_M, backIn, keepOut: [sideOf(box, -1), sideOf(box, 1)] });

const PARKING: Mission = {
  id: 'tc3', levelId: 'testcentre', title: 'PARKING',
  blurb: 'A bay, a reverse bay, then pull out', car: SCHOOL_CAR,
  start: { x: -146, y: -40.55, heading: 0 },
  goal: { kind: 'steps', steps: [bayStep('FORWARD BAY', FWD_BAY, false),
    bayStep('REVERSE BAY', REV_BAY, true),
    { kind: 'reach', label: 'PULL OUT', box: FINISH_BOX, minShare: 0.9, maxKmh: 20 }] },
  rules: { contact: true, cones: true, reset: true, timeS: 300 },
  hints: [{ rules: 'tc3fwd', toGoalM: 24, step: 0 }, { rules: 'tc3rev', toGoalM: 24, step: 1 },
    { rules: 'tc3out', toGoalM: 60, step: 2 }],
  next: 'tc4', paint: [...markedBoxPaint(FWD_BAY, false), ...markedBoxPaint(REV_BAY, false),
    ...markedBoxPaint(FINISH_BOX, true)],
};

// ---- mission 4, THE CONED COURSE: the apron's own cones (world/levels/tcareas.ts coneCourse): the
// eight-cone slalom along y 100 (x 40..117), three gates 3.4 m between their cones at (132, 97),
// (146, 111), (160, 97), the coned box at (163, 137.5). The slalom's two lines (x 34 and x 123)
// are wide gates: the car must go through the cones and not round them.
const COURSE_START = { x: 28, y: 100, heading: 0 };
const CONE_BOX: MissionBox = { x: 163, y: 137.5, heading: 0, len: 6, wid: 3 };
const GATE_WID_M = 3.4, GATE_CATCH_M = 8, SLALOM_WID_M = 14, SLALOM_CATCH_M = 14;
// (the gates are driven east, back west and east again: a serpentine of two U-turns, because the
// cone pairs lie across a zigzag too steep to drive straight through)
const gateAt = (x: number, y: number, heading: number): MissionStep => ({ kind: 'gate',
  label: 'GATES', x, y, heading, wid: GATE_WID_M, catchM: GATE_CATCH_M });
const slalomLine = (x: number): MissionStep => ({ kind: 'gate', label: 'SLALOM', x, y: 100,
  heading: 0, wid: SLALOM_WID_M, catchM: SLALOM_CATCH_M });

// m: a painted arrow before a gate: its length, how far before the gate it starts, and its head
const ARROW_LEN_M = 3, ARROW_BEFORE_M = 7, HEAD_LEN_M = 0.9, HEAD_HALF_M = 0.55;
/** @returns the paint of an arrow on the ground before a gate, pointing the way through it */
function gateArrow(x: number, y: number, heading: number): Paint {
  const dirX = Math.cos(heading), dirY = Math.sin(heading);
  const tail: [number, number] = [x - dirX * ARROW_BEFORE_M, y - dirY * ARROW_BEFORE_M];
  const tip: [number, number] = [tail[0] + dirX * ARROW_LEN_M, tail[1] + dirY * ARROW_LEN_M];
  const base = [tip[0] - dirX * HEAD_LEN_M, tip[1] - dirY * HEAD_LEN_M];
  return { kind: 'line', x: 0, y: 0, lw: 0.28, tone: 0.9, pts: [tail, tip,
    [base[0] - dirY * HEAD_HALF_M, base[1] + dirX * HEAD_HALF_M], tip,
    [base[0] + dirY * HEAD_HALF_M, base[1] - dirX * HEAD_HALF_M]] };
}

// m: a gate's painted bar across its mouth (post to post), its width, and the ring round each post
const GATE_BAR_LW_M = 0.35, POST_RING_R_M = 0.75, POST_RING_LW_M = 0.2;
/** @returns the paint that pairs a gate's posts (cones at y +- half its width) */
function gatePaint(x: number, y: number): Paint[] {
  const half = GATE_WID_M / 2;
  return [{ kind: 'line', x: 0, y: 0, lw: GATE_BAR_LW_M, tone: 0.9,
    pts: [[x, y - half], [x, y + half]] },
    { kind: 'ring', x, y: y - half, r: POST_RING_R_M, lw: POST_RING_LW_M, tone: 0.9 },
    { kind: 'ring', x, y: y + half, r: POST_RING_R_M, lw: POST_RING_LW_M, tone: 0.9 }];
}

/** @returns a ring round each corner of a box (the coned box's cones stand on them) */
const boxCornerRings = (box: MissionBox): Paint[] => [-1, 1].flatMap((signX) => [-1, 1].map(
  (signY): Paint => ({ kind: 'ring', x: box.x + (signX * box.len) / 2,
    y: box.y + (signY * box.wid) / 2,
    r: POST_RING_R_M, lw: POST_RING_LW_M, tone: 0.9 })));

// the slalom's eight cones (world/levels/tcareas.ts coneCourse): x 40 + 11 i, y 100 -+ 3.5
const SLALOM_RINGS: Paint[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i): Paint => ({ kind: 'ring',
  x: 40 + i * 11, y: 100 + (i % 2 ? 3.5 : -3.5), r: POST_RING_R_M, lw: POST_RING_LW_M,
  tone: 0.9 }));

const CONED_COURSE: Mission = {
  id: 'tc4', levelId: 'testcentre', title: 'THE CONED COURSE',
  blurb: 'Slalom, three gates, reverse into the box', car: SCHOOL_CAR,
  start: COURSE_START,
  goal: { kind: 'steps', steps: [slalomLine(34), slalomLine(123), gateAt(132, 97, 0),
    gateAt(146, 111, Math.PI), gateAt(160, 97, 0),
    { kind: 'park', label: 'REVERSE BOX', box: CONE_BOX, minShare: BAY_SHARE,
      maxAngleDeg: BAY_ANGLE_DEG, stillS: 1, maxKmh: 1, tolM: LINE_TOL_M, fold: true,
      backIn: true }] },
  rules: { contact: true, cones: true, reset: true, timeS: 180 },
  hints: [{ rules: 'tc4box', toGoalM: 30, step: 5 }],
  paint: [...SLALOM_RINGS, ...markedBoxPaint(CONE_BOX, false), ...boxCornerRings(CONE_BOX),
    gateArrow(132, 97, 0),
    gateArrow(146, 111, Math.PI),
    gateArrow(160, 97, 0),
    ...gatePaint(132, 97), ...gatePaint(146, 111), ...gatePaint(160, 97)],
};

/** The Test Centre's missions, in order. */
export const TEST_CENTRE_MISSIONS: Mission[] = [
  {
    id: 'tc1', levelId: 'testcentre', title: 'PULL AWAY AND STOP',
    blurb: 'Pull away, drive 60 m, stop in the box', car: SCHOOL_CAR,
    start: { x: START_X_M, y: FORECOURT_Y_M, heading: 0 },
    goal: { kind: 'stop', box: STOP_BOX, minShare: 0.9, stillS: 1, maxKmh: 1 },
    rules: { contact: true, cones: true, reset: true, timeS: 90 },
    hints: [{ rules: 'tc1brake', toGoalM: 24 }],
    next: 'tc2', paint: markedBoxPaint(STOP_BOX, true),
  },
  {
    id: 'tc2', levelId: 'testcentre', title: 'A LAP WITHOUT TOUCHING ANYTHING',
    blurb: 'One clean lap of the ring, keep to 30', car: SCHOOL_CAR,
    start: RING_START, goal: { kind: 'lap' },
    rules: { contact: true, cones: true, reset: true,
      speed: { kmh: LIMIT_KMH, graceS: 2 }, road: { surfaces: ['tarmac'], graceS: 1 } },
    next: 'tc3', hints: [], paint: [],
  },
  PARKING,
  CONED_COURSE,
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

// the cars that stand beside a mission's bay, when the level left that bay's side empty
const NEIGHBOUR_CARS = ['yawris-xp90', 'pugoat-106'];

/**
 * ?tcmissions: keeps each mission's bay free (no car in it, no learner car takes it) and a car in
 * the bay on each side of it, so the bay is parked between two cars as a test bay is.
 * @param bays the level's bays (changed)
 */
export function reserveMissionBays(bays: Bay[]): void {
  const bayAt = (box: MissionBox): Bay | undefined => bays.find((bay) =>
    Math.hypot(bay.x - box.x, bay.y - box.y) < 0.05);
  for (const mission of TEST_CENTRE_MISSIONS) {
    if (mission.goal.kind !== 'steps') continue;
    for (const step of mission.goal.steps) {
      const bay = step.kind === 'park' && step.keepOut ? bayAt(step.box) : undefined;
      if (!bay || step.kind !== 'park') continue;
      bay.reserved = true;
      delete bay.carId;
      delete bay.carPaint;
      (step.keepOut ?? []).forEach((box, i) => {
        const side = bayAt(box);
        if (side && !side.carId) side.carId = NEIGHBOUR_CARS[i % NEIGHBOUR_CARS.length];
      });
    }
  }
}
