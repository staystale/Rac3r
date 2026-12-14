// render/roadcars.ts - A REAL ROSTER CAR STANDING AS A LOOSE OBJECT (a 'banger' that carries a
// carId, the Test Centre's parked cars): drawn with the car's own road sprite in its own livery,
// as the cars on a transporter's deck are (render/deckcars.ts), so a parked car looks like the
// cars that drive. It is a loose object, so it has the car's real mass, takes a hit as a car does
// and sleeps while it stands.
import { makeCar } from '../vehicle.ts';
import { drawnSpec } from './cars.ts';
import { SPRITE_PPM } from './shared.ts';
import type { CarSprite, RenderCarSpec } from './types.ts';

/** What the drawing needs of the renderer: the sprite and its shadow shape. */
export interface RoadCarHelpers {
  PPMz: () => number;
  pixelCar: (spec: RenderCarSpec) => CarSprite;
  silhouette: (canvas: CarSprite['c']) => HTMLCanvasElement;
}

// the roster cars' specs, made once
const SPECS = new Map<string, RenderCarSpec>();
// the shadow's offset, px of sprite, and its strength
const SHADOW_PX = 2, SHADOW_ALPHA = 0.32;

/**
 * Draws a standing roster car at the loose object's place (the canvas already at its centre).
 * @param view the canvas context of the view
 * @param helpers the sprite makers and the pixels per metre
 * @param carId the roster car
 * @param paint its livery colour, or undefined for the roster's own
 * @param headingRad the way it faces, radians
 */
export function drawRoadCar(view: CanvasRenderingContext2D, helpers: RoadCarHelpers,
  carId: string, paint: string | undefined, headingRad: number): void {
  let spec = SPECS.get(carId);
  if (!spec) {
    spec = makeCar(carId).spec as unknown as RenderCarSpec;
    SPECS.set(carId, spec);
  }
  const sprite = helpers.pixelCar(drawnSpec(paint ? { ...spec, paint } : spec));
  const unit = helpers.PPMz() / SPRITE_PPM;
  view.rotate(headingRad);
  view.scale(unit, unit);
  const left = -sprite.Lp / 2 - 2, top = -sprite.Wp / 2 - 2;
  view.globalAlpha = SHADOW_ALPHA;
  view.drawImage(helpers.silhouette(sprite.c), left + SHADOW_PX, top + SHADOW_PX);
  view.globalAlpha = 1;
  view.drawImage(sprite.c, left, top);
}
