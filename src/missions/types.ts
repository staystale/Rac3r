// missions/types.ts - A MISSION IS DATA (?tcmissions, docs/specs/test-centre.md section 3):
// where the car starts, what the goal is, which rules fail it and what the walkthrough says.
// The engine (missions/engine.ts) reads nothing else: a new mission is a new row in a data file.
import type { Paint } from '../world/types.ts';

/** A painted goal box: its middle, the way it points, its length along that way, its width, m. */
export interface MissionBox { x: number; y: number; heading: number; len: number; wid: number }

/** What ends a mission well. */
export type MissionGoal =
  // stop with at least minShare of the car in the box, under maxKmh for stillS seconds
  | { kind: 'stop'; box: MissionBox; minShare: number; stillS: number; maxKmh: number }
  // one lap of the level's subtrack (the lap counter and checkpoints the game already has)
  | { kind: 'lap' };

/** What fails a mission: every field is optional, an absent one is not checked. */
export interface MissionRules {
  contact?: boolean;   // any hit on the car (damage.ts dmgHits)
  cones?: boolean;   // any cone knocked (cones.ts knocked)
  reset?: boolean;   // the RESET button
  timeS?: number;   // seconds of play (the walkthrough pauses the clock)
  // over `kmh` for more than graceS seconds in all
  speed?: { kmh: number; graceS: number };
  // a wheel on a surface not in `surfaces` for more than graceS seconds in a row
  road?: { surfaces: string[]; graceS: number };
}

/** A walkthrough card opened once when the car comes within `toGoalM` of the goal. */
export interface MissionHint { rules: string; toGoalM: number }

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
  next?: string;   // the mission the sheet offers after a pass
  paint: Paint[];   // what the world shows of the goal (added to the level's paint)
}

/** Why a mission ended. */
export type MissionWhy = 'done' | 'contact' | 'cones' | 'reset' | 'time' | 'overrun' | 'speed'
  | 'road';

/** One line of the end sheet. */
export interface SheetLine { label: string; value: string; ok: boolean }

/** The end sheet's content (menu/missionsheet.ts draws it on the results screen's panel). */
export interface MissionSheet {
  id: string; title: string; pass: boolean; why: MissionWhy; headline: string;
  lines: SheetLine[]; timeS: number; next: string | null;
}
