// tools/thumbart/scenes2.mjs - WRC pictures, batch 2: Acropolis, Fafe, Panzer, Condor, Whaanga,
// Corsica, Mexico, Japan, Croatia, Estonia. 96 x 60 px, flat colour, few elements.
import {
  newPicture, skyBands, sun, cloud, hill, mountain, pine, roundTree, rock, ribbon, straightRoad,
  car, crowd, tufts, RIM,
} from './kit.mjs';

const CONIFER = { body: '#1f4a34', dark: '#143627', lit: '#3a7a52', tip: null };

/**
 * Thickness of a perspective road.
 * @param horizon y px of the horizon
 * @param near brush px at the bottom edge
 * @returns takes y, gives brush px
 */
function widthFrom(horizon, near) {
  return (y) => Math.max(2, Math.round(2 + (near - 2) * (y - horizon) / (60 - horizon)));
}

/**
 * A tall fluted column with a rim, lit left.
 * @param pic the picture
 * @param x left px
 * @param top y px
 * @param foot y px
 */
function column(pic, x, top, foot) {
  pic.outlined((layer) => {
    layer.rect(x, top, 4, foot - top, '#e6dcc4');
    layer.rect(x - 1, top, 6, 1, '#f0e8d4');
  }, RIM);
  pic.rect(x + 3, top + 1, 1, foot - top - 1, '#b8ab8c');
  pic.rect(x + 1, top + 2, 1, foot - top - 3, '#cdc2a6');
}

/**
 * Acropolis: a rocky hot mountain road and a ruined colonnade on the hill.
 * @returns the picture
 */
export function drawAcropolis() {
  const pic = newPicture();
  skyBands(pic, ['#5a9ede', '#84bae8', '#bfdcee'], [9, 18, 28]);
  cloud(pic, 60, 8, 14);
  hill(pic, [[0, 30], [22, 24], [44, 26], [70, 20], [96, 24]], '#b0a088', '#cfc2a8', 60);
  pic.poly([[44, 26], [70, 20], [96, 24], [96, 34], [60, 32]], '#8e7e68');
  // the colonnade and its lintel on the summit
  pic.outlined((layer) => layer.rect(45, 24, 30, 3, '#cfc4a8'), RIM);
  for (const x of [48, 55, 62, 69]) column(pic, x, 12, 24);
  pic.outlined((layer) => layer.rect(46, 9, 28, 3, '#d8cdb2'), RIM);
  pic.rect(46, 11, 28, 1, '#a89a7c');
  hill(pic, [[0, 40], [40, 36], [96, 40]], '#9c8a6c', null, 60);
  const road = [[40, 38], [60, 43], [36, 49], [56, 55], [44, 62]];
  ribbon(pic, road, { road: '#d9c39a', edge: null, rim: '#6a5a40' }, widthFrom(38, 14));
  const stone = { mid: '#c8bba0', lit: '#e6dcc4', shade: '#968a70' };
  rock(pic, 14, 50, 12, stone);
  rock(pic, 84, 52, 14, stone);
  rock(pic, 80, 42, 7, stone);
  const olive = { crown: '#6a7a4a', lit: '#8c9c68', shade: '#4a5a34', trunk: '#4a3626' };
  roundTree(pic, 10, 42, 4, olive);
  roundTree(pic, 90, 56, 4, olive);
  car(pic, 36, 52, '#f2f2f2', '#d8392b');
  return pic;
}

/**
 * Fafe: crowds packed on the hillside bank beside the jump crest.
 * @returns the picture
 */
