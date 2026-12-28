// missions/testcentre.ts - THE TEST CENTRE'S MISSIONS AS DATA. Mission 1 starts in
// the forecourt (the north-west tarmac, x -190..-100, y -122..-78) and drives east 60 m to a
// painted stop box; mission 2 is a clean lap of the ring from the level's own spawn. Move a
// number to move a goal. The cards that walk the player through them are guide.ts RULES tc1 /
// tc2 (missions/cards.ts).
import { FIX } from '../core/fixes.ts';
import { ADV_MISSIONS } from './advancedata.ts';
import type { Cone, Paint, Point, Prop } from '../world/types.ts';
import type { Bay } from '../world/bays.ts';
import { arcPoints } from '../world/levels/tcgeo.ts';
import type { ExaminerLine, ExaminerRoute, Mission, MissionBox, MissionStep, SignalSpot }
  from './types.ts';
import type { Wordings } from './wording.ts';

// m: mission 1's run: from the start to the middle of the stop box
const RUN_M = 60, START_X_M = -185, FORECOURT_Y_M = -100;
// the share of the car in the stop box that is enough (the footprint is five samples along it: one
// sample over the thick line, up to 0.9 m of nose, is an advisory)
const STOP_SHARE = 0.8;
// the stop box: 6 m long (the school car is 3.6 m), 3.4 m wide (the car 1.6 m)
const STOP_BOX: MissionBox = { x: START_X_M + RUN_M, y: FORECOURT_Y_M, heading: 0, len: 6,
  wid: 3.4 };
// (?tcmissions2) mission 1 starts parked in the forecourt's first painted bay (world/levels/
// tcareas.ts: five by two and a half metres, a car's length), nose north, and pulls out to the
// box: 51 m east and 12 m north of it
const BAY_START = { x: -176, y: -88, heading: -Math.PI / 2 };
// the school car: the Kiya Pickanto, with its L plates (?tclicence)
const SCHOOL_CAR = 'kiya-pickanto';
// the ring's own start (world/levels/testcentre.ts SPAWN): the top straight, the left lane
const RING_START = { x: -80, y: -167, heading: 0 };
// km/h: the town limit (30 mph) a learner keeps to (over it is an advisory) and the line (35 mph)
// over which the lap fails
const LIMIT_KMH = 48.3, FAIL_KMH = 56.3;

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
// (?tcexaminer) the lesson stays in car park A (the aisle y -40.55, one way east, between the north
// row, its bays nose north, and the south row): the pull-out box on the aisle beside the forward
// bay, and the reverse bay five bays on in the same row (backed in: the nose to the aisle, south)
const PULL_BOX: MissionBox = { x: -108, y: -40.55, heading: 0, len: 6, wid: 4.5 };
const REV_A_BAY: MissionBox = { x: -98.2, y: -46.95, heading: Math.PI / 2, len: 5.5, wid: 2.8 };
// the pass limits (docs/specs/test-centre.md 11): the share of the car inside the lines, the
// heading off the bay's, degrees (the AI parker stands within 0.4 m and 5 degrees)
const BAY_SHARE = 0.9, BAY_ANGLE_DEG = 8;
// the leniency (an advisory above the angle or under the share; a botch: still this long with the
// car part-way in, or this crooked)
const ADVISE_DEG = 4, ADVISE_SHARE = 0.95, BOTCH_STILL_S = 4, BOTCH_DEG = 30;
// m: the paint's slack: a car's edge over the line's paint still counts as in the bay
const LINE_TOL_M = 0.15;
// the bay beside a bay of a row (the row's step along it), m: a neighbour's box
const sideOf = (box: MissionBox, side: number): MissionBox => ({ ...box,
  x: box.x + Math.abs(Math.sin(box.heading)) * side * box.wid,
  y: box.y + Math.abs(Math.cos(box.heading)) * side * box.wid });
const bayStep = (label: string, box: MissionBox, backIn: boolean): MissionStep => ({
  kind: 'park', label, box, minShare: BAY_SHARE, maxAngleDeg: BAY_ANGLE_DEG, stillS: 1,
  maxKmh: 1, tolM: LINE_TOL_M, backIn, keepOut: [sideOf(box, -1), sideOf(box, 1)],
  adviseDeg: ADVISE_DEG, adviseShare: ADVISE_SHARE, botchStillS: BOTCH_STILL_S,
  botchDeg: BOTCH_DEG });

// (?tcexaminer) the night: while it is dark and the lights are off, the first words of a lesson or
// the test tell you to turn them on (never a fault: in the test every advisory is a minor, and five
// minors fail it)
const nightLine = (say: Wordings): ExaminerLine => ({ say, fromStep: 0, toStep: 99,
  needsLights: true, untilS: 20 });
const NIGHT_SAY = ['IT IS DARK. PUT YOUR LIGHTS ON FIRST: TAP LIGHTS.',
  'IT IS DARK, SO LIGHTS ON BEFORE WE GO: TAP LIGHTS.'];

