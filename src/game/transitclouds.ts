// game/transitclouds.ts - THE CLOUDS OF THE STORY FLY (?flyclouds; game/transit.ts, hubscene.ts):
// pixel-art clouds in the game's stepped shading (lit from the top left: the sunlit top, the body,
// the rim and the shaded underside), painted once per fly on small canvases and shown scaled up
// with hard pixels. Three kinds:
// - the BANK the camera climbs into and comes down through: a sheet of cloud billowing on top,
//   breaking up into separate clouds and wisps at both ends, that crosses the screen and covers it
//   whole while the live level and the scenery picture change places under it (no edge, no seam,
//   nothing beyond the world shows);
// - the BROKEN CLOUD of the cruise, above the ground and moving faster than it (it is nearer);
// - the LOW CLOUD on the scenery picture itself, moving with it: a cloud band over every join
//   between the picture's levels, a few puffs between them, and their shadows on the ground.
// A cloud is a cluster of soft puffs whose bumps ADD UP (they melt into each other: no creases
// where two meet); it is wider than deep, with a flatter base. Sizes follow the screen's shorter
// side, so a landscape phone sees the same clouds as a portrait one. Every canvas is seeded.
import { COL } from '../world/colours.ts';
import { seededRng } from '../world/blend.ts';

/** One soft puff of a cloud: its centre and radius across, cloud px. */
interface Puff { x: number; y: number; radius: number }

// css px one cloud pixel is drawn at (the game's chunky pixel look at phone size)
export const CLOUD_PX = 4;
// a puff's depth as a share of its width (seen from above, lit low: wider than deep)
const SQUASH = 0.75;
// the summed density where cloud starts; the rim band above it; the shading looks LIGHT_STEP
// cloud px toward the light (top left) and away from it: a pixel whose density falls by more
// than LIGHT_DROP toward the light is lit, away from it shaded
const EDGE = 0.3, RIM = 0.16, LIGHT_STEP = 2, LIGHT_DROP = 0.09;
// cloud px a cloud's shadow falls to the right and down of it (the sun at the top left)
const SHADOW_X = 7, SHADOW_Y = 10;

/**
 * Adds a cloud (a cluster of puffs heaped in the middle, flat along its base) to a list.
 * @param puffs the list (added to)
 * @param random the seeded random source
 * @param centre the middle of the cloud's base, cloud px
 * @param size the cloud's half-width, cloud px
 */
function addCloud(puffs: Puff[], random: () => number, centre: { x: number; y: number },
  size: number): void {
  const count = 5 + Math.floor(random() * 6);
  for (let index = 0; index < count; index++) {
    const across = (random() * 2 - 1) * size * 0.8;
    // (the puffs near the middle are the biggest; each sits on the base line, so the base is flat)
    const middle = 1 - Math.abs(across) / size;
    const radius = size * (0.3 + 0.35 * middle) * (0.8 + random() * 0.4);
    puffs.push({ x: centre.x + across, y: centre.y - radius * SQUASH * 0.45, radius });
  }
}

/**
 * The summed density of a set of puffs on a grid: each puff a soft bump, 1 at its centre and 0
 * at its edge, the bumps added together, plus a floor (a sheet's solid middle).
 * @param puffs the puffs, cloud px
 * @param size the grid's width and height, cloud px
 * @param wraps whether the grid wraps round top to bottom and side to side (a tile)
 * @param floorAt the density under every puff in a row (0 for none)
 * @returns the density, row by row
 */
function densityOf(puffs: Puff[], size: { width: number; height: number }, wraps: boolean,
  floorAt: (row: number) => number = () => 0): Float32Array {
  const { width, height } = size;
  const density = new Float32Array(width * height);
  for (let row = 0; row < height; row++) density.fill(floorAt(row), row * width, (row + 1) * width);
  for (const puff of puffs) {
    const across = Math.ceil(puff.radius), deep = Math.ceil(puff.radius * SQUASH);
    for (let row = Math.floor(puff.y) - deep; row <= Math.ceil(puff.y) + deep; row++) {
      const gridRow = wraps ? ((row % height) + height) % height : row;
      if (gridRow < 0 || gridRow >= height) continue;
      const dy = (row - puff.y) / SQUASH;
      for (let column = Math.floor(puff.x) - across; column <= Math.ceil(puff.x) + across;
        column++) {
        const gridColumn = wraps ? ((column % width) + width) % width : column;
        if (gridColumn < 0 || gridColumn >= width) continue;
        const dx = column - puff.x;
        const share = (dx * dx + dy * dy) / (puff.radius * puff.radius);
        if (share < 1) density[gridRow * width + gridColumn] += (1 - share) * (1 - share);
      }
    }
  }
  return density;
}

/**
 * The tone of one cloud pixel, or null where there is no cloud.
 * @param density the grid
 * @param size the grid's width and height
 * @param pixel the pixel's column and row
 * @returns a colour from COL, or null
 */
function toneAt(density: Float32Array, size: { width: number; height: number },
  pixel: { column: number; row: number }): string | null {
  const { width, height } = size;
  const read = (column: number, row: number) => (column < 0 || row < 0 || column >= width
    || row >= height ? 0 : density[row * width + column]);
  const here = read(pixel.column, pixel.row);
  if (here <= EDGE) return null;
  const towardLight = read(pixel.column - LIGHT_STEP, pixel.row - LIGHT_STEP);
  const awayFromLight = read(pixel.column + LIGHT_STEP, pixel.row + LIGHT_STEP);
  // (inside a cloud only the billows' sunlit tops stand out; the grey tones only at its edge,
  // the darker one on the side away from the light: the underside)
  if (here - towardLight > LIGHT_DROP) return COL.cloudLit;
  if (here >= EDGE + RIM) return COL.cloud;
  return here - awayFromLight > LIGHT_DROP ? COL.cloudShade : COL.cloudRim;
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
      const isCast = fromColumn >= 0 && fromRow >= 0
        && density[fromRow * width + fromColumn] > EDGE;
      return isCast && density[row * width + column] <= EDGE ? COL.cloudShadow : null;
    });
  }
  shade((column, row) => toneAt(density, size, { column, row }));
  return canvas;
}