export function drawFafe() {
  const pic = newPicture();
  skyBands(pic, ['#78b0e0', '#9cc8ec', '#c4e0f0'], [9, 18, 26]);
  cloud(pic, 40, 6, 16);
  hill(pic, [[0, 28], [30, 24], [60, 26], [96, 22]], '#3f7a48', '#5a9a62', 60);
  for (const x of [6, 18, 34, 60, 76, 90]) pine(pic, x, 30, 1, CONIFER);
  // the road climbs to the crest between two banks
  hill(pic, [[0, 44], [20, 40], [48, 35], [76, 40], [96, 44]], '#8a7a4a', '#b0a068', 60);
  pic.poly([[36, 60], [46, 36], [50, 36], [66, 60]], '#c49a66');
  pic.poly([[44, 52], [47, 37], [49, 37], [56, 52]], '#d6b07c');
  // the banks: dense crowd on each side
  pic.poly([[0, 60], [0, 38], [30, 44], [40, 60]], '#34522e');
  pic.poly([[96, 60], [96, 38], [66, 44], [60, 60]], '#34522e');
  for (let row = 0; row < 5; row++) {
    crowd(pic, 1 + row * 2, 46 + row * 3, 17, 2);
    crowd(pic, 60 + row * 2, 46 + row * 3, 17, 2);
  }
  // the car flying off the crest
  pic.outlined((layer) => {
    layer.poly([[41, 28], [53, 24], [54, 28], [42, 32]], '#2f68c8');
    layer.poly([[45, 26.5], [50, 25], [50, 27], [45, 28.5]], '#e9eef8');
  }, RIM);
  pic.rect(44, 35, 8, 1, '#b0a068');
  return pic;
}

/**
 * Panzer: grey concrete slab road across a range, a tank silhouette far off, stones, a range pole.
 * @returns the picture
 */
export function drawPanzer() {
  const pic = newPicture();
  skyBands(pic, ['#8c97a2', '#a8b2ba', '#c2cacf'], [10, 19, 27]);
  cloud(pic, 10, 8, 18, '#d6dce0', '#b6bfc6');
  cloud(pic, 60, 5, 22, '#d6dce0', '#b6bfc6');
  hill(pic, [[0, 28], [30, 25], [70, 27], [96, 24]], '#5e6e48', '#7a8a5e', 60);
  hill(pic, [[0, 36], [50, 33], [96, 36]], '#4e5e3a', null, 60);
  straightRoad(pic, 48, 33, 8, 88, '#9a9ea4', '#5a5e66');
  // slab joints across the road, spaced wider toward the viewer
  for (const [y, span] of [[37, 4], [41, 8], [46, 14], [52, 22], [58, 32]]) {
    pic.rect(48 - span, y, span * 2, 1, '#7c8086');
  }
  pic.rect(48, 34, 1, 26, '#e4e4dc');
  // a tank on the ridge to the right: hull, turret, barrel (flat shapes)
  pic.outlined((layer) => {
    layer.rect(68, 30, 14, 3, '#3e4a2c');
    layer.rect(71, 27, 7, 3, '#4e5c38');
    layer.rect(77, 28, 9, 1, '#3e4a2c');
  }, RIM);
  // hinkelstein stones along the edge, and the red-white range pole
  const stone = { mid: '#8e9096', lit: '#b4b6ba', shade: '#62646a' };
  rock(pic, 6, 50, 12, stone);
  rock(pic, 90, 54, 14, stone);
  rock(pic, 22, 40, 6, stone);
  rock(pic, 78, 44, 7, stone);
  pic.outlined((layer) => layer.rect(14, 24, 2, 14, '#e8e8e0'), RIM);
  for (const y of [26, 30, 34]) pic.rect(14, y, 2, 2, '#d8392b');
  car(pic, 40, 50, '#d8d0b0', '#6a6a50');
  return pic;
}

/**
 * Condor: a high Andes ridge, a hairpin road up it, and a condor soaring over.
 * @returns the picture
 */
export function drawCondor() {
  const pic = newPicture();
  skyBands(pic, ['#3a78c4', '#5c98d8', '#88b8e4'], [12, 22, 34]);
  const peak = { lit: '#b69a82', shade: '#7a6250', cap: '#eef2f6' };
  mountain(pic, 24, 16, 34, 40, peak);
  mountain(pic, 72, 22, 36, 40, peak);
  hill(pic, [[0, 40], [30, 37], [60, 39], [96, 36]], '#8a7260', '#a68c74', 60);
  hill(pic, [[0, 50], [50, 47], [96, 50]], '#6e5a4a', null, 60);
  const zig = [[84, 40], [26, 45], [74, 51], [20, 57], [50, 62]];
  ribbon(pic, zig, { road: '#c8b490', edge: null, rim: '#4a3a2c' }, () => 3);
  const granite = { mid: '#9a9088', lit: '#c0b8ae', shade: '#6a625a' };
  rock(pic, 8, 48, 10, granite);
  rock(pic, 90, 46, 9, granite);
  rock(pic, 90, 58, 12, granite);
  // the condor: wings spread, a white collar
  pic.outlined((layer) => {
    layer.poly([[48, 8], [62, 4], [74, 8], [62, 7]], '#1c1c24');
    layer.poly([[48, 8], [34, 4], [22, 8], [34, 7]], '#1c1c24');
    layer.rect(46, 7, 4, 3, '#1c1c24');
  }, null);
  pic.rect(46, 8, 4, 1, '#f4f4f4');
  pic.rect(44, 11, 4, 1, '#303038');
  car(pic, 62, 55, '#e8662a', '#f4f4f4');
  return pic;
}