// (?tcexaminer) what the teacher says in mission 4, all in car park A: 0 nose into the marked bay,
// 1 pull out (reverse out into the aisle and drive on through the painted box), 2 reverse into the
// next marked bay along the aisle. A "WELL PARKED" shows for the first seconds of the next step (a
// cue that the park counted); the more particular lines come first (each is shown near its own
// place only). Lessons 1 to 4 are the TEACHER's: a line for every step, warmer than the
// examiner's, judging nothing new
const PARKING_LINES: ExaminerLine[] = [
  nightLine(NIGHT_SAY),
  { say: ['GOOD. WELL PARKED. NOW REVERSE STRAIGHT OUT OF THE BAY INTO THE AISLE.',
    'NICELY PARKED. NOW REVERSE STRAIGHT BACK OUT INTO THE AISLE.'], fromStep: 1, toStep: 2,
  forS: 4 },
  { say: ['GOOD. NOW THE REVERSE BAY. DRIVE ON EAST AND PAST THE NEXT MARKED BAY, ON YOUR LEFT.',
    'WELL DONE. THE REVERSE BAY NOW. HEAD EAST, JUST PAST THE NEXT MARKED BAY ON YOUR LEFT.'],
  fromStep: 2, toStep: 3, forS: 4 },
  { say: ['SLOWLY THROUGH THE PAINTED BOX. THE WHOLE CAR GOES THROUGH IT.',
    'NICE AND SLOW, THE WHOLE CAR THROUGH THE PAINTED BOX.'], fromStep: 1, toStep: 2,
  at: [PULL_BOX.x, PULL_BOX.y], leadM: 4.5, leadS: 0 },
  { say: ['REVERSE STRAIGHT OUT OF THE BAY. LOOK BEHIND YOU. THEN DRIVE ON EAST TO THE PAINTED '
    + 'BOX.', 'LOOK BEHIND YOU AND REVERSE STRAIGHT OUT. THEN HEAD EAST TO THE PAINTED BOX.'],
  fromStep: 1, toStep: 2, at: [FWD_BAY.x, FWD_BAY.y], leadM: 5.5, leadS: 0 },
  { say: ['DRIVE ON EAST ALONG THE AISLE TO THE PAINTED BOX. KEEP LEFT.',
    'KEEP LEFT AND FOLLOW THE AISLE EAST TO THE PAINTED BOX.'], fromStep: 1, toStep: 2 },
  { say: ['DRIVE PAST THE MARKED BAY AND STOP. THEN HOLD R AND REVERSE IN, STEERING THE BACK OF '
    + 'THE CAR INTO IT. STOP INSIDE THE LINES AND STAY STILL.',
  'STOP JUST PAST THE MARKED BAY. HOLD R AND REVERSE IN, GUIDING THE BACK OF THE CAR. STOP '
    + 'INSIDE THE LINES AND KEEP STILL.'], fromStep: 2, toStep: 3,
  at: [REV_A_BAY.x, REV_A_BAY.y], leadM: 20, leadS: 0 },
  { say: ['DRIVE ON EAST ALONG THE AISLE TO THE NEXT MARKED BAY, ON YOUR LEFT.',
    'FOLLOW THE AISLE EAST. THE NEXT MARKED BAY IS ON YOUR LEFT.'], fromStep: 2, toStep: 3 },
  { say: ['SLOW DOWN. SWING WIDE, THEN TURN IN. KEEP THE WHOLE CAR INSIDE THE LINES.',
    'NICE AND SLOW. GO WIDE, THEN TURN IN. THE WHOLE CAR INSIDE THE LINES.'], fromStep: 0,
  toStep: 1, at: [FWD_BAY.x, FWD_BAY.y], leadM: 14, leadS: 0 },
  { say: ['DRIVE INTO CAR PARK A. PARK NOSE FIRST IN THE MARKED BAY ON YOUR LEFT. STOP INSIDE '
    + 'THE LINES AND STAY STILL.',
  'INTO CAR PARK A. THE MARKED BAY IS ON YOUR LEFT: PARK NOSE FIRST, INSIDE THE LINES, AND '
    + 'STAY STILL.'], fromStep: 0, toStep: 1, at: [FWD_BAY.x, FWD_BAY.y], leadM: 45, leadS: 0 },
];
// no way to keep, no signals judged: the teacher only speaks
const NO_WATCH: ExaminerRoute = { legs: [], offM: 1e9, offS: 1e9, lost: '', spots: [] };

const PARKING_B: Mission = {
  id: 'tc3', levelId: 'testcentre', title: 'PARKING',
  blurb: 'A bay, a reverse bay, then pull out', car: SCHOOL_CAR,
  start: { x: -146, y: -40.55, heading: 0 },
  goal: { kind: 'steps', steps: [bayStep('FORWARD BAY', FWD_BAY, false),
    bayStep('REVERSE BAY', REV_BAY, true),
    { kind: 'reach', label: 'PULL OUT', box: FINISH_BOX, minShare: 0.9, maxKmh: 20 }] },
  rules: { contact: true, cones: true, reset: true },
  hints: [{ rules: 'tc3fwd', toGoalM: 24, step: 0 }, { rules: 'tc3rev', toGoalM: 24, step: 1 },
    { rules: 'tc3out', toGoalM: 60, step: 2 }],
  next: 'tc4', paint: [...markedBoxPaint(FWD_BAY, false), ...markedBoxPaint(REV_BAY, false),
    ...markedBoxPaint(FINISH_BOX, true)],
};

// (?tcexaminer) the lesson in car park A only: nose in, pull out, reverse in
const PARKING_A: Mission = {
  ...PARKING_B, blurb: 'Nose in, pull out, then reverse in: car park A',
  goal: { kind: 'steps', steps: [bayStep('FORWARD BAY', FWD_BAY, false),
    { kind: 'reach', label: 'PULL OUT', box: PULL_BOX, minShare: 0.9, maxKmh: 20 },
    bayStep('REVERSE BAY', REV_A_BAY, true)] },
  hints: [{ rules: 'tc3fwd', toGoalM: 24, step: 0 }, { rules: 'tc3out', toGoalM: 60, step: 1 },
    { rules: 'tc3rev', toGoalM: 24, step: 2 }],
  examiner: PARKING_LINES, watch: NO_WATCH, teacher: true,
  paint: [...markedBoxPaint(FWD_BAY, false), ...markedBoxPaint(REV_A_BAY, false),
    ...markedBoxPaint(PULL_BOX, false)],
};
const PARKING: Mission = FIX.tcexaminer ? PARKING_A : PARKING_B;

// ---- mission 4, THE CONED COURSE, one straight line along y 100 on the south-east apron
// (world/levels/tcareas.ts, x 24..194, y 84..150): a slalom of five cones 14 m apart (the line
// weaves round them, a cone passed on the wrong side is a missed gate), straight on through a coned
// box (6.4 x 3.4 m, the car 3.6 x 1.7), pull up past it and reverse straight back in. The painted
// white line shows the way and the box's cones are drawn by the level (missionCones).
const LINE_Y = 100;
const COURSE_START = { x: 28, y: LINE_Y, heading: 0 };
const SLALOM_X0 = 50, SLALOM_GAP_M = 14, SLALOM_COUNT = 5;
// the car's line passes a cone this far from it, m; a slalom gate spans from the cone this far out
const WEAVE_M = 2.5, SLALOM_SPAN_M = 10, SLALOM_CATCH_M = 14;
const CONE_BOX: MissionBox = { x: 142, y: LINE_Y, heading: 0, len: 6.4, wid: 3.4 };
// m: the line's end before the box, and the reverse arrow's tail past it
const LINE_END_X = 130, REVERSE_TAIL_X = 158;

