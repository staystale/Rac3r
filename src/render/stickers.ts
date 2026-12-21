// render/stickers.ts - SPONSOR STICKERS on a car's sprite (sponsors.ts holds the pictures). The
// style sample: with ?stickersample=N the player's car wears brand N's sticker on its bonnet. The
// brand rides in the car's looks (',sticker:id,'), so the sprite cache keeps one sprite per
// sticker; the other spots (roof, boot, windscreen strip, doors) come after the style is approved.
import { FIX } from '../core/fixes.ts';
import { SPONSOR_BRANDS, STICKER_PX, sponsorImage } from '../sponsors.ts';
import type { SpriteCtx } from './carsprite.ts';

const LOOK_PREFIX = ',sticker:';
// art px between the sticker's front edge and the car's nose (the bumper line and the grille)
const NOSE_GAP_PX = 2;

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
 * Lays the car's sticker on its bonnet: the front of the sticker towards the nose, centred
 * across the car, drawn after the shading so it keeps its own colours.
 * @param spr the painting context
 */
export function paintBonnetSticker(spr: SpriteCtx): void {
  const looks = spr.spec.looks || '';
  const start = looks.indexOf(LOOK_PREFIX);
  if (start < 0) return;
  const brandId = looks.slice(start + LOOK_PREFIX.length, looks.indexOf(',', start + 1));
  const image = sponsorImage(brandId, 'sticker');
  if (!image) return;
  const left = spr.lengthPx - NOSE_GAP_PX - STICKER_PX.width;
  const top = Math.round(spr.mid) - Math.floor(STICKER_PX.height / 2);
  // (the sprite canvas has a 2 px margin round the art grid)
  spr.ctx.drawImage(image, 2 + left, 2 + top);
}