/** @returns cloud px of the screen's shorter side (cloud sizes follow it) */
const shortSide = (screen: { width: number; height: number }): number =>
  Math.min(screen.width, screen.height) / CLOUD_PX;

/**
 * The BANK: a sheet of cloud as wide as the screen, solid for `solidPx` (billows on top) with a
 * ragged end of `raggedPx` on both sides breaking up into separate clouds and wisps, to cross the
 * screen in either direction.
 * @param screen the screen's size, css px
 * @param raggedPx each ragged end's depth, css px
 * @param solidPx the solid middle's depth, css px
 * @returns the canvas (one px a cloud pixel; show it at CLOUD_PX)
 */
export function paintBank(screen: { width: number; height: number }, raggedPx: number,
  solidPx: number): HTMLCanvasElement {
  const width = Math.ceil(screen.width / CLOUD_PX) + 2;
  const ragged = Math.ceil(raggedPx / CLOUD_PX), solid = Math.ceil(solidPx / CLOUD_PX);
  const height = ragged * 2 + solid, random = seededRng('fly-bank'), puffs: Puff[] = [];
  const base = shortSide(screen);
  // the billows over the solid middle (and a little past its ends): clouds of every size
  const area = width * (solid + ragged * 0.6);
  for (let index = 0; index < area / (base * base * 0.05); index++) {
    addCloud(puffs, random, { x: random() * width, y: ragged * 0.7 + random() * (solid
      + ragged * 0.6) }, base * (0.12 + random() * 0.3));
  }
  // the ragged ends: clouds thinning out and shrinking away from the middle, wisps furthest out
  for (const isTop of [true, false]) {
    for (let index = 0; index < width * ragged / (base * base * 0.06); index++) {
      const out = Math.pow(random(), 0.8) * ragged;
      if (random() < out / ragged * 0.5) continue;
      const size = base * (0.06 + 0.22 * (1 - out / ragged)) * (0.6 + random() * 0.6);
      const row = isTop ? ragged - out : ragged + solid + out;
      addCloud(puffs, random, { x: random() * width, y: row }, size);
    }
  }
  // (the solid middle's floor: full cover, fading out a third of the way into each ragged end)
  const fade = ragged / 3;
  const floorAt = (row: number) => {
    const inside = Math.min(row - (ragged - fade), ragged + solid + fade - row);
    return Math.max(0, Math.min(1, inside / fade)) * (EDGE + RIM * 2);
  };
  return paintDensity(densityOf(puffs, { width, height }, false, floorAt), { width, height },
    false);
}

/**
 * The BROKEN CLOUD of the cruise: a tile (it wraps top to bottom and side to side) of scattered
 * clouds with clear sky between.
 * @param tile the tile's size, css px
 * @param screen the screen's size, css px (the clouds' size follows its shorter side)
 * @returns the canvas (one px a cloud pixel; show it at CLOUD_PX)
 */
export function paintBroken(tile: { width: number; height: number },
  screen: { width: number; height: number }): HTMLCanvasElement {
  const width = Math.ceil(tile.width / CLOUD_PX), height = Math.ceil(tile.height / CLOUD_PX);
  const random = seededRng('fly-broken'), puffs: Puff[] = [];
  // clouds about half the shorter side wide, on a loose grid so they never all bunch up
  const size = shortSide(screen) * 0.26, step = size * 2.7;
  for (let row = 0; row < height; row += step) {
    for (let column = 0; column < width; column += step) {
      if (random() < 0.2) continue;
      addCloud(puffs, random, { x: column + random() * step, y: row + random() * step },
        size * (0.5 + random() * 0.8));
    }
  }
  return paintDensity(densityOf(puffs, { width, height }, true), { width, height }, false);
}

/**
 * The LOW CLOUD on a scenery picture: a band of cloud over each join between its levels (the
 * picture's crossfades never show), a few clouds between, and their shadows, the picture's whole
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
  const band = bandPx / CLOUD_PX, size = Math.max(8, band * 0.45);
  for (const join of joinsPx) {
    // (one row of big clouds packed across, their bases scattered about the join's middle, with
    // smaller ones heaped among them: it never shows, and it reads as clouds, not a stripe)
    for (let column = -size; column <= width + size; column += size * 0.9) {
      addCloud(puffs, random, { x: column + random() * size * 0.4,
        y: join / CLOUD_PX + band * (0.2 + (random() - 0.5) * 0.35) },
        size * (1.1 + random() * 0.5));
      addCloud(puffs, random, { x: column + random() * size,
        y: join / CLOUD_PX + band * (random() - 0.5) * 0.7 }, size * (0.4 + random() * 0.4));
    }
  }
  // the scattered clouds, about one every three bands' depth of picture
  for (let index = 0; index < height / (band * 3); index++) {
    addCloud(puffs, random, { x: random() * width, y: random() * height },
      size * (0.4 + random() * 0.5));
  }
  return paintDensity(densityOf(puffs, { width, height }, true), { width, height }, true);
}