/** @returns the x of the slalom's cone i */
const coneX = (i: number): number => SLALOM_X0 + i * SLALOM_GAP_M;
/** @returns the side cone i is passed on: -1 the north (left going east), 1 the south */
const slalomSide = (i: number): number => (i % 2 ? 1 : -1);

/** @returns the gate that sends the car round cone i on its side (the cone is one post) */
const slalomGate = (i: number): MissionStep => ({ kind: 'gate', label: 'SLALOM', x: coneX(i),
  y: LINE_Y + slalomSide(i) * SLALOM_SPAN_M / 2, heading: 0, wid: SLALOM_SPAN_M,
  catchM: SLALOM_CATCH_M });

// m: a painted arrow: its head's length and half width, the line's width
const HEAD_LEN_M = 0.9, HEAD_HALF_M = 0.55, ARROW_LW_M = 0.28, ROUTE_LW_M = 0.2;
// m: the painted route's step along the slalom
const ROUTE_STEP_M = 1.5;
/** @returns an arrow head at the end of a heading-0 or heading-pi line, as line points */
function headPoints(tip: Point, dir: number): Point[] {
  return [[tip[0] - dir * HEAD_LEN_M, tip[1] - HEAD_HALF_M], tip,
    [tip[0] - dir * HEAD_LEN_M, tip[1] + HEAD_HALF_M]];
}

/** @returns the paint of the white route line: weaving round the slalom, on to the box, and the
 * reverse arrow beyond it, pointing back into the box */
function coursePaint(): Paint[] {
  const pts: Point[] = [[COURSE_START.x + 2, LINE_Y], [coneX(0) - SLALOM_GAP_M / 2, LINE_Y]];
  const lastX = coneX(SLALOM_COUNT - 1) + SLALOM_GAP_M / 2;
  for (let x = pts[1][0] + ROUTE_STEP_M; x < lastX; x += ROUTE_STEP_M) {
    const phase = (Math.PI * (x - coneX(0))) / SLALOM_GAP_M;
    pts.push([x, LINE_Y - WEAVE_M * Math.cos(phase)]);
  }
  pts.push([lastX, LINE_Y], [LINE_END_X, LINE_Y], ...headPoints([LINE_END_X, LINE_Y], 1));
  const back: Point[] = [[REVERSE_TAIL_X, LINE_Y], [REVERSE_TAIL_X - 5, LINE_Y]];
  return [{ kind: 'line', x: 0, y: 0, lw: ROUTE_LW_M, tone: 0.9, pts },
    { kind: 'line', x: 0, y: 0, lw: ARROW_LW_M, tone: 0.9,
      pts: [...back, ...headPoints([REVERSE_TAIL_X - 5, LINE_Y], -1)] }];
}

// m: a ring round each cone's post
const POST_RING_R_M = 0.75, POST_RING_LW_M = 0.2;
/** @returns a cone's spot: the slalom's five and the box's four corners */
function courseCones(): Cone[] {
  const out: Cone[] = [];
  for (let i = 0; i < SLALOM_COUNT; i++) out.push({ x: coneX(i), y: LINE_Y, kind: 'cone' });
  for (const signX of [-1, 1]) for (const signY of [-1, 1]) out.push({ kind: 'cone',
    x: CONE_BOX.x + (signX * CONE_BOX.len) / 2, y: CONE_BOX.y + (signY * CONE_BOX.wid) / 2 });
  return out;
}

/**
 * The level's cones: mission 4's own course in place of the apron's old eight-cone
 * slalom, three gates and box (the other practice cones stay).
 * @param practice the cones that stay
 * @returns the cones
 */
export const missionCones = (practice: Cone[]): Cone[] =>
  [...practice, ...(FIX.tcmissions2 ? slalomCones() : courseCones())];

const CONED_COURSE: Mission = {
  id: 'tc4', levelId: 'testcentre', title: 'THE CONED COURSE',
  blurb: 'Weave the cones, then reverse into the box', car: SCHOOL_CAR,
  start: COURSE_START,
  goal: { kind: 'steps', steps: [
    ...Array.from({ length: SLALOM_COUNT }, (unused, i) => slalomGate(i)),
    { kind: 'park', label: 'REVERSE BOX', box: CONE_BOX, minShare: BAY_SHARE,
      maxAngleDeg: BAY_ANGLE_DEG, stillS: 1, maxKmh: 1, tolM: LINE_TOL_M, fold: true,
      backIn: true, adviseDeg: ADVISE_DEG, adviseShare: ADVISE_SHARE,
      botchStillS: BOTCH_STILL_S, botchDeg: BOTCH_DEG }] },
  rules: { contact: true, cones: true, reset: true },
  hints: [{ rules: 'tc4box', toGoalM: 30, step: SLALOM_COUNT }],
  paint: [...courseCones().map((cone): Paint => ({ kind: 'ring', x: cone.x, y: cone.y,
    r: POST_RING_R_M, lw: POST_RING_LW_M, tone: 0.9 })),
  ...markedBoxPaint(CONE_BOX, false), ...coursePaint()],
};

// ---- (?tcmissions2) mission 3, THE CONE SLALOM: the same line along y 100, five cones and
// nothing painted but a ring round each cone and a stop box at the end: weave one side, then the
// other, then drive forward and stop in the box (no reversing).
const SLALOM_BOX: MissionBox = { x: 135, y: LINE_Y, heading: 0, len: 6.4, wid: 3.4 };
// m: how near a cone the car's middle passes it, and how far off still counts as near the cone
const WEAVE_SPAN_M = 6, WEAVE_CATCH_M = 12;

