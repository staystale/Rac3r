// tools/thumbart/scenes1.mjs - rally pictures, batch 1: the four generated stage looks (forest,
// alpine, snow, desert), Sweaty Lamb, Killder, Turini 1, Ouninpohja, Sardinia, Safari.
// Each is 96 x 60 px, flat colour, few elements (the castle's and Turini's rule).
import {
  newPicture, skyBands, sun, cloud, hill, mountain, pine, roundTree, acacia, rock, ribbon,
  straightRoad, car, crowd, tufts, lineAt, RIM,
} from './kit.mjs';

const CONIFER = { body: '#1f4a34', dark: '#143627', lit: '#3a7a52', tip: null };
const SNOWY_PINE = { body: '#173f33', dark: '#0f2c25', lit: '#2c6a55', tip: '#e8f0fa' };

/**
 * The thickness of a perspective road: thin at the horizon, wide at the bottom.
 * @param horizon y px of the horizon
 * @param near brush px at the bottom edge
 * @returns takes y, gives the brush px
 */
function widthFrom(horizon, near) {
  return (y) => Math.max(2, Math.round(2 + (near - 2) * (y - horizon) / (60 - horizon)));
}

/**
 * The forest stage: a gravel road winding into a dark conifer wall under a grey sky.
 * @returns the picture
 */
export function drawForestStage() {
  const pic = newPicture();
  skyBands(pic, ['#7f95a0', '#9fb2ba', '#bccbd0'], [8, 15, 26]);
  cloud(pic, 8, 6, 16, '#c9d5d9', '#a9bac1');
  cloud(pic, 62, 10, 20, '#c9d5d9', '#a9bac1');
  hill(pic, [[0, 27], [20, 22], [44, 24], [70, 21], [96, 25]], '#2d5a44', '#3f7358', 60);
  hill(pic, [[0, 33], [30, 29], [60, 31], [96, 28]], '#234a38', null, 60);
  const road = [[46, 28], [52, 33], [40, 40], [34, 47], [46, 54], [56, 62]];
  ribbon(pic, road, { road: '#c18a52', edge: '#d9a96e', rim: '#6b4a30' }, widthFrom(28, 18));
  for (const [x, y, size] of [[6, 36, 1], [16, 33, 1], [24, 44, 2], [10, 52, 2], [4, 44, 2],
    [74, 36, 1], [84, 34, 1], [68, 46, 2], [88, 48, 2], [78, 56, 2], [92, 40, 1], [26, 33, 1]]) {
    pine(pic, x, y, size, CONIFER);
  }
  car(pic, 36, 45, '#e0e4ec', '#3c78d8');
  return pic;
}

/**
 * The alpine stage: sunny peaks, a green slope, a tarmac road in hairpins.
 * @returns the picture
 */
export function drawAlpineStage() {
  const pic = newPicture();
  skyBands(pic, ['#5aa0e0', '#7cb8ee', '#a8d2f4'], [9, 18, 30]);
  cloud(pic, 10, 8, 14);
  cloud(pic, 70, 12, 12);
  const peak = { lit: '#9db4d6', shade: '#6a82ae', cap: '#f4f8fc' };
  mountain(pic, 26, 10, 28, 34, peak);
  mountain(pic, 68, 14, 30, 34, peak);
  hill(pic, [[0, 34], [30, 32], [60, 33], [96, 31]], '#5f9a50', '#86bc6a', 60);
  hill(pic, [[0, 46], [40, 43], [96, 47]], '#4c8642', null, 60);
  const zig = [[84, 35], [24, 41], [76, 49], [20, 57], [50, 62]];
  ribbon(pic, zig, { road: '#3c4150', edge: null, rim: '#e8e6dc' }, () => 3);
  for (const [x, y] of [[10, 40], [88, 38], [90, 54], [6, 56]]) pine(pic, x, y, 1, CONIFER);
  car(pic, 56, 50, '#d8392b', '#f2f2f2');
  return pic;
}

/**
 * The snow stage: pale daylight, a white field, a packed road between snowy pines.
 * @returns the picture
 */
