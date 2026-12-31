// render/farfield.ts - THE LYING WATER'S AND SNOW'S SQUARES OF A BLOCK OF FAR LAND, in one go
// (?flyworld; render/farland.ts): the bytes render/glfield.ts makes square by square.
import { writeCatch } from '../world/catchblock.ts';
import { eachSquareOf } from '../world/countryblock.ts';
import { SNOW_SEED, WATER_SEED } from '../world/coverfield.ts';
import type { PointGrid } from '../world/naturalblock.ts';
import { farGroundAt } from './farland.ts';
import { mudCode } from './glfieldcodes.ts';
import { edgeOf, ROAD_IDS } from './roadedge.ts';

const isFarRoad = (x: number, y: number) => ROAD_IDS.has(farGroundAt(x, y).id);

/**
 * Makes a block's squares.
 * @param squares their middles
 * @param isFrosty whether bare mud freezes on this level
 * @param catches the catch of water, that of snow and the road's edge a square, written here
 * @param masks the mask code a square, written here
 */
export function farFieldBlock(squares: PointGrid, isFrosty: boolean, catches: Uint8Array,
  masks: Uint8Array): void {
  catches.fill(0);
  masks.fill(0);
  writeCatch(squares, WATER_SEED, catches, 3, 0);
  writeCatch(squares, SNOW_SEED, catches, 3, 1);
  const isWanted = (surfaceId: string) => ROAD_IDS.has(surfaceId)
    || (isFrosty && mudCode(surfaceId) > 0);
  eachSquareOf(squares, isWanted, (index, x, y) => {
    const surface = farGroundAt(x, y);
    catches[index * 3 + 2] = ROAD_IDS.has(surface.id) ? edgeOf(x, y, isFarRoad) : 0;
    masks[index] = isFrosty ? mudCode(surface.id) : 0;
  });
}