/** @returns the slalom's five cones */
export const slalomCones = (): Cone[] => Array.from({ length: SLALOM_COUNT }, (unused, i): Cone =>
  ({ x: coneX(i), y: LINE_Y, kind: 'cone' }));

/** @returns the spots of the slalom's five cones (missions/cleartests.ts) */
export const slalomSpots = (): { x: number; y: number }[] => slalomCones();

// (?tcexaminer) the teacher's words at a stop box (missions 1 and 3): the stop, and standing still
const STILL_SAY = ['GOOD. STAY STILL FOR A SECOND.', 'LOVELY. KEEP IT STILL FOR A SECOND.',
  'THAT IS IT. HOLD IT THERE A SECOND.'];
const BOX_STOP_SAY = ['BRAKE GENTLY. STOP BEFORE THE THICK LINE, WITH THE WHOLE CAR IN THE BOX.',
  'GENTLY ON THE BRAKE. WHOLE CAR IN THE BOX, BEFORE THE THICK LINE.'];

// (?tcexaminer) the teacher's lines: 0 to 4 a cone each, 5 the box. The first cone is passed on
// either side, each next one on the other
const coneLine = (index: number, say: Wordings): ExaminerLine =>
  ({ say, fromStep: index, toStep: index + 1 });
const SLALOM_LINES: ExaminerLine[] = [
  nightLine(NIGHT_SAY),
  { say: STILL_SAY, fromStep: SLALOM_COUNT, toStep: SLALOM_COUNT + 1,
    at: [SLALOM_BOX.x, LINE_Y], leadM: 2.5, leadS: 0 },
  { say: BOX_STOP_SAY, fromStep: SLALOM_COUNT, toStep: SLALOM_COUNT + 1,
    at: [SLALOM_BOX.x, LINE_Y], leadM: 14, leadS: 2.5 },
  { say: ['WELL DONE. NOW DRIVE ON AND STOP IN THE PAINTED BOX. NO REVERSING.',
    'LOVELY. NOW GO FORWARD AND STOP IN THE PAINTED BOX. NO REVERSING.'],
    fromStep: SLALOM_COUNT, toStep: SLALOM_COUNT + 1 },
  coneLine(0, FIX.advlessons2
    ? ['WEAVE THE FIVE CONES, THEN STOP IN THE PAINTED BOX. THE FIRST CONE: EITHER SIDE, SLOW '
      + 'AND SMOOTH.', 'FIVE CONES TO WEAVE, THEN STOP IN THE PAINTED BOX. PASS THE FIRST CONE '
      + 'ON EITHER SIDE, NICE AND SLOW.']
    : ['DRIVE EAST TO THE FIRST CONE. PASS IT ON EITHER SIDE. GO SLOWLY AND SMOOTHLY.',
      'HEAD EAST. PASS THE FIRST CONE ON EITHER SIDE, SLOWLY AND SMOOTHLY.']),
  coneLine(1, ['GOOD. CONE 2: PASS IT ON THE OTHER SIDE. DO NOT TOUCH IT.',
    'NICE. NOW CONE 2 ON THE OTHER SIDE. LEAVE IT STANDING.']),
  coneLine(2, ['GOOD. CONE 3: THE OTHER SIDE AGAIN. LOOK AT THE NEXT CONE.',
    'WELL DONE. SWAP SIDES FOR CONE 3. LOOK AHEAD TO THE NEXT.']),
  // (?praise: over half way, none knocked: any cone down has ended the lesson)
  coneLine(3, FIX.praise ? ["CONE 4: THE OTHER SIDE AGAIN. EVERY CONE STILL STANDING. THEY'RE "
    + 'THRILLED.', 'SWAP SIDES FOR CONE 4. NO CONES DOWN. THEY SEND THEIR THANKS.']
    : ['KEEP WEAVING. CONE 4: THE OTHER SIDE AGAIN.',
    'YOU ARE DOING WELL. SWAP SIDES FOR CONE 4.']),
  coneLine(4, ['LAST CONE. THE OTHER SIDE AGAIN, THEN ON TO THE BOX.',
    'JUST THE LAST CONE. SWAP SIDES, THEN ON TO THE BOX.']),
];

const SLALOM: Mission = {
  id: 'tc6', levelId: 'testcentre', title: 'THE CONE SLALOM',
  blurb: 'Weave the cones, then stop in the box', car: SCHOOL_CAR,
  start: COURSE_START,
  goal: { kind: 'steps', steps: [
    ...Array.from({ length: SLALOM_COUNT }, (unused, i): MissionStep => ({ kind: 'weave',
      label: 'SLALOM', x: coneX(i), y: LINE_Y, heading: 0, spanM: WEAVE_SPAN_M,
      catchM: WEAVE_CATCH_M })),
    { kind: 'reach', label: 'STOP IN THE BOX', box: SLALOM_BOX, minShare: STOP_SHARE,
      maxKmh: 1, stillS: 1 }] },
  rules: { contact: true, cones: true, reset: true },
  hints: [{ rules: 'tc6box', toGoalM: 30, step: SLALOM_COUNT }],
  ...(FIX.tcexaminer ? { examiner: SLALOM_LINES, watch: NO_WATCH, teacher: true } : {}),
  next: 'tc3',
  paint: [...slalomCones().map((cone): Paint => ({ kind: 'ring', x: cone.x, y: cone.y,
    r: POST_RING_R_M, lw: POST_RING_LW_M, tone: 0.9 })), ...markedBoxPaint(SLALOM_BOX, true)],
};