export function drawSnowStage() {
  const pic = newPicture();
  skyBands(pic, ['#aebfd8', '#c4d2e4', '#dde6f0'], [9, 17, 28]);
  sun(pic, 72, 14, 5, '#fbfaf0', '#e8eef6');
  hill(pic, [[0, 28], [24, 24], [50, 27], [76, 23], [96, 26]], '#f2f6fb', '#ffffff', 60);
  hill(pic, [[0, 40], [30, 36], [60, 40], [96, 35]], '#d9e3f0', null, 60);
  hill(pic, [[0, 52], [40, 50], [96, 53]], '#bccbe0', null, 60);
  const road = [[48, 29], [44, 36], [56, 43], [40, 50], [50, 62]];
  ribbon(pic, road, { road: '#6a7690', edge: null, rim: '#f8fbff' }, widthFrom(29, 16));
  for (const [x, y, size] of [[10, 33, 1], [20, 38, 2], [6, 48, 2], [78, 34, 1], [88, 42, 2],
    [70, 47, 2], [30, 31, 1], [92, 31, 1]]) {
    pine(pic, x, y, size, SNOWY_PINE);
  }
  car(pic, 36, 50, '#e8662a', '#f4f4f4');
  return pic;
}

/**
 * The desert stage: a blue sky, a mesa, golden dunes and a dust-plumed track.
 * @returns the picture
 */
export function drawDesertStage() {
  const pic = newPicture();
  skyBands(pic, ['#4a98d8', '#6cb2e6', '#9ccbee'], [8, 17, 36]);
  sun(pic, 20, 12, 4, '#fff6c8', '#a9d0ee');
  pic.outlined((layer) => {
    layer.poly([[56, 31], [58, 20], [82, 20], [86, 31]], '#c4663a');
  }, RIM);
  pic.poly([[74, 21], [82, 21], [86, 31], [76, 31]], '#98482e');
  pic.rect(58, 20, 24, 1, '#e08a52');
  hill(pic, [[0, 36], [24, 32], [50, 35], [74, 33], [96, 36]], '#e8b560', '#f4d088', 60);
  hill(pic, [[0, 48], [30, 42], [60, 46], [96, 41]], '#d29a48', null, 60);
  pic.poly([[30, 42], [60, 46], [96, 41], [96, 60], [44, 60]], '#b87c38');
  const track = [[70, 38], [56, 44], [66, 50], [44, 55], [52, 62]];
  ribbon(pic, track, { road: '#e9c987', edge: null, rim: null }, widthFrom(38, 12));
  car(pic, 56, 47, '#e03a2a', '#f2f2f2');
  pic.rect(49, 46, 6, 2, '#f0d9a0');
  pic.rect(44, 45, 5, 2, '#f0d9a0');
  pic.rect(39, 44, 4, 2, '#f0d9a0');
  return pic;
}

/**
 * Sweaty Lamb: a Welsh valley side, switchback gravel, black sheds and sheep.
 * @returns the picture
 */
export function drawSweatyLamb() {
  const pic = newPicture();
  skyBands(pic, ['#8e9aa6', '#aab4bc', '#c6cdd2'], [10, 19, 30]);
  cloud(pic, 12, 7, 18, '#d2d8dc', '#b4bec6');
  cloud(pic, 58, 12, 22, '#d2d8dc', '#b4bec6');
  const slope = [[0, 28], [30, 24], [60, 22], [96, 27]];
  hill(pic, slope, '#6f7f4a', '#8e9a60', 60);
  hill(pic, [[0, 38], [40, 33], [96, 38]], '#5e6e3e', null, 60);
  const zig = [[70, 24], [28, 30], [74, 35], [24, 41], [64, 46]];
  ribbon(pic, zig, { road: '#a8998a', edge: null, rim: '#4a4038' }, () => 2);
  hill(pic, [[0, 48], [96, 48]], '#4e5e34', null, 60);
  pic.rect(0, 50, 96, 10, '#bda58a');
  for (const [x, wide] of [[14, 20], [40, 14]]) {
    pic.outlined((layer) => {
      layer.rect(x, 42, wide, 8, '#2a2d33');
      layer.poly([[x - 1, 42], [x + wide / 2, 36], [x + wide + 1, 42]], '#3b3f48');
    }, RIM);
    for (let col = x + 2; col < x + wide - 1; col += 3) pic.rect(col, 43, 1, 6, '#3a3e47');
  }
  for (const [x, y] of [[66, 52], [74, 55], [82, 51], [58, 57]]) {
    pic.rect(x, y, 3, 2, '#f4f4f0');
    pic.set(x + 3, y, '#2a2a2a');
  }
  return pic;
}

