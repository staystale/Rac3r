// tools/thumbart/scenes/circuits-5.mjs - circuit pictures, batch 5 (worker FW): Albert Spark, the
// Albert Park street circuit - the memorable thing of the place: the city's towers over the lake,
// sails on the water and the road along the shore with its red and white kerbs.
import { RIM, KERB_RED, KERB_WHITE, newSky, cloud, ground, roundTree, ribbon } from '../scenekit.mjs';

const TREE_LOOK = { lit: '#5d8a4a', mid: '#46703a', dark: '#2f5230' };

/**
 * Albert Spark: Melbourne's towers across Albert Park Lake, sails on the water, the circuit's
 * road along the near shore.
 * @returns the picture
 */
export function drawAlbertPark() {
  const pic = newSky(['#7eb8e8', '#a4d0f0', '#cfe6f2', '#f4e6c8'], [14, 24, 32, 36]);
  cloud(pic, 8, 5, 16);
  cloud(pic, 62, 9, 20);
  // the far shore and the city: blocks of towers, one with a gold top (the Eureka Tower)
  ground(pic, [[0, 36], [30, 35], [60, 36], [96, 35]], '#86a666', '#a2c07e');
  const towers = [[4, 22, 7], [13, 18, 6], [21, 25, 8], [30, 14, 6], [38, 21, 7], [47, 10, 5],
    [56, 19, 8], [66, 24, 7], [75, 16, 6], [83, 22, 8], [91, 19, 5]];
  for (const [x, top, wide] of towers) {
    pic.outlined((layer) => layer.rect(x, top, wide, 36 - top, '#8a9cb8'), RIM);
    pic.rect(x + 1, top + 1, 1, 36 - top - 2, '#a8b8d0');
    for (let y = top + 3; y < 34; y += 3) pic.rect(x + 2, y, wide - 3, 1, '#5a6e90');
  }
  pic.rect(47, 10, 5, 4, '#e8b83c');
  pic.rect(49, 6, 1, 4, '#e8b83c');
  // the lake, light on it
  pic.rect(0, 36, 96, 14, '#5c9cc4');
  for (let y = 38; y < 50; y += 3) {
    for (let x = (y * 7) % 11; x < 96; x += 11) pic.rect(x, y, 4, 1, '#8cc4e0');
  }
  // sails: white triangles with a dark hull
  for (const [x, size] of [[22, 6], [54, 5], [74, 7]]) {
    pic.outlined((layer) => layer.poly([[x, 41], [x, 41 - size], [x + size - 1, 41]], '#f6f4ec'), RIM);
    pic.rect(x - 2, 41, size + 3, 1, '#2a3a52');
  }
  // the near shore with trees
  ground(pic, [[0, 50], [24, 48], [52, 49], [96, 47]], '#7aa05a', '#98bc70');
  for (const [x, foot, radius] of [[6, 49, 5], [14, 50, 4], [86, 48, 5], [92, 49, 4], [40, 50, 3]]) {
    roundTree(pic, x, foot, radius, TREE_LOOK);
  }
  // the road along the shore, kerbs on the bend
  const road = [[0, 56], [24, 54], [50, 53], [74, 52], [96, 50]];
  ribbon(pic, road, 5);
  for (let i = 0; i < 8; i++) {
    pic.rect(54 + i * 3, 50 - Math.round(i * 0.25), 2, 1, i % 2 ? KERB_WHITE : KERB_RED);
  }
  pic.line(0, 56, 96, 50, '#e8e4d4');
  return pic;
}

export const PICTURES = { albertpark: drawAlbertPark };
export const ALSO = {};
