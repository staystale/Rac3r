// tools/thumbart/dakar.mjs - PAIRS-DAKKAR 1 (dakar-1, Sahel Sunrise): a big low sun, three
// dune ridges as flat-colour silhouettes, a thin line of tyre tracks and a tiny distant convoy.
// Few elements, flat colour (the castle's and Turini's rule). 96 x 60 px.
import { Pix } from './pixels.mjs';

const SKY = ['#b8442e', '#d8643a', '#f0903f', '#f9bb55'];
const SKY_BANDS = [10, 19, 27, 60];
// far, middle and near dune: lit side, shade side
const FAR = { lit: '#e8985a', shade: '#c97a4c' };
const MID = { lit: '#c9703c', shade: '#9c4f34' };
const NEAR = { lit: '#8a3c2c', shade: '#5c2622' };
const CONVOY = '#3a1814';
const TRACKS = '#6a2c22';

/**
 * Fills the ground below a ridge line, the lit side up to the crest and the shade side beyond.
 * @param pic the picture
 * @param ridge [[x, y], ...] left to right
 * @param crestIndex the ridge point where the shade begins
 * @param look the dune's colours
 */
function fillDune(pic, ridge, crestIndex, look) {
  const edge = (index, bottom) => [ridge[index][0], bottom];
  const last = ridge.length - 1;
  pic.poly([...ridge.slice(0, crestIndex + 1), edge(crestIndex, 60), edge(0, 60)], look.lit);
  pic.poly([...ridge.slice(crestIndex), edge(last, 60), edge(crestIndex, 60)], look.shade);
}

/**
 * The ridge height at x along a polyline.
 * @param ridge [[x, y], ...] left to right
 * @param x px
 * @returns y px
 */
function ridgeAt(ridge, x) {
  for (let i = 1; i < ridge.length; i++) {
    if (x <= ridge[i][0]) {
      const [x0, y0] = ridge[i - 1], [x1, y1] = ridge[i];
      return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
  }
  return ridge[ridge.length - 1][1];
}

/**
 * Pairs-Dakkar 1, sunrise.
 * @returns the picture
 */
export function drawSahelSunrise() {
  const pic = new Pix(96, 60);
  let top = 0;
  SKY_BANDS.forEach((bottom, index) => {
    pic.rect(0, top, 96, bottom - top, SKY[index]);
    top = bottom;
  });
  // the sun: a stepped halo and a flat disc, sinking behind the far dune
  pic.ellipse(60, 34, 22, 22, '#f9a84a');
  pic.ellipse(60, 34, 16, 16, '#fcd070');
  pic.ellipse(60, 34, 11, 11, '#fff2b0');
  const far = [[0, 38], [14, 35], [30, 33], [46, 36], [64, 38], [80, 36], [96, 37]];
  fillDune(pic, far, 2, FAR);
  // the convoy: three tiny dark shapes on the far crest, a long way off
  for (const x of [17, 22, 27]) {
    const base = Math.round(ridgeAt(far, x));
    pic.rect(x, base - 2, 3, 2, CONVOY);
    pic.set(x + 1, base - 3, CONVOY);
  }
  const mid = [[0, 46], [18, 43], [38, 41], [58, 46], [72, 52], [96, 56]];
  fillDune(pic, mid, 2, MID);
  // the tyre tracks: a thin line winding over the middle dune toward the convoy
  const track = [[88, 60], [76, 56], [64, 52], [54, 49], [46, 46], [40, 44], [34, 42], [28, 40]];
  pic.path(track.filter((point) => point[1] >= ridgeAt(mid, point[0]) - 1), TRACKS, 1);
  const near = [[0, 46], [8, 45], [18, 47], [30, 53], [44, 60], [96, 60]];
  fillDune(pic, near, 1, NEAR);
  return pic;
}
