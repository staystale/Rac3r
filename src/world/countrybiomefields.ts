// world/countrybiomefields.ts - A PIECE OF A BIOME'S LAND (world/countrybiome.ts; laid where
// world/countryfields.ts finds the piece in a biome): ground of the biome's kinds in one piece,
// with scrub or pines scattered on it, an outcrop of rocks now and then, a dry stone wall round
// it where the biome walls its fields, or a wood, or a grove of trees in rows (olives). The
// existing surfaces, looks and props only; the wall is the hedge's squares in stone.
import { SURFACES } from './surfaces.ts';
import { GROUNDS } from './countrybiome.ts';
import { hedgeSquares } from '../highway/hedgesquares.ts';
import { pickW } from '../highway/fieldkinds.ts';
import { zoneOf, layWood } from './countryfields.ts';
import type { Box, CountryCell } from './countryfields.ts';
import type { Biome } from './countrybiome.ts';
import type { Prop, Surface } from './types.ts';

// m a piece under which it is small (a copse of a wood's size 2x as likely)
const SMALL_M = 60;
// m between a wood's trees (a copse's) and the grove's rows
const WOOD_STEP_M = 9, COPSE_STEP_M = 7, GROVE_STEP_M = 9;
// scrub and pine sizes, m: the least and the spread
const SCRUB_MIN_M = 3.5, SCRUB_MORE_M = 2.5;
// the desert's scrub: low and small, pale tan (pal 'pale')
const PALE_MIN_M = 1.6, PALE_MORE_M = 1.4;
// rocks of an outcrop: how many at least and more, the radius they lie in, their sizes, m
const ROCKS_MIN = 3, ROCKS_MORE = 5, OUTCROP_M = 10, ROCK_MIN_M = 2.5, ROCK_MORE_M = 4;
// the wall's squares: bigger and further apart than a hedge's, and thinner (they are stone)
const WALL_SCALE = 1.5, WALL_THICKNESS = 0.7;
// m a grove's first row stands inside its edge
const GROUNDS_EDGE_M = 6;

// snow and packed snow are painted as what lies under them (the ground field draws their cover,
// which the countryside has none of): given themselves as that, they are painted as snow
const OWN_SNOW: Record<string, Surface> = {
  snow: { ...SURFACES.snow, under: 'snow' },
  packedSnow: { ...SURFACES.packedSnow, under: 'packedSnow' },
};

/**
 * The surface of a ground kind.
 * @param surfaceId the surface's id
 * @returns the surface
 */
export const groundSurface = (surfaceId: string): Surface =>
  OWN_SNOW[surfaceId] ?? (SURFACES as Record<string, Surface>)[surfaceId];

/** The surface of a ground kind. */
const surfaceOf = (ground: string): Surface => groundSurface(GROUNDS[ground][0]);

/**
 * A tree of the biome: a scrub bush of the dry lands, or a pine.
 * @param biome the biome
 * @param x world x, m
 * @param y world y, m
 * @param rnd the random stream
 * @returns the tree
 */
function biomeTree(biome: Biome, x: number, y: number, rnd: () => number): Prop {
  const isPine = biome.id === 'mountain' || biome.id === 'snow';
  if (biome.id === 'desert') {
    return { kind: 'tree', x, y, s: PALE_MIN_M + rnd() * PALE_MORE_M,
      seed: Math.floor(rnd() * 1000), pal: 'pale' };
  }
  return { kind: 'tree', x, y, s: SCRUB_MIN_M + rnd() * SCRUB_MORE_M + (isPine ? 3 : 0),
    seed: Math.floor(rnd() * 1000), ...(isPine ? { fir: true } : { pal: 'dry' }) };
}

