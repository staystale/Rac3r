// game/transitclouds.ts - THE CLOUDS OF THE STORY FLY (?flyclouds; game/transit.ts, hubscene.ts):
// pixel-art clouds in the game's stepped shading (lit from the top left: the sunlit top, the body,
// the rim and the shaded underside), painted once per fly on small canvases and shown scaled up
// with hard pixels. Three kinds:
// - the BANK the camera climbs into and comes down through: a sheet of cloud with ragged ends that
//   crosses the screen and covers it whole while the live level and the scenery picture change
//   places under it (no edge, no seam, nothing beyond the world shows);
// - the BROKEN CLOUD of the cruise, above the ground and moving faster than it (it is nearer);
// - the LOW CLOUD on the scenery picture itself, moving with it: a cloud band over every join
//   between the picture's levels, a few puffs between them, and their shadows on the ground.
// Every canvas is seeded, so a fly looks the same each time it is checked.
import { COL } from '../world/colours.ts';
import { seededRng } from '../world/blend.ts';

/** One round puff of a cloud: its centre and radius, cloud px. */
interface Puff { x: number; y: number; radius: number }

// css px one cloud pixel is drawn at (the game's chunky pixel look at phone size)
export const CLOUD_PX = 4;
// density bands (0 at a puff's edge, 1 at its centre): under RIM the rim tone; the shading looks
// LIGHT_STEP cloud px toward the light (top left) and away from it, and a pixel whose density
// falls by more than LIGHT_DROP that way is lit (or shaded)
const RIM = 0.12, LIGHT_STEP = 2, LIGHT_DROP = 0.06;
// cloud px a cloud's shadow falls to the right and down of it (the sun at the top left)
const SHADOW_X = 7, SHADOW_Y = 10;

/**
 * Adds a cloud (a cluster of puffs, flatter at the bottom) to a list.
 * @param puffs the list (added to)
 * @param random the seeded random source
 * @param centre the cloud's middle, cloud px
 * @param size the cloud's half-width, cloud px
 */
function addCloud(puffs: Puff[], random: () => number, centre: { x: number; y: number },
  size: number): void {
  const count = 4 + Math.floor(random() * 6);
  for (let index = 0; index < count; index++) {
    const across = (random() * 2 - 1) * size;
    // (the puffs near the middle are the biggest and stand highest: a heaped top, a flat base)
    const middle = 1 - Math.abs(across) / size;
    const radius = size * (0.35 + 0.4 * middle) * (0.8 + random() * 0.4);
    puffs.push({ x: centre.x + across, y: centre.y - middle * size * 0.25 + random() * size * 0.15,
      radius });
  }
}

/**
 * The density of a set of puffs on a grid: 0 outside, rising to 1 at a puff's centre.
 * @param puffs the puffs, cloud px
 * @param width the grid's width, cloud px
 * @param height the grid's height, cloud px
 * @param wraps whether the grid wraps round top to bottom and side to side (a tile)
 * @returns the density, row by row
 */
function densityOf(puffs: Puff[], width: number, height: number, wraps: boolean): Float32Array {
  const density = new Float32Array(width * height);
  for (const puff of puffs) {
    const reach = Math.ceil(puff.radius);
    for (let row = Math.floor(puff.y) - reach; row <= Math.ceil(puff.y) + reach; row++) {
      const gridRow = wraps ? ((row % height) + height) % height : row;
      if (gridRow < 0 || gridRow >= height) continue;
      for (let column = Math.floor(puff.x) - reach; column <= Math.ceil(puff.x) + reach; column++) {
        const gridColumn = wraps ? ((column % width) + width) % width : column;
        if (gridColumn < 0 || gridColumn >= width) continue;
        const value = 1 - Math.hypot(column - puff.x, row - puff.y) / puff.radius;
        const cell = gridRow * width + gridColumn;
        if (value > density[cell]) density[cell] = value;
      }
    }
  }
  return density;
}

/**
 * The tone of one cloud pixel, or null where there is no cloud.
 * @param density the grid
 * @param width the grid's width
 * @param height the grid's height
 * @param pixel the pixel's column and row
 * @returns a colour from COL, or null
 */
function toneAt(density: Float32Array, width: number, height: number,
  pixel: { column: number; row: number }): string | null {
  const read = (column: number, row: number) => (column < 0 || row < 0 || column >= width
    || row >= height ? 0 : density[row * width + column]);
  const here = read(pixel.column, pixel.row);
  if (here <= 0) return null;
  const towardLight = read(pixel.column - LIGHT_STEP, pixel.row - LIGHT_STEP);
  const awayFromLight = read(pixel.column + LIGHT_STEP, pixel.row + LIGHT_STEP);
  if (here - towardLight > LIGHT_DROP) return COL.cloudLit;
  if (here - awayFromLight > LIGHT_DROP) return here < RIM ? COL.cloudShade : COL.cloudRim;
  return here < RIM ? COL.cloudRim : COL.cloud;
}

/**
 * Paints a density grid as cloud on a canvas, a row's runs of one tone at a time, with the
 * clouds' shadows first where asked.
 * @param density the grid
 * @param size the grid's width and height, cloud px
 * @param hasShadow whether the clouds cast their shadow (low cloud over the ground)
 * @returns the canvas, one px a cloud pixel
 */
