// state.ts — the ONE home of the state shared by the game modules.
//   game: the world object every module reads (filled in by main.ts)
//   shared: the module-level variables of main.ts that more than one module reads or writes
//     (settings, renderer, hud, mode, started, acc ...), assigned in main.ts in boot order
import type { DrivenRecord } from './drivenspot.ts';
import type { HomeStand } from '../ai/trafficParked.ts';
import type { PitBox } from '../world/pitlane.ts';
import type { AiFront, AiUp } from './aiupgrades.ts';
import type { RivalLook } from '../rivallooks.ts';
import type { AiTune } from '../ai/tune.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Car, CarInput } from '../vehicle.ts';
import type { DamageCar, DamageState } from '../damage.ts';
import type { LooseObstacle, Traits } from '../ai/types.ts';
import type { RoadFrame } from '../ai/types.ts';
import type { createCones } from '../cones.ts';
import type { createMarks } from '../marks.ts';
import type { createTraffic } from '../traffic.ts';
import type { RaceFlow } from '../raceflow.ts';
import type { HwFlow } from '../ai/hwFlowTypes.ts';
import type { Settings } from '../core/settings.ts';
import type { createRenderer } from '../render.ts';
import type { createHud } from '../hud.ts';
import type { createGuide } from '../guide.ts';
import type { createAudio } from '../audio.ts';
import type { InputState } from '../input.ts';
import type { createMenu } from '../menu.ts';
import type { createAIDriver } from '../ai/circuit.ts';
import type { createMeter } from '../ui/meter.ts';
import type { createReporter } from '../ui/report.ts';
import type { createFramePacer } from './pacing.ts';
import type { createChurn } from '../core/churn.ts';
import type { HwLevel } from '../highway/hwtypes.ts';
import type { WeatherMode, WeatherPlan } from '../world/weather.ts';
import { LEVEL } from '../world/state.ts';
import type { StoryLaunch } from '../story/storyrun.ts';
import type { TestLimits } from './testlimits.ts';

/** A car in the session: the car, its damage / tyre / engine systems, and what the game tags. */
export type GameCar = Car & DamageCar & DamageState & {
  _hwf?: RoadFrame | null;   // where it is on the highway's road
  _hwS?: number;   // its road distance last step (the hint for the next frame)
  _jokers?: number; _cutPen?: number; _prog?: number; _predT?: number;
  _projK?: number;   // the driver's own factor on its predicted stage time
  _traits?: Traits;   // its driver's traits (game/grid.ts)
  _predRaw?: number; _predAt?: (dist: number) => number;   // its plan (raceflow.ts)
  _skillK?: number;   // the skill part of its driven ratio
  _pitPen?: number;   // ?pitstops: s added at the finish (a compulsory stop missed)
  driverName?: string;   // ?names: an AI racer's driver name (drivernames.ts)
  behaviour?: string;   // ?behaviour: the style it was dealt (game/behaviour.ts)
  // the levels it was launched at (its class by them - carclass.ts classMates)
  levels?: CarLevels | null;
  // ?buildlist: the race version picked (a build key; null: the road car), its class is that, not
  // its levels'; none: by levels. An AI's: the version it races (raceversions.ts)
  build?: string | null;
  // litres in the tank (game/fuel.ts), the mass multiplier without the fuel, s added at the
  // finish for a reset run dry
  fuelL?: number; _massMod0?: number; _fuelPen?: number;
  _stageStart?: number | null;
  _stageTime?: number;   // a stage car home before your green: its stage time (s)
  indicator?: number; lightsOn?: boolean;
  indT?: number; indTurned?: boolean;   // the indicator's blink clock; cancelled by the turn
  // ?indcancel: the turn made since the lamp went on (rad) and the heading last frame
  indRad?: number; indHead?: number;
  hazardUntil?: number;   // a reset's hazard lights, until (wall-clock ms; game/resethazard.ts)
  brakeLight?: number; handbrakeOn?: number; rainLight?: boolean;   // the lamps
  pitLift?: number;   // ?soundtwins: the jack's lift 0..1 (the shadow slides)
  num?: number;
  _slot?: number;   // its grid slot (a stage: relative to yours)
  _dealIx?: number;   // an AI car's place in the dealt field (a championship's rival slot)
  _otFresh?: boolean; _otWaitS?: number;   // ?opentrack: a swapped-in car; s its box was in view
  _otAt?: number;   // ?opentrack: its race progress, m, at which it drives into the pits
  _origin?: number;   // a split start's car: its own line, road m (its laps count from it)
  _lastQ?: number;   // its distance round the track last step
  _lastOn?: { dist: number; off: number };   // where it was last on the road
  _driven?: DrivenRecord | null;   // its reset record, driven only (game/drivenspot.ts)
  _cut?: CutRun | null;   // a track cut in progress
  _cuts?: number; _cutLog?: number[][];   // track cuts taken; their log (tools)
  _dmgResets?: number;   // resets for damage
  simTime?: number;
};

