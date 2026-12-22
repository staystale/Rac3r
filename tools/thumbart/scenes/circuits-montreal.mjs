// tools/thumbart/scenes/circuits-montreal.mjs - circuit picture (worker GN): Notre-Dam, the Circuit
// Gilles Villeneuve - the memorable thing of the place: the circuit lies on an island in the river
// with the city's towers across the water, the big geodesic ball of the world fair on the island,
// and the concrete wall with its painted greeting beside the final chicane.
import { RIM, KERB_RED, KERB_WHITE, newSky, cloud, ground, roundTree, ribbon, kerb }
  from '../scenekit.mjs';

const TREE_LOOK = { lit: '#5f9a4a', mid: '#437a3a', dark: '#2c5232' };
const TOWER = ['#8a9db4', '#7a8da6', '#9fb0c4', '#6c7f98'];

/**
 * Notre-Dam: the towers over the river, the geodesic ball, the wall by the chicane.
 * @returns the picture
 */
export function drawMontreal() {
  const pic = newSky(['#6cb0ea', '#94c8f0', '#c2e0f4', '#e8f0f2'], [12, 20, 26, 30]);
  cloud(pic, 6, 5, 16);
  cloud(pic, 70, 8, 18);
  // the city's towers across the river, windows in rows
  const towers = [[4, 18, 7], [13, 12, 6], [21, 17, 8], [31, 9, 7], [40, 15, 6], [60, 13, 8],
    [70, 18, 6], [78, 10, 7], [87, 16, 8]];
  towers.forEach(([x, top, wide], i) => {
    pic.outlined((layer) => layer.rect(x, top, wide, 30 - top, TOWER[i % TOWER.length]), RIM);
    for (let y = top + 2; y < 28; y += 3) pic.rect(x + 1, y, wide - 2, 1, '#cfe0ee');
  });
  // the river, a blue strip with white glints
  pic.rect(0, 30, 96, 6, '#4f8cc6');
  for (const x of [8, 24, 41, 58, 74, 90]) pic.rect(x, 32 + (x % 3), 4, 1, '#d8ecf8');
  // the island's grass and the geodesic ball on it
  ground(pic, [[0, 36], [24, 35], [52, 36], [96, 34]], '#78985a', '#98bc70', 46);
  pic.outlined((layer) => layer.rect(14, 24, 20, 12, '#d8dce4'), RIM);
  for (let x = 16; x < 33; x += 4) pic.rect(x, 26, 2, 8, '#a8b0c0');
  for (let y = 27; y < 35; y += 3) pic.rect(15, y, 18, 1, '#a8b0c0');
  pic.rect(18, 24, 12, 1, '#eef0f4');
  for (const [x, foot, radius] of [[44, 37, 4], [52, 36, 5], [90, 37, 4], [4, 38, 4]]) {
    roundTree(pic, x, foot, radius, TREE_LOOK);
  }
  // the grass in front, the road turning to the final chicane, red and white kerbs
  pic.rect(0, 40, 96, 20, '#68884c');
  pic.rect(0, 40, 96, 1, '#8fb070');
  ribbon(pic, [[-2, 52], [22, 51], [46, 49], [66, 48], [82, 52], [94, 58]], 8);
  kerb(pic, 64, 44, 84, 50, 3);
  pic.line(0, 51, 40, 48, '#e8e4d4', 1);
  // the concrete wall behind the kerbs, a painted greeting on it
  pic.outlined((layer) => layer.rect(46, 41, 40, 4, '#c8c8c0'), RIM);
  pic.rect(46, 41, 40, 1, '#e4e4de');
  for (let i = 0; i < 9; i++) pic.rect(49 + i * 4, 42, 2, 2, i % 2 ? KERB_RED : '#f4f4ee');
  for (let i = 0; i < 6; i++) pic.rect(4 + i * 3, 44, 2, 1, i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

export const PICTURES = { montreal: drawMontreal };
export const ALSO = {};