// ---- (?tcmissions2) mission 5, THE TEST: the examiner's route over the whole map, about 1.5 km.
// From the kerb of the service road (the first thing the player sees is the one road ahead and
// the T at its end: nothing to mistake), left at the T, along the cross road over the ZEBRA,
// the centre ROUNDABOUT (2nd exit), the HILL START on the east leg, the ring's east
// ROUNDABOUT (3rd exit), south to Park Street (right), the PARALLEL PARK in the marked bay on its
// south kerb, west to the spine (right), the centre roundabout again (1st exit), back over the
// zebra, right up the service road and into the forecourt's stop box at the OFFICE.
// Majors (a hit, RESET, a cone, 35 mph for over 1 s, off the road for over 2 s, a botched or
// crossing park) fail at once; five minors fail it. The only speed limit is the site's 30 mph, on
// signs along the route (missionProps) and said by the examiner first. The way is shown by blue
// direction boards at every turn (missionProps) and the painted boxes of the hill and the bay.
const EAST = 0, SOUTH = Math.PI / 2, WEST = Math.PI, NORTH = -Math.PI / 2;
// the five-minor limit (no speed is set at a zebra or a roundabout: the only limit of the test is
// the site's 30 mph, which is signed and said by the examiner)
const MINORS_FAIL = 5;
// s: a wheel off the tarmac this long in a row is a major in the test (the lap's is 1 s)
const TEST_ROAD_GRACE_S = 2;
// s: a wheel off the tarmac this long in a row is a minor fault (clipping a corner for less is not)
const TEST_ROAD_MINOR_S = 0.5;

/** @returns a checkpoint of the route: its line across the road (wid m, 8 unless given) at x, y */
const route = (x: number, y: number, heading: number, wid = 8): MissionStep =>
  ({ kind: 'gate', label: 'ROUTE', x, y, heading, wid, catchM: 0, soft: true });

// the start: parked at the kerb of the service road (a 6 m road, driven south; its left kerb is the
// east one), south of car park A's entrance, with the T and its painted arrows ahead; the first
// gate stands across the road 16 m on, before the T's arrows
const TEST_START = { x: -148.3, y: -34, heading: SOUTH };
const GATE_ROAD_Y = -18;
// the hill start's box: the east leg's eastbound (left) lane, where the 8 % is steepest
const HILL_BOX: MissionBox = { x: 57.5, y: -2, heading: EAST, len: 8, wid: 3.4 };
// the parallel bay: Park Street's south kerb (west-facing cars), the 5th bay of its middle run; a
// neighbour stands in the bay each side (reserveMissionBays)
const PARALLEL_BAY: MissionBox = { x: 128.9, y: 66.4, heading: WEST, len: 6.2, wid: 2.2 };
const alongBay = (box: MissionBox, side: number): MissionBox =>
  ({ ...box, x: box.x + side * box.len });

// (?tcexaminer) what the examiner says: a line is up while the step in hand is from the 3rd number
// up to the 4th (not including), near its junction (m, or 5 s of driving when further; leadS 0:
// the metres only), until the junction's own gate has been crossed. Each names the one junction
// that is the next of its kind at the moment it shows ("the end of the road" is the T, not car
// park A's entrance, which the car starts beyond). Steps: 0 the service road, 1 the T, 2 the
// zebra, 3 and 4 the centre roundabout, 5 the hill, 6 and 7 the east roundabout, 8 Park
// Street's corner, 9 the park, 10 and 11 the spine, 12 and 13 the centre roundabout again, 14 the
// zebra, 15 the service road, 16 the office
// s: the hold after a stop, then "move off when you're ready" (the owner 12-20: "stay still for a
// moment and pull out again"; "about 2-3 s": 2.5 s is mine), m: how far the car is to move on from
// the bay (the bay is 6.2 m long), and how far it may roll back (as the hill start's)
const HOLD_S = 2.5, BAY_MOVE_ON_M = 8, MOVE_OFF_ROLL_M = 1;
const STAY_SAY = ['STAY THERE A MOMENT.', 'WAIT THERE, PLEASE.', 'HOLD IT THERE A MOMENT.'];
const MOVE_OFF_SAY = ['MOVE OFF WHEN YOU ARE READY.', 'WHEN YOU ARE READY, MOVE OFF.',
  'MOVE OFF AGAIN WHEN YOU ARE READY, PLEASE.'];
// the turn that is asked for three times in the test
const NEXT_RIGHT_SAY = ['TAKE THE NEXT RIGHT.', 'NEXT RIGHT, PLEASE.',
  'TAKE THE NEXT ROAD ON THE RIGHT.'];
// the lines of the hold and the move-off for the step that is the stop (shown in place of its own
// line, in the box, from the stop until the car is 4 m on)
const afterStop = (step: number): ExaminerLine[] => [
  { say: STAY_SAY, fromStep: step, toStep: step + 1, phase: 2 },
  { say: MOVE_OFF_SAY, fromStep: step, toStep: step + 1, phase: 1, movedM: 4 }];
const EXAMINER_LINES: ExaminerLine[] = [
  nightLine(['IT IS DARK. PUT YOUR LIGHTS ON BEFORE YOU PULL AWAY: TAP LIGHTS.',
    'LIGHTS ON BEFORE YOU PULL AWAY, PLEASE. IT IS DARK: TAP LIGHTS.']),
  ...afterStop(5), ...afterStop(9),
  { say: ['WHEN IT IS SAFE, PULL AWAY AND KEEP LEFT. THE LIMIT HERE IS 30 MPH (48 KM/H).',
    'PULL AWAY WHEN IT IS SAFE. KEEP LEFT, AND KEEP TO 30 MPH (48 KM/H).'],
  fromStep: 0, toStep: 1, untilS: 6 },
  { say: ['AT THE END OF THE ROAD, TURN LEFT.', 'TURN LEFT AT THE END OF THE ROAD, PLEASE.'],
    fromStep: 0, toStep: 2, at: [-150, -4], leadM: 44,
    leadS: 0 },
  { say: ['AT THE ROUNDABOUT, TAKE THE SECOND EXIT.',
    'TAKE THE SECOND EXIT AT THE ROUNDABOUT, PLEASE.'], fromStep: 2, toStep: 5, at: [-23, 0],
    leadM: 60 },
  { say: ['PULL UP ON THE LEFT, IN THE PAINTED BOX, WHEN IT IS SAFE.',
    'WHEN IT IS SAFE, PULL UP IN THE PAINTED BOX ON THE LEFT.'], fromStep: 5, toStep: 6,
  at: [57.5, -2], leadM: 45, phase: 0 },
  { say: ['AT THE ROUNDABOUT, TAKE THE THIRD EXIT.',
    'TAKE THE THIRD EXIT AT THE ROUNDABOUT, PLEASE.'], fromStep: 6, toStep: 8, at: [186, 0],
    leadM: 55 },
  { say: NEXT_RIGHT_SAY, fromStep: 8, toStep: 9, at: [200, 62], leadM: 45 },
  { say: ['PARK IN THE MARKED BAY ON THE LEFT.', 'THE MARKED BAY ON THE LEFT: PARK THERE, PLEASE.'],
    fromStep: 9, toStep: 10, at: [128.9, 66.4],
    leadM: 45, phase: 0 },
  { say: NEXT_RIGHT_SAY, fromStep: 10, toStep: 12, at: [0, 62], leadM: 45 },
  { say: ['AT THE ROUNDABOUT, TAKE THE FIRST EXIT.',
    'TAKE THE FIRST EXIT AT THE ROUNDABOUT, PLEASE.'], fromStep: 12, toStep: 14, at: [0, 17],
    leadM: 40 },
  { say: NEXT_RIGHT_SAY, fromStep: 14, toStep: 16, at: [-150, 0], leadM: 50 },
  { say: ['AT THE END OF THE ROAD, TURN RIGHT AND PULL UP IN THE PAINTED BOX AT THE OFFICE.',
    'TURN RIGHT AT THE END OF THE ROAD, AND STOP IN THE PAINTED BOX AT THE OFFICE.'],
  fromStep: 16, toStep: 17, at: [-150, -92], leadM: 44, leadS: 0 },
];