/** A track cut in progress (game/order.ts): the progress gained; where it left the road. */
export interface CutRun { gain: number; prog?: number; q?: number }

/** Puts a car down at a spot, facing a heading (a reset). */
export type PlaceCar = (car: GameCar, x: number, y: number, heading: number) => void;

/** A launch's options (menu/setup.ts LAUNCH; window.__game.launch for the tools). */
export interface LaunchOpts {
  mission?: string;   // a Test Centre mission's id (missions/engine.ts)
  ai?: number; diff?: number; aiCars?: string;   // opponents, their difficulty, their cars
  rx?: boolean; laps?: number;   // the RX race; laps (0 = practice)
  road?: string | null; traffic?: number; litter?: number;   // the endless highway
  trafficStyle?: string;   // its traffic's presets joined by '+' (ai/trafficStyle.ts)
  learners?: number;   // the Test Centre's learner traffic, 0..1
  scenery?: string | null;   // its scenery (?hwpick=1: highway/presets.ts HW_SCENERY)
  finish?: string | null;   // its finish's code (highway/finish.ts; null: endless)
  weather?: { mode: WeatherMode; season: number }; time?: number | null;   // the conditions
  livery?: { paint?: string; trim?: string; num?: number } | null; tyre?: string;   // garage
  trailer?: string;   // a tractor's trailer (the garage's TRAILER row)
  tow?: string;   // any other car's towed body (the garage's TOWING row, ?towing)
  levels?: Partial<CarLevels>;   // the car's upgrade levels (none: its stock)
  build?: string | null;   // ?buildlist: the race version the player picked, or null: the road car
  pits?: boolean;   // ?pitstops: the setup's PIT STOPS
  ghost?: boolean;   // the setup's GHOST
  aiTune?: AiTune | null;   // the AI DRIVERS dials (ai/tune.ts)
  aiUp?: AiUp;   // the field's upgrades (game/aiupgrades.ts)
  aiLimits?: TestLimits | null;   // ?testlimits: the levels Test rivals are built up to
  aiFront?: AiFront;   // ?frontrunners: the field's front runners (story/frontrunners.ts)
  aiTypes?: (RivalLook | null)[];   // ?rivallooks: how good each event driver is (null: by skill)
  // ?behaviour: the setup's RACER BEHAVIOUR (a pack style), the draw for MIXED, the strength 1..3
  behaviour?: string; behaviourSeed?: number; behaviourLevel?: number;
  aiPool?: string[]; dealSeed?: number;   // a Story championship round's field (shared.aiPool)
  gridSlot?: number;   // a Story stage event: your start slot, 0 = first (else it is drawn)
  aiLine?: number[];   // a Story race: each rival's place in the line of rivals (none: as dealt)
  testDrive?: boolean;   // ?flogger: a used car's test drive: nothing from the run is kept
  // ?homegarage: your home's cars, parked as in its hub, for the Carstle's track (game/hubcars.ts)
  homeStands?: HomeStand[];
  // ?opentrack: a track day's rolling traffic, no start, no race (game/opentrack.ts)
  openTrack?: boolean;
  // ?storymoney: a Story event in an owned car (its tyre wear goes back on it; a highway run pays)
  story?: StoryLaunch;
}

/** A racing AI's stuck watch (game/aistuck.ts): its spot, m; s held there; m/s then; reversed. */
export interface StuckWatch { x: number; y: number; t: number; from: number; backed: boolean }

/** A circuit / stage AI driver (ai/circuit.ts). */
export type AiDriver = ReturnType<typeof createAIDriver>;

