// game/flytrip.ts - WHAT A STORY FLY TRIP IS (game/flyfields.ts): its plan, its phases and the
// state it keeps, and the camera's place over the landing, which the trip's other parts read.
import { shared } from './state.ts';
import { easeFly, TRAVEL_STEPS, zoomBetween } from './flypath.ts';
import type { Land } from '../world/countryside.ts';
import type { StripSize } from '../render/flyview.ts';
import type { FieldLayer } from './fieldlayer.ts';
import type { FieldPath } from './fieldpath.ts';
import type { Sky, SkyTrip } from './flysky.ts';
import type { HandState } from './flyhand.ts';

// the zoom under which the ground drawn is the sheets (render/camera.ts FLY_HANDOVER)
export const SHEETS_FROM_ZOOM = 0.28;

/** A view: its centre, m. */
export interface Spot { x: number; y: number }
/** The camera over a share of the climb or the landing: m south of the view, the zoom. */
export type PathPlace = (share: number) => { offset: number; zoom: number };

/** What the trip takes from the fly (game/hubscene.ts). */
export interface FieldsPlan {
  way: number;
  peakZoom: number;
  /** css px / s at real speed */
  cruise: number;
  slow: number;
  liftMs: number;
  landMs: number;
  /** the share of the landing at which the menu's pieces rock in */
  rockAt: number;
  /** the views of the climb and the landing whose tiles are readied */
  climbViews: () => (Spot & { zoom: number })[];
  landViews: (place: PathPlace) => (Spot & { zoom: number })[];
  zoomNow: () => number;
  basePpm: () => number;
  /** the level's own view now */
  view: () => Spot;
}

export type Phase = 'ready' | 'climb' | 'cruise' | 'leaving' | 'look' | 'joining' | 'over'
  | 'landing';

/** A trip under way. */
export interface Trip {
  plan: FieldsPlan;
  size: StripSize;
  path: FieldPath;
  layer: FieldLayer;
  phase: Phase;
  arrived: () => void;
  rock: ((delayMs: number) => void) | null;
  /** fly on without the fields (a turned screen, no countryside, no GPU) */
  plain: (() => void) | null;
  /** m / s on the wall clock at the peak */
  speed: number;
  /** m along the trip (live phases); ms: the last frame, the cruise's start, the phase so far */
  metres: number;
  lastMs: number;
  cruiseAt: number;
  phaseMs: number;
  /** ms: the mean length of the last frames */
  frameMs: number;
  /** the climb's middle of the follow camera */
  from: Spot;
  /** the first strip, and the next one to be painted */
  firstStrip: number;
  /** m along the trip where the floor of the level left ends */
  exitM: number;
  /** m along the trip where the climb starts */
  startM: number;
  nextStrip: number;
  landFrom: Land;
  /** the level flown to: its view, the metres there; the metres the live camera takes over at */
  home: Spot;
  homeMetres: number;
  takeOver: number;
  landing: number[];
  /** the trip's line is laid (once the climb's tiles are ready: the car drives on till then) */
  isAimed: boolean;
  isPrepLeft: boolean;
  /** which leg the denser sheet was started for ('' none yet) */
  denseKind: '' | 'climb' | 'landing';
  /** ?flysharp: when the landing's zoom reached the tiles' hand-over (ms into the phase), or -1 */
  veilFromMs: number;
  /** ?flysharp: a tap in the veil's tail: when (ms into the phase) and how much veil was left */
  tapMs: number;
  tapVeil: number;
  /** ?flysharp: the sky left and the one come to (null: not moved); the sky when the level went */
  sky: SkyTrip | null;
  skyLeft: Sky | null;
  /** ?flywarm: live frames drawn over the home's land so far */
  overFrames: number;
  /** m along the trip the old look's strips reach; the land flown over is joined to the level's */
  oldReach: number;
  /** m along the trip where the two lands meet */
  joinAt: number;
  isJoined: boolean;
  isPumping: boolean;
  isBroken: boolean;
  /** ?flyworld: the landing's tiles and what the race's first step needs are ready */
  isLandReady: boolean;
  /** ?flyworld: the new level's ground, then its walls, made ready till a time (true: done) */
  warmLevel: ((until: number) => boolean) | null;
  warmWalls: ((until: number) => boolean) | null;
  /** all the strips and sheets of the landing are painted */
  isPainted: boolean;
  /** ?flyworld: m the fields lead the live place by since the frame step moves them (or null) */
  lead: { fromM: number; nowM: number; fromPlace: number } | null;
  /** the menu's pieces are set to rock in */
  isRocked: boolean;
  isUncovering: boolean;
  /** ?flyhand: the live game draws under the layer, which the frame step moves (game/flyhand.ts) */
  hand: HandState;
  /** the level is being changed, or was */
  isLeft: boolean;
}

/** @returns the camera at a share of the landing: m south of the view, the zoom */
export function landingPlace(one: Trip, share: number): { offset: number; zoom: number } {
  const { landing, plan } = one;
  const index = Math.min(1, share) * TRAVEL_STEPS;
  const low = Math.min(TRAVEL_STEPS - 1, Math.floor(index));
  const done = landing[low] + (landing[low + 1] - landing[low]) * (index - low);
  return { offset: plan.way * (landing[TRAVEL_STEPS] - done),
    zoom: zoomBetween(plan.zoomNow(), plan.peakZoom, 1 - easeFly(share)) };
}

/** @returns half the ground a screen shows at a zoom, across and down (m) */
export function halfGround(one: Trip, zoom: number): { across: number; down: number } {
  const ppm = one.plan.basePpm() * zoom, { W: width, H: height } = shared.renderer;
  return { across: width / 2 / ppm, down: height / 2 / ppm };
}