/**
 * Whaanga Coast: a gravel road along the sea's edge, farm hills, a shelterbelt.
 * @returns the picture
 */
export function drawWhaanga() {
  const pic = newPicture();
  skyBands(pic, ['#6ab0e4', '#8ec8ee', '#bcdff2'], [8, 15, 22]);
  cloud(pic, 52, 6, 20);
  pic.rect(0, 20, 96, 14, '#2f78b8');
  pic.rect(0, 20, 96, 2, '#4a92cc');
  for (const [x, y, wide] of [[8, 25, 8], [30, 28, 10], [58, 24, 8], [76, 30, 10], [16, 32, 6]]) {
    pic.rect(x, y, wide, 1, '#c8e4f4');
  }
  hill(pic, [[0, 36], [36, 34], [70, 30], [96, 26]], '#7aa84a', '#98c468', 60);
  hill(pic, [[0, 48], [40, 44], [96, 40]], '#5e9440', null, 60);
  pic.poly([[0, 36], [10, 33], [28, 36], [0, 39]], '#c8b682');
  const road = [[86, 29], [60, 38], [30, 46], [14, 54], [8, 62]];
  ribbon(pic, road, { road: '#c4a878', edge: null, rim: '#6a5a3a' }, widthFrom(29, 16));
  const belt = { body: '#2a5a30', dark: '#1c4022', lit: '#4a8450', tip: null };
  for (const [x, y, size] of [[64, 52, 2], [72, 50, 2], [80, 52, 2], [88, 50, 2], [70, 44, 1],
    [78, 43, 1], [86, 43, 1], [92, 54, 2]]) {
    pine(pic, x, y, size, belt);
  }
  car(pic, 40, 46, '#f2f2f2', '#2f68c8');
  return pic;
}

/**
 * Corsica: a narrow tarmac road on the cliff edge high over the sea, a stone wall, an umbrella pine.
 * @returns the picture
 */
export function drawCorsica() {
  const pic = newPicture();
  skyBands(pic, ['#58a8e4', '#80c2ee', '#b0dcf2'], [8, 15, 22]);
  cloud(pic, 66, 6, 16);
  pic.rect(0, 22, 96, 18, '#2a78c0');
  pic.rect(0, 22, 96, 2, '#5aa6dc');
  for (const [x, y, wide] of [[10, 28, 8], [44, 26, 10], [70, 32, 8], [24, 36, 8]]) {
    pic.rect(x, y, wide, 1, '#a8d4f0');
  }
  // the headland: maquis green over granite, the road along its edge
  pic.poly([[96, 26], [96, 60], [0, 60], [0, 44], [30, 40], [60, 34]], '#6a7a48');
  pic.poly([[0, 44], [30, 40], [60, 34], [96, 26], [96, 30], [60, 40], [30, 47], [0, 52]],
    '#a08a78');
  const road = [[92, 32], [60, 40], [34, 47], [30, 54], [50, 60]];
  ribbon(pic, road, { road: '#4a4e5c', edge: null, rim: '#e8e4d8' }, widthFrom(32, 12));
  for (let i = 0; i < 12; i++) {
    pic.rect(2 + i * 8, 51 + Math.round(i * -0.5), 5, 2, i % 2 ? '#b0a090' : '#8c7e6e');
  }
  // an umbrella pine
  pic.outlined((layer) => {
    layer.rect(16, 34, 2, 12, '#5a3a28');
    layer.ellipse(17, 32, 8, 3, '#2f6a3a');
  }, RIM);
  pic.rect(11, 31, 7, 1, '#4a8a50');
  const granite = { mid: '#b0a496', lit: '#d4c8ba', shade: '#847868' };
  rock(pic, 80, 56, 12, granite);
  rock(pic, 8, 58, 10, granite);
  car(pic, 56, 42, '#d8392b', '#f4f4f4');
  return pic;
}