/** One AI racer: its car, its driver, and the game's bookkeeping. */
export interface AiEntry {
  car: GameCar; drv: AiDriver;
  inGate: boolean;
  offT?: number;   // seconds off the road
  beachT?: number;   // seconds off the road and slow (game/aistuck.ts)
  lostT?: number;   // seconds its trailer has been off its pin (game/aistuck.ts)
  coolFrom?: { speed: number; t: number };   // its m/s and the race's s at the flag
  // where it has stood, since when, and whether it has backed up (game/aistuck.ts)
  stuckWatch?: StuckWatch;
  progressFrom?: number; progressT?: number;   // race progress, m, and s since it last gained
  obs?: LooseObstacle[]; obsT?: number;   // loose objects near it (the driver steers round them)
  hurtWait?: number | null; hurtT?: number;   // a hurt car waiting to be repaired
  jLap?: number | null;   // the lap it took its joker
  id?: string; cls?: string; sub?: string;
  easeStep?: number; easeWant?: CarInput;   // steps since it thought, and what it wanted then
  // a held car (game/crashbench.ts): drives with these, no driver, never put back on a road
  held?: CarInput;
}

/** What a hurt car's pause-then-reset reads (an AI entry, or the menu demo car). */
export type HurtEntry = Pick<AiEntry, 'car' | 'drv' | 'hurtWait' | 'hurtT'>;

/** The race start: lights on, the clock, green, a rolling (formation) start. */
/** The formation marker's rows: time (s), distance (m along the lap) and speed (m/s). */
export interface MarkerTable { t: Float64Array; s: Float64Array; v: Float64Array }

export interface GameStart {
  on: boolean; t: number; tGreen: number; green: boolean; rolling?: boolean;
  tGreen0?: number;   // the green as first set (a stage's later starters count from it)
  // a rolling start's (game/rollgrid.ts): the formation marker's road distance at t 0, its pace m/s
  // and build-up m/s2 (Infinity: a flying start), and whether this step's cars are PLACED
  markerS0?: number; markerPace?: number; markerAccel?: number; placed?: boolean;
  // the formation has been stepped ahead under the loading cover (game/rollpreroll.ts)
  prerolled?: boolean;
  // the marker's speed table when a bend holds the pace down (game/rollbend.ts)
  // and the row last read
  markerTable?: MarkerTable; markerRow?: number;
}

/** The rallycross race (joker rule): laps, time, the joker and its penalty. */
export interface RxRace {
  on: boolean; laps: number; t: number; started: boolean; joker: boolean; done: boolean;
  total: number; penalty: number; jokers?: number;
}

/** A stage's timer: ready / running / done, the time, the best and the last run. */
export interface StageTimer {
  state: string; t: number; best: number | null; last: number | null; prevD: number | null;
  pen: number;
}

/** The player's laps. */
export interface LapState {
  lap: number; lapTime: number; bestTime: number | null; lastTime: number | null;
  started: boolean; halfway: boolean;
}