/**
 * Killder: a long straight forest road to a junction, log piles and a reservoir behind.
 * @returns the picture
 */
export function drawKillder() {
  const pic = newPicture();
  skyBands(pic, ['#6aa4d8', '#8abce6', '#b4d4ee'], [9, 17, 26]);
  cloud(pic, 14, 6, 14);
  cloud(pic, 66, 9, 18);
  pic.rect(0, 26, 96, 3, '#4f86b8');
  hill(pic, [[0, 29], [26, 26], [60, 28], [96, 25]], '#2a5a3c', '#3e7650', 60);
  straightRoad(pic, 48, 29, 4, 92, '#b78a56', '#6b4a30');
  pic.poly([[47, 29], [49, 29], [54, 60], [42, 60]], '#c49a64');
  for (const [x, y, size] of [[10, 34, 1], [20, 38, 2], [8, 48, 2], [30, 44, 2], [86, 34, 1],
    [76, 38, 2], [90, 48, 2], [66, 44, 2], [96, 56, 2], [2, 58, 2]]) {
    pine(pic, x, y, size, CONIFER);
  }
  // the log pile at the junction: a stack of round ends
  pic.outlined((layer) => {
    layer.rect(60, 51, 13, 7, '#8a5a34');
  }, RIM);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      pic.rect(61 + col * 3 + (row % 2), 52 + row * 2, 2, 2, row % 2 ? '#d9b078' : '#c89a5c');
    }
  }
  return pic;
}

/**
 * Turini 1: a sunlit snowy mountain, the road a stone ledge in hairpins down the slope.
 * @returns the picture
 */
export function drawTurini1() {
  const pic = newPicture();
  skyBands(pic, ['#4d88cc', '#78aee0', '#b4d6f0', '#f0d6c0'], [8, 16, 24, 32]);
  const peak = { lit: '#eef4fc', shade: '#8fa8cc', cap: null };
  mountain(pic, 30, 9, 34, 36, peak);
  mountain(pic, 74, 15, 28, 36, peak);
  hill(pic, [[0, 34], [26, 31], [60, 33], [96, 30]], '#dfe8f4', '#ffffff', 60);
  hill(pic, [[0, 44], [40, 40], [96, 44]], '#b9c9e0', null, 60);
  const ledge = [[88, 36], [24, 42], [76, 50], [20, 57], [50, 62]];
  ribbon(pic, ledge, { road: '#3c4256', edge: null, rim: '#f4f8fc' }, () => 3);
  for (const [x, y, size] of [[8, 42, 1], [88, 40, 1], [86, 56, 2], [8, 58, 2], [50, 47, 1]]) {
    pine(pic, x, y, size, SNOWY_PINE);
  }
  car(pic, 52, 47, '#2f68c8', '#e9eef8');
  return pic;
}

/**
 * Ouninpohja: a gravel road over a crest, a car flying above it, the yellow house by the landing.
 * @returns the picture
 */