// the way the examiner has in mind, a line for each step: where the car should be while that step
// is in hand (the last step's place to this one's), through the roads and round the roundabouts
const circle = (centre: Point, radiusM: number, fromDeg: number, toDeg: number): Point[] =>
  arcPoints(centre, radiusM, fromDeg, toDeg, 20);
const EXAMINER_LEGS: Point[][] = [
  [[-148.3, -34], [-150, -18]],
  [[-150, -18], [-150, -6], [-146, -2], [-120, 0]],
  [[-120, 0], [-60, 0]],
  [[-60, 0], [-23, 0]],
  [[-23, 0], [-17, 0], ...circle([0, 0], 17, 180, 360), [23, 0]],
  [[23, 0], [57.5, -2], [72, -2]],
  [[72, -2], [180, 0]],
  [[180, 0], [186, 0], ...circle([200, 0], 14, 180, 450), [204, 30]],
  [[204, 30], [202, 48], [199, 60], [188, 62]],
  [[188, 62], [130, 64], [128.9, 66.4]],
  [[128.9, 66.4], [120, 63.8], [60, 62]],
  [[60, 62], [4, 63], [0, 58], [0, 45]],
  [[0, 45], [0, 23]],
  [[0, 23], [0, 17], ...circle([0, 0], 17, 90, 180), [-23, 0]],
  [[-23, 0], [-60, 0]],
  [[-60, 0], [-146, 0], [-150, -4], [-150, -20]],
  [[-150, -20], [-150, -80], [-148, -95], [-125, -100]],
];
// m, s: a car this far from its step's way for this long has taken a wrong turn (the forecourt is
// open ground, the roads 6 to 11 m wide)
const LOST_M = 15, LOST_S = 2.5;
const LOST_SAY = ['THAT IS NOT THE WAY I ASKED. WHEN IT IS SAFE, TURN ROUND AND GO BACK TO THE '
  + 'JUNCTION.', 'WRONG WAY. GO BACK TO THE JUNCTION WHEN IT IS SAFE TO TURN ROUND, PLEASE.'];

// the manoeuvres signalled (missions/signals.ts): the step whose gate (or box) ends each, the
// place judged near, the side (1 right, -1 left), and the words a fault names
const turn = (spotId: string, step: number, place: [number, number], side: number,
  what: string): SignalSpot => ({ id: spotId, step, at: place, side, how: 'near', what });
const SIGNAL_SPOTS: SignalSpot[] = [
  turn('tee', 1, [-150, -4], -1, 'TURNING LEFT AT THE T'),
  turn('round2', 4, [17, -3], -1, 'LEAVING THE ROUNDABOUT (2ND EXIT)'),
  turn('hillstop', 5, [57.5, -2], -1, 'PULLING UP AT THE HILL'),
  { id: 'hillgo', step: 5, at: [57.5, -2], side: 1, how: 'hill', what: 'MOVING OFF ON THE HILL' },
  turn('round3', 7, [203, 14], -1, 'LEAVING THE ROUNDABOUT (3RD EXIT)'),
  turn('park', 8, [201, 62], 1, 'TURNING RIGHT INTO PARK STREET'),
  turn('baystop', 9, [128.9, 66.4], -1, 'PULLING UP AT THE BAY'),
  { id: 'baygo', step: 9, at: [128.9, 66.4], side: 1, how: 'hill',
    what: 'MOVING OFF FROM THE BAY' },
  turn('spine', 11, [0, 62], 1, 'TURNING RIGHT AT THE SPINE'),
  turn('round1', 13, [-17, 2], -1, 'LEAVING THE ROUNDABOUT (1ST EXIT)'),
  turn('service', 15, [-150, 0], 1, 'TURNING RIGHT INTO THE SERVICE ROAD'),
  turn('office', 16, [-150, -92], 1, 'TURNING RIGHT AT THE OFFICE'),
];
const EXAMINER_WATCH: ExaminerRoute = { legs: EXAMINER_LEGS as [number, number][][],
  offM: LOST_M, offS: LOST_S, lost: LOST_SAY, spots: SIGNAL_SPOTS };
// s: keeping left (?tcexaminer): over the centre line this long is a minor; the whole car on the
// wrong side this long, or the wrong way round a roundabout this long, fails
const KEEP_LEFT = { minorS: 1, failS: 3, wrongWayS: 1.5 };

