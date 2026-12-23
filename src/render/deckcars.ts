// render/deckcars.ts - THE CARS ON A LOADED TRANSPORTER (physics/loadcars.ts). Each is
// a real roster car drawn with its own road sprite at its place on its deck, in one line nose to
// tail: the lower deck's first and a little darker, the upper deck's over them with a soft shadow.
// A car that has come off (the piece's aboard false) is not drawn. The context is the trailer's: at
// its middle, turned to its heading, scaled to sprite pixels.
import { leanOf, rowOf, type DeckBody } from '../physics/cargodeck.ts';
import type { CargoLoad, LoadPiece } from '../physics/cargoloose.ts';
import { makeCar } from '../vehicle.ts';
import { drawnSpec } from './cars.ts';
import { drawDeckPieces } from './deckpieces.ts';
import { drawRolledBody, prepareBody } from './rollbody.ts';
import { SPRITE_PPM } from './shared.ts';
import type { CarSprite, RenderCar, RenderCarSpec } from './types.ts';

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
// px: the shadow offset of a car rolled with its trailer
const ROLLED_SHADOW_PX = 2;

// a car aboard a rolled trailer is drawn as a rolled body of its own (the road car's, render/
// rollbody.ts), turned with the trailer: one stand-in a piece, made once
const STAND_INS = new WeakMap<LoadPiece, RenderCar>();

/**
 * The cars aboard a TIPPING or rolled trailer: each is turned with the trailer about its middle,
 * so it tips with the trailer, lies side-on beside it and stays in view until it rolls off. The
 * context is the trailer's, as drawDeckCars's.
 * @param carsCtx the cars layer's view and sprite helpers
 * @param trailer the trailer being drawn (its load and roll)
 * @param load its load
 */
function drawRolledDeckCars(carsCtx: DeckCtx, trailer: object, load: CargoLoad): void {
  const lean = leanOf(trailer as DeckBody);
  const phi = (trailer as DeckBody).roll?.phi ?? 0;
  for (const deck of ['lower', 'upper']) {
    for (const piece of load.pieces) {
      if (!piece.aboard || !piece.carId || piece.deck !== deck) continue;
      const spec = drawnSpec(specOf(piece.carId)), sprite = carsCtx.pixelCar(spec);
      let standIn = STAND_INS.get(piece);
      if (!standIn) {
        standIn = { roll: { phi }, heading: 0, vx: 0, vy: 0 } as unknown as RenderCar;
        STAND_INS.set(piece, standIn);
        prepareBody(sprite);
      }
      standIn.roll!.phi = phi;
      const ctx = carsCtx.view.ctx;
      ctx.save();
      ctx.translate((piece.along + piece.slide) * SPRITE_PPM, rowOf(piece, lean) * SPRITE_PPM);
      drawRolledBody(ctx, standIn, spec, [sprite, sprite], ROLLED_SHADOW_PX);
      ctx.restore();
    }
  }
}

/** m a car on a car trailer's deck sits ahead of the deck's middle (the ramps are at the tail). */
const DECK_CAR_FORWARD_M = 0.2;

/**
 * Draws the roster car a car trailer carries (its deckCar, picked when it was hitched) over its
 * deck, nose forward, with two yellow straps across it. A tipped trailer shows the painted side
 * instead (render/cargoroll.ts).
 * @param carsCtx the cars layer's view and sprite helpers
 * @param trailer the trailer being drawn (its context is as drawDeckCars's: at the body's
 *   middle, which is its centre of gravity)
 */
export function drawTowedCar(carsCtx: DeckCtx, trailer: object): void {
  const carId = (trailer as { deckCar?: string }).deckCar;
  if (!carId) return;
  const ctx = carsCtx.view.ctx, sprite = carsCtx.pixelCar(drawnSpec(specOf(carId)));
  const forward = DECK_CAR_FORWARD_M * SPRITE_PPM;
  ctx.drawImage(sprite.c, -sprite.Lp / 2 - 2 + forward, -sprite.Wp / 2 - 2);
  const deckWide = ((trailer as { spec?: { wid: number } }).spec?.wid ?? 2) * SPRITE_PPM;
  ctx.fillStyle = '#e0b834';
  for (const along of [-0.12, 0.2]) {
    ctx.fillRect(forward + along * sprite.Lp, -deckWide / 2 + 1, 1, deckWide - 2);
  }
}

/**
 * Draws the cars aboard a trailer.
 * @param carsCtx the cars layer's view and sprite helpers
 * @param trailer the trailer being drawn (its load)
 */
export function drawDeckCars(carsCtx: DeckCtx, trailer: object): void {
  const load = (trailer as { load?: CargoLoad }).load;
  if (!load) return;
  if ((trailer as DeckBody).roll?.phi) {
    drawDeckPieces(carsCtx.view.ctx, trailer, leanOf(trailer as DeckBody));
    drawRolledDeckCars(carsCtx, trailer, load);
    return;
  }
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
