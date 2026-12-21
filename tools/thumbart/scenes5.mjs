// tools/thumbart/scenes5.mjs - the three endless-road sceneries' cards: Countryside, Deaf Valley
// (canyon) and Getaway Stockholm. A motorway runs into each. 96 x 60 px, flat colour.
import {
  newPicture, skyBands, sun, cloud, hill, pine, roundTree, rock, straightRoad, tufts,
  RIM,
} from './kit.mjs';

/**
 * A two-way road in perspective: tarmac, a barrier down the middle and dashed lane lines.
 * @param pic the picture
 * @param vanishX px
 * @param horizonY px
 * @param nearLeft x px at the bottom
 * @param nearRight x px at the bottom
 */
function motorway(pic, vanishX, horizonY, nearLeft, nearRight) {
  straightRoad(pic, vanishX, horizonY, nearLeft, nearRight, '#3b3e44', '#e8e8e0');
  const middle = (nearLeft + nearRight) / 2;
  pic.poly([[vanishX - 0.5, horizonY], [vanishX + 0.5, horizonY], [middle + 2, 60],
    [middle - 2, 60]], '#9a9a94');
  for (const share of [0.28, 0.72]) {
    for (let y = horizonY + 4; y < 60; y += 6 + Math.floor((y - horizonY) / 8)) {
      const reach = (y - horizonY) / (60 - horizonY);
      const x = vanishX + ((nearLeft + (nearRight - nearLeft) * share) - vanishX) * reach;
      pic.rect(x, y, 1, 2 + Math.floor(reach * 3), '#e8e8e0');
    }
  }
}

/**
 * A pylon-free road bridge across the road: two piers and a deck.
 * @param pic the picture
 * @param left x px of the left pier
 * @param right x px of the right pier
 * @param top y px of the deck
 * @param foot y px of the piers
 */
function overpass(pic, left, right, top, foot) {
  pic.outlined((layer) => {
    layer.rect(left, top, right - left + 3, 3, '#a8a8a0');
    layer.rect(left, top + 3, 3, foot - top - 3, '#8a8a84');
    layer.rect(right, top + 3, 3, foot - top - 3, '#8a8a84');
  }, RIM);
  pic.rect(left, top, right - left + 3, 1, '#c8c8c0');
}

/**
 * Countryside: a motorway through hedged fields, an overbridge and round trees.
 * @returns the picture
 */
export function drawCountryside() {
  const pic = newPicture();
  skyBands(pic, ['#6ab0e4', '#8ccaee', '#bcdff2'], [9, 18, 27]);
  cloud(pic, 10, 7, 18);
  cloud(pic, 62, 11, 14);
  hill(pic, [[0, 30], [30, 27], [62, 29], [96, 26]], '#5a8a48', '#78a860', 60);
  pic.rect(0, 30, 96, 30, '#6a9a4c');
  // field stripes: alternating greens in perspective bands
  for (let y = 32, wide = 2; y < 60; y += wide + 3, wide += 1) pic.rect(0, y, 96, wide, '#7aaa58');
  // hedges: dark green runs on both sides of the road
  for (const [x, y, wide] of [[6, 36, 14], [22, 33, 10], [64, 33, 12], [78, 37, 16], [4, 46, 20]]) {
    pic.outlined((layer) => layer.rect(x, y, wide, 2, '#3a6a30'), RIM);
  }
  motorway(pic, 48, 30, 14, 82);
  overpass(pic, 41, 54, 30, 36);
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  roundTree(pic, 8, 44, 6, oak);
  roundTree(pic, 90, 46, 6, oak);
  roundTree(pic, 26, 36, 4, oak);
  roundTree(pic, 72, 35, 4, oak);
  return pic;
}

/**
 * Deaf Valley's setting, no road: red canyon walls, a strip of sky, the floor and dunes.
 * @param pic the picture
 */
export function canyonBackdrop(pic) {
  skyBands(pic, ['#3a84d0', '#5aa0dc', '#8cc0e8'], [8, 14, 22]);
  sun(pic, 48, 10, 3, '#fff6d0', null);
  // the canyon walls: lit left, shaded right, layered ledges
  pic.poly([[0, 0], [30, 0], [38, 26], [30, 34], [0, 40]], '#b8582e');
  pic.poly([[96, 0], [66, 0], [58, 26], [66, 34], [96, 40]], '#8e3e24');
  pic.poly([[0, 12], [22, 12], [28, 20], [0, 22]], '#d2763c');
  pic.poly([[96, 14], [74, 14], [68, 22], [96, 24]], '#b0562e');
  pic.rect(0, 28, 20, 2, '#d2763c');
  pic.rect(80, 30, 16, 2, '#b0562e');
  // the far canyon floor and dunes
  pic.poly([[30, 34], [38, 26], [58, 26], [66, 34], [96, 40], [96, 60], [0, 60], [0, 40]],
    '#e8c27c');
  hill(pic, [[0, 44], [24, 40], [50, 44], [78, 40], [96, 44]], '#d8a85e', '#f0d498', 60);
  pic.poly([[0, 52], [30, 49], [60, 53], [96, 49], [96, 60], [0, 60]], '#c08e48');
}

