// missions/types.ts - A MISSION IS DATA (docs/specs/test-centre.md section 3):
// where the car starts, what the goal is, which rules fail it and what the walkthrough says.
// The engine (missions/engine.ts) reads nothing else: a new mission is a new row in a data file.
import type { Paint } from '../world/types.ts';
import type { Wordings } from './wording.ts';

/** A painted goal box: its middle, the way it points, its length along that way, its width, m. */
export interface MissionBox { x: number; y: number; heading: number; len: number; wid: number }

/** What ends a mission well. */
export type MissionGoal =
  // stop with at least minShare of the car in the box, under maxKmh for stillS seconds
  | { kind: 'stop'; box: MissionBox; minShare: number; stillS: number; maxKmh: number }
  // one lap of the level's subtrack (the lap counter and checkpoints the game already has)
  // (?ardstest: targetS, the time the lap must beat, s; the lap's own time is judged at the line)
  | { kind: 'lap'; targetS?: number }
  // steps done in order: gates driven through, bays parked in, a box reached
  | { kind: 'steps'; steps: MissionStep[] }
  // ?advlicence: one of the advanced licence's four lessons, judged by missions/advanced.ts
  | { kind: 'lesson'; lesson: string };

/** What every step has: the name its line on the end sheet carries. */
export interface MissionStepBase { label: string }

/** One step of a 'steps' goal. */
export type MissionStep = MissionStepBase & (
  // park: tolM is the paint's slack (the box is judged tolM m bigger all round, a neighbour tolM m
  // smaller); the share of the car in the box, its heading within maxAngleDeg of the box's
  // (either end when fold), still under maxKmh for stillS; backIn: the car must have reversed
  // into it; keepOut: neighbouring bays: the car with over crossShare of it in one fails (a
  // lighter touch of the line is an advisory). Leniency, all optional: a park within the limits
  // but crookeder than adviseDeg or looser than adviseShare is an advisory; standing still for
  // botchStillS with the car part-way in (15 to 50 %) or over botchDeg crooked is a botched park
  | { kind: 'park'; box: MissionBox; minShare: number; maxAngleDeg: number; stillS: number;
    maxKmh: number; tolM: number; fold?: boolean; backIn?: boolean; keepOut?: MissionBox[];
    crossShare?: number; adviseDeg?: number; adviseShare?: number; botchStillS?: number;
    botchDeg?: number;
    // ?tcexaminer: after the park is accepted the car HOLDS holdS s ("stay there a moment"), then
    // moves off ("move off when you're ready"): thenM m on, rolling back more than rollM m is a
    // minor fault; only then is the step done
    holdS?: number; thenM?: number; rollM?: number }
  // reach: the car mostly in the box, under maxKmh (for stillS s, when given)
  | { kind: 'reach'; box: MissionBox; minShare: number; maxKmh: number; stillS?: number }
  // weave: a cone of a slalom, the line through x, y (the cone) square to heading: the car's
  // middle must cross it within spanM of the cone and on the other side of it than the last
  // cone (the first cone either side); a cone left out or a side repeated fails
  | { kind: 'weave'; x: number; y: number; heading: number; spanM: number; catchM: number }
  // hill: stop with the car mostly in the box (a hill start's), still for stillS, then pull away
  // and drive on thenM m: rolling back more than rollM m while pulling away is a minor fault
  | { kind: 'hill'; box: MissionBox; minShare: number; stillS: number; maxKmh: number;
    thenM: number; rollM: number;
    // ?tcexaminer: the car HOLDS this many s before it is asked to move off
    holdS?: number }
  // gate: the car's middle crosses the line through x, y (square to heading) between its posts,
  // wid m apart, going the way heading points; the line is watched catchM m past each post.
  // soft: a checkpoint of a route (crossing it out of order, or wide of it, is no miss: the
  // route simply waits)
  | { kind: 'gate'; x: number; y: number; heading: number; wid: number; catchM: number;
    soft?: boolean });

/** What fails a mission: every field is optional, an absent one is not checked. */
export interface MissionRules {
  // a HIT on the car (damage.ts dmgHits: a speed change of 1.5 m/s or more) fails; a lighter
  // touch is an advisory
  contact?: boolean;
  // a cone toppled or shoved over 1 m off its spot fails; a brush that leaves it is an advisory
  cones?: boolean;
  // ?ardstest: the test's cones either side of the line, more of them knocked in one lap than
  // the difficulty allows fails (missions/ardscones.ts)
  courseCones?: boolean;
  reset?: boolean;   // the RESET button
  // ?ardstest: a track-limits cut (game/order.ts CUT_MIN, the race rule) fails the lap
  cuts?: boolean;
  // over failKmh for more than graceS seconds in all fails; over adviseKmh (the limit) for a
  // while is an advisory
  speed?: { adviseKmh: number; failKmh: number; graceS: number };
  // a wheel on a surface not in `surfaces` for more than graceS seconds in a row fails; a
  // shorter spell is an advisory (from adviseS, default 0.1 s)
  // (allWheels: only with every wheel off the track; the surfaces are then a circuit's own)
  road?: { surfaces: string[]; graceS: number; adviseS?: number; allWheels?: boolean };
  // a TEST's minor faults: every advisory is one minor and this many of them fail it; the speed
  // and road rules then count each spell as one minor, not the total
  minors?: number;
  // ?tcexaminer: KEEPING LEFT, read from the road graph's keep-left side (missions/keepleft.ts):
  // the car's middle over the centre line for more than minorS seconds in a row is one minor
  // fault; the whole car on the wrong side for more than failS, or the wrong way along a one-way
  // road or round a roundabout for more than wrongWayS, fails
  keepLeft?: { minorS: number; failS: number; wrongWayS: number };
}

