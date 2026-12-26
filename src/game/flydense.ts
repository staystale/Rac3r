// game/flydense.ts - WHERE THE STORY FLY'S DENSER SHEET GOES (?flysharp; game/flyfields.ts,
// game/fieldpath.ts): the sheets are painted at the peak's scale, so on the climb and the landing,
// from the live tiles' hand-over zoom down to a lower one, the ground is the sheet stretched. A
// denser sheet round the camera's way there is painted as finely as the tiles are at the hand-over,
// so the swap to them shows nothing. This works out the rectangle it must cover.
import { smooth } from './flypath.ts';
import type { DenseLook } from './fieldpath.ts';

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
  const to = Math.max(zooms.low, Math.min(...zoomEnds));
  const first = leg.centreAt(shareAtZoom(leg.zoomAt, from));
  const last = leg.centreAt(shareAtZoom(leg.zoomAt, to));
  const half = halfAt(to);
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