/**
 * Scatters trees over a piece, as many as the biome's density gives its area.
 * @param piece the ground
 * @param biome the biome
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
function scatterTrees(piece: Box, biome: Biome, rnd: () => number, cell: CountryCell): void {
  const wide = piece.x1 - piece.x0, high = piece.y1 - piece.y0;
  const count = Math.floor(wide * high / 10000 * biome.scrub * (0.5 + rnd()));
  for (let tree = 0; tree < count; tree++) {
    cell.trees.push(biomeTree(biome, piece.x0 + rnd() * wide, piece.y0 + rnd() * high, rnd));
  }
}

/**
 * An outcrop of rocks at a place in a piece.
 * @param piece the ground
 * @param biome the biome
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
function layOutcrop(piece: Box, biome: Biome, rnd: () => number, cell: CountryCell): void {
  const middleX = piece.x0 + (0.2 + 0.6 * rnd()) * (piece.x1 - piece.x0);
  const middleY = piece.y0 + (0.2 + 0.6 * rnd()) * (piece.y1 - piece.y0);
  for (let rock = ROCKS_MIN + Math.floor(rnd() * ROCKS_MORE); rock > 0; rock--) {
    cell.trees.push({ kind: 'rock', x: middleX + (rnd() - 0.5) * 2 * OUTCROP_M,
      y: middleY + (rnd() - 0.5) * 2 * OUTCROP_M, s: ROCK_MIN_M + rnd() * ROCK_MORE_M,
      seed: Math.floor(rnd() * 1000), ...(biome.rockPal ? { pal: biome.rockPal } : {}) });
  }
}

/**
 * A grove: trees in rows over turned earth.
 * @param piece the ground
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
function layGrove(piece: Box, rnd: () => number, cell: CountryCell): void {
  cell.zones.push(zoneOf(piece, surfaceOf('turned'), GROUNDS.turned[1]));
  for (let x = piece.x0 + GROUNDS_EDGE_M; x < piece.x1 - GROUNDS_EDGE_M; x += GROVE_STEP_M) {
    for (let y = piece.y0 + GROUNDS_EDGE_M; y < piece.y1 - GROUNDS_EDGE_M; y += GROVE_STEP_M) {
      cell.trees.push({ kind: 'tree', x: x + (rnd() - 0.5), y: y + (rnd() - 0.5),
        s: 5 + rnd() * 1.5, seed: Math.floor(rnd() * 1000), pal: 'dry' });
    }
  }
}
/**
 * A dry stone wall round a piece.
 * @param piece the ground
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
function layWall(piece: Box, rnd: () => number, cell: CountryCell): void {
  const plot = { centre: { x: (piece.x0 + piece.x1) / 2, y: (piece.y0 + piece.y1) / 2 },
    axisX: 1, axisY: 0, nx: 0, ny: 1, side: 1, fieldLen: piece.x1 - piece.x0,
    depth: piece.y1 - piece.y0, fieldId: Math.floor(rnd() * 1e9), dist: 0 };
  cell.bushes.push(...hedgeSquares(plot, [], WALL_SCALE, WALL_THICKNESS, true));
}

/**
 * Lays one piece of a biome: a wood, a grove, or ground with its trees, rocks and wall.
 * @param piece the ground
 * @param biome the biome
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
export function layBiomePiece(piece: Box, biome: Biome, rnd: () => number,
  cell: CountryCell): void {
  const least = Math.min(piece.x1 - piece.x0, piece.y1 - piece.y0), isSmall = least < SMALL_M;
  if (biome.wood && rnd() < biome.wood.share * (isSmall ? 2 : 1)) {
    const [surface, art] = GROUNDS[biome.wood.ground];
    const tree = biome.wood.fir ? { fir: true } : { pal: 'dry' };
    layWood(piece, isSmall ? COPSE_STEP_M : WOOD_STEP_M, rnd, cell,
      { surface: groundSurface(surface), art, tree });
    return;
  }
  if (!isSmall && rnd() < biome.grove) {
    layGrove(piece, rnd, cell);
    return;
  }
  const ground = pickW(rnd, biome.grounds), [surface, art] = GROUNDS[ground];
  cell.zones.push(zoneOf(piece, groundSurface(surface), art));
  scatterTrees(piece, biome, rnd, cell);
  if (rnd() < biome.rocks) layOutcrop(piece, biome, rnd, cell);
  if (biome.walled.includes(ground)) layWall(piece, rnd, cell);
}