export function drawOuninpohja() {
  const pic = newPicture();
  skyBands(pic, ['#6aaee2', '#90c8ec', '#bcdcf0'], [10, 20, 29]);
  cloud(pic, 8, 8, 16);
  cloud(pic, 70, 5, 14);
  hill(pic, [[0, 31], [30, 28], [60, 29], [96, 26]], '#2f6a3c', '#4a8a50', 60);
  for (const x of [4, 14, 24, 74, 84, 92]) pine(pic, x, 32, 1, CONIFER);
  // the crest: the road climbs to a hump and drops out of sight
  hill(pic, [[0, 44], [30, 40], [48, 35], [66, 40], [96, 44]], '#9a6e44', '#b88a58', 60);
  pic.poly([[40, 60], [47, 36], [50, 36], [64, 60]], '#c79a62');
  pic.poly([[44, 52], [47, 37], [49, 37], [56, 52]], '#d6ae78');
  // the yellow house and spectators on the crest
  pic.outlined((layer) => {
    layer.rect(74, 33, 9, 6, '#f2c230');
    layer.poly([[73, 33], [78.5, 28], [84, 33]], '#c0402c');
  }, RIM);
  crowd(pic, 60, 41, 6, 2);
  // the car in the air above the crest, nose up
  pic.outlined((layer) => {
    layer.poly([[40, 24], [52, 20], [53, 24], [41, 28]], '#e0e4ec');
    layer.poly([[44, 22.5], [49, 21], [49, 23], [44, 24.5]], '#3c78d8');
  }, RIM);
  pic.rect(46, 31, 8, 1, '#b88a58');
  pic.rect(44, 33, 10, 1, '#b88a58');
  hill(pic, [[0, 52], [96, 54]], '#7e5636', null, 60);
  for (const [x, y, size] of [[8, 54, 2], [88, 56, 2], [20, 58, 2]]) pine(pic, x, y, size, CONIFER);
  return pic;
}

/**
 * Sardinia: granite boulders, cork oaks and a narrow rough road, the sea a blue line far off.
 * @returns the picture
 */
export function drawSardinia() {
  const pic = newPicture();
  skyBands(pic, ['#58a8e6', '#80c0ee', '#b0d8f2'], [9, 18, 28]);
  pic.rect(0, 28, 96, 3, '#3c88c8');
  hill(pic, [[0, 33], [30, 29], [64, 31], [96, 28]], '#8a9a62', '#a8b67a', 60);
  hill(pic, [[0, 42], [40, 39], [96, 42]], '#7b8a52', null, 60);
  const road = [[56, 34], [44, 40], [58, 46], [40, 52], [52, 62]];
  ribbon(pic, road, { road: '#b09a7e', edge: '#c8b496', rim: '#5a4a38' }, widthFrom(34, 16));
  const granite = { mid: '#b8b0a2', lit: '#dcd6c8', shade: '#8a8478' };
  rock(pic, 14, 46, 14, granite);
  rock(pic, 80, 44, 16, granite);
  rock(pic, 70, 55, 10, granite);
  rock(pic, 26, 56, 8, granite);
  rock(pic, 88, 36, 8, granite);
  const oak = { crown: '#4a6a34', lit: '#6a8c4a', shade: '#344c26', trunk: '#5a3a28' };
  roundTree(pic, 28, 38, 5, oak);
  roundTree(pic, 6, 38, 4, oak);
  roundTree(pic, 66, 36, 4, oak);
  car(pic, 36, 50, '#f2f2f2', '#d8392b');
  return pic;
}

/**
 * Safari: red earth, flat-topped acacias, a great low sun and a dust plume behind a car.
 * @returns the picture
 */
export function drawSafari() {
  const pic = newPicture();
  skyBands(pic, ['#e88a3a', '#f2a548', '#f8c566', '#fbdc8c'], [10, 19, 27, 33]);
  sun(pic, 66, 30, 9, '#fff0b0', '#fcd270');
  hill(pic, [[0, 33], [40, 32], [70, 34], [96, 33]], '#b05a32', null, 60);
  hill(pic, [[0, 36], [40, 35], [96, 36]], '#984a2c', null, 60);
  const road = [[78, 38], [56, 43], [42, 50], [54, 62]];
  ribbon(pic, road, { road: '#e8985a', edge: null, rim: '#7a3a22' }, widthFrom(38, 18));
  const crown = { crown: '#3a5a2c', lit: '#5a8040', trunk: '#3a2418' };
  acacia(pic, 16, 40, 12, crown);
  acacia(pic, 80, 38, 10, crown);
  acacia(pic, 6, 54, 16, crown);
  acacia(pic, 90, 54, 14, crown);
  car(pic, 50, 47, '#f2f2f2', '#d8392b');
  for (const [x, y, wide] of [[40, 44, 7], [32, 42, 6], [26, 41, 4]]) {
    pic.rect(x, y, wide, 3, '#e8a066');
  }
  tufts(pic, [[24, 50], [70, 58], [34, 58]], '#6a3a20');
  return pic;
}

void lineAt;
