// game/flydense.ts - WHERE THE STORY FLY'S DENSER SHEET GOES (?flysharp; game/flyfields.ts,
// game/fieldpath.ts): the sheets are painted at the peak's scale, so on the climb and the landing,
// from the live tiles' hand-over zoom down to a lower one, the ground is the sheet stretched. A
// denser sheet round the camera's way there is painted as finely as the tiles are at the hand-over,
// so the swap to them shows nothing. This works out the rectangle it must cover.
import { FIX } from '../core/fixes.ts';
import { smooth } from './flypath.ts';
import type { FlyView } from '../render/flyview.ts';
import type { OverviewJob } from '../render/overviewjob.ts';
import type { Overview } from '../render/types.ts';

/** What a frame needs of the ground: the camera's centre and half the ground it shows, m. */
export interface DenseLook { x: number; y: number; halfWideM: number; halfHighM: number }

// m of the picture's edge a frame's ground must stay clear of (the camera is only predicted)
const DENSE_EDGE_M = 6;

/** A place on the ground, m. */
interface Spot { x: number; y: number }

/** What the camera does between the level's view and the peak, over a share 0..1 of a leg. */
export interface DenseLeg {
  /** the zoom at a share of the leg */
  zoomAt: (share: number) => number;
  /** the camera's centre (world m) at a share of the leg */
  centreAt: (share: number) => Spot;
}

// shares tried to find the share a zoom is reached at
const BISECT_STEPS = 24;

/**
 * The share of a leg at which its zoom is a value (the zoom only rises or only falls along it).
 * @param zoomAt the zoom at a share
 * @param zoom the zoom wanted
 * @returns the share, 0..1
 */