/**
 * A tall organ cactus with a rim: stem and two raised arms.
 * @param pic the picture
 * @param x stem px
 * @param foot y px
 * @param high stem height px
 */
function cactus(pic, x, foot, high) {
  pic.outlined((layer) => {
    layer.rect(x, foot - high, 3, high, '#4a8a4a');
    layer.rect(x - 4, foot - high + 6, 3, 2, '#4a8a4a');
    layer.rect(x - 4, foot - high + 2, 3, 5, '#4a8a4a');
    layer.rect(x + 5, foot - high + 9, 3, 2, '#4a8a4a');
    layer.rect(x + 5, foot - high + 4, 3, 6, '#4a8a4a');
  }, RIM);
  pic.rect(x, foot - high + 1, 1, high - 2, '#6aaa5a');
}

/**
 * Mexico: dry red highland, organ cacti, boulders, thin high-altitude blue sky.
 * @returns the picture
 */
export function drawMexico() {
  const pic = newPicture();
  skyBands(pic, ['#3a84d0', '#5aa0dc', '#8cc0e8'], [10, 19, 30]);
  sun(pic, 78, 12, 4, '#fff6d0', '#a8cef0');
  hill(pic, [[0, 32], [24, 28], [52, 31], [80, 27], [96, 30]], '#b8704a', '#d08c62', 60);
  pic.poly([[52, 31], [80, 27], [96, 30], [96, 40], [66, 38]], '#8e4e36');
  hill(pic, [[0, 42], [40, 38], [96, 42]], '#c88458', null, 60);
  const road = [[56, 40], [44, 46], [60, 52], [48, 62]];
  ribbon(pic, road, { road: '#e4be8c', edge: null, rim: '#7a4a30' }, widthFrom(40, 16));
  cactus(pic, 14, 56, 24);
  cactus(pic, 82, 50, 18);
  cactus(pic, 30, 44, 10);
  const red = { mid: '#a85a44', lit: '#c88060', shade: '#7a3e30' };
  rock(pic, 70, 56, 12, red);
  rock(pic, 92, 42, 8, red);
  tufts(pic, [[40, 56], [6, 58]], '#6a4a2a');
  car(pic, 50, 48, '#f2f2f2', '#2f9a4a');
  return pic;
}

/**
 * Japan: a narrow tarmac road between cedars, a red torii gate arching over it, morning haze.
 * @returns the picture
 */
export function drawJapan() {
  const pic = newPicture();
  skyBands(pic, ['#f0d8d0', '#f4e4dc', '#f8f0ea'], [8, 16, 26]);
  sun(pic, 70, 14, 5, '#fff8f0', '#f6e0d6');
  hill(pic, [[0, 30], [30, 26], [60, 28], [96, 24]], '#6a8a7c', '#8aaa9a', 60);
  hill(pic, [[0, 38], [40, 35], [96, 37]], '#3f6a56', null, 60);
  straightRoad(pic, 48, 36, 18, 78, '#3c404c', '#c8c8c0');
  pic.rect(48, 38, 1, 22, '#e0d8a0');
  const cedar = { body: '#1c4034', dark: '#122c24', lit: '#346a54', tip: null };
  for (const [x, y, size] of [[4, 40, 2], [14, 46, 2], [6, 56, 2], [22, 42, 1], [92, 40, 2],
    [82, 46, 2], [90, 56, 2], [74, 42, 1], [30, 38, 1], [66, 38, 1]]) {
    pine(pic, x, y, size, cedar);
  }
  // the torii: two pillars, a curved top beam and a tie beam
  pic.outlined((layer) => {
    layer.rect(30, 22, 3, 24, '#d8392b');
    layer.rect(63, 22, 3, 24, '#d8392b');
    layer.rect(27, 20, 42, 3, '#d8392b');
    layer.rect(25, 18, 46, 2, '#17121d');
    layer.rect(31, 27, 34, 2, '#d8392b');
  }, RIM);
  pic.rect(27, 21, 42, 1, '#f26a50');
  car(pic, 44, 52, '#e8e8f0', '#2a2d40');
  return pic;
}

