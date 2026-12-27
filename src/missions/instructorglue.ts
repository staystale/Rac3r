// missions/instructorglue.ts - THE INSTRUCTOR IN THE GAME (?instructor=1): reads the car and the
// field each so often, hands the cue logic (missions/instructor.ts) a sample, and gives the engine
// the line for the examiner's box (title INSTRUCTOR). It also tells the voice what every mission's
// box shows (missions/instructorvoice.ts). Watches only: nothing here writes to the car.
import { game, shared } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { onPitLane } from '../world/pitlane.ts';
import type { PitLevel } from '../world/pitlane.ts';
import { FIX } from '../core/fixes.ts';
import { sfxRandom } from '../audiosfx.ts';
import { readingMs } from '../guideexaminer.ts';
import { LESSON_GAP_S, createInstructor } from './instructor.ts';
import type { CueSample, NearCar } from './instructor.ts';
import type { CueIdea } from './instructorlines.ts';
import { isOffGround, makePlanReader, slipDegOf } from './instructorplan.ts';
import type { PlanReader } from './instructorplan.ts';
import { voiceLine } from './instructorvoice.ts';
import { EXAMINER_FAILS, TEACHER_FAILS } from './failsay.ts';
import { newWordMemory, pickWording } from './wording.ts';
import type { Mission, MissionWhy } from './types.ts';

// s between the samples handed to the cue logic (the logic itself ticks at 10 Hz)
const SAMPLE_S = 0.1;
// m: cars further than this are not looked at
const NEAR_M = 30;
// wheels on loose ground before the car counts as off the road
const OFF_WHEELS = 2;
// m: how far past the edge an off-road car is taken to be (the logic only asks if it is off)
const OFF_ASSUMED_M = 1;
// a clean lap this share over the time to beat, or less, was nearly the one
const NEAR_TIME_SHARE = 1.03;
// ms in a second
const MS_PER_S = 1000;

const instructor = createInstructor(sfxRandom, (text) => readingMs(text) / MS_PER_S);
let reader: PlanReader | null = null;
let readerKey = '';
let sinceS = 0;
// what the teacher and the examiner said of a failed run (a retry that fails hears another)
const failMemory = newWordMemory();

/** @returns the cars near the player, in the player's frame */
function nearCars(): NearCar[] {
  const player = game.car, cosH = Math.cos(player.heading), sinH = Math.sin(player.heading);
  const out: NearCar[] = [];
  game.ai.forEach((entry, slot) => {
    const deltaX = entry.car.x - player.x, deltaY = entry.car.y - player.y;
    if (Math.abs(deltaX) > NEAR_M || Math.abs(deltaY) > NEAR_M) return;
    out.push({ id: slot, alongM: deltaX * cosH + deltaY * sinH,
      lateralM: -deltaX * sinH + deltaY * cosH });
  });
  return out;
}

/** @returns whether the last clean lap was only just over the mission's time */
function isNearTime({ goal }: Mission): boolean {
  const targetS = goal.kind === 'lap' ? goal.targetS : undefined;
  return targetS !== undefined && (shared.lapState.lastTime ?? Infinity) <= targetS
    * NEAR_TIME_SHARE;
}

/** @returns ?praise: the clock of the lap in hand and the time to beat, else undefined */
function lapClockOf({ goal }: Mission): CueSample['lapClock'] {
  if (!FIX.praise || goal.kind !== 'lap' || goal.targetS === undefined) return undefined;
  return { lapS: shared.lapState.lapTime, targetS: goal.targetS };
}

/** @returns the sample of the car now (the plan read at its place) */
function sampleNow(mission: Mission, dt: number): CueSample | null {
  const car = game.car;
  if (!reader) return null;
  const speedMps = Math.hypot(car.vx, car.vy);
  const slip = slipDegOf(car.vx, car.vy, car.heading);
  const grounds = (car.wheelSurf ?? []) as { id?: string }[];
  const offWheels = grounds.filter((ground) => isOffGround(ground?.id)).length;
  const pedals = game.in, { lap, started } = shared.lapState;
  const isLapStarted = shared.openTrack ? lap >= 2 : started;
  return { dt, speedMps, throttle: pedals ? pedals.throttle : 0, brake: pedals ? pedals.brake : 0,
    wheelSpinMps: car.wheelSpin || 0, slipDeg: slip,
    offRoadM: offWheels >= OFF_WHEELS ? OFF_ASSUMED_M : 0, plan: reader.at(car.x, car.y),
    cars: nearCars(), isLapStarted, isPraising: FIX.praise,
    lapClock: isLapStarted ? lapClockOf(mission) : undefined,
    conesHit: game.coneTally?.hits ?? 0, isNearTime: isNearTime(mission),
    isLastCone: !!game.coneTally && game.coneTally.hits === game.coneTally.allowed,
    lapsTooSlow: shared.openTrack ? Math.max(0, lap - 2) : 0 };
}