const THE_TEST: Mission = {
  id: 'tc5', levelId: 'testcentre', title: 'THE TEST',
  blurb: 'The examiner\'s route: five minor faults fail it', car: SCHOOL_CAR,
  start: TEST_START,
  goal: { kind: 'steps', steps: [
    route(-150, GATE_ROAD_Y, SOUTH), route(-120, 0, EAST),
    route(-60, 0, EAST), route(-23, 0, EAST), route(23, 0, EAST),
    { kind: 'hill', label: 'HILL START', box: HILL_BOX, minShare: BAY_SHARE, stillS: 1,
      maxKmh: 1, thenM: 12, rollM: 1, ...(FIX.tcexaminer ? { holdS: HOLD_S } : {}) },
    route(180, 0, EAST), route(204, 30, SOUTH, 10), route(188, 62, WEST),
    { kind: 'park', label: 'PARALLEL PARK', box: PARALLEL_BAY, minShare: BAY_SHARE,
      maxAngleDeg: BAY_ANGLE_DEG, stillS: 1, maxKmh: 1, tolM: LINE_TOL_M, fold: true,
      backIn: true, keepOut: [alongBay(PARALLEL_BAY, -1), alongBay(PARALLEL_BAY, 1)],
      adviseDeg: ADVISE_DEG, adviseShare: ADVISE_SHARE, botchStillS: BOTCH_STILL_S,
      botchDeg: BOTCH_DEG,
      ...(FIX.tcexaminer ? { holdS: HOLD_S, thenM: BAY_MOVE_ON_M, rollM: MOVE_OFF_ROLL_M } : {}) },
    route(60, 62, WEST), route(0, 45, NORTH),
    route(0, 23, NORTH), route(-23, 0, WEST), route(-60, 0, WEST), route(-150, -20, NORTH),
    { kind: 'reach', label: 'THE OFFICE', box: STOP_BOX, minShare: STOP_SHARE, maxKmh: 1,
      stillS: 1 }] },
  rules: { contact: true, cones: true, reset: true, minors: MINORS_FAIL,
    ...(FIX.tcexaminer ? { keepLeft: KEEP_LEFT } : {}),
    speed: { adviseKmh: LIMIT_KMH, failKmh: FAIL_KMH, graceS: 1 },
    road: { surfaces: ['tarmac'], graceS: TEST_ROAD_GRACE_S, adviseS: TEST_ROAD_MINOR_S } },
  hints: [{ rules: 'tc5hill', toGoalM: 40, step: 5 }, { rules: 'tc5park', toGoalM: 40, step: 9 }],
  paint: [...markedBoxPaint(HILL_BOX, false), ...markedBoxPaint(PARALLEL_BAY, false)],
  ...(FIX.tcexaminer ? { examiner: EXAMINER_LINES, watch: EXAMINER_WATCH } : {}),
};

// the blue direction boards of the test (the examiner's directions in the world): x, y, words,
// width m. Each stands within about 8 m of the lane (a phone held upright shows 10 m each side),
// ahead of the turn it names
const DIRECTION_SIGNS: [number, number, string, number][] = [
  [-141, -22, 'TURN LEFT', 7], [-41, -10, '2ND EXIT', 6], [166, -9.5, '3RD EXIT', 6],
  [209, 48, 'TURN RIGHT', 7], [-9, 62, 'TURN RIGHT', 7], [6.8, 38, '1ST EXIT', 5],
  [-157, 9, 'TURN RIGHT: OFFICE', 8],
];

// the site's 30 mph signs along the test's route (the limit the examiner names first): x, y, each
// 3 m or more off the road's edge and in the driver's sight from the road: on the service road at
// the start, on the cross road after the T, on Park Street and the spine, and on the service road
// on the way back
const LIMIT_SIGNS: [number, number][] = [[-154.5, -39], [-122, -8], [176, 72], [-7.5, 50],
  [-156.5, -60]];

/**
 * The test's boards (only with ?tcmissions2): the 30 mph signs, and the blue direction boards
 * (not with ?tcexaminer: he says them).
 * @returns the props
 */
export const missionProps = (): Prop[] => {
  if (!FIX.tcmissions2) return [];
  const limits = LIMIT_SIGNS.map(([x, y]): Prop =>
    ({ kind: 'board', x, y, label: '30', signW: 2 }));
  if (FIX.tcexaminer) return limits;
  return [...limits, ...DIRECTION_SIGNS.map(
    ([x, y, label, signW]): Prop => ({ kind: 'board', x, y, label, signW, blue: true }))];
};

// (?tcexaminer) the teacher's lines for mission 1: the pull out, the way east, the box, the stop
const PULL_AWAY_LINES: ExaminerLine[] = [
  nightLine(NIGHT_SAY),
  { say: STILL_SAY, fromStep: 0, toStep: 1, at: [STOP_BOX.x, STOP_BOX.y],
    leadM: 2.5, leadS: 0 },
  { say: BOX_STOP_SAY, fromStep: 0, toStep: 1, at: [STOP_BOX.x, STOP_BOX.y], leadM: 14,
    leadS: 2.5 },
  { say: ['STOP IN THE PAINTED BOX AHEAD.', 'THE PAINTED BOX IS AHEAD. STOP IN IT.'],
    fromStep: 0, toStep: 1, at: [STOP_BOX.x, STOP_BOX.y],
    leadM: 45, leadS: 0 },
  // (?advlessons2: said as the advanced lessons say theirs: the steps, and how you end up)
  { say: FIX.advlessons2 ? ['SIGNAL RIGHT, PULL OUT, HEAD EAST AND STOP WITH THE WHOLE CAR IN THE '
    + 'PAINTED BOX.', 'SIGNAL RIGHT AND PULL OUT. DRIVE EAST, AND STOP WITH THE WHOLE CAR IN THE '
    + 'PAINTED BOX.'] : ['SIGNAL RIGHT, THEN PULL OUT WHEN IT IS SAFE.',
    'WHEN IT IS SAFE, SIGNAL RIGHT AND PULL OUT.'], fromStep: 0, toStep: 1, untilS: 7 },
  { say: FIX.tcmissions2 ? ['GOOD. NOW TURN RIGHT AND HEAD EAST. THE PAINTED BOX IS AHEAD.',
    'NICE. TURN RIGHT, THEN EAST TO THE PAINTED BOX AHEAD.']
    : 'GOOD. KEEP STRAIGHT AND DRIVE EAST. THE PAINTED BOX IS AHEAD.', fromStep: 0, toStep: 1 },
];
// (?tcexaminer) mission 2: the start, each roundabout of the ring (all four, clockwise from the
// top), the way between, and the lap line (the ring's first point, 129 m from the start)
const RING_ROUNDS: [number, number][] = [[0, -165], [200, 0], [0, 165], [-200, 0]];
const LAP_LINE: [number, number] = [-200, -120];
// (said at each of the four roundabouts)
const ROUND_SAY = ['ROUNDABOUT AHEAD. SLOW DOWN AND GIVE WAY TO THE RIGHT. KEEP LEFT.',
  'HERE IS A ROUNDABOUT. SLOW DOWN, KEEP LEFT, AND GIVE WAY TO THE RIGHT.',
  'SLOW DOWN FOR THE ROUNDABOUT. KEEP LEFT. GIVE WAY TO THE RIGHT.'];
