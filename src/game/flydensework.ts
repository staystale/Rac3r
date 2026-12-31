// game/flydensework.ts - THE DENSER SHEET, THE VEIL AND THE HOME'S COVER FIELD ON A TRIP
// (?flysharp; game/flyfields.ts): where the denser sheet is planned and painted, how much of it
// still veils the ground on the landing, and the cover field's chunks made ahead of it.
import { FIX } from '../core/fixes.ts';
import { game, shared } from './state.ts';
import { climbLeg, denseZone, shareAtZoom } from './flydense.ts';
import { easeFly, smooth, speedShare, zoomBetween } from './flypath.ts';
import { halfGround, landingPlace, SHEETS_FROM_ZOOM } from './flytrip.ts';
import type { DenseLeg, DenseLook } from './flydense.ts';
import type { Spot, Trip } from './flytrip.ts';

// ?flysharp: ms the denser sheet takes to fade off the live ground after the tiles take over, and
// the share of the level's own zoom the denser sheet is kept ready up to (its last frame)
export const VEIL_MS = 500, VEIL_TOP_SHARE = 1.02, VEIL_TAP_MS = 100;
// m added round the home's view for the cover field's chunks made ahead of the landing
const HOME_WARM_MARGIN_M = 12;
// ?flysharp: the denser sheet serves from the tiles' hand-over zoom down to this zoom (the stretch
// of the sheets there is at most 1.5 x); the memory it may take (MB); m added round its ground for
// a camera that is only predicted
export const DENSE_FROM_ZOOM = 0.19;
const DENSE_MOST_MB = 14, DENSE_MARGIN_M = 10;
// steps the climb's metres are summed over for the denser sheet's place
const CLIMB_METRE_STEPS = 24;

/** @returns the ground the camera shows at a zoom where the denser sheet serves, else undefined */
export function denseLook(one: Trip, zoom: number, camera: Spot,
  top = SHEETS_FROM_ZOOM): DenseLook | undefined {
  if (!FIX.flysharp || zoom >= top || zoom < DENSE_FROM_ZOOM) return undefined;
  const half = halfGround(one, zoom);
  return { ...camera, halfWideM: half.across, halfHighM: half.down };
}

/**
 * ?flysharp: how much of the denser sheet still lies over the live ground on the landing: all of
 * it when the zoom reaches the one the tiles take over at, none VEIL_MS later (that is past the
 * landing's end when the level's own zoom is near), so the water, snow, stripes and wet look the
 * tiles bring come up as it fades.
 * @param one the trip
 * @param zoom the zoom now
 * @returns 0..1
 */
export function veilAt(one: Trip, zoom: number): number {
  // (?flyworld: the sheets are the tiles' own painting: nothing to veil)
  if (FIX.flyworld || zoom < SHEETS_FROM_ZOOM) return 0;
  if (one.veilFromMs < 0) {
    one.veilFromMs = one.phaseMs;
    shared.renderer.flyView.stats.fieldMissingAtVeil = shared.renderer.flyView.stats.fieldMissing;
  }
  const veil = 1 - smooth((one.phaseMs - one.veilFromMs) / (VEIL_MS * one.plan.slow));
  if (one.tapMs < 0) return veil;
  // (a tap: what was left goes in VEIL_TAP_MS)
  return Math.min(veil, one.tapVeil * (1 - (one.phaseMs - one.tapMs) / VEIL_TAP_MS));
}

/** @returns the camera over the climb, as stepClimb moves it */
function climbDenseLeg(one: Trip): DenseLeg {
  const { plan, from } = one, start = plan.zoomNow();
  const metresAt = (share: number): number => {
    let metres = 0;
    for (let index = 0; index < CLIMB_METRE_STEPS; index++) {
      const along = (index + 0.5) / CLIMB_METRE_STEPS * share;
      const zoom = zoomBetween(start, plan.peakZoom, easeFly(along));
      metres += plan.cruise * speedShare(along) * (plan.liftMs / 1000) * (share / CLIMB_METRE_STEPS)
        / (plan.basePpm() * zoom);
    }
    return metres;
  };
  return climbLeg({ startZoom: start, peakZoom: plan.peakZoom, zoomBetween, metresAt,
    line: from, view: plan.view(), way: plan.way });
}

// ?flyworld: m, and s of the car's own speed, the climb's view may lie further back than reckoned
const BEHIND_M = 8, BEHIND_S = 0.6;