function paintDensity(density: Float32Array, size: { width: number; height: number },
  hasShadow: boolean): HTMLCanvasElement {
  const { width, height } = size;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c2d = canvas.getContext('2d');
  if (!c2d) return canvas;
  const shade = (pick: (column: number, row: number) => string | null) => {
    for (let row = 0; row < height; row++) {
      let runStart = 0, runTone = pick(0, row);
      for (let column = 1; column <= width; column++) {
        const tone = column < width ? pick(column, row) : null;
        if (tone === runTone && column < width) continue;
        if (runTone) {
          c2d.fillStyle = runTone;
          c2d.fillRect(runStart, row, column - runStart, 1);
        }
        runStart = column;
        runTone = tone;
      }
    }
  };
  if (hasShadow) {
    shade((column, row) => {
      const fromColumn = column - SHADOW_X, fromRow = row - SHADOW_Y;
      const isCast = fromColumn >= 0 && fromRow >= 0 && density[fromRow * width + fromColumn] > 0;
      return isCast && density[row * width + column] <= 0 ? COL.cloudShadow : null;
    });
  }
  shade((column, row) => toneAt(density, width, height, { column, row }));
  return canvas;
}

/**
 * The BANK: a sheet of cloud as wide as the screen, solid for `solidPx` with a ragged end of
 * `raggedPx` on both sides (wisps out ahead of it), to cross the screen in either direction.
 * @param screen the screen's size, css px
 * @param raggedPx each ragged end's depth, css px
 * @param solidPx the solid middle's depth, css px
 * @returns the canvas (one px a cloud pixel; show it at CLOUD_PX)
 */
export function paintBank(screen: { width: number; height: number }, raggedPx: number,
  solidPx: number): HTMLCanvasElement {
  const width = Math.ceil(screen.width / CLOUD_PX) + 2;
  const ragged = Math.ceil(raggedPx / CLOUD_PX), solid = Math.ceil(solidPx / CLOUD_PX);
  const height = ragged * 2 + solid, random = seededRng('fly-bank');
  const puffs: Puff[] = [];
  // the solid middle: big clouds packed edge to edge, overlapping well past its ends
  const big = Math.max(10, width / 4);
  for (let row = ragged; row <= ragged + solid; row += big * 0.6) {
    for (let column = 0; column <= width; column += big * 0.7) {
      addCloud(puffs, random, { x: column + random() * big * 0.3, y: row }, big);
    }
  }
  // the ragged ends: clouds thinning out away from the middle, a few wisps furthest out
  for (const isTop of [true, false]) {
    for (let index = 0; index < width / 3; index++) {
      const out = Math.pow(random(), 1.6) * ragged;
      const size = big * (0.25 + 0.75 * (1 - out / ragged)) * (0.6 + random() * 0.5);
      const row = isTop ? ragged - out : ragged + solid + out;
      addCloud(puffs, random, { x: random() * width, y: row }, size);
    }
  }
  return paintDensity(densityOf(puffs, width, height, false), { width, height }, false);
}

/**
 * The BROKEN CLOUD of the cruise: a tile (it wraps top to bottom and side to side) of scattered
 * clouds with clear sky between.
 * @param tile the tile's size, css px
 * @returns the canvas (one px a cloud pixel; show it at CLOUD_PX)
 */
export function paintBroken(tile: { width: number; height: number }): HTMLCanvasElement {
  const width = Math.ceil(tile.width / CLOUD_PX), height = Math.ceil(tile.height / CLOUD_PX);
  const random = seededRng('fly-broken'), puffs: Puff[] = [];
  // clouds about a fifth of the screen wide, on a loose grid so they never all bunch up
  const size = Math.max(6, width / 5), step = size * 2.6;
  for (let row = 0; row < height; row += step) {
    for (let column = 0; column < width; column += step) {
      if (random() < 0.35) continue;
      addCloud(puffs, random, { x: column + random() * step, y: row + random() * step },
        size * (0.6 + random() * 0.7));
    }
  }
  return paintDensity(densityOf(puffs, width, height, true), { width, height }, false);
}

/**
 * The LOW CLOUD on a scenery picture: a band of cloud over each join between its levels (the
 * picture's crossfades never show), a few puffs between, and their shadows, the picture's whole
 * period (it repeats with the picture).
 * @param period the picture's size at the fly's scale, css px
 * @param joinsPx the joins' middles, css px from the picture's top
 * @param bandPx how deep a join's band covers, css px
 * @returns the canvas (one px a cloud pixel; show it at CLOUD_PX)
 */
export function paintLow(period: { width: number; height: number }, joinsPx: number[],
  bandPx: number): HTMLCanvasElement {
  const width = Math.ceil(period.width / CLOUD_PX), height = Math.ceil(period.height / CLOUD_PX);
  const random = seededRng('fly-low'), puffs: Puff[] = [];
  const band = bandPx / CLOUD_PX, size = Math.max(8, band * 0.7);
  for (const join of joinsPx) {
    for (let column = -size; column <= width + size; column += size * 0.8) {
      addCloud(puffs, random, { x: column + random() * size * 0.4,
        y: join / CLOUD_PX + (random() - 0.5) * band * 0.3 }, size * (0.85 + random() * 0.4));
    }
  }
  // the scattered puffs, about one a screen's height of picture
  for (let index = 0; index < height / (band * 3); index++) {
    addCloud(puffs, random, { x: random() * width, y: random() * height },
      size * (0.3 + random() * 0.4));
  }
  return paintDensity(densityOf(puffs, width, height, true), { width, height }, true);
}
