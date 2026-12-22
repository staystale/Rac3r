// tools/thumbart/scenes/circuits-interlagos.mjs - circuit picture (worker GI): Interlagoon, the
// Interlagos Grand Prix circuit - the memorable thing of the place: the circuit lies in a bowl, the
// hillside of Sao Paulo's houses packed round the far rim, the grandstand with its green and yellow
// seats, the road dropping away downhill with red and white kerbs.
import { RIM, KERB_RED, KERB_WHITE, newSky, cloud, ground, roundTree, ribbon, kerb }
  from '../scenekit.mjs';

const TREE_LOOK = { lit: '#5d9a4a', mid: '#3f7a3a', dark: '#2a5230' };
const HOUSES = ['#e8d8b0', '#d9a07a', '#c8bfa8', '#e4c25a', '#b9c8d4', '#d98a6a'];

/**
 * Interlagoon: the hillside of houses round the bowl, the stand, the road falling to the corner.
 * @returns the picture
 */
export function drawInterlagos() {
  const pic = newSky(['#6fb0e6', '#97c8ee', '#c4e0f0', '#f1e6c6'], [12, 22, 30, 34]);
  cloud(pic, 10, 5, 18);
  cloud(pic, 66, 8, 16);
  // the far rim of the bowl: a hill packed with houses, roofs in rows
  ground(pic, [[0, 26], [24, 21], [52, 19], [76, 22], [96, 25]], '#6f9a58', '#8cb870', 36);
  for (let row = 0; row < 5; row++) {
    for (let x = 1 + (row * 3) % 7; x < 95; x += 6 + (row + x) % 3) {
      const top = 25 + row * 2 - Math.round((x > 20 && x < 80 ? 4 : 0) + Math.abs(x - 50) / 14);
      pic.outlined((layer) => layer.rect(x, top, 5, 3, HOUSES[(x + row * 2) % HOUSES.length]), RIM);
      pic.rect(x, top, 5, 1, '#b8553a');
    }
  }
  // the near slope of grass, the stand on it: three tiers, green and yellow seats
  ground(pic, [[0, 36], [30, 35], [60, 36], [96, 34]], '#78985a', '#98bc70');
  pic.outlined((layer) => layer.rect(8, 28, 44, 9, '#c8c8c0'), RIM);
  for (let tier = 0; tier < 3; tier++) {
    for (let x = 9; x < 51; x += 2) {
      pic.rect(x, 29 + tier * 3, 2, 2, (x / 2 + tier) % 2 ? '#2e9a4a' : '#f0c820');
    }
  }
  pic.rect(8, 27, 44, 1, '#8a8a88');
  for (const [x, foot, radius] of [[58, 37, 4], [66, 36, 5], [88, 36, 4], [3, 38, 4]]) {
    roundTree(pic, x, foot, radius, TREE_LOOK);
  }
  // the run-off and the road falling away downhill to a left-hander
  pic.rect(0, 40, 96, 20, '#68884c');
  pic.rect(0, 40, 96, 1, '#8fb070');
  ribbon(pic, [[-2, 46], [20, 47], [42, 49], [62, 52], [78, 57], [88, 62]], 8);
  kerb(pic, 62, 47, 80, 53, 3);
  pic.line(0, 46, 40, 49, '#e8e4d4', 1);
  for (let i = 0; i < 6; i++) pic.rect(4 + i * 3, 43, 2, 1, i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

export const PICTURES = { interlagos: drawInterlagos };
export const ALSO = {};
