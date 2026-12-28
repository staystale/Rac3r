// missions/advancedata.ts - THE ADVANCED LICENCE'S FOUR LESSONS AS DATA (?advlicence): each is a
// mission of the Test Centre's engine (missions/types.ts, goal 'lesson', read by missions/
// advanced.ts). The car is the lesson's own, lent: nothing it does is kept. The conditions
// (the hour, the weather) are launch options, ADV_LAUNCH.
import { ADV_IDS, PLACE } from './advanced.ts';
import type { LessonId } from './advanced.ts';
import { FIX } from '../core/fixes.ts';
import { BOX_LAY, NIGHT_BOX, PATH_LAY, RING_LAY, SKID_LAY } from './lessonlay.ts';
import { LANE_LAY, NIGHT2_BOX, NIGHT2_START_Y, RING_LIMIT_M } from './lessonlay2.ts';
import { LESSON_BRIEFS } from './lessonbrief.ts';
import type { Mission } from './types.ts';
import type { Paint } from '../world/types.ts';
import type { WeatherMode } from '../world/weather.ts';
import type { CarLevels } from '../carlevels.ts';

/** What the checklist shows of a lesson: its name and the one line of what to do. */
export interface AdvancedLesson { id: LessonId; title: string; todo: string }

/** The four lessons, in the checklist's order (they may be done in any order). */
export const ADV_LESSONS: AdvancedLesson[] = [
  { id: 'adv1', title: 'SKID CONTROL', todo: 'CATCH A SLIDE, THEN A WET STOP' },
  { id: 'adv2', title: 'HANDBRAKE TURNS', todo: 'SPIN HALF ROUND, THEN AWAY' },
  { id: 'adv3', title: 'DRIFT CONTROL', todo: 'HOLD A SLIDE ROUND THE CONES' },
  { id: 'adv4', title: 'A NIGHT AND WET DRIVE', todo: 'LIGHTS ON, STOP IN YOUR LIGHTS' },
];

/** What a lesson's lent car is built with (?advlessons2): its levels and tyre. */
export interface LentBuild { levels: Partial<CarLevels>; tyre?: string }

// ?advlessons2: the lent cars are quite upgraded and noticeably quick, easy to slide and to hold
// (owner 12-26). Levels go in through the launch's own `levels` and the tyre through its `tyre`;
// the lent car is never saved. The DRIFT tyre (a lent car skips the rim rule: cars.ts applyTyre)
// lets go gently and holds a slide; the engine, suspension and drivetrain levels give the power,
// the lock and the catch. adv4: levels only.
export const LENT_BUILD: Record<LessonId, LentBuild> = {
  adv1: { levels: { engine: 10, body: 5, suspension: 6, drivetrain: 6, quality: 8 },
    tyre: 'drift' },
  adv2: { levels: { engine: 10, body: 5, suspension: 6, drivetrain: 6, quality: 8 },
    tyre: 'drift' },
  adv3: { levels: { engine: 8, body: 5, suspension: 7, drivetrain: 7, quality: 8 }, tyre: 'drift' },
  adv4: { levels: { engine: 7, body: 4, suspension: 5, drivetrain: 5, quality: 8 } },
};

/** The launch options of each lesson: the hour, and the weather (the pan is wet either way). */
export const ADV_LAUNCH: Record<LessonId, { time: number; weather: { mode: WeatherMode;
  season: number } }> = {
  adv1: { time: 12, weather: { mode: 'dry', season: 1 } },
  adv2: { time: 12, weather: { mode: 'dry', season: 1 } },
  adv3: { time: 12, weather: { mode: 'dry', season: 1 } },
  adv4: { time: 23, weather: { mode: 'rain', season: 1 } },
};

// the wet stop's line, across its lane (the signal is crossing it)
const STOP_LINE: Paint = { kind: 'line', x: PLACE.stop.x - 6, y: PLACE.stop.lineY, lw: 0.5,
  tone: 0.95, pts: [[PLACE.stop.x - 6, PLACE.stop.lineY], [PLACE.stop.x + 6, PLACE.stop.lineY]] };

/** The lesson's mission row. */
const lessonOf = (lessonId: LessonId, car: string, start: Mission['start'],
  paint: Paint[]): Mission => {
  const info = ADV_LESSONS.find((one) => one.id === lessonId)!;
  return { id: lessonId, levelId: 'testcentre', title: info.title, blurb: info.todo, car, start,
    goal: { kind: 'lesson', lesson: lessonId }, advanced: true,
    rules: { contact: true, reset: true }, hints: [], paint };
};

// ?advlessons2: the white line the skid lesson brakes after, the line the handbrake is pulled at,
// and the night lap's stop box (the paint is the level's, laid while the switch is on)
// (?lessonpath: as wide as the path and its cones, 3.5 m each side of the middle and a metre more)
const LINE_HALF_M = FIX.lessonpath ? PATH_LAY.roadM + 1 : 6;
const WHITE_LINE: Paint = { kind: 'line', x: SKID_LAY.x - LINE_HALF_M, y: SKID_LAY.lineY, lw: 0.5,
  tone: 0.95, pts: [[SKID_LAY.x - LINE_HALF_M, SKID_LAY.lineY],
    [SKID_LAY.x + LINE_HALF_M, SKID_LAY.lineY]] };
