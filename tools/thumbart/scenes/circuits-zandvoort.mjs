// tools/thumbart/scenes/circuits-zandvoort.mjs - circuit picture (worker GK): Zandvroom, Circuit
// Zandvoort - the memorable thing of the place: the circuit lies in the sand dunes by the North
// Sea, the sea a blue strip behind the dunes, marram grass on the crests, and the banked corner
// with its red and white kerbs and the long stand.
import { RIM, newSky, cloud, ground, ribbon, kerb, roundTree } from '../scenekit.mjs';

const DUNE = ['#e6d29a', '#d8c07e', '#c4a966'];
const MARRAM = '#8aa05a';
const TREE_LOOK = { lit: '#5d8a4a', mid: '#44703a', dark: '#2e5030' };

/**
 * Zandvroom: the sea behind the dunes, the stand, the banked corner in the sand.
 * @returns the picture
 */
export function drawZandvoort() {
  const pic = newSky(['#74b4e8', '#98ccf0', '#c4e2f4', '#eaf2f0'], [12, 20, 26, 30]);
  cloud(pic, 8, 5, 18);
  cloud(pic, 62, 9, 20);
  // the North Sea: a blue strip with white caps on the horizon
  pic.rect(0, 28, 96, 6, '#4f8cc0');
  for (const x of [6, 21, 38, 55, 71, 88]) pic.rect(x, 30 + (x % 3), 4, 1, '#d8ecf6');
  // the far dunes, then the near ones, marram grass tufts on the crests
  ground(pic, [[0, 34], [20, 31], [44, 33], [70, 30], [96, 32]], DUNE[1], DUNE[0], 44);
  for (const x of [5, 16, 30, 50, 66, 80, 92]) pic.rect(x, 31 + (x * 5) % 4, 2, 2, MARRAM);
  for (const [x, foot, radius] of [[12, 38, 3], [36, 37, 4], [84, 37, 3]]) {
    roundTree(pic, x, foot, radius, TREE_LOOK);
  }
  // the stand along the straight, white roof, crowd dots
  pic.outlined((layer) => layer.rect(48, 36, 36, 7, '#d8d8e0'), RIM);
  pic.rect(48, 36, 36, 7, '#d8d8e0');
  pic.rect(48, 35, 36, 2, '#e8791f');
  const crowd = ['#e8791f', '#f0ecdc', '#4a90c8', '#f2c14a'];
  for (let x = 49; x < 83; x += 2) {
    pic.set(x, 39, crowd[(x >> 1) % 4]);
    pic.set(x + 1, 41, crowd[((x >> 1) + 2) % 4]);
  }
  // the sand in front, the road sweeping into the banked corner, kerbs on its inside
  ground(pic, [[0, 44], [30, 42], [60, 44], [96, 42]], DUNE[0], '#f0e2b4');
  ground(pic, [[0, 52], [40, 50], [96, 51]], DUNE[2], DUNE[1]);
  const road = [[-2, 54], [24, 52], [50, 49], [72, 47], [88, 49], [94, 54]];
  ribbon(pic, road, 5);
  kerb(pic, 74, 46, 90, 51, 3);
  pic.line(0, 53, 40, 51, '#e8e4d4', 1);
  pic.rect(0, 57, 96, 3, DUNE[1]);
  return pic;
}

export const PICTURES = { zandvoort: drawZandvoort };
export const ALSO = {};
