// render/carsideview.ts - A CAR SEEN FROM ITS SIDE for the garage's preview (the sticker editor and
// the paint shop): the side picture the rolled car uses (render/carprofile.ts paintSideProfile:
// roof line, glass, wheels, paint, rims, the colours of the car's own top sprite on that side),
// the right flank with the nose to the right, the left flank turned round, and the DOORS sticker on
// the door panel. The top view is the car's own sprite (render/cars.ts pixelCarWithWheels).
import { SPRITE_PPM } from './shared.ts';
import { paintSideProfile, profileOf } from './carprofile.ts';
import { accentsOf } from './rollbody.ts';
import { sponsorImage } from '../sponsors.ts';
import { stickersInLooks } from '../stickers.ts';
import type { CarSprite, RenderCarSpec } from './types.ts';

/** The flank a side view shows. */
export type Flank = 'left' | 'right';

// px of the side picture's margin (carprofile.ts pictureOf), and the door's inset
const MARGIN_PX = 2;

/**
 * The DOORS sticker on a side picture's door panel: between the glass's ends along, and from the
 * waist down to the sill, shrunk to fit, never enlarged.
 * @param ctx the picture's canvas
 * @param spec the car as drawn (its looks hold the stickers)
 * @param size the picture: its length and height without the margin
 * @param flipped the picture was turned round (the left flank)
 */
function paintDoor(ctx: CanvasRenderingContext2D, spec: RenderCarSpec,
  size: { length: number; height: number }, flipped: boolean): void {
  const brandId = stickersInLooks(spec.looks)[flipped ? 'doorL' : 'doorR'], image = brandId
    ? sponsorImage(brandId, 'sticker') : null;
  const profile = profileOf(spec);
  if (!image || profile.open) return;
  const scale = (spec.len * SPRITE_PPM) / profile.len, glass = profile.glass ?? [0.3, 0.6];
  const waist = (profile.waist ?? 0.9) * scale, sill = Math.max(1, (spec.rideH ?? 0.13) * scale);
  const left = glass[0] * size.length, wide = (glass[1] - glass[0]) * size.length;
  const top = size.height - waist + 1, high = waist - sill - 2;
  const fit = Math.min(1, wide / image.naturalWidth, high / image.naturalHeight);
  const drawW = Math.round(image.naturalWidth * fit), drawH = Math.round(image.naturalHeight * fit);
  if (drawW < 2 || drawH < 2) return;
  const x = left + (wide - drawW) / 2;
  ctx.save();
  ctx.imageSmoothingEnabled = fit < 1;
  ctx.imageSmoothingQuality = 'high';
  const atX = flipped ? size.length + 2 * MARGIN_PX - (MARGIN_PX + x + drawW) : MARGIN_PX + x;
  ctx.drawImage(image, Math.round(atX), Math.round(MARGIN_PX + top + (high - drawH) / 2), drawW,
    drawH);
  ctx.restore();
}

/**
 * The car from the side, nose to the right (the right flank) or to the left (the left).
 * @param spec the car as drawn (render/cars.ts drawnSpec)
 * @param top its top sprite (its colours along the flank)
 * @param flank which side
 * @returns the picture, wrapped as the lift draws a sprite
 */
export function sideView(spec: RenderCarSpec, top: CarSprite,
  flank: Flank): { c: HTMLCanvasElement } {
  const canvasTop = top.c as HTMLCanvasElement;
  const pixels = canvasTop.getContext('2d')!.getImageData(0, 0, canvasTop.width, canvasTop.height);
  const picture = paintSideProfile(spec, accentsOf(pixels, top.Lp, flank === 'right'));
  const flat = document.createElement('canvas');
  flat.width = picture.img.width;
  flat.height = picture.img.height;
  flat.getContext('2d')!.putImageData(picture.img, 0, 0);
  const out = document.createElement('canvas');
  out.width = flat.width;
  out.height = flat.height;
  const ctx = out.getContext('2d')!;
  if (flank === 'left') {
    ctx.translate(out.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(flat, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  paintDoor(ctx, spec, { length: picture.Lp, height: picture.Hp }, flank === 'left');
  return { c: out };
}
