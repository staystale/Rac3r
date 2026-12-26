// tools/thumbart/scenes/circuits-haruna.mjs - picture (worker n28): Hairuna Pass, Mount Haruna's
// road downhill - the memorable thing of the place: a narrow mountain road folding back on itself
// in linked hairpins down a forested slope, a white guard rail on the outside of each turn, the
// grey bank wall inside, a mountain lake's haze below and the far ridge.
import { RIM, newSky, cloud, ground, ribbon, fir } from '../scenekit.mjs';

const SLOPE = ['#5f7f4c', '#4d6b3b', '#3d5830'];
const RAIL = '#e6e8ea', WALL = '#9aa0a8';

/**
 * Hairuna Pass: the slope, the hairpins one under another, the rails.
 * @returns the picture
 */
export function drawHairuna() {
  const pic = newSky(['#8fc0e0', '#b4d6ea', '#d6e6ee', '#eef0ea'], [9, 15, 20, 24]);
  cloud(pic, 60, 4, 18);
  // the far ridge, blue with haze, then the near forested slope
  ground(pic, [[0, 22], [20, 17], [46, 21], [70, 15], [96, 20]], '#8ea6c2', '#a9bdd2', 40);
  ground(pic, [[0, 28], [30, 24], [60, 27], [96, 23]], SLOPE[2], SLOPE[1], 60);
  for (const [x, foot, tall] of [[4, 30, 8], [14, 29, 6], [24, 27, 7], [72, 27, 7], [86, 25, 8], [92, 28, 6]]) {
    fir(pic, x, foot, tall);
  }
  ground(pic, [[0, 36], [40, 33], [96, 32]], SLOPE[1], SLOPE[0], 60);
  // the road: four hairpins down the slope, one under the next, a bank wall inside each turn
  const road = [[78, 30], [40, 34], [22, 36], [20, 40], [36, 41], [74, 43], [86, 46], [84, 50],
    [60, 51], [20, 53], [8, 56], [20, 59]];
  ribbon(pic, road, 4);
  pic.line(78, 30, 40, 34, '#e8e4d4', 1);
  // guard rails on the outside of the turns, the wall on the bank side
  for (const [x, y, w] of [[10, 38, 3], [86, 44, 3], [88, 49, 2], [6, 55, 3]]) {
    pic.rect(x, y, w, 4, RAIL);
    pic.rect(x, y + 4, w, 1, RIM);
  }
  pic.rect(24, 37, 10, 2, WALL);
  pic.rect(62, 41, 12, 2, WALL);
  return pic;
}

export const PICTURES = { 'hairuna-pass': drawHairuna };
export const ALSO = {};
