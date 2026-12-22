// tools/thumbart/scenes/circuits-redbullring.mjs - circuit picture (worker GJ): Red Bullock Ring,
// the Red Bull Ring at Spielberg - the memorable thing of the place: the road climbing the green
// Styrian hillside under the snowy Alps, the long grandstand and the great red bull sculpture
// (a parody bull here: horns and a ring in its nose, no trademark).
import { RIM, newSky, cloud, ground, ribbon, fir, kerb, GRASS }
  from '../scenekit.mjs';

const FIR_LOOK = { lit: '#3f6a46', dark: '#27452f' };
const BULL_RED = '#c4332a', BULL_DARK = '#8a2020';

/**
 * The red bull sculpture: a blocky steel bull, head down, horns out, a ring in its nose.
 * @param pic the picture
 * @param x px, the bull's left
 * @param foot px, the ground under it
 */
function bull(pic, x, foot) {
  pic.outlined((layer) => {
    layer.rect(x + 3, foot - 8, 12, 6, BULL_RED);
    layer.rect(x, foot - 9, 5, 6, BULL_RED);
    layer.rect(x + 3, foot - 3, 2, 3, BULL_RED);
    layer.rect(x + 12, foot - 3, 2, 3, BULL_RED);
  }, RIM);
  pic.rect(x + 3, foot - 8, 12, 6, BULL_RED);
  pic.rect(x, foot - 9, 5, 6, BULL_RED);
  pic.rect(x + 3, foot - 3, 2, 3, BULL_RED);
  pic.rect(x + 12, foot - 3, 2, 3, BULL_RED);
  pic.rect(x + 6, foot - 4, 8, 2, BULL_DARK);
  // horns out to each side, the nose ring
  pic.line(x - 1, foot - 12, x, foot - 9, '#f2ecd8', 1);
  pic.line(x + 5, foot - 12, x + 4, foot - 9, '#f2ecd8', 1);
  pic.set(x, foot - 5, '#e8c030');
  pic.set(x + 2, foot - 7, '#f8f8f0');
}

/**
 * Red Bullock Ring: the Alps over the hillside, the road climbing it, the stand and the bull.
 * @returns the picture
 */
export function drawRedBullockRing() {
  const pic = newSky(['#6aa8e0', '#8cc0ec', '#b8d8f0', '#e4eef2'], [12, 22, 30, 36]);
  cloud(pic, 10, 6, 18);
  cloud(pic, 66, 10, 22);
  // the Alps: pale blue ridges with snow on the peaks
  const alps = [[0, 30], [10, 20], [18, 25], [30, 12], [40, 22], [52, 16], [64, 26], [76, 14],
    [88, 24], [96, 21]];
  ground(pic, alps, '#8aa0c0', '#a8bcd8', 40);
  for (const [x, top] of [[10, 20], [30, 12], [52, 16], [76, 14]]) {
    pic.poly([[x - 4, top + 5], [x, top], [x + 4, top + 5], [x + 1, top + 4], [x - 1, top + 5]],
      '#f4f6fa');
  }
  // the far hills with firs, then the near slope the road climbs
  ground(pic, [[0, 36], [22, 33], [50, 35], [74, 32], [96, 34]], '#587f48', '#78985a');
  for (const x of [3, 8, 14, 20, 28, 60, 67, 73, 80, 88, 93]) fir(pic, x, 38 + (x * 7) % 3, 9, FIR_LOOK);
  ground(pic, [[0, 42], [30, 38], [60, 36], [96, 38]], GRASS[1], GRASS[0]);
  // the long grandstand on the slope, crowd in dots, a red roof
  pic.outlined((layer) => layer.rect(54, 36, 30, 7, '#d8d8e0'), RIM);
  pic.rect(54, 36, 30, 7, '#d8d8e0');
  pic.rect(54, 35, 30, 2, BULL_RED);
  const crowd = ['#d8392b', '#f2c14a', '#4a90c8', '#f0ecdc'];
  for (let x = 55; x < 83; x += 2) {
    pic.set(x, 39, crowd[(x >> 1) % 4]);
    pic.set(x + 1, 41, crowd[((x >> 1) + 2) % 4]);
  }
  bull(pic, 20, 42);
  // the near hillside and the climbing road, a hairpin with its kerbs
  ground(pic, [[0, 46], [40, 44], [70, 45], [96, 43]], GRASS[2], GRASS[1]);
  const road = [[96, 56], [70, 54], [38, 55], [14, 52], [10, 49], [24, 47], [52, 47], [80, 49]];
  ribbon(pic, road, 4);
  kerb(pic, 8, 47, 11, 52, 2);
  pic.rect(0, 57, 96, 3, GRASS[3]);
  return pic;
}

export const PICTURES = { redbullring: drawRedBullockRing };
export const ALSO = {};