/** @returns the world y no frame of a climb north shows a sheet's ground south of */
export function climbSouthY(one: Trip): number {
  const leg = climbDenseLeg(one), { car } = game;
  let southY = -Infinity;
  for (let index = 0; index <= CLIMB_METRE_STEPS; index++) {
    const share = index / CLIMB_METRE_STEPS, zoom = leg.zoomAt(share);
    if (zoom >= SHEETS_FROM_ZOOM) continue;
    southY = Math.max(southY, leg.centreAt(share).y + halfGround(one, zoom).down);
  }
  return southY + BEHIND_M + BEHIND_S * Math.hypot(car.vx, car.vy);
}

/** Notes the least ground painted past the screen's south edge on a climb north (the tools). */
export function noteSouth(line: Spot, share: number, zoom: number, one: Trip): void {
  const { southY } = one.path.leg(), { stats } = shared.renderer.flyView;
  if (southY === undefined || zoom >= SHEETS_FROM_ZOOM) return;
  const y = line.y + (one.plan.view().y - line.y) * share - (one.metres - one.startM);
  stats.southSlackM = Math.min(stats.southSlackM, southY - y - halfGround(one, zoom).down);
}

/** @returns the camera over the landing, as stepLanding moves it */
function landDenseLeg(one: Trip): DenseLeg {
  return { zoomAt: (share) => landingPlace(one, share).zoom,
    centreAt: (share) => ({ x: one.home.x, y: one.home.y + landingPlace(one, share).offset }) };
}

/**
 * ?flysharp: makes the cover field's chunks (the water, snow and ice lying) over the home's view
 * at the zoom the tiles take over at, a frame's budget at a time, so the live tiles find them made
 * and the lying cover does not fill in after the landing.
 * @param one the trip
 * @returns true while chunks are still missing
 */
export function warmHome(one: Trip): boolean {
  if (!FIX.flysharp || !one.isLeft || !one.landing.length) return false;
  const { flyView } = shared.renderer, { stats } = flyView;
  // (?flyworld: with cover lying the live view makes its own all the way down: made ahead, they
  // and the land flown over took each other's places in the grid, again and again)
  if (FIX.flyworld && flyView.isFieldShown()) return false;
  const leg = landDenseLeg(one);
  const centre = leg.centreAt(shareAtZoom(leg.zoomAt, SHEETS_FROM_ZOOM));
  const half = halfGround(one, SHEETS_FROM_ZOOM);
  const reach = { across: half.across + HOME_WARM_MARGIN_M, down: half.down + HOME_WARM_MARGIN_M };
  const warm = () => {
    stats.fieldMissing = flyView.warmField({ x0: centre.x - reach.across,
      y0: centre.y - reach.down, x1: centre.x + reach.across, y1: centre.y + reach.down });
  };
  // (under the fields, on the grid that is the live view's from the take-over on)
  if (FIX.flyworld && shared.flyCovers) one.path.inLand(() => flyView.inFarLand(warm));
  else warm();
  return stats.fieldMissing > 0;
}

/**
 * ?flysharp: paints a band of the denser sheet of a leg (started with its first band).
 * @param one the trip
 * @param kind the leg
 * @returns true when a band was painted
 */
export function paintDense(one: Trip, kind: 'climb' | 'landing'): boolean {
  if (!FIX.flysharp) return false;
  const { stats } = shared.renderer.flyView;
  if (one.denseKind !== kind) {
    one.denseKind = kind;
    const leg = kind === 'climb' ? climbDenseLeg(one) : landDenseLeg(one);
    const high = kind === 'landing' ? Math.max(SHEETS_FROM_ZOOM, one.plan.zoomNow())
      : SHEETS_FROM_ZOOM;
    const zone = denseZone(leg, { high, low: DENSE_FROM_ZOOM },
      (zoom) => halfGround(one, zoom), DENSE_MARGIN_M);
    const artPerM = one.size.artPerM * SHEETS_FROM_ZOOM / one.plan.peakZoom;
    const megabytes = zone ? one.path.dense.start(zone, artPerM, DENSE_MOST_MB) : 0;
    if (zone && !megabytes) stats.denseSkipped++;
    stats.denseMb = Math.max(stats.denseMb, megabytes);
  }
  return one.path.dense.paint();
}
