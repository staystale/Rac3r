// tools/thumbart/scenes/circuits-fudji.mjs - circuit picture (worker n27): Fudji Drift Reverse,
// the part-reversed Fuji Grand Prix circuit - the memorable thing of the place: the snow-capped
// cone of the mountain over the track, pines at its foot, the road in a hairpin with kerbs.
import { RIM, newSky, cloud, ground, ribbon, kerb, fir } from '../scenekit.mjs';

const FOOT = ['#6f8f58', '#5e7e4a', '#4d6b3b'];

/**
 * Fudji: the mountain, the pines, the hairpin.
 * @returns the picture
 */
export function drawFudji() {
  const pic = newSky(['#7fb4e6', '#a3cbee', '#c9e0f2', '#e8eef0'], [10, 18, 25, 30]);
  cloud(pic, 4, 6, 18);
  cloud(pic, 70, 4, 20);
  // the cone, its snow cap with a ragged lower edge, a haze band across its foot
  pic.poly([[48, 8], [4, 36], [92, 36]], '#7d86a8');
  pic.poly([[48, 8], [32, 20], [37, 22], [42, 19], [48, 24], [54, 19], [60, 22], [64, 20]], '#f4f7fb');
  pic.poly([[48, 8], [40, 14], [56, 14]], '#ffffff');
  pic.rect(0, 33, 96, 3, '#b9c9dc');
  // the wooded foot and the pines
  ground(pic, [[0, 38], [24, 36], [52, 38], [78, 35], [96, 37]], FOOT[1], FOOT[0], 60);
  for (const [x, foot, tall] of [[6, 40, 9], [15, 39, 7], [30, 38, 8], [80, 38, 8], [90, 39, 10]]) {
    fir(pic, x, foot, tall);
  }
  ground(pic, [[0, 47], [40, 45], [96, 46]], FOOT[0], '#8aa86c', 60);
  // the road: a hairpin, the kerbs on the inside of the turn, the long way back below
  const road = [[-2, 50], [26, 47], [52, 46], [74, 48], [80, 52], [68, 55], [40, 54], [12, 57], [-2, 58]];
  ribbon(pic, road, 5);
  kerb(pic, 70, 48, 82, 54, 3);
  pic.line(0, 50, 50, 46, '#e8e4d4', 1);
  pic.outlined((layer) => layer.rect(86, 40, 6, 3, '#d8d8e0'), RIM);
  pic.rect(86, 40, 6, 3, '#d8d8e0');
  return pic;
}

export const PICTURES = { 'fudji-drift': drawFudji };
export const ALSO = {};
