// render/lamppools.ts - THE LAMPS' POOLS in the night layer (render/light.ts): the pool of light
// below each lit lamp's head (world/lamps.ts), rubbed out of the dark, and its warm tint.
import { activeLamps, lampsLit } from '../world/lamps.ts';
import { LEVEL } from '../world/state.ts';
import { numberAtLoad } from '../core/atload.ts';

// a lamp pool's warm tint: its colour, 'r,g,b', its strength in the middle and its radius as a
// share of the pool's (a floodlight's 34 m pool is tinted out to ~18 m)
const POOL_TINT_RGB = '255,246,214', POOL_TINT_ALPHA = 0.16, POOL_TINT_SHARE = 0.53;

/**
 * A round pool of light, full in the middle, fading to its rim.
 * @param pictureCtx the picture's context
 */
export function paintPool(pictureCtx: CanvasRenderingContext2D) {
  const side = pictureCtx.canvas.width, mid = side / 2;
  const glow = pictureCtx.createRadialGradient(mid, mid, 0, mid, mid, mid);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.4, 'rgba(255,255,255,0.8)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  pictureCtx.fillStyle = glow;
  pictureCtx.fillRect(0, 0, side, side);
}

/**
 * A pool's warm tint, full in the middle, fading to its rim.
 * @param pictureCtx the picture's context
 */
export function paintPoolTint(pictureCtx: CanvasRenderingContext2D) {
  const side = pictureCtx.canvas.width, mid = side / 2;
  const glow = pictureCtx.createRadialGradient(mid, mid, 0, mid, mid, mid);
  glow.addColorStop(0, 'rgba(' + POOL_TINT_RGB + ',1)');
  glow.addColorStop(0.5, 'rgba(' + POOL_TINT_RGB + ',0.5)');
  glow.addColorStop(1, 'rgba(' + POOL_TINT_RGB + ',0)');
  pictureCtx.fillStyle = glow;
  pictureCtx.fillRect(0, 0, side, side);
}

/** What the pools are painted with: the light map, the pool pictures and the art-px mapping. */
export interface PoolPainter {
  lightCtx: CanvasRenderingContext2D;
  pool: HTMLCanvasElement;
  tint: HTMLCanvasElement;
  artX: (worldX: number) => number;
  artY: (worldY: number) => number;
  artPerMetre: () => number;
  isNear: (x: number, y: number, reach: number) => boolean;
}

/**
 * Rubs one pool of light out of the dark when it reaches the light map.
 * @param painter the light map and the mapping
 * @param x the pool's centre, art px
 * @param y the pool's centre, art px
 * @param size its diameter, art px
 */
export function drawPool(painter: PoolPainter, picture: HTMLCanvasElement, x: number, y: number,
    size: number) {
  if (!painter.isNear(x, y, size / 2)) return;
  painter.lightCtx.drawImage(picture, x - size / 2, y - size / 2, size, size);
}

// a floodlit level's light (Level.floodlit): how much of the dark its big even oval rubs out in the
// middle, how strong its warm tone is, the oval's reach past the track as a share of the track's
// half size (the stands and the outside fall off darker), and each pylon's own soft glow, m
const FLAT_RUB_ALPHA = (numberAtLoad('n30fill') || 48) / 100;
const FLAT_TINT_ALPHA = (numberAtLoad('n30tint') || 20) / 100;
const FLAT_REACH = 2.1, FLAT_MARGIN_M = 8, PYLON_GLOW_M = 9, PYLON_GLOW_ALPHA = 0.55;
// the oval's centre and half sizes, m, found once for the level
let flatFor: object | null = null, flatBox = { x: 0, y: 0, halfX: 1, halfY: 1 };

/**
 * The floodlit oval: the lap's middle and its half length and width (plus a margin), once a level.
 * @returns the box, m
 */
function floodBox() {
  if (flatFor === LEVEL) return flatBox;
  flatFor = LEVEL;
  const pts = LEVEL?.subtrack?.pts || [];
  const xs = pts.map((point) => point.x), ys = pts.map((point) => point.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys),
    Math.max(...ys)];
  flatBox = { x: (minX + maxX) / 2, y: (minY + maxY) / 2,
    halfX: (maxX - minX) / 2 + FLAT_MARGIN_M, halfY: (maxY - minY) / 2 + FLAT_MARGIN_M };
  return flatBox;
}

/**
 * A floodlit level's light: one big soft oval over the lap and the pitch, even across them and
 * falling off past the track (so the stands and the outside stay dark), then a small glow at
 * each pylon, instead of a 34 m pool for each lamp.
 * @param painter the light map
 * @param isTint true for the warm tint (source-over), false for the rub-out
 */
function drawFlatLight(painter: PoolPainter, isTint: boolean) {
  const { lightCtx, artX, artY, artPerMetre } = painter, box = floodBox();
  const picture = isTint ? painter.tint : painter.pool;
  lightCtx.globalAlpha = isTint ? FLAT_TINT_ALPHA : FLAT_RUB_ALPHA;
  const wide = 2 * box.halfX * FLAT_REACH * artPerMetre(), high = 2 * box.halfY * FLAT_REACH
    * artPerMetre();
  lightCtx.drawImage(picture, artX(box.x) - wide / 2, artY(box.y) - high / 2, wide, high);
  if (!isTint) {
    for (const lamp of activeLamps()) {
      if (lamp.shown <= 0) continue;
      lightCtx.globalAlpha = lamp.shown * PYLON_GLOW_ALPHA;
      drawPool(painter, picture, artX(lamp.headX), artY(lamp.headY),
        2 * PYLON_GLOW_M * artPerMetre());
    }
  }
  lightCtx.globalAlpha = 1;
}

/**
 * The pools of light below each lit lamp (world/lamps.ts; the light is where its head is): in
 * the rub-out blend the pool lights the dark; in source-over its warm tint colours it.
 * @param painter the light map and the mapping
 * @param isTint true for the warm tint (source-over), false for the rub-out
 */
export function drawPools(painter: PoolPainter, isTint: boolean) {
  const { lightCtx, artX, artY, artPerMetre } = painter;
  if (!lampsLit()) return;
  if (LEVEL?.floodlit) {
    drawFlatLight(painter, isTint);
    return;
  }
  const picture = isTint ? painter.tint : painter.pool;
  const share = isTint ? POOL_TINT_SHARE : 1;
  for (const lamp of activeLamps()) {
    if (lamp.shown <= 0) continue;
    lightCtx.globalAlpha = lamp.shown * (isTint ? POOL_TINT_ALPHA : 1);
    // a twin-arm street light's two heads (no list made a lamp)
    const size = 2 * lamp.poolM * share * artPerMetre();
    drawPool(painter, picture, artX(lamp.headX), artY(lamp.headY), size);
    if (lamp.twin) drawPool(painter, picture, artX(lamp.twinX), artY(lamp.twinY), size);
  }
  lightCtx.globalAlpha = 1;
}