/**
 * Croatia: rolling hills of vineyard rows, a village church, red roofs, patched tarmac.
 * @returns the picture
 */
export function drawCroatia() {
  const pic = newPicture();
  skyBands(pic, ['#6ab4e8', '#90ccf0', '#c0e2f4'], [8, 16, 26]);
  cloud(pic, 8, 7, 14);
  cloud(pic, 70, 10, 12);
  hill(pic, [[0, 30], [30, 25], [64, 28], [96, 24]], '#8ab060', '#a8cc78', 60);
  // vineyard rows on the far slope
  for (let row = 0; row < 6; row++) {
    pic.path([[0, 34 + row * 2], [32, 29 + row * 2], [66, 32 + row * 2], [96, 28 + row * 2]],
      row % 2 ? '#6a9448' : '#7aa456', 1);
  }
  hill(pic, [[0, 46], [40, 43], [96, 46]], '#648c40', null, 60);
  // the village: white houses, red roofs, a church spire
  for (const [x, wide] of [[56, 8], [66, 7], [76, 9], [86, 7]]) {
    pic.outlined((layer) => {
      layer.rect(x, 24, wide, 5, '#f2ece0');
      layer.poly([[x - 1, 24], [x + wide / 2, 20], [x + wide + 1, 24]], '#c8402c');
    }, RIM);
  }
  pic.outlined((layer) => {
    layer.rect(44, 18, 5, 11, '#f2ece0');
    layer.poly([[43, 18], [46.5, 8], [50, 18]], '#c8402c');
  }, RIM);
  const road = [[46, 46], [60, 50], [36, 54], [46, 62]];
  ribbon(pic, road, { road: '#5a5e6a', edge: null, rim: '#e0e0d8' }, widthFrom(44, 16));
  pic.rect(40, 54, 6, 2, '#6c707c');
  const oak = { crown: '#4a7a3a', lit: '#6a9a4c', shade: '#345a2a', trunk: '#5a3a28' };
  roundTree(pic, 12, 52, 5, oak);
  roundTree(pic, 88, 54, 5, oak);
  car(pic, 52, 50, '#f2f2f2', '#e0402c');
  return pic;
}

/**
 * Draws a birch: a white trunk with dark marks and a light crown.
 * @param pic the picture
 * @param x trunk px
 * @param foot y px
 * @param high trunk height px
 */
function birch(pic, x, foot, high) {
  pic.outlined((layer) => {
    layer.rect(x, foot - high, 2, high, '#ece8dc');
    layer.ellipse(x + 1, foot - high - 3, 5, 4, '#7aa84a');
  }, RIM);
  for (let y = foot - high + 3; y < foot - 1; y += 4) pic.rect(x, y, 1, 1, '#4a4a48');
  pic.rect(x - 2, foot - high - 5, 3, 1, '#a0c874');
}

/**
 * Estonia: wide gravel over a low crest between a golden field and birch and pine.
 * @returns the picture
 */
export function drawEstonia() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [9, 18, 28]);
  cloud(pic, 12, 7, 18);
  cloud(pic, 62, 11, 14);
  hill(pic, [[0, 30], [30, 28], [64, 29], [96, 27]], '#2c5a3c', '#3e7650', 60);
  for (const x of [8, 20, 70, 82, 92]) pine(pic, x, 32, 1, CONIFER);
  hill(pic, [[0, 40], [30, 37], [50, 34], [70, 37], [96, 40]], '#e0c25a', '#f0d878', 60);
  pic.poly([[0, 60], [0, 44], [30, 40], [38, 60]], '#8cb858');
  pic.poly([[96, 60], [96, 44], [66, 40], [58, 60]], '#8cb858');
  pic.poly([[34, 60], [46, 35], [51, 35], [70, 60]], '#c4a46e');
  pic.poly([[44, 52], [47, 36], [50, 36], [58, 52]], '#d6b884');
  birch(pic, 10, 54, 16);
  birch(pic, 22, 48, 11);
  birch(pic, 84, 56, 18);
  birch(pic, 74, 48, 10);
  car(pic, 44, 45, '#d8392b', '#f4f4f4');
  return pic;
}
