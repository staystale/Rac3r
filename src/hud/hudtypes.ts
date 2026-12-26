// hud/hudtypes.ts: the shapes the HUD shares - its state, the actions a tap returns, and the game
// as the HUD reads it (a narrow view of main.ts's game object).
import type { Car } from '../vehicle.ts';
import type { DamageCar } from '../damage.ts';
import type { RoadFrame } from '../ai/types.ts';

/** The HUD's own state (hud.ts newHudState). */
export interface HudState {
  hidden: Set<string>;   // pieces the player turned off (the pause menu's HUD list)
  shiftFlash: number; gearFlash: number; lastGear: number;
  aidFlash: { abs: number; tcs: number };
  helpLabel: string;   // '?' (replay the guide) or 'II' (pause) with the menus on
  tyreHud: boolean;   // the player's TYRE / DAMAGE choice
  carDiagram: boolean;   // the diagram is drawn this frame
  lapJokerRow: boolean;   // the lap panel has the joker's own third row this frame
  lowLever: boolean;   // the car has a low range - its lever shows (hud/lowlever.ts)
  mph: boolean; tempF: boolean;   // the units
  flagSeen: number; flagAt: number; flagTxt: string;   // the race flag banner
  flagFlow?: HudFlow | null;   // the race flow flagSeen counts the flags of
  drawLightsLater: (() => void) | null;   // the start lights / notices, drawn last
}

/** What a tap on the HUD asks for (null: it missed every control). */
export interface HudAction {
  consumed?: boolean;   // swallowed, nothing else to do
  toggleAbs?: boolean; toggleTcs?: boolean; toggleLights?: boolean;
  indicate?: number;   // -1 left, 1 right
  restart?: boolean; reset?: boolean; volumeCycle?: boolean; help?: boolean;
  lowRange?: 'hi' | 'lo';   // the low-range lever: the range asked for
}

/** The car as the HUD reads it: the car, its damage / tyre / engine systems, its lamps. */
export type HudCar = Car & DamageCar & {
  _hwf?: RoadFrame | null;   // where it is on the highway's road (traffic.ts)
  indicator?: number;   // -1 left, 0 off, 1 right
  lightsOn?: boolean;
};

/** A point on the screen, css px. */
export interface ScreenPoint { x: number; y: number }

/** One entry of a race's running order (raceflow.ts). */
export interface HudFlowEntry {
  player?: boolean; car?: HudCar;
  lapDone?: number; finish?: number | null;   // laps done (a lap race); the finish time once home
}
/** A race with AI, as the HUD reads it (raceflow.ts). */
export interface HudFlow {
  entries: HudFlowEntry[]; flags: unknown[];   // the order; one flag per finisher so far
  highway?: boolean; stage?: boolean;   // the kind of event
  laps: number; myPlace?: number; t: number;
  runM?: number;   // the highway's m run past the green line
  // the highway's finish (m / t; s its road distance), how the race ended
  finish?: { m?: number; t?: number; s?: number } | null; endWhy?: string;
}
/** The rallycross race state: laps, time, the joker and its penalty (raceflow.ts). */
export interface HudRace {
  on: boolean; started: boolean; done: boolean; t: number; total: number; laps: number;
  joker: boolean; jokers: number; penalty: number;
}
/** A stage's timer (game/rules.ts). */
export interface HudStage { state: string; t: number; last: number; best: number | null }
/** The start lights (game/order.ts armStart). */
export interface HudStart {
  on: boolean; t: number; tGreen: number; green: boolean; rolling?: boolean;
}
/** A banner (game/session.ts note). */
export interface HudNotice { text: string; good: boolean; at: number }
/** The input as the HUD draws it (input.ts). */
export interface HudInput {
  stick: { active: boolean; ox: number; oy: number; x: number; y: number };
  stickReach?: number;   // px of thumb for full lock (core/steerfeel.ts)
  pedals: Record<string, boolean>;
  // the pedals' circles for a screen size (input.ts findPedalHits)
  pedalHits: (width: number, height: number) => { name: string; x: number; y: number; r: number }[];
  isTouch: () => boolean;
}
/** What the HUD reads of a traffic car (ai/types.ts TrafficCar): where it is, its police state. */
export interface HudTrafficSlot {
  car: { x: number; y: number };
  police?: { mode: string; angry?: boolean } | null;
}
/** The game object as the HUD reads it (main.ts). */
export interface HudGame {
  car: HudCar;
  ai?: { car: HudCar }[];
  fps: number; fpsLow?: number; stepsLastFrame?: number; dev?: boolean; testMode?: boolean;
  position?: number;   // your place in a race
  openTrack?: boolean;   // ?opentrack: no place is shown
  coneTally?: { hits: number; allowed: number };   // the race licence test's cones
  flow?: HudFlow | null; race?: HudRace | null; stage?: HudStage | null; start?: HudStart;
  pitGo?: HudStart | null; pitLimiter?: boolean;   // ?pitstops: the stop's GO, the limiter light
  // ?pitstops: the compulsory stop's line in the lap panel (the joker's line, PIT for JOKER): made,
  // on the pit lane, when made (performance.now), the pit entrance's track m
  pitCue?: { done: boolean; inLane: boolean; at: number; turnD: number } | null;
  // the gauge (a race that needs refuelling): the tank's share, laps it lasts, to the end
  fuelGauge?: { share: number; lapsLeft: number; reachesEnd: boolean } | null;
  pitBox?: { x: number; y: number } | null;   // ?pitstops: your box (the minimap's dot)
  // ?soundtwins: the BEST time's blink (performance.now), the wheel gun's wheels
  bestFlashAt?: number;
  pitWheels?: { at: number; wheels: boolean[] } | null;
  lap: { lap: number; lapTime: number; bestTime: number | null };
  notice?: HudNotice | null;
  camCount?: number; camFines?: number;   // highway speed cameras: caught, fined
  camCaught?: { at: number; kmh: number; mph: number; fine: number } | null;   // the last flash
  // the heat's stars and whether a chaser sees you; the last bust (game/police.ts)
  heat?: { stars: number; siren: boolean };
  busted?: { at: number; stars: number; fine: number; charged: boolean;
    isLetOff?: boolean } | null;
  bustCount?: number; bustFines?: number;
  trackD?: number | null;   // the player's distance round the track
  jokerAt?: number; inJokerLane?: boolean;
  hwDist?: number; hwBest?: number;   // the endless highway's distance, and its best
  marks: { stamps: number };
  input: HudInput;
  in?: { throttle: number; steer: number; handbrake: number; brake: number };
  cones: { total: number; knocked: number };
  // the endless roads' traffic (traffic.ts); the Test Centre's roaming learner cars (roamWorld)
  traffic?: { list: HudTrafficSlot[];
    roamWorld?: () => { cars: { car: { x: number; y: number; engineOff?: boolean } }[] } | null };
  audio?: { muted: boolean; volume: number };
}