const PULL_LINE: Paint = { kind: 'line', x: BOX_LAY.pullX, y: BOX_LAY.y - BOX_LAY.halfM, lw: 0.35,
  tone: 0.9, pts: [[BOX_LAY.pullX, BOX_LAY.y - BOX_LAY.halfM + 0.5],
    [BOX_LAY.pullX, BOX_LAY.y + BOX_LAY.halfM - 0.5]] };
// (?lessonpath) the zone to pull in, the one mark: a box across the gate's width, as bright as the
// skid lesson's white line (the long pull line is not drawn then)
const PULL_ZONE: Paint = { kind: 'box', x: BOX_LAY.pullX, y: BOX_LAY.y, w: 2 * BOX_LAY.zoneM,
  h: 2 * BOX_LAY.gateHalfM, lw: 0.35, tone: 0.95 };
// (the lap's stop box: ?clearlessons has it on the spine, where the lap now ends)
const BOX4 = FIX.clearlessons ? NIGHT2_BOX : NIGHT_BOX;
const NIGHT_PAINT: Paint[] = [{ kind: 'box', x: BOX4.x, y: BOX4.y, w: BOX4.wid,
  h: BOX4.len, lw: 0.25, tone: 0.95 },
{ kind: 'line', x: BOX4.x - BOX4.wid / 2, y: BOX4.y + BOX4.len / 2, lw: 0.5,
  tone: 0.95, pts: [[BOX4.x - BOX4.wid / 2 - 0.4, BOX4.y + BOX4.len / 2],
    [BOX4.x + BOX4.wid / 2 + 0.4, BOX4.y + BOX4.len / 2]] }];
// (?clearlessons: lesson 3's limit, a painted ring that ends the lesson when the car leaves it)
const RING_PAINT: Paint[] = [{ kind: 'ring', x: RING_LAY.x, y: RING_LAY.y, r: RING_LIMIT_M, lw: 0.5,
  tone: 0.95 }];

/** The rebuilt lessons (?advlessons2) as missions: each with its brief, the prompt as data. */
const ADV_MISSIONS_TWO: Mission[] = [
  { ...lessonOf('adv1', 'truenoh-ae86', { x: SKID_LAY.x, y: SKID_LAY.startY,
    heading: Math.PI / 2 }, [WHITE_LINE]), brief: LESSON_BRIEFS.adv1 },
  { ...lessonOf('adv2', 'truenoh-ae86', FIX.clearlessons
    ? { x: LANE_LAY.x, y: LANE_LAY.startY, heading: Math.PI / 2 }
    : { x: BOX_LAY.startX, y: BOX_LAY.y, heading: 0 },
  FIX.clearlessons ? [] : FIX.lessonpath ? [PULL_ZONE] : [PULL_LINE]), brief: LESSON_BRIEFS.adv2 },
  // (?clearlessons: on the left of the island, facing up the screen, the way the arrows go)
  { ...lessonOf('adv3', 'drift-s13', FIX.clearlessons
    ? { x: RING_LAY.x - RING_LAY.R, y: RING_LAY.y, heading: -Math.PI / 2 }
    : { x: RING_LAY.x + RING_LAY.R, y: RING_LAY.y, heading: Math.PI / 2 },
  FIX.clearlessons ? RING_PAINT : []), brief: LESSON_BRIEFS.adv3 },
  { ...lessonOf('adv4', 'wrz-awd', { x: 2, y: FIX.clearlessons ? NIGHT2_START_Y : 22,
    heading: Math.PI / 2 }, NIGHT_PAINT),
    brief: LESSON_BRIEFS.adv4 },
];

/** The four lessons as missions. */
const ADV_MISSIONS_ONE: Mission[] = [
  lessonOf('adv1', 'truenoh-ae86', { x: PLACE.stop.x, y: PLACE.stop.startY, heading: Math.PI / 2 },
    [STOP_LINE]),
  lessonOf('adv2', 'truenoh-ae86', { x: 30, y: 112, heading: 0 }, []),
  lessonOf('adv3', 'drift-s13', { x: PLACE.drift.x + PLACE.drift.R, y: PLACE.drift.y,
    heading: Math.PI / 2 }, []),
  lessonOf('adv4', 'kiya-pickanto', { x: 2, y: 24, heading: Math.PI / 2 }, []),
];

/** The four lessons as missions (the rebuilt ones with ?advlessons2). */
export const ADV_MISSIONS: Mission[] = FIX.advlessons2 ? ADV_MISSIONS_TWO : ADV_MISSIONS_ONE;

/** @returns the lesson of a mission id, or null */
export const advancedOf = (missionId: string): AdvancedLesson | null =>
  ADV_LESSONS.find((one) => one.id === missionId) ?? null;

/** @returns the ids of the lessons (the marks in save.done) */
export const ADV_MARKS: readonly string[] = ADV_IDS;
