// render/stickerspots.ts - WHERE A CAR'S STICKERS GO (stickers.ts spots), found from the car's own
// roof line (render/carprofile.ts: its height along its length, tail 0 to nose 1) and the width of
// its painted body, so every car has them without a table of its own: the bonnet is the low stretch
// ahead of the windscreen, the windscreen strip the slope between it and the roof, the boot the
// low stretch behind the rear screen, the doors the flanks beside the glass (there is no roof
// spot: the race number sits there). An open-wheeler has its engine cover (bonnet) and rear wing
// (boot) only.
import { profileOf, roofAt } from './carprofile.ts';
import type { StickerSpot } from '../stickers.ts';
import { numberRange } from './carsprite.ts';
import type { SpriteCtx } from './carsprite.ts';

/** A spot's room on the art grid: along (start..end, tail to nose), across (top..bottom). */
export interface SpotRect {
  start: number; end: number; top: number; bottom: number;
  // a door: its flank band (top..bottom)
  band?: [number, number];
  // how far the spot may move along when the race number is in its way (start, end)
  reach?: [number, number];
}

// the sprite canvas's margin round the art grid, px (render/carsprite.ts block)
const MARGIN_PX = 2;
// shares of the length the roof line is sampled at
const STEPS = 200;
// m under the top of the roof line that still counts as the roof; over the waist: still glass
const ROOF_BAND_M = 0.07, GLASS_BAND_M = 0.04;
// art px kept clear at the nose and the tail, and between a spot and the body's edge
const NOSE_GAP_PX = 2, EDGE_PX = 2;
// an open-wheeler's sidepods, the stretch of its length the pod stickers lie on (its doors)
const POD_SHARES: [number, number] = [0.3, 0.58];
// share of a half width that the door's band starts at (the flank beside the glass)
const DOOR_FROM = 0.6;

/**
 * The painted body's half width at each art column, px (0 where there is none).
 * @param spr the painting context (its canvas holds the body)
 * @returns the half widths by column
 */
function halfWidths(spr: SpriteCtx): number[] {
  const { ctx, lengthPx, widthPx } = spr;
  const data = ctx.getImageData(MARGIN_PX, MARGIN_PX, lengthPx, widthPx).data;
  const out: number[] = [];
  for (let col = 0; col < lengthPx; col++) {
    let top = -1, bottom = -1;
    for (let row = 0; row < widthPx; row++) {
      if (data[(row * lengthPx + col) * 4 + 3] < 200) continue;
      if (top < 0) top = row;
      bottom = row;
    }
    out.push(top < 0 ? 0 : (bottom - top + 1) / 2);
  }
  return out;
}

/**
 * The room each spot has on a car.
 * @param spr the painting context (body painted, stickers not yet)
 * @returns the rooms by spot (a spot the car has none of is absent)
 */
export function spotRects(spr: SpriteCtx): Partial<Record<StickerSpot, SpotRect>> {
  const { lengthPx, mid, spec } = spr, profile = profileOf(spec), widths = halfWidths(spr);
  const across = (from: number, upto: number): [number, number] => {
    const least = Math.min(...widths.slice(Math.max(0, from), Math.min(lengthPx, upto)));
    const half = Math.max(1, Math.floor(least) - EDGE_PX);
    return [mid - half, mid + half];
  };
  const room = (fromShare: number, upto: number, gap = 0): SpotRect => {
    const start = Math.round(fromShare * lengthPx), end = Math.round(upto * lengthPx) - gap;
    const [top, bottom] = across(start, end);
    return { start, end, top, bottom };
  };
  if (profile.open) {
    // (the nose is only a few px wide: the bonnet spot is the engine cover behind the cockpit)
    const pods = doorBands(spr, widths, POD_SHARES);
    return avoidNumber(spr, { bonnet: room(0.14, 0.5), boot: room(0, 0.07),
      doorL: { ...room(...POD_SHARES), band: pods[0] },
      doorR: { ...room(...POD_SHARES), band: pods[1] } });
  }
  const heights = Array.from({ length: STEPS + 1 }, (unused, step) =>
    roofAt(profile.roof, step / STEPS));
  const ceiling = Math.max(...heights), waist = profile.waist ?? 0.9;
  const roofSteps = heights.map((height, step) => (height >= ceiling - ROOF_BAND_M ? step : -1))
    .filter((step) => step >= 0);
  const roofFrom = roofSteps[0] / STEPS, roofTo = roofSteps[roofSteps.length - 1] / STEPS;
  const glassTop = waist + GLASS_BAND_M;
  const bonnetFrom = heights.findIndex((height, step) => step / STEPS > roofTo
    && height <= glassTop) / STEPS;
  let bootTo = 0.12;
  for (let step = STEPS; step >= 0; step--) {
    if (step / STEPS < roofFrom && heights[step] <= glassTop) { bootTo = step / STEPS; break; }
  }
  const glass = profile.glass ?? [roofFrom, roofTo];
  const bands = doorBands(spr, widths, glass), flank = room(glass[0], glass[1]);
  const spots: Partial<Record<StickerSpot, SpotRect>> = {
    boot: room(0.03, Math.max(0.06, bootTo)),
    doorL: { ...flank, band: bands[0] }, doorR: { ...flank, band: bands[1] },
  };
  spots.boot!.reach = [spots.boot!.start, Math.round(roofFrom * lengthPx)];
  if (bonnetFrom > roofTo) {
    spots.bonnet = room(bonnetFrom, 1, NOSE_GAP_PX);
    spots.bonnet.reach = [Math.round(roofTo * lengthPx), spots.bonnet.end];
    spots.windscreen = room(roofTo, bonnetFrom);
  }
  return avoidNumber(spr, spots);
}

/**
 * Takes the race number's place out of every spot's room: a sticker never covers the number (it
 * sits where the car's number panel goes, a two-digit one reserved even when the car has none yet,
 * so the lift and the race agree). A spot the number is in the way of goes to the LONGER free
 * stretch either side of it, within the spot's reach (a bonnet back to the end of the roof), so
 * it is never a sliver.
 * @param spr the painting context
 * @param spots the rooms
 * @returns the rooms
 */
function avoidNumber(spr: SpriteCtx, spots: Partial<Record<StickerSpot, SpotRect>>):
  Partial<Record<StickerSpot, SpotRect>> {
  const [from, upto] = numberRange(spr.kind, spr.lengthPx);
  for (const spot of Object.keys(spots) as StickerSpot[]) {
    const rect = spots[spot]!;
    if (rect.band || rect.end <= from || rect.start >= upto) continue;
    const [low, high] = rect.reach ?? [rect.start, rect.end];
    if (from - low >= high - upto) [rect.start, rect.end] = [low, from];
    else [rect.start, rect.end] = [upto, high];
  }
  return spots;
}

/**
 * The flank bands a door sticker lies in: the outer share of the body beside the glass, at the
 * top and the bottom of the sprite.
 * @param spr the painting context
 * @param widths the body's half widths by column
 * @param glass the glass's share of the length, tail to nose
 * @returns the two bands (top..bottom)
 */
function doorBands(spr: SpriteCtx, widths: number[], glass: [number, number]): [number, number][] {
  const { mid, lengthPx } = spr;
  const along = widths.slice(Math.round(glass[0] * lengthPx), Math.round(glass[1] * lengthPx));
  const half = Math.min(...along);
  const inner = Math.round(half * DOOR_FROM), outer = Math.max(inner + 1, Math.floor(half) - 1);
  return [[mid - outer, mid - inner], [mid + inner, mid + outer]];
}
