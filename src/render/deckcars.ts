// render/deckcars.ts - THE CARS ON A LOADED TRANSPORTER (?cargoloose; physics/loadcars.ts). Each is
// a real roster car drawn with its own road sprite at its place on its deck, in one line nose to
// tail: the lower deck's first and a little darker, the upper deck's over them with a soft shadow.
// A car that has come off (the piece's aboard false) is not drawn. The context is the trailer's: at
// its middle, turned to its heading, scaled to sprite pixels.
import { FIX } from '../core/fixes.ts';
import type { CargoLoad } from '../physics/cargoloose.ts';
import { makeCar } from '../vehicle.ts';
import { drawnSpec } from './cars.ts';
import { drawDeckPieces } from './deckpieces.ts';
import { SPRITE_PPM } from './shared.ts';
import type { CarSprite, RenderCarSpec } from './types.ts';

/** What the drawing needs of the cars layer. */
interface DeckCtx {
  view: { ctx: CanvasRenderingContext2D };
  pixelCar: (spec: RenderCarSpec) => CarSprite;
  silhouette: (canvas: CarSprite['c']) => HTMLCanvasElement;
}

// the roster cars' specs, made once
const SPECS = new Map<string, RenderCarSpec>();
const specOf = (carId: string): RenderCarSpec => {
  let spec = SPECS.get(carId);
  if (!spec) {
    spec = makeCar(carId).spec as unknown as RenderCarSpec;
    SPECS.set(carId, spec);
  }
  return spec;
};

// the share of its colour a lower-deck car shows (the upper deck's shade over it), the upper deck
// car's shadow offset, px, and its strength
const LOWER_SHADE = 0.4, SHADOW_PX = 3, SHADOW_ALPHA = 0.3;

/**
 * Draws the cars aboard a trailer.
 * @param carsCtx the cars layer's view and sprite helpers
 * @param trailer the trailer being drawn (its load)
 */
export function drawDeckCars(carsCtx: DeckCtx, trailer: object): void {
  const load = (trailer as { load?: CargoLoad }).load;
  if (!FIX.cargoloose || !load) return;
  const ctx = carsCtx.view.ctx;
  // (a flatbed's pallets, pipes, logs and container, piece by piece)
  drawDeckPieces(ctx, trailer);
  for (const deck of ['lower', 'upper']) {
    for (const piece of load.pieces) {
      if (!piece.aboard || !piece.carId || piece.deck !== deck) continue;
      const sprite = carsCtx.pixelCar(drawnSpec(specOf(piece.carId)));
      const left = -sprite.Lp / 2 - 2, top = -sprite.Wp / 2 - 2;
      ctx.save();
      ctx.translate((piece.along + piece.slide) * SPRITE_PPM,
        (piece.across + (piece.cross ?? 0) * (piece.side ?? 1)) * SPRITE_PPM);
      if (deck === 'upper') {
        ctx.globalAlpha = SHADOW_ALPHA;
        ctx.drawImage(carsCtx.silhouette(sprite.c), left + SHADOW_PX, top + SHADOW_PX);
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(sprite.c, left, top);
      if (deck === 'lower') {
        ctx.globalAlpha = LOWER_SHADE;
        ctx.drawImage(carsCtx.silhouette(sprite.c), left, top);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  }
}