const EXIT_SAY = ['INDICATE LEFT BEFORE YOUR EXIT: TAP THE LEFT ARROW (OR Q). THEN KEEP ON THE '
  + 'RING ROAD.', 'SIGNAL LEFT TO COME OFF: TAP THE LEFT ARROW (OR Q). THEN STAY ON THE RING ROAD.',
'BEFORE YOUR EXIT, SIGNAL LEFT: TAP THE LEFT ARROW (OR Q). THEN CARRY ON ROUND THE RING ROAD.'];
const LAP_LINES: ExaminerLine[] = [
  nightLine(NIGHT_SAY),
  { say: FIX.advlessons2 ? ['DRIVE ROUND THE RING ROAD ONCE, KEEPING LEFT. THE LAP ENDS WHEN YOU '
    + 'CROSS THE START LINE.', 'ONCE ROUND THE RING ROAD, KEEPING LEFT. CROSS THE START LINE AND '
    + 'THE LAP IS DONE.']
    : ['DRIVE ROUND THE RING ROAD ONCE. KEEP LEFT. GIVE WAY AT ROUNDABOUTS.',
      'ONCE ROUND THE RING ROAD. KEEP LEFT, AND GIVE WAY AT ROUNDABOUTS.'],
  fromStep: 0, toStep: 1, untilS: 7 },
  ...RING_ROUNDS.map(([x, y]): ExaminerLine => ({ say: EXIT_SAY, fromStep: 0, toStep: 1,
    at: [x, y], leadM: 22, leadS: 0 })),
  ...RING_ROUNDS.map(([x, y]): ExaminerLine => ({ say: ROUND_SAY, fromStep: 0, toStep: 1,
    at: [x, y], leadM: 55, leadS: 0 })),
  { say: ['NEARLY ROUND. CROSS THE START LINE TO FINISH THE LAP.',
    'ALMOST THERE. CROSS THE START LINE AND YOU ARE DONE.'], fromStep: 0, toStep: 1,
  at: LAP_LINE, leadM: 70, leadS: 0 },
  { say: ['GOOD. KEEP LEFT, KEEP TO 30 MPH AND STAY ON THE ROAD.',
    'LOVELY. STAY LEFT, STAY ON THE ROAD, NO MORE THAN 30 MPH.'], fromStep: 0, toStep: 1 },
];

const MISSIONS_1234: Mission[] = [
  {
    id: 'tc1', levelId: 'testcentre', title: 'PULL AWAY AND STOP',
    blurb: FIX.tcmissions2 ? 'Pull out of the bay, drive on, stop in the box'
      : 'Pull away, drive 60 m, stop in the box', car: SCHOOL_CAR,
    start: FIX.tcmissions2 ? BAY_START : { x: START_X_M, y: FORECOURT_Y_M, heading: 0 },
    goal: { kind: 'stop', box: STOP_BOX, minShare: STOP_SHARE, stillS: 1, maxKmh: 1 },
    rules: { contact: true, cones: true, reset: true },
    hints: [{ rules: 'tc1brake', toGoalM: 24 }],
    ...(FIX.tcexaminer ? { examiner: PULL_AWAY_LINES, watch: NO_WATCH, teacher: true } : {}),
    next: 'tc2', paint: markedBoxPaint(STOP_BOX, true),
  },
  {
    id: 'tc2', levelId: 'testcentre', title: 'A LAP WITHOUT TOUCHING ANYTHING',
    blurb: 'One clean lap of the ring, keep to 30', car: SCHOOL_CAR,
    start: RING_START, goal: { kind: 'lap' },
    rules: { contact: true, cones: true, reset: true,
      speed: { adviseKmh: LIMIT_KMH, failKmh: FAIL_KMH, graceS: 1 },
      road: { surfaces: ['tarmac'], graceS: 1 } },
    next: 'tc3', hints: [], paint: [],
    ...(FIX.tcexaminer ? { examiner: LAP_LINES, watch: NO_WATCH, teacher: true } : {}),
  },
  PARKING,
  CONED_COURSE,
];

/** The Test Centre's missions, in order (the new order with ?tcmissions2). */
export const TEST_CENTRE_MISSIONS: Mission[] = FIX.tcmissions2 ? [MISSIONS_1234[0],
  { ...MISSIONS_1234[1], next: 'tc6' }, SLALOM, { ...PARKING, next: 'tc5' }, THE_TEST]
  : MISSIONS_1234;

/** @returns a mission's number in its list (its place, 1 to 5) */
export const missionNumber = (missionId: string): number =>
  TEST_CENTRE_MISSIONS.findIndex((one) => one.id === missionId) + 1;

/**
 * The paint of every mission of a level.
 * @param levelId the level
 * @returns the paint
 */
export function missionPaintOf(levelId: string): Paint[] {
  const lessons = FIX.advlicence ? ADV_MISSIONS : [];
  return [...TEST_CENTRE_MISSIONS, ...lessons].filter((one) => one.levelId === levelId)
    .flatMap((one) => one.paint);
}

// the cars that stand beside a mission's bay, when the level left that bay's side empty
const NEIGHBOUR_CARS = ['yawris-xp90', 'pugoat-106'];

/**
 * Keeps each mission's bay free (no car in it, no learner car takes it) and a car in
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