export function shareAtZoom(zoomAt: (share: number) => number, zoom: number): number {
  let low = 0, high = 1;
  const isFalling = zoomAt(0) > zoomAt(1);
  for (let step = 0; step < BISECT_STEPS; step++) {
    const middle = (low + high) / 2, isAbove = zoomAt(middle) > zoom;
    if (isAbove === isFalling) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * The ground the camera shows between two zooms of a leg, with room for a camera that is only
 * predicted.
 * @param leg the camera over the leg
 * @param zooms the zoom the sheets stop at (the tiles take over) and the lowest the denser one
 * serves
 * @param zooms.high the higher
 * @param zooms.low the lower
 * @param halfAt half the ground a screen shows (across, down; m) at a zoom
 * @param marginM m added each side
 * @returns the rectangle's centre and half sizes, or null when the leg does not reach the zone
 */
export function denseZone(leg: DenseLeg, zooms: { high: number; low: number },
  halfAt: (zoom: number) => { across: number; down: number }, marginM: number): DenseLook | null {
  const zoomEnds = [leg.zoomAt(0), leg.zoomAt(1)];
  if (Math.max(...zoomEnds) <= zooms.low || Math.min(...zoomEnds) >= zooms.high) return null;
  const from = Math.min(zooms.high, Math.max(...zoomEnds));
  const lowest = Math.max(zooms.low, Math.min(...zoomEnds));
  const first = leg.centreAt(shareAtZoom(leg.zoomAt, from));
  const last = leg.centreAt(shareAtZoom(leg.zoomAt, lowest));
  const half = halfAt(lowest);
  const wideReach = Math.abs(first.x - last.x) / 2 + half.across + marginM;
  const highReach = Math.abs(first.y - last.y) / 2 + half.down + marginM;
  return { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2, halfWideM: wideReach,
    halfHighM: highReach };
}

/**
 * The climb's camera: the zoom eases from the level's own to the peak while the camera travels
 * south of the line, and its centre is the line and the level's view mixed (game/flyfields.ts
 * stepClimb).
 * @param climb the climb
 * @param climb.startZoom the level's own zoom
 * @param climb.peakZoom the peak's
 * @param climb.zoomBetween the zoom a share of the way between two (log scale)
 * @param climb.metresAt the metres travelled by a share of the climb
 * @param climb.line the trip's line where the camera is held
 * @param climb.view the level's own view
 * @param climb.way +1 north, -1 south
 * @returns the leg
 */
export function climbLeg(climb: { startZoom: number; peakZoom: number;
  zoomBetween: (base: number, peak: number, share: number) => number;
  metresAt: (share: number) => number; line: Spot; view: Spot; way: number }): DenseLeg {
  const { line, view, way } = climb;
  return {
    zoomAt: (share) => climb.zoomBetween(climb.startZoom, climb.peakZoom, smooth(share)),
    centreAt: (share) => {
      const left = 1 - smooth(share);
      return { x: line.x + (view.x - line.x) * left,
        y: line.y + (view.y - line.y) * left - way * climb.metresAt(share) };
    },
  };
}

/**
 * The denser sheet of a leg: painted a band at a time, used only while a frame lies within it.
 * @param view the renderer's fly calls
 * @param inLand runs a painter in the land the trip is over
 * @param letGo gives a sheet's memory back
 * @returns its calls
 */
export function createDenseSheet(view: FlyView, inLand: (paint: () => void) => void,
  letGo: (job: OverviewJob) => void) {
  let job: OverviewJob | null = null;
  const drop = (): void => {
    if (job) letGo(job);
    job = null;
  };
  return {
    drop,
    /**
     * Starts it: a rectangle painted as finely as the live tiles are where they take over.
     * @param centre its centre and half sizes, world m
     * @param artPerM art px a metre
     * @param mostMegabytes the memory it may take, MB
     * @returns its memory, MB (0: not started, it would take more)
     */
    start(centre: DenseLook, artPerM: number, mostMegabytes: number): number {
      drop();
      const wideM = 2 * centre.halfWideM, highM = 2 * centre.halfHighM;
      const megabytes = Math.ceil(wideM * artPerM) * Math.ceil(highM * artPerM) * 4 / 1e6;
      if (megabytes > mostMegabytes) return 0;
      job = view.startSheet(centre, wideM, highM, artPerM);
      return megabytes;
    },
    /** @returns true when a band was painted (false: none started, or it is whole) */
    paint(): boolean {
      if (!job || job.isDone) return false;
      const began = performance.now(), painting = job;
      inLand(() => view.paintSheet(painting));
      view.stats.sheetMs += performance.now() - began;
      return true;
    },
    /**
     * The ground of a frame.
     * @param look the frame's camera and ground, when the sheet may serve (undefined: not now)
     * @param chain the finished sheets
     * @returns the denser sheet when it is whole and the frame lies within it, else the sheets
     */
    pick(look: DenseLook | undefined, chain: Overview | null): Overview | null {
      if (!look) return chain;
      if (!job?.isDone) {
        view.stats.denseMissed++;
        return chain;
      }
      const picture = job.pictures[0].overview;
      // (it lies over the finished sheets, which are the ground wherever it does not reach)
      picture.under = chain ?? undefined;
      const isWithin = look.x - look.halfWideM >= picture.x0 + DENSE_EDGE_M
        && look.x + look.halfWideM <= picture.x1 - DENSE_EDGE_M
        && look.y - look.halfHighM >= picture.y0 + DENSE_EDGE_M
        && look.y + look.halfHighM <= picture.y1 - DENSE_EDGE_M;
      view.stats[isWithin ? 'denseDraws' : 'denseMissed']++;
      return isWithin ? picture : chain;
    },
  };
}

/**
 * ?flysharp: which sheets have their ground's hill shading and field made. The layers are drawn
 * over the sheets as over the live tiles, so a sheet is not ready for the camera before them.
 * @param view the renderer's fly calls
 * @param inLand runs a call in the land the trip is over
 * @returns its calls
 */
export function createWarmth(view: FlyView, inLand: (paint: () => void) => void) {
  const warm = new Set<number>();
  const isOn = (): boolean => FIX.flyfield || FIX.flyshade;
  return {
    /** @returns true when a sheet's layers are made (or the switch is off: nothing to make) */
    has: (index: number): boolean => !isOn() || warm.has(index),
    /**
     * Makes a finished sheet's layers within the frame budgets.
     * @param index the sheet's place
     * @param job the sheet
     * @returns true when they are made
     */
    up(index: number, job: OverviewJob): boolean {
      if (!isOn() || warm.has(index)) return true;
      const picture = job.pictures[0].overview, began = performance.now();
      const rect = { x0: picture.x0, y0: picture.y0, x1: picture.x1, y1: picture.y1 };
      inLand(() => {
        if (view.warmGround(rect)) warm.add(index);
      });
      view.stats.warmMs += performance.now() - began;
      return warm.has(index);
    },
    forget: (index: number): void => {
      warm.delete(index);
    },
    clear: (): void => warm.clear(),
  };
}
