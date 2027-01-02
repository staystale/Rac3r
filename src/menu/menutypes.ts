// menu/menutypes.ts: the shapes the menu screens share - what the session hands the pause and
// results screens, a race's results, and the setup screen's choices.
import type { Car } from '../vehicle.ts';
import type { RunPay } from '../story/highwayrun.ts';
import type { AiTune } from '../ai/tune.ts';
import type { PlayedJingle } from './resultspulse.ts';
import type { Settlement } from '../story/runcosts.ts';

/** One row of the pause menu's HUD list (game/menuflow.ts hudActions). */
export interface HudItem { id: string; label: string; on: boolean; locked: boolean; value?: string }

/** The session's actions for the pause menu (game/menuflow.ts openPause). */
export interface PauseActions {
  resume: () => void; restart: () => void; guide: () => void; exit: () => void;
  close: () => void;   // the pause ends, the session is not left (the Story ways out leave it)
  // a Story track day: leaving shows its costs first (true: it did, nothing more to do)
  leaveRun?: (dest: 'home' | 'menu') => boolean;
  rules: (() => void) | null;   // this event's walkthrough, when it has one
  tests?: boolean;   // the TESTING list (test mode only)
  hud?: { items: () => HudItem[]; set: (pieceId: string, shown: boolean) => void };
}

/** A Story run's costs for the results (?storycosts): the settlement now, and ACCEPT. */
export interface StoryCosts {
  name: string; settlement: () => Settlement; accept: () => void;
  eventId?: string;   // a championship round: ACCEPT goes back to that series' card
  // ?midrace: a race left by the pause menu (RACE LEFT), and where ACCEPT goes on to
  isLeft?: boolean; dest?: 'home' | 'menu';
}

/** The session's actions for the results screens (game/menuflow.ts stepResults). */
export interface ResultsActions {
  name: string;   // the level's name
  restart: () => void; tracks: () => void; menu: () => void;
  /** The table opening calls it; it starts the place jingle (once) and returns it */
  tableShown?: () => PlayedJingle | null;
  /** A Story highway run's pay (?storymoney): set when the run was finished and paid */
  story?: { name: string; pay: RunPay };
  /** ?storycosts: a Story run's costs, settled on ACCEPT (instead of story) */
  costs?: StoryCosts;
  /** ?storycosts: the run ended in a bust: no RETRY, Story and Test alike */
  noRestart?: boolean;
}

/** One finisher's row (raceflow.ts endRace; the highway's its own fields). */
export interface ResultRow {
  car: Car & { spec: Car['spec'] & { name?: string }; driverName?: string; behaviour?: string };
  player: boolean; num: number; paint?: string;
  pos: number;
  time?: number; penalty: number; total: number;   // s; the penalty added; with it
  est: boolean; dnf: boolean;   // an estimate (not home); did not finish
  best: number | null; laps?: number; jokers?: number;
  bill: number;   // the damage bill, £
  gap?: number;   // s behind the winner
  dist?: number; gapM?: number;   // the highway: m driven; m behind the leader
  done?: number | null;   // the highway: its time over the finish line
}

/** A finished race, as the results read it (raceflow.ts). */
export interface ResultsFlow {
  results: ResultRow[];
  t: number; endT: number | null;   // the race clock; when it ended
  laps: number;
  highway?: boolean; stage?: unknown;   // the kind of event
  // the highway: its finish, and how the race ended (finish / time / away)
  finish?: { m?: number; t?: number } | null; endWhy?: string;
}

/** The setup screen's widgets that paintSetupOpponents repaints. */
export interface SetupUi {
  bSolo?: HTMLButtonElement; bAI?: HTMLButtonElement;
  nRow?: HTMLElement; nLbl?: HTMLElement;   // the AI count ticker
  dHead?: HTMLElement;   // ?rankslider: the DIFFICULTY heading
  dRow?: HTMLElement; dBtns?: HTMLButtonElement[]; dName?: HTMLElement;
  aRow?: HTMLElement; bCls?: HTMLButtonElement; bSame?: HTMLButtonElement;
  tRow?: HTMLElement; tLine?: HTMLElement;   // AI DRIVERS > and its line
  rRow?: HTMLElement;   // ?rankslider: the RIVALS slider
  rPaint?: () => void;   // ?rankslider: writes the field in words
  lRow?: HTMLElement;   // ?testlimits: the CLASS row and the limits
  lPaint?: () => void;   // ?testlimits: repaints them
  bhPaint?: () => void;   // ?behaviour: shows the RACER BEHAVIOUR row with VS AI
}

/** The setup screen's choices (menu/setup.ts showSetup). */
export interface SetupState {
  road: string | null;   // the endless highway's road type
  scenery?: string | null;   // its scenery (?hwpick=1: highway/presets.ts HW_SCENERY)
  traffic: number; litter: number;   // endless: traffic and roadside litter density
  behaviourLevel?: number;   // ?behaviour: the style's strength, 1..3
  behaviour?: string;   // ?behaviour: the RACER BEHAVIOUR picked ('': today's rivals)
  mix?: string; driving?: string;   // ?hwtraffic: the traffic's mix and driving presets picked
  learners?: number;   // the Test Centre's learner traffic, 0..1 
  opponents: number;   // VS AI opponents (0 = solo)
  aiN: number;   // how many opponents VS AI picks
  diff: number;   // AI difficulty (an index into DIFF)
  aiCars: string;   // AI cars: 'class' or 'same'
  rxRace: boolean;   // the RX race (joker level) rather than practice
  laps: number;
  finish?: string;   // the endless highway's finish code (highway/finish.ts)
  ui: SetupUi;
  paint: () => void;   // repaints the setup rows
  weather?: { mode: string; season: number };
  time?: number | null;   // the hour the event starts at (null: live; the clock on)
  aiTune?: AiTune | null;   // the AI DRIVERS dials (null: the difficulty's preset)
  rank?: number | null;   // ?rankslider: the mix's stop, 0..10 (null: CUSTOM dials)
  poolClass?: number | null;   // ?testlimits: the rivals' class (CAR_CLASSES index), null: yours
  limits?: number[] | null;   // ?testlimits: ENGINE, BODY, SUSPENSION, DRIVETRAIN tops, null: stock
  ghost?: boolean;   // the GHOST switch as picked (unset: on solo, off VS AI)
  pits?: boolean;   // ?pitstops: the PIT STOPS switch as picked (unset: by the rules)
}