/**
 * Deaf Valley: a road through a red-rock canyon with dunes in the floor and a hard blue strip of sky.
 * @returns the picture
 */
export function drawDeafValley() {
  const pic = newPicture();
  canyonBackdrop(pic);
  // the road runs straight into the gorge: tarmac, white edges, dashes, sand drifting on it
  straightRoad(pic, 48, 27, 6, 92, '#3b3e44', '#f4f0e0');
  for (let y = 29; y < 60; y += 4 + Math.floor((y - 27) / 6)) {
    pic.rect(48, y, 1, 2 + Math.floor((y - 27) / 8), '#e8d890');
  }
  pic.poly([[18, 60], [34, 54], [46, 60]], '#e8c27c');
  pic.poly([[70, 58], [80, 54], [92, 60]], '#e8c27c');
  const red = { mid: '#a8502c', lit: '#cc7040', shade: '#7a3820' };
  rock(pic, 8, 48, 10, red);
  rock(pic, 90, 47, 9, red);
  rock(pic, 78, 38, 5, red);
  tufts(pic, [[22, 50], [74, 52]], '#6a8a3a');
  return pic;
}

/**
 * Getaway Stockholm's setting, no road: sky, the town's roofs and blocks, ground, noise walls.
 * @param pic the picture
 */
export function stockholmBackdrop(pic) {
  skyBands(pic, ['#90a4bc', '#aab8cc', '#c8d2de'], [9, 18, 28]);
  cloud(pic, 60, 8, 18, '#dde2ea', '#b8c4d4');
  // the old town's red roofs and the grey blocks behind
  const blocks = [[2, 20, 10], [14, 16, 8], [24, 22, 10], [60, 18, 9], [72, 14, 8], [82, 20, 12]];
  for (const [x, top, wide] of blocks) {
    pic.outlined((layer) => layer.rect(x, top, wide, 32 - top, '#9a9ea8'), RIM);
    for (let y = top + 3; y < 30; y += 4) pic.rect(x + 2, y, wide - 4, 1, '#c4d0e0');
  }
  for (const [x, wide] of [[38, 8], [30, 7], [50, 8]]) {
    pic.outlined((layer) => {
      layer.rect(x, 24, wide, 7, '#d8c8a8');
      layer.poly([[x - 1, 24], [x + wide / 2, 19], [x + wide + 1, 24]], '#a2452f');
    }, RIM);
  }
  pic.rect(0, 32, 96, 28, '#8d9196');
  // the noise walls along both sides of the road, with panel joints
  pic.poly([[0, 32], [44, 32], [18, 60], [0, 60]], '#6a7a8a');
  pic.poly([[96, 32], [52, 32], [78, 60], [96, 60]], '#5a6a7a');
  pic.rect(0, 32, 44, 1, '#aabbc8');
  pic.rect(52, 32, 44, 1, '#90a2b4');
}

/**
 * Getaway Stockholm: a motorway into a city of flat roofs, a long noise wall and dark pines.
 * @returns the picture
 */
export function drawStockholm() {
  const pic = newPicture();
  stockholmBackdrop(pic);
  motorway(pic, 48, 32, 14, 82);
  const fir = { body: '#16382c', dark: '#0f2a22', lit: '#2c6450', tip: null };
  for (const [x, y, size] of [[4, 34, 1], [90, 34, 1], [8, 60, 2], [88, 60, 2], [16, 34, 1]]) {
    pine(pic, x, y, size, fir);
  }
  return pic;
}

/**
 * The ENDLESS ROADS card: a motorway running dead straight to a low sun on the horizon at dusk,
 * lamp posts shrinking into the distance and flat land either side - the road that never ends.
 * No vehicles (owner 12-16: no cars in any track picture).
 * @returns the picture
 */
export function drawEndlessHighway() {
  const pic = newPicture();
  skyBands(pic, ['#2c2a4a', '#5a3c6a', '#a8526a', '#e8845a', '#f6c070'], [7, 13, 19, 24, 28]);
  sun(pic, 48, 27, 6, '#fff0b8', '#f8d888');
  // the far land: a low dark ridge either side of the sun, then flat fields
  hill(pic, [[0, 27], [18, 25], [36, 27], [60, 27], [78, 24], [96, 26]], '#3a2c44');
  pic.rect(0, 28, 96, 32, '#4c4a3c');
  for (let y = 30, wide = 1; y < 60; y += wide + 3, wide += 1) pic.rect(0, y, 96, wide, '#5a5846');
  motorway(pic, 48, 28, 6, 90);
  // lamp posts: pairs on both verges, closer and taller toward the bottom, each with a lit head
  for (const reach of [0.12, 0.22, 0.36, 0.56, 0.84]) {
    const foot = 28 + reach * 32, tall = 2 + Math.round(reach * 16);
    for (const side of [-1, 1]) {
      const x = Math.round(48 + side * (4 + reach * 50));
      pic.rect(x, foot - tall, 1, tall, '#1c1a24');
      pic.rect(side < 0 ? x : x - 1, foot - tall, 2, 1, '#1c1a24');
      pic.rect(side < 0 ? x + 1 : x - 1, foot - tall + 1, 1, 1, '#ffe08a');
    }
  }
  return pic;
}