/**
 * A run begins (startMission): the plan is read for the lent car.
 * @param mission the mission
 */
export function beginInstructor(mission: Mission): void {
  if (!mission.lent) return;
  const key = LEVEL.id + ':' + game.car.spec.id;
  if (key !== readerKey) {
    reader = makePlanReader(LEVEL, game.car.spec as never);
    readerKey = key;
  }
  const level = LEVEL as PitLevel;
  const isInPits = level.pits !== undefined && onPitLane(level, game.car.x, game.car.y);
  instructor.begin({ fromPits: isInPits });
  sinceS = 0;
}

// the instructor's line for each way a race licence lap fails
const LAP_FAILS: Partial<Record<MissionWhy, CueIdea>> = { contact: 'failContact', cut: 'failCut',
  slow: 'failSlow', cones: 'failCones', road: 'failRoad', reset: 'failReset',
  rolled: 'failRolled' };

/**
 * A driving lesson, the test or a race licence lap ended: a failed one is told at once, naming the
 * rule that was broken (an advanced lesson has its own, endLessonVoice).
 * @param mission the mission
 * @param why why it ended
 * @returns the words said, for the sheet's tip, or null
 */
export function sayFail(mission: Mission, why: MissionWhy): string | null {
  const nowS = performance.now() / MS_PER_S;
  if (mission.lent) {
    const idea = why === 'slow' && isNearTime(mission) ? 'nearSlow' : LAP_FAILS[why];
    if (!idea) return null;
    const text = instructor.wordsOf(idea);
    voiceLine('ards', text, nowS);
    return text;
  }
  const words = FIX.tcexaminer && (mission.teacher ? TEACHER_FAILS : EXAMINER_FAILS)[why];
  if (!words) return null;
  const text = pickWording(words, failMemory, sfxRandom);
  voiceLine(mission.teacher ? 'teacher' : 'examiner', text, nowS);
  return text;
}

/**
 * One sim step: feeds the cue logic and tells the voice what the box shows.
 * @param mission the running mission
 * @param dt the step, s
 * @param examinerSay what the teacher or the examiner's box says now (null for none)
 */
export function stepInstructor(mission: Mission, dt: number, examinerSay: string | null): void {
  const nowS = performance.now() / MS_PER_S;
  if (!mission.lent) {
    voiceLine(mission.teacher ? 'teacher' : 'examiner', examinerSay, nowS);
    return;
  }
  sinceS += dt;
  if (sinceS >= SAMPLE_S) {
    const sample = sampleNow(mission, sinceS);
    if (sample) instructor.step(sample);
    sinceS = 0;
  }
  voiceLine('ards', instructor.line(), nowS);
}

// (?lessonpath, lesson 1: the box is away over the line until the cluster is passed; the voice
// still speaks)
let isBoxAway = false;

/** @param isAway the instructor's box is not shown now (the voice still speaks) */
export const setBoxAway = (isAway: boolean): void => { isBoxAway = isAway; };

/** @returns what the instructor says now, or null */
export const instructorLine = (): string | null => (isBoxAway ? null : instructor.line());

/**
 * An advanced licence lesson begins (?advlicence): the tip of the last miss is said first, then
 * the rest of what is wanted.
 * @param ideas the cues to open with (the last miss's tip, the retry word)
 * @param isRebuilt the rebuilt lessons (?advlessons2): a shorter quiet gap between lines
 */
export function beginLessonVoice(ideas: CueIdea[], isRebuilt = false): void {
  instructor.begin({ fromPits: false, result: ideas[0] ?? null,
    ...(isRebuilt ? { gapS: LESSON_GAP_S } : {}) });
  for (const idea of ideas.slice(1)) instructor.cue(idea);
}

/**
 * One sim step of a lesson: its cues go to the instructor (an urgent one cuts in at once), the
 * clock moves on and the voice is told what the box shows.
 * @param cues what the lesson wants said
 * @param dt the step, s
 */
export function stepLessonVoice(cues: { idea: CueIdea; isUrgent: boolean }[], dt: number): void {
  for (const one of cues) instructor.cue(one.idea, one.isUrgent);
  instructor.advance(dt);
  voiceLine(FIX.advlessons2 ? 'lessons' : 'advanced', instructor.line(),
    performance.now() / MS_PER_S);
}

/**
 * The instructor's words for a lesson's result sheet, said aloud as it ends, in the words the sheet
 * shows a moment later.
 * @param idea the praise, or the tip after a miss
 * @param isSaid say it now (the first lessons' tip waits: their next try opens with it)
 * @returns the words
 */
export function endLessonVoice(idea: CueIdea, isSaid: boolean): string {
  const text = instructor.wordsOf(idea);
  if (isSaid) voiceLine(FIX.advlessons2 ? 'lessons' : 'advanced', text,
    performance.now() / MS_PER_S);
  return text;
}
