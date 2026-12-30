// world/levels/homes/scene.ts - A HOME SCENE (?storyhub; docs/specs/home-scenes.md): everything one
// Story home needs as data - its road, ground, buildings, yard, rack and the view the hub holds -
// and the accessors the hub reads the current home's numbers through. One builder
// (homes/build.ts) turns any scene into the level; the caravan park (caravan.ts) and the flat
// (flat.ts) are the two scenes so far. Metres, y down, nose east (heading 0).
import { startHome, carstleTrackNow } from '../../../story/homes.ts';
import { FIX } from '../../../core/fixes.ts';
import type { Yard } from '../../../story/yardpark.ts';
import type { Bay } from '../../bays.ts';
import type { HomeTraffic } from './traffic.ts';
import type { TrackDress } from './carstledress.ts';
import type { Barrier, Bump, Cover, Paint, Point, Prop, Rect, Sector, Zone }
  from '../../types.ts';
import { caravanScene } from './caravan.ts';
import { flatScene } from './flat.ts';
import { terraceScene } from './terrace.ts';
import { semiScene } from './semi.ts';
import { detachedScene } from './detached.ts';
import { mansionScene } from './mansion.ts';
import { carstleScene } from './carstle.ts';
import { carstleViewScene, trackScenes } from './carstletracks.ts';

/**
 * The exit road: it leaves the home's road at (fromX, y) and runs east, widthM wide. With turn
 * (?homestreets) a turning circle of radiusM lies on it at x, out of view, where a visitor
 * turns about.
 */
export interface HomeExit { fromX: number; y: number; widthM: number;
  turn?: { x: number; radiusM: number } }

/**
 * The view the hub holds: its centre (m), the least ground it shows across and down (m) and how
 * far it may zoom out to show it (the camera's own floor when none: render.ts ZOOM_MIN).
 */
export interface HomeView { x: number; y: number; wantW: number; wantH: number; minZoom?: number }

/** One home as data. */
export interface HomeScene {
  /** the HOMES id this scene is (story/homes.ts) */
  id: string;
  /** the level's id (story/homes.ts homeLevelId) */
  levelId: string;
  /** the home's own road (a closed loop, clockwise): its centre line and width */
  road: { pts: () => Point[]; widthM: number };
  exit: HomeExit;
  /** the park's own lawn when the countryside's fields come up to it (?flyfields) */
  floor: Rect;
  zones: () => Zone[];
  paint: () => Paint[];
  covers: Cover[];
  bumps: () => Bump[];
  props: () => Prop[];
  barriers: () => Barrier[];
  lamps: () => Prop[];
  bays: () => Bay[];
  /** bush spots of its hedges */
  hedge: () => Point[];
  /** your house: its middle and size, m (the tap over it opens the trophy room) */
  house: { x: number; y: number; w: number; h: number };
  /** ?homegarage: the garage's middle and size, m (the tap over it opens the tyre rack) */
  garage?: { x: number; y: number; w: number; h: number };
  /** where its number plate stands (?houseplate; none: unreadable at that frame), dotM a dot (m) */
  plate?: { x: number; y: number; dotM?: number };
  /** where the player's vehicle stands: its nose end (x) and its middle line (y) */
  stand: { noseX: number; y: number };
  view: HomeView;
  /** the yard the cars outside stand in */
  yard: () => Yard;
  /** ground the sponsor hoardings (world/trackdressing.ts) keep off: your cars' gardens */
  keepClear?: Rect[];
  /** true: your cars stand on grass (a field, as the castle's), not on hard ground */
  isFieldParking?: boolean;
  /** true: a rig standing at home lies in the yard's first row (the cars park beyond its tail) */
  isRigInRow: boolean;
  /** the stacks of a rack of this many sets, m, in rack order */
  rack: (count: number) => Point[];
  /** who passes on its road (?homepass); none: nobody does */
  traffic?: HomeTraffic;
  /** ?carstle: what driving this scene's road as a track needs (the level is built from it) */
  track?: HomeTrack;
}

/**
 * A scene whose road is a circuit driven as free laps: its length, the lap line, the grid behind
 * it and the gate that shuts the lane out while it is driven.
 */
export interface HomeTrack {
  key: string;
  lengthM: number;
  lapLine: Point;
  grid: { x: number; y: number; heading: number };
  gateBarriers: Barrier[];
  gatePosts: Prop[];
  /** the road's stretches on a wooden deck (carstlemoat.ts deckSectors) */
  sectors: Sector[];
  /** the dressing: curved kerbs, tyre stacks, boards and the start gantry (carstledress.ts) */
  dress: TrackDress;
  /** whether a lap lamp may stand at a place (not the moat, stone, a deck or a gravel trap) */
  lampOk: (atX: number, atY: number) => boolean;
}

/** Every scene, by the HOMES id. */
const SCENES: Record<string, HomeScene> = { caravan: caravanScene, flat: flatScene,
  terrace: terraceScene, semi: semiScene, detached: detachedScene, mansion: mansionScene,
  carstle: FIX.carstle ? carstleViewScene() : carstleScene,
  ...(FIX.carstle ? Object.fromEntries(trackScenes().map((scene) => ['carstle-'
    + scene.track?.key, scene])) : {}) };

/**
 * The scene of a home.
 * @param homeId the HOMES id
 * @returns its scene (the caravan's when there is none of that id)
 */
export const sceneOf = (homeId: string): HomeScene => SCENES[homeId] ?? caravanScene;

/** @returns the scene of the home the player lives in */
export const homeScene = (): HomeScene => {
  const track = carstleTrackNow();
  return sceneOf(startHome().id + (startHome().id === 'carstle' && track ? '-' + track : ''));
};

/** @returns every scene (the level list registers each one) */
export const allScenes = (): HomeScene[] => Object.values(SCENES);

/**
 * Where the stacks of the rack stand at the current home.
 * @param count how many sets the rack holds
 * @returns the stacks' places in rack order, m
 */
export const homeRackSpots = (count: number): Point[] => homeScene().rack(count);

/** @returns the yard the cars outside the current home stand in */
export const homeYard = (): Yard => homeScene().yard();
