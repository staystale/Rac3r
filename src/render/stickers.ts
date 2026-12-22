// render/stickers.ts - SPONSOR STICKERS on a car's sprite (sponsors.ts holds the pictures). The
// style sample: with ?stickersample=N the player's car wears brand N's sticker on its bonnet. The
// brand rides in the car's looks (',sticker:id,'), so the sprite cache keeps one sprite per
// sticker; the other spots (roof, boot, windscreen strip, doors) come after the style is approved.
import { FIX } from '../core/fixes.ts';
import { SPONSOR_BRANDS, sponsorImage } from '../sponsors.ts';
import type { SpriteCtx } from './carsprite.ts';

const LOOK_PREFIX = ',sticker:';
// art px between the bonnet's front edge and the car's nose (the bumper line and the grille)
const NOSE_GAP_PX = 2;
// where the bonnet starts, as a share of the car's length (render/carsprite.ts paintHatch: its
// shut line; the hatchback's bonnet is then 18 px long and 23 px across)
const BONNET_FROM = 0.70;

/**
 * A car's looks with the sample sticker added (unchanged when the sample is off).
 * @param looks the looks so far
 * @returns the looks to draw it with
 */
export function withSampleSticker(looks: string | undefined): string | undefined {
  const brand = FIX.stickersample ? SPONSOR_BRANDS[FIX.stickersample - 1] : null;
  return brand ? (looks || '') + LOOK_PREFIX + brand.id + ',' : looks;
}

/**
 * Lays the car's sticker on its bonnet, turned a quarter so that it reads ACROSS the car: the
 * sticker's top is towards the windscreen and its bottom towards the nose (the owner's way round),
 * so it is upright when the car points DOWN the screen. The sticker's width runs across the car,
 * its height along the bonnet, centred on it; drawn after the shading so it keeps its own colours.
 * @param spr the painting context
 */
export function paintBonnetSticker(spr: SpriteCtx): void {
  const looks = spr.spec.looks || '';
  const start = looks.indexOf(LOOK_PREFIX);
  if (start < 0) return;
  const brandId = looks.slice(start + LOOK_PREFIX.length, looks.indexOf(',', start + 1));
  const image = sponsorImage(brandId, 'sticker');
  if (!image) return;
  // (a die-cut sticker is as big as its shape, up to STICKER_PX)
  const along = image.naturalHeight, across = image.naturalWidth;
  const bonnetStart = Math.round(spr.lengthPx * BONNET_FROM);
  const bonnetEnd = spr.lengthPx - NOSE_GAP_PX;
  const left = Math.round((bonnetStart + bonnetEnd - along) / 2);
  const top = Math.floor(spr.mid - across / 2 + 0.5);
  // (the sprite canvas has a 2 px margin round the art grid; the matrix is the exact quarter turn:
  // a sticker row v lands in column left + v, a sticker column u in row top + across - 1 - u)
  spr.ctx.save();
  spr.ctx.imageSmoothingEnabled = false;
  spr.ctx.setTransform(0, -1, 1, 0, 2 + left, 2 + top + across);
  spr.ctx.drawImage(image, 0, 0);
  spr.ctx.restore();
}