/** The game object (filled in by main.ts). */
export interface Game {
  dev: boolean; settings: Settings;
  car: GameCar;
  cones: ReturnType<typeof createCones>;
  marks: ReturnType<typeof createMarks>;
  traffic: ReturnType<typeof createTraffic>;
  ai: AiEntry[];
  // a rally stage's AI cars already home before your green (game/grid.ts placeStageCar) -
  // in the results, not on the road
  aiDone?: GameCar[];
  stageTracksMs?: number;   // ms the tracks took to lay (game/stagetracks.ts)
  poleCar?: GameCar | null;
  openTrack?: boolean;   // ?opentrack: the HUD shows no place and no lap count of a race
  // the race licence test's cones: knocked this lap, and allowed (missions/ardscones.ts)
  coneTally?: { hits: number; allowed: number };
  flow: RaceFlow | HwFlow | null; flowShown?: boolean;
  calm?: boolean;   // a quiet moment over the race (the trophy card): no HUD, no touch controls
  flowReported?: boolean; flowDoneAt?: number;
  start: GameStart;
  race: RxRace; stage: StageTimer; lap: LapState;
  audio: ReturnType<typeof createAudio>;
  input: InputState;
  in: CarInput | null;   // the input the sim stepped with this frame
  fps: number; fpsLow: number; fpsClear?: boolean;
  stepsLastFrame: number; simMs?: number; drawMs?: number;
  raceHeld?: boolean;   // the loading screen and its fly-in hold the race this frame
  drawn?: { x: number; y: number; t: number };   // where the car was drawn last frame
  testMode: boolean; paused: boolean; menuMode?: boolean;
  // ?pitstops: the stop's GO (the start lights' GO, game/pitstop.ts) and the pit limiter's light
  pitGo?: { on: boolean; t: number; tGreen: number; green: boolean } | null; pitLimiter?: boolean;
  // ?pitstops: the pit lane's arrows to show (render/road.ts) and the lap panel's PIT line
  pitArrows?: { x: number; y: number; rot: number; len: number }[] | null;
  pitCue?: { done: boolean; inLane: boolean; at: number; turnD: number } | null;
  // your fuel gauge (hud/fuelgauge.ts), null where the race needs no refuelling
  fuelGauge?: { share: number; lapsLeft: number; reachesEnd: boolean } | null;
  pitBox?: PitBox | null;   // ?pitstops: your box, marked (render/pitbox.ts)
  pitParked?: boolean;   // ?pitstops: you are stopped in it (its menu open, or the work)
  // ?soundtwins: when a new best was made (performance.now: the BEST time blinks), and the
  // wheels the pit stop's wheel gun last fired at (the tyre diagram flashes them)
  bestFlashAt?: number;
  pitWheels?: { at: number; wheels: boolean[] } | null;
  ghostCar?: GameCar | null;   // the ghost: the best's car, only drawn (game/ghostrun.ts)
  notice?: { text: string; good?: boolean; at: number } | null;
  position?: number;   // your place in a race
  trackD?: number | null;   // your distance round the track
  hwBest: number; hwDist?: number;   // the endless highway: your best, this run
  camCount?: number; camFines?: number; camBest?: number;
  camCaught?: { at: number; kmh: number; mph: number; fine: number } | null;
  // (game/police.ts) the stars and whether a chaser sees you (the siren's twin); the
  // last bust's card (wall-clock ms, stars, $ fine, charged or not in TEST MODE) and the counts
  heat?: { stars: number; siren: boolean };
  busted?: { at: number; stars: number; fine: number; charged: boolean;
    isLetOff?: boolean } | null;
  bustCount?: number; bustFines?: number;
  // the joker (game/rules.ts)
  jokerPrev?: { x: number; y: number } | null; jokerLap?: number | null; jokerAt?: number;
  inJokerLane?: boolean; inJokerGate?: boolean; jokerTaken?: boolean; jokers?: number;
  lastOnJoker?: { along: number; off: number } | null;
}

