// render/cardrawstat.ts - WAS THE PLAYER'S CAR DRAWN? (with ?report=1; the counts cost a few
// number writes a frame). Every frame the player's car is drawn through drawPixelCar (cars.ts);
// a frame in which it was not reached (a skipped or failed draw), or reached with a sprite of no
// size or a transform that is not finite, is counted as missed, and the numbers it was drawn
// with are kept for the post (ui/report.ts), which tools/phonereport.mjs prints.
import { SPRITE_GUARD } from './spriteguard.ts';
import { canvasCount, heldMb } from '../core/memorybudget.ts';

/** The names of the numbers kept for a frame, in order. */
export const CAR_DRAW_FIELDS = ['x', 'y', 'heading', 'screenX', 'screenY', 'spriteW', 'spriteH',
  'rolling', 'alpha', 'zoomPxPerM'] as const;
const FIELDS = CAR_DRAW_FIELDS.length;

const COUNT = { frames: 0, missed: 0 };
// the numbers of the latest frame, and of the latest missed one
const LAST = new Float64Array(FIELDS), WORST = new Float64Array(FIELDS);
let haveWorst = false, player: object | null = null, noted = false, expected = true;

/**
 * Whether the player's car is meant to be drawn this frame (not in the camera's fly-in over the
 * whole level): a frame it is not meant to be drawn in is not counted.
 * @param isMeant true when it is
 */
export function markCarExpected(isMeant: boolean) {
  expected = isMeant;
}

/**
 * Starts the player's car draw of this frame.
 * @param car the player's car
 */
export function beginPlayerDraw(car: object) {
  player = car;
  noted = false;
}

/**
 * Ends the player's car draw of this frame (also after one that threw): none noted is a miss.
 * @param car the player's car
 */
export function endPlayerDraw(car: { x: number; y: number; heading: number }) {
  if (!player) return;
  if (!expected) {
    player = null;
    return;
  }
  COUNT.frames++;
  if (!noted) {
    COUNT.missed++;
    haveWorst = true;
    WORST.fill(NaN);
    WORST[0] = car.x;
    WORST[1] = car.y;
    WORST[2] = car.heading;
  }
  player = null;
}

/**
 * Notes how the player's car was drawn (called from drawPixelCar for every car; only the player's
 * is kept).
 * @param car the car drawn
 * @param sprite the sprite canvas drawn
 * @param screenX where it is drawn, css px
 * @param screenY where it is drawn, css px
 * @param heading its heading, rad
 * @param zoom css px a metre (the scale it is drawn at follows it)
 * @param alpha the shadow's alpha
 */
export function notePlayerDraw(car: { x: number; y: number; roll?: { phi?: number } | null },
  sprite: HTMLCanvasElement, screenX: number, screenY: number, heading: number,
  zoom: number, alpha: number) {
  if (car !== player) return;
  noted = true;
  const values = [car.x, car.y, heading, screenX, screenY, sprite.width, sprite.height,
    car.roll && car.roll.phi ? 1 : 0, alpha, zoom];
  for (let i = 0; i < FIELDS; i++) LAST[i] = values[i];
  const sound = sprite.width > 0 && sprite.height > 0 && Number.isFinite(screenX + screenY
    + heading + zoom + alpha + car.x + car.y);
  if (sound) return;
  COUNT.missed++;
  haveWorst = true;
  WORST.set(LAST);
}

const named = (values: Float64Array) => Object.fromEntries(CAR_DRAW_FIELDS.map((name, i) =>
  [name, Number.isFinite(values[i]) ? Math.round(values[i] * 1000) / 1000 : null]));

/**
 * What the post carries, and a new count: frames the player's car was handled, how many were
 * missed, the sprite guard's rebuilds, the numbers of the latest missed frame and of the latest
 * frame, the game's memory count and live canvases.
 * @param level the level id
 * @returns the numbers
 */
export function takeCarDrawStats(level: string) {
  const stats = { level, frames: COUNT.frames, missed: COUNT.missed,
    rebuilt: SPRITE_GUARD.rebuilt, worst: haveWorst ? named(WORST) : null, last: named(LAST),
    heldMb: Math.round(heldMb() * 10) / 10, canvases: canvasCount() };
  COUNT.frames = 0;
  COUNT.missed = 0;
  haveWorst = false;
  return stats;
}

/**
 * Whether a car is the player's, while the player's car is being drawn this frame.
 * @param car a car being drawn
 * @returns true for the player's car
 */
export function isPlayersCar(car: object): boolean {
  return car === player;
}