/**
 * One line the examiner says (?tcexaminer; missions/examiner.ts): shown while the step in hand is
 * from fromStep up to (not including) toStep, within leadM of `at` (or as far as 5 s of driving
 * at the car's speed, when that is more), and, when untilS is given, for that many seconds of the
 * run only.
 */
export interface ExaminerLine {
  // (one wording, or several: missions/wording.ts picks)
  say: Wordings; fromStep: number; toStep: number; at?: [number, number]; leadM?: number;
  untilS?: number;
  // seconds of driving that also count as the lead (default 5; 0: the metres only, so a line
  // does not show before an earlier junction of the same side is behind the car)
  leadS?: number;
  // ?tcexaminer: shown only in this phase of a hill or park step (0 waiting for the stop, 2 the
  // hold after it, 1 moving off), and, in phase 1, only until the car has moved movedM m
  phase?: number; movedM?: number;
  // ?tcexaminer: shown only for the first forS seconds after the step came in hand (a cue that
  // the last step counted: "WELL PARKED")
  forS?: number;
  // ?tcexaminer: shown only while it is dark and the car's lights are off ("put your lights on")
  needsLights?: boolean;
}

/**
 * A manoeuvre the examiner wants signalled (?tcexaminer; missions/signals.ts). It belongs to the
 * step whose gate (or box) ends it. 'near': judged when the car first comes within the zone of
 * `at` (a turn, a roundabout exit, pulling up) or, if it cut the corner, when the step is
 * done; 'hill' and 'step': MOVING OFF, judged when the car has moved off from where it stood
 * (the hill box's stop, or where the earlier step ended).
 */
export interface SignalSpot {
  id: string; step: number; at: [number, number]; side: number;
  how: 'near' | 'hill' | 'step'; what: string;
}

/**
 * The examiner's idea of the way (?tcexaminer): for each step, the line of the road the car
 * should be on while that step is in hand (from the last step's place to this one's). A car
 * further than offM from it for offS seconds has taken a wrong turn: the examiner says so (`lost`)
 * until it is back near the way.
 */
export interface ExaminerRoute {
  legs: [number, number][][]; offM: number; offS: number; lost: Wordings;
  spots: SignalSpot[];
}


/** A walkthrough card opened once when the car comes within `toGoalM` of the goal. */
export interface MissionHint { rules: string; toGoalM: number; step?: number }

/** One mission. */
export interface Mission {
  id: string;   // 'tc1' ..: also the walkthrough's rules key (guide.ts RULES, carsim.rulesSeen)
  levelId: string;
  title: string;   // the list's and the sheet's name
  blurb: string;   // the list's one line
  car: string;   // the school car (a roster id)
  start: { x: number; y: number; heading: number };
  goal: MissionGoal;
  rules: MissionRules;
  hints: MissionHint[];
  // what the examiner says on the way (?tcexaminer), in the order of the route
  examiner?: ExaminerLine[];
  // the way and the signals the examiner watches (?tcexaminer)
  watch?: ExaminerRoute;
  // ?tcexaminer: the words are a TEACHER's (lessons 1 to 4: they guide and judge nothing new), not
  // the EXAMINER's (the test)
  teacher?: boolean;
  // ?ardstest: a LENT car on a circuit (a test drive: nothing kept, no damage billed); the car
  // starts where the level's grid puts it, `start` is not used
  lent?: boolean;
  // ?advlicence: a lesson of the advanced licence (the instructor's box and voice; nothing kept)
  advanced?: boolean;
  // ?advlessons2: the prompt as data: what the lesson wants, a line a step, the last the way the
  // car should end up (a reset or restart shows it again)
  brief?: string[];
  next?: string;   // the mission the sheet offers after a pass
  paint: Paint[];   // what the world shows of the goal (added to the level's paint)
}

/** Why a mission ended. */
export type MissionWhy = 'done' | 'contact' | 'cones' | 'reset' | 'overrun' | 'speed'
  | 'road' | 'lines' | 'gate' | 'botched' | 'weave' | 'minors' | 'wrongside' | 'cut' | 'slow'
  | 'lesson' | 'rolled';

/** One line of the end sheet. */
export interface SheetLine { label: string; value: string; ok: boolean; advisory?: boolean }

/** The end sheet's content (menu/missionsheet.ts draws it on the results screen's panel). */
export interface MissionSheet {
  id: string; title: string; pass: boolean; why: MissionWhy; headline: string;
  lines: SheetLine[]; timeS: number; next: string | null;
  licence?: boolean;   // the driving licence was earned by this pass (?story)
  ardsLicence?: boolean;   // the ARDS licence was earned by this pass (?ardstest)
  advancedLicence?: boolean;   // the advanced licence was earned by this pass (?advlicence)
  targetS?: number;   // a timed lap: the time to beat, s
  // ?licflow: a miss's one reason and one tip, in plain words
  reason?: string; tip?: string;
}
