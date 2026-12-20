// tools/thumbart/scenes7.mjs - the endless roads' ROAD-LAYOUT cards (a road in a scenery), one
// per picture, named 'hw-<scenery>-<road>' (menu/roadpick.ts showRoadList). 96 x 60 px, flat colour,
// no vehicles (owner 12-16). So far: the single lane in Countryside (worker FK, 12-20).
import {
  newPicture, skyBands, cloud, hill, roundTree, tufts, RIM,
} from './kit.mjs';

const TARMAC = '#3b3e44', PAINT = '#e8e8e0', CENTRE = '#e8d890';
const HEDGE = { dark: '#3a6a30', lit: '#4f8a40', rim: RIM };

/**
 * The road's middle (px across) at a row: it winds left and right and settles into the distance.
 * @param row y px, from the horizon down
 * @param horizonY px
 * @returns x px
 */
const windAt = (row, horizonY) => {
  const reach = (row - horizonY) / (60 - horizonY);
  return 48 + (Math.sin(reach * 5.2 + 0.6) * 20 + 6) * (0.15 + reach * 0.85);
};

/**
 * One row of the winding road: tarmac with white edge lines and a dashed centre line.
 * @param pic the picture
 * @param row y px
 * @param horizonY px
 */
function roadRow(pic, row, horizonY) {
  const reach = (row - horizonY) / (60 - horizonY);
  const mid = windAt(row, horizonY), half = 1.5 + reach * 11;
  const left = Math.round(mid - half), wide = Math.round(half * 2);
  pic.rect(left - 1, row, wide + 2, 1, '#6a6e60');
  pic.rect(left, row, wide, 1, TARMAC);
  pic.rect(left + 1, row, 1, 1, PAINT);
  pic.rect(left + wide - 2, row, 1, 1, PAINT);
  if (Math.floor((row - horizonY) / (2 + reach * 3)) % 2 === 0) {
    pic.rect(Math.round(mid), row, 1, 1, CENTRE);
  }
}

/**
 * Hedge runs along both verges, following the road, with a gap where a field gate would be.
 * @param pic the picture
 * @param horizonY px
 */
function hedgerows(pic, horizonY) {
  for (const side of [-1, 1]) {
    const gaps = side < 0 ? [[40, 44]] : [[34, 37], [49, 52]];
    for (let row = horizonY + 3; row < 60; row += 1) {
      if (gaps.some(([from, to]) => row >= from && row < to)) continue;
      const reach = (row - horizonY) / (60 - horizonY);
      const edge = windAt(row, horizonY) + side * (3.5 + reach * 12);
      const wide = Math.max(1, Math.round(1 + reach * 5));
      const left = Math.round(side < 0 ? edge - wide : edge);
      pic.rect(left, row, wide, 1, row % 4 === 0 ? HEDGE.lit : HEDGE.dark);
      pic.set(side < 0 ? left - 1 : left + wide, row, HEDGE.rim);
    }
  }
}

/**
 * A bend sign: a post and a small board with a chevron, on the outside of a bend.
 * @param pic the picture
 * @param x px
 * @param foot y px
 */
function chevronSign(pic, x, foot) {
  pic.rect(x, foot - 3, 1, 3, '#7a7a74');
  pic.outlined((layer) => layer.rect(x - 2, foot - 8, 5, 5, '#f2c818'), RIM);
  pic.set(x - 1, foot - 7, RIM);
  pic.set(x, foot - 6, RIM);
  pic.set(x - 1, foot - 5, RIM);
}

/**
 * Countryside, SINGLE LANE: a narrow two-way road winding down through hedged fields.
 * @returns the picture
 */
export function drawCountrysideSingleLane() {
  const pic = newPicture();
  const horizonY = 28;
  skyBands(pic, ['#6ab0e4', '#8ccaee', '#bcdff2'], [9, 18, 27]);
  cloud(pic, 8, 6, 18);
  cloud(pic, 66, 12, 14);
  hill(pic, [[0, 29], [26, 25], [58, 28], [96, 24]], '#5a8a48', '#78a860', 60);
  pic.rect(0, horizonY, 96, 32, '#6a9a4c');
  for (let y = 30, wide = 2; y < 60; y += wide + 3, wide += 1) pic.rect(0, y, 96, wide, '#7aaa58');
  for (let row = horizonY; row < 60; row++) roadRow(pic, row, horizonY);
  hedgerows(pic, horizonY);
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  roundTree(pic, 8, 48, 6, oak);
  roundTree(pic, 88, 40, 5, oak);
  roundTree(pic, 70, 33, 3, oak);
  roundTree(pic, 20, 34, 3, oak);
  chevronSign(pic, 64, 51);
  tufts(pic, [[24, 56], [78, 57]], '#3a6a30');
  return pic;
}
