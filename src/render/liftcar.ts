// render/liftcar.ts - THE CAR ON THE GARAGE'S LIFT: the game draws a car's wheels apart from its
// body (they steer), so the lift gets one picture of both, whole or as its damage leaves it.
import { SPRITE_PPM } from './shared.ts';
import { liftTyreY } from './wheelrows.ts';
import { drawTread, treadKey } from './treadlook.ts';
import { isBare } from './carparts.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import {
  drawCarWheels, drawWishbones, drawnSpec, tyreBox, wheelMetrics, wornSprites,
} from './cars.ts';
import type { CarsContext } from './cars.ts';
import type { CarSprite, RenderCar, RenderCarSpec } from './types.ts';

/**
 * An empty canvas for a car and its wheels.
 * @param spec the car as drawn
 * @param sprite its body sprite
 * @returns the canvas, and the rows added above and below the body for the wheels
 */
function liftCanvas(spec: RenderCarSpec, sprite: CarSprite):
  { canvas: HTMLCanvasElement; padY: number } {
  const halfWidth = wheelMetrics(spec, sprite).halfWidth;
  const padY = Math.max(0, Math.ceil(halfWidth + 4 - sprite.Wp / 2));
  const canvas = trackCanvas(document.createElement('canvas'));
  canvas.width = sprite.c.width + 4;
  canvas.height = sprite.c.height + padY * 2;
  return { canvas, padY };
}

/**
 * A hurt car on the lift: its wheels and its body by the game's own drawing of a damaged car
 * (render/cars.ts), on a canvas the size of the whole car's, so it does not jump when repaired.
 * @param carsCtx the shared view and helpers
 * @param car the car, its damage on it
 * @param shown its spec as drawn
 * @returns the composite sprite
 */
function hurtCarWithWheels(carsCtx: CarsContext, car: RenderCar, shown: RenderCarSpec) {
  const { clean, hurt, lost, sprite } = wornSprites(carsCtx, car, shown);
  const { canvas, padY } = liftCanvas(shown, clean), ctx = canvas.getContext('2d')!;
  const left = Math.round((canvas.width - sprite.c.width) / 2);
  const top = Math.round((canvas.height - sprite.c.height) / 2), { view } = carsCtx;
  // (the car's middle, where the body's pixels land on whole ones)
  ctx.translate(left + sprite.Lp / 2 + 2, top + sprite.Wp / 2 + 2);
  const keep = view.ctx;
  view.ctx = ctx;
  try { drawCarWheels(carsCtx, car, sprite, lost, hurt); } finally { view.ctx = keep; }
  ctx.drawImage(sprite.c, -sprite.Lp / 2 - 2, -sprite.Wp / 2 - 2);
  return { c: canvas, Lp: clean.Lp, Wp: clean.Wp + padY * 2 };
}

/**
 * The GARAGE lift: the body sprite only carries the body — the game draws the wheels separately
 * (they steer) — so the lift gets a composite: wheels as drawPixelCar draws them, then the body.
 * Same { c, Lp, Wp } shape; cached per car.
 * @param carsCtx the shared view and helpers
 * @param spec the car spec
 * @param hurt the car wearing the damage to show (?damagelook; none: whole)
 * @returns the composite sprite
 */
export function pixelCarWithWheels(carsCtx: CarsContext, spec: RenderCarSpec,
  hurt?: RenderCar) {
  const { pixelCar, faceCache } = carsCtx;
  // (the key is of the car as drawn: its looks hold the stickers)
  const carSpec = drawnSpec(spec);
  if (hurt) return hurtCarWithWheels(carsCtx, hurt, carSpec);
  const key = 'wheels:' + spec.id + spec.paint + spec.trim + (spec.third || '') + (spec.rim || '')
    + (spec.num || 0) + (carSpec.looks || '') + treadKey(spec.tyre);
  if (faceCache.has(key)) return faceCache.get(key);
  const sprite = pixelCar(carSpec);
  const { canvas, padY } = liftCanvas(carSpec, sprite);
  const gctx = canvas.getContext('2d')!, midX = canvas.width / 2, midY = canvas.height / 2;
  // (the arms are drawn on whole pixels: on the half pixel an odd-sized sprite's centre is, a
  // one px line smears to two pale half-strength lines)
  const armsX = Math.floor(midX), armsY = Math.floor(midY);
  for (const [axleX, side] of [
    [carSpec.lf, -1], [carSpec.lf, 1], [-carSpec.lr, -1], [-carSpec.lr, 1],
  ]) {
    const axleHalf = wheelMetrics(carSpec, sprite, axleX < 0).halfWidth;
    const { len: tyreLen, wid: tyreWid } = tyreBox(carSpec, axleX < 0),
      x = Math.round(midX + axleX * SPRITE_PPM), y = liftTyreY(midY, side, axleHalf, tyreWid);
    if (isBare(carSpec)) {
      gctx.save();
      gctx.translate(armsX, armsY);
      drawWishbones(gctx, carSpec, axleX, side, 0, axleHalf);
      gctx.restore();
    }
    if (drawTread(gctx, carSpec.tyre, tyreLen, tyreWid, x, y)) continue;
    gctx.fillStyle = '#16171c';
    gctx.fillRect(x - tyreLen / 2, y - tyreWid / 2, tyreLen, tyreWid);
    gctx.fillStyle = '#3a3d47';
    gctx.fillRect(x - tyreLen / 2 + 2, y - tyreWid / 2, tyreLen - 4, 1);
  }
  gctx.drawImage(
    sprite.c, Math.round(midX - sprite.c.width / 2), Math.round(midY - sprite.c.height / 2),
  );
  const out = { c: canvas, Lp: sprite.Lp, Wp: sprite.Wp + padY * 2 };
  faceCache.set(key, out);
  return out;
}
