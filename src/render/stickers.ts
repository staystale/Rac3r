// render/stickers.ts - SPONSOR AND MAKER STICKERS on a car's sprite (sponsors.ts holds the
// pictures, stickers.ts the spots and what a car wears). The brands ride in the car's looks
// (',stk:spot:brand,'), so the sprite cache keeps one sprite per set of stickers. The style sample
// (?stickersample=N) puts brand N on the player's bonnet; the sticker editor (?stickers) puts one
// brand on each spot of the player's car (menu/stickershop.ts).
import { FIX } from '../core/fixes.ts';
import { SPONSOR_BRANDS, sponsorImage } from '../sponsors.ts';
import { STICKER_SPOTS, stickersInLooks } from '../stickers.ts';
import { spotRects } from './stickerspots.ts';
import { shrunkSticker } from './stickershrink.ts';
import type { StickerSpot } from '../stickers.ts';
import type { SpotRect } from './stickerspots.ts';
import type { SpriteCtx } from './carsprite.ts';

// the sprite canvas has a 2 px margin round the art grid (render/carsprite.ts block)
const MARGIN_PX = 2;
// a sticker is not drawn smaller than this, px along and across
const LEAST_PX = 2;

/**
 * A car's looks with the sample sticker added (unchanged when the sample is off).
 * @param looks the looks so far
 * @returns the looks to draw it with
 */
export function withSampleSticker(looks: string | undefined): string | undefined {
  const brand = FIX.stickersample ? SPONSOR_BRANDS[FIX.stickersample - 1] : null;
  return brand ? (looks || '') + ',stk:bonnet:' + brand.id + ',' : looks;
}

/**
 * Draws a picture scaled down to fit (never up), with smoothing only while it shrinks.
 * @param spr the painting context
 * @param image the sticker
 * @param place the art grid px of its top left (turned: of the box it fills) and its drawn width
 *   and height as the picture is (turned: its width runs across the car)
 * @param turned the quarter turn that makes it read across the car (top towards the windscreen)
 */
function drawSticker(spr: SpriteCtx, image: HTMLImageElement,
  place: { left: number; top: number; wide: number; high: number }, turned: boolean): void {
  const { ctx } = spr, { left, top, wide, high } = place;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const picture = shrunkSticker(image, wide, high);
  if (turned) {
    // (the exact quarter turn: a sticker row v lands in column left + v, a sticker column u in
    // row top + wide - 1 - u)
    ctx.setTransform(0, -1, 1, 0, MARGIN_PX + left, MARGIN_PX + top + wide);
    ctx.drawImage(picture, 0, 0, wide, high);
  } else {
    ctx.drawImage(picture, MARGIN_PX + left, MARGIN_PX + top, wide, high);
  }
  ctx.restore();
}

/**
 * A sticker lying across a spot: turned a quarter so that it reads ACROSS the car (its top towards
 * the windscreen, upright when the car points down the screen), centred, as big as its own size
 * allows and no bigger than the room.
 * @param spr the painting context
 * @param image the sticker
 * @param rect the spot's room
 */
function layAcross(spr: SpriteCtx, image: HTMLImageElement, rect: SpotRect): void {
  const roomAlong = rect.end - rect.start, roomAcross = rect.bottom - rect.top + 1;
  // (the sticker's width runs across the car, its height along it)
  const scale = Math.min(1, roomAlong / image.naturalHeight, roomAcross / image.naturalWidth);
  const high = Math.round(image.naturalHeight * scale);
  const wide = Math.round(image.naturalWidth * scale);
  if (high < LEAST_PX || wide < LEAST_PX) return;
  const left = Math.round((rect.start + rect.end - high) / 2);
  const top = Math.floor(spr.mid - wide / 2 + 0.5);
  drawSticker(spr, image, { left, top, wide, high }, true);
}

/**
 * A sticker on one door, reading along the car, scaled to its flank band.
 * @param spr the painting context
 * @param image the sticker
 * @param rect the door's room (its band)
 */
function layOnDoor(spr: SpriteCtx, image: HTMLImageElement, rect: SpotRect): void {
  for (const [from, upto] of rect.band ? [rect.band] : []) {
    const roomAlong = rect.end - rect.start, roomAcross = upto - from + 1;
    const scale = Math.min(1, roomAlong / image.naturalWidth, roomAcross / image.naturalHeight);
    const wide = Math.round(image.naturalWidth * scale);
    const high = Math.round(image.naturalHeight * scale);
    if (wide < LEAST_PX || high < 1) continue;
    drawSticker(spr, image, { left: Math.round((rect.start + rect.end - wide) / 2),
      top: Math.round(from), wide, high }, false);
  }
}

/**
 * Lays the car's stickers on it, after the shading so they keep their own colours: one brand a
 * spot (bonnet, boot or wing, windscreen strip, each door).
 * @param spr the painting context
 */
export function paintStickers(spr: SpriteCtx): void {
  const worn = stickersInLooks(spr.spec.looks);
  if (!STICKER_SPOTS.some((spot) => worn[spot.id])) return;
  const rects = spotRects(spr);
  for (const { id } of STICKER_SPOTS) {
    const brandId = worn[id as StickerSpot], rect = rects[id as StickerSpot];
    const image = brandId ? sponsorImage(brandId, 'sticker') : null;
    if (!image || !rect) continue;
    if (rect.band) layOnDoor(spr, image, rect);
    else layAcross(spr, image, rect);
  }
}
