// tools/thumbart/scenes/circuits-laguna.mjs - circuit picture (worker n27): Laguna Seka, the
// Laguna Seca circuit - the memorable thing of the place: the road drops away over a crest in a
// left-right (the Corkscrew) through dry golden hills, oaks dark on the slopes, red and white
// kerbs on the bends and a patch of sand.
import { newSky, cloud, ground, ribbon, kerb, roundTree } from '../scenekit.mjs';

const GOLD = ['#dcc078', '#c9a85c', '#b08c4a', '#8f7040'];
const OAK = { lit: '#667a3c', mid: '#4c5f2d', dark: '#34431f' };

/**
 * Laguna Seka: the golden hills, the oaks, the road falling away in the Corkscrew.
 * @returns the picture
 */
export function drawLagunaSeka() {
  const pic = newSky(['#8cc0e6', '#acd2ee', '#cfe4ee', '#f0e8d0'], [10, 17, 22, 26]);
  cloud(pic, 6, 4, 16);
  cloud(pic, 66, 8, 18);
  // the far brown hills, then the nearer golden ones, oaks on their slopes
  ground(pic, [[0, 24], [18, 19], [40, 23], [64, 17], [96, 22]], GOLD[3], GOLD[2], 40);
  ground(pic, [[0, 31], [26, 26], [52, 30], [78, 25], [96, 29]], GOLD[2], GOLD[1], 44);
  for (const [x, foot, radius] of [[10, 33, 3], [20, 32, 4], [34, 31, 3], [76, 29, 3], [88, 31, 4]]) {
    roundTree(pic, x, foot, radius, OAK);
  }
  // the field the road crosses
  ground(pic, [[0, 36], [30, 34], [60, 35], [96, 33]], GOLD[1], GOLD[0], 60);
  ground(pic, [[0, 50], [40, 48], [96, 49]], GOLD[0], '#ecd898');
  // the sand beside the last bend
  pic.poly([[56, 52], [78, 50], [94, 52], [96, 58], [60, 58]], '#ead7a0');
  // the road: over the crest at the top right, the left turn, the right turn, away below
  const road = [[92, 33], [74, 34], [56, 37], [42, 42], [38, 47], [48, 51], [64, 54], [84, 58]];
  ribbon(pic, road, 5);
  kerb(pic, 36, 43, 44, 51, 3);
  kerb(pic, 56, 52, 70, 57, 3);
  pic.line(92, 33, 76, 34, '#e8e4d4', 1);
  return pic;
}

export const PICTURES = { lagunaseca: drawLagunaSeka };
export const ALSO = {};