/** The shared variables of the game modules (main.ts assigns them in boot order). */
export interface Shared {
  settings: Settings; DEV: boolean; MENU: boolean;
  canvas: HTMLCanvasElement; boot: HTMLElement;
  renderer: ReturnType<typeof createRenderer>;
  hud: ReturnType<typeof createHud>;
  guide: ReturnType<typeof createGuide>;
  audio: ReturnType<typeof createAudio>;
  input: InputState;
  menu: ReturnType<typeof createMenu> | null;
  meter: ReturnType<typeof createMeter> | null;
  reporter: ReturnType<typeof createReporter> | null;
  pacer: ReturnType<typeof createFramePacer>;
  churn: ReturnType<typeof createChurn> | null;
  mode: string;   // 'menu' | 'session'
  started: boolean; paused: boolean;
  // the loading screen waits for the first tap (game/bootbar.ts): nothing runs until it comes
  tapGate: boolean;
  // frames the race behind the menu still runs under the loading screen before the gate holds it
  // (its first frames paint the ground, the sprites and the textures: that is the loading)
  tapWarmFrames: number;
  // race frames drawn since the loading page's TAP TO START tap (-1 or unset: none)
  tapStartFrames: number;
  acc: number; last: number;   // the fixed-step accumulator; the last frame's time
  race: RxRace; stage: StageTimer; lapState: LapState;
  aiCount: number; aiDiff: number; aiCarMode: string; raceLaps: number; gridSlot: number;
  hwFinish?: string | null;   // the highway's finish code (highway/finish.ts)
  aiTune?: AiTune | null;   // the dials of this session's field
  aiLimits?: TestLimits | null;   // ?testlimits: Test rivals are built up to these levels
  // a Story championship round: the cars its grid is dealt from (several classes), and the seed
  // that deals it (so a RESTART meets the same field); null: the class and a random seed
  aiPool?: string[] | null; dealSeed?: number | null;
  aiUp?: AiUp | null;   // the field's upgrades (game/aiupgrades.ts)
  aiFront?: AiFront | null;   // ?frontrunners
  aiTypes?: (RivalLook | null)[] | null;   // ?rivallooks (none: from each driver's skill)
  // ?behaviour (game/behaviour.ts): the style dealt, the draw for MIXED, the strength
  aiBehaviour?: string; behaviourSeed?: number; behaviourLevel?: number;
  // a Story stage event's fixed start slot for you (null: drawn, as in Test mode)
  fixedSlot?: number | null;
  // ?tyrewarmer: Test setup's warmer heat (C) armed by its LAUNCH, kept for that launch's race
  warmArm?: number; warmRace?: number;
  aiLine?: number[] | null;   // each rival's place among the rivals on the grid (null: as dealt)
  trafficDensity: number;
  trafficStyle?: string;   // the highway traffic's presets joined by '+' (ai/trafficStyle.ts)
  // the Test Centre's learner traffic, 0..1 (the setup's TRAFFIC slider; unset: the
  // middle)
  learnerShare?: number;
  demo: AiDriver | null; demoStill: number;
  hub?: boolean;   // ?storyhub: the Story hub scene is up, your vehicle parked (story/hubscene.ts)
  // ?flyfields (game/flyfields.ts): called each frame before the draw while the Story fly moves the
  // camera; its pictures cover the game (nothing is drawn); the race behind stands still
  flyStep?: ((now: number, pacedMs: number) => void) | null;
  flyCovers?: boolean;
  flyHold?: boolean;
  thinkSteps?: number;   // ?flyworld: physics steps between a rival's thoughts (game/ai.ts)
  demoHurt?: HurtEntry;   // the menu demo car, hurt (game/ai.ts stepAIInjury)
  autoDrv: AiDriver | null; autoStill: number;
  DEMO_LEVEL: string; DEMO_CAR: string; DEMO_AI: number; DEMO_DIFF: number;
  guidePending: boolean; rulesPending: string | null;
  // ?ardstest: a mission judges track cuts (game/order.ts cutsLive; missions/engine.ts)
  cutsJudged?: boolean;
  trackProgress: number;
  lastOnTrack: { dist: number; off: number } | null;
  lastGood: { x: number; y: number; heading: number };
  breadcrumbs: { x: number; y: number; heading: number; t?: number }[];
  lastBreadcrumbTime: number;
  camRecord: Record<string, number>; camDirty: boolean; savedHwBest: number;
  fpsHist: number[]; fpsAcc: number; fpsN: number;
  minimapOn: boolean; progressOn: boolean; trackTempOn: boolean;
  weatherPlan: WeatherPlan | null;
  pitsOn?: boolean;   // ?pitstops: the setup's PIT STOPS (game/pitstop.ts)
  ghostOn?: boolean;   // the setup's GHOST (game/ghostrun.ts)
  testDrive?: boolean;   // ?flogger: a test drive is on: no tyre wear or highway best is kept
  homeStands?: HomeStand[] | null;   // the home's cars this level stands (LaunchOpts.homeStands)
  openTrack?: boolean;   // ?opentrack: this session is open track (game/opentrack.ts)
  meterTiles: number; meterTouches: number; meterUploads: number; meterMipmaps: number;
  warmMs: number; spriteReadMs?: number; loadMs?: number; nanReports: number;
}

declare global {
  // the harness handle (CLAUDE.md §5: a script must be able to drive the real game)
  interface Window { __game: Record<string, unknown> }
}

/** The game object (filled in by main.ts). */
export const game = {} as Game;
/** The shared variables of the game modules. */
export const shared = {} as Shared;

/**
 * The current level as the highway's own (only called while an endless level is current).
 * @returns the highway level
 */
/** The race flow when it is the highway's (highwayrace.ts), else null. */
export function hwFlow(): HwFlow | null {
  const flow = game.flow;
  return flow && 'highway' in flow && flow.highway ? flow : null;
}

export function hwLevel(): HwLevel {
  return LEVEL as unknown as HwLevel;
}
