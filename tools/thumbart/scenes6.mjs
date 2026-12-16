// tools/thumbart/scenes6.mjs - the four second rally stages (owner 12-16: eight set stages, eight
// different pictures, no vehicles): Pen-y-cowpatt, Mont Brakefade, Brrrmeatballen, Wadi Dusty Bin.
// Each is the same theme as its first stage's picture but its own memorable scene. 96 x 60 px,
// flat colour, few elements (the castle's and Turini's rule).
import {
  newPicture, skyBands, sun, cloud, hill, mountain, pine, rock, ribbon, tufts, RIM,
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
 * A cow: a white body with black patches, a dark head, four short legs.
 * @param pic the picture
 * @param x left px
 * @param y foot px
 */
function cow(pic, x, y) {
  pic.outlined((layer) => {
    layer.rect(x, y - 5, 7, 3, '#f4f4f0');
    layer.rect(x + 7, y - 6, 2, 3, '#2a2a30');
    layer.rect(x + 1, y - 2, 1, 2, '#f4f4f0');
    layer.rect(x + 5, y - 2, 1, 2, '#f4f4f0');
  }, RIM);
  pic.rect(x + 1, y - 5, 2, 2, '#2a2a30');
  pic.rect(x + 4, y - 4, 2, 2, '#2a2a30');
}

/**
 * Pen-y-cowpatt: a gravel lane crossing a little stone arch bridge in the forest, cows by the stream.
 * @returns the picture
 */
export function drawPenYCowpatt() {
  const pic = newPicture();
  skyBands(pic, ['#8a9ea6', '#a6b8bc', '#c2d0d0'], [8, 16, 24]);
  cloud(pic, 14, 6, 18, '#cfd9da', '#aebdc0');
  cloud(pic, 66, 9, 16, '#cfd9da', '#aebdc0');
  hill(pic, [[0, 24], [24, 20], [52, 23], [78, 19], [96, 23]], '#31604a', '#44785a', 60);
  hill(pic, [[0, 31], [34, 27], [70, 29], [96, 26]], '#264c3a', null, 60);
  for (const [x, y, size] of [[8, 31, 1], [18, 30, 1], [28, 31, 1], [70, 30, 1], [82, 29, 1],
    [92, 30, 1]]) {
    pine(pic, x, y, size, CONIFER);
  }
  // the meadow, the stream across it and the lane
  pic.rect(0, 33, 96, 27, '#6e9a50');
  pic.rect(0, 40, 96, 20, '#5e8a44');
  pic.poly([[0, 41], [96, 39], [96, 47], [0, 49]], '#17121d');
  pic.poly([[0, 42], [96, 40], [96, 46], [0, 48]], '#5a8cb8');
  pic.path([[8, 44], [20, 44]], '#9cc4e0', 1);
  pic.path([[60, 43], [76, 43]], '#9cc4e0', 1);
  ribbon(pic, [[48, 33], [44, 40], [50, 48], [46, 56], [48, 62]],
    { road: '#c4965c', edge: '#d9ae78', rim: '#6b4a30' }, widthFrom(33, 14));
  // the stone arch bridge: a wall each side of the lane, an arch below
  pic.outlined((layer) => layer.rect(36, 37, 26, 7, '#a8a294'), RIM);
  pic.rect(36, 37, 26, 1, '#cbc5b6');
  pic.ellipse(49, 44, 5, 4, '#17121d');
  pic.ellipse(49, 44, 3, 3, '#3f6a96');
  pic.poly([[44, 37], [54, 37], [56, 40], [42, 40]], '#c4965c');
  for (const x of [38, 42, 55, 59]) pic.rect(x, 39, 2, 1, '#8a8478');
  for (const [x, y, size] of [[8, 54, 2], [20, 50, 2], [86, 52, 2], [76, 56, 2], [92, 44, 1]]) {
    pine(pic, x, y, size, CONIFER);
  }
  cow(pic, 12, 58);
  cow(pic, 70, 52);
  tufts(pic, [[30, 56], [60, 58], [26, 36]], '#88b068');
  return pic;
}

/**
 * Mont Brakefade: a dusk lake in the valley, a white chapel with a red spire, the road along the
 * shore under pink peaks.
 * @returns the picture
 */
export function drawMontBrakefade() {
  const pic = newPicture();
  skyBands(pic, ['#3a4a8c', '#7a64a4', '#d88aa0', '#f4b890'], [8, 16, 24, 32]);
  const peak = { lit: '#f0b8b4', shade: '#7e6498', cap: '#fff0ee' };
  mountain(pic, 22, 8, 26, 34, peak);
  mountain(pic, 64, 12, 34, 34, peak);
  mountain(pic, 90, 20, 20, 34, { lit: '#d8a0b0', shade: '#6a5888', cap: '#fff0ee' });
  hill(pic, [[0, 33], [30, 31], [64, 33], [96, 30]], '#4a6a58', '#6a8a70', 60);
  // the lake with the peaks mirrored in it
  pic.rect(0, 36, 96, 14, '#4a5a98');
  pic.poly([[10, 36], [22, 46], [34, 36]], '#6a6aa4');
  pic.poly([[44, 36], [64, 48], [84, 36]], '#6a6aa4');
  for (const [x, y, wide] of [[8, 41, 10], [50, 40, 12], [74, 44, 8], [28, 47, 9]]) {
    pic.rect(x, y, wide, 1, '#e2a0b0');
  }
  // the shore: a green bank, the road along it, the chapel
  hill(pic, [[0, 49], [30, 47], [60, 49], [96, 47]], '#587a48', '#78a05c', 60);
  pic.rect(0, 52, 96, 8, '#486a3c');
  ribbon(pic, [[0, 54], [30, 52], [62, 55], [96, 52]], { road: '#3c4150', edge: null,
    rim: '#e8e6dc' }, () => 4);
  pic.outlined((layer) => {
    layer.rect(70, 42, 8, 6, '#f6f2ea');
    layer.poly([[69, 42], [74, 38], [79, 42]], '#c8402c');
    layer.rect(78, 36, 3, 12, '#f6f2ea');
    layer.poly([[77, 36], [79.5, 29], [82, 36]], '#c8402c');
  }, RIM);
  pic.rect(73, 44, 2, 4, '#4a3a38');
  const dusk = { body: '#1a3a30', dark: '#102a22', lit: '#2c5a46', tip: null };
  for (const [x, y, size] of [[6, 58, 2], [16, 52, 1], [88, 58, 2], [58, 49, 1], [48, 48, 1]]) {
    pine(pic, x, y, size, dusk);
  }
  return pic;
}

/**
 * Brrrmeatballen: a northern-lights night over a snow field, a red cabin with one lit window.
 * @returns the picture
 */
export function drawBrrrmeatballen() {
  const pic = newPicture();
  skyBands(pic, ['#0c1432', '#14224a', '#1c3460', '#24487a'], [10, 20, 28, 34]);
  // the aurora: stepped green ribbons
  pic.poly([[0, 14], [24, 8], [50, 12], [78, 6], [96, 10], [96, 16], [78, 13], [50, 19], [24, 15],
    [0, 21]], '#2c8a6a');
  pic.poly([[0, 17], [24, 12], [50, 16], [78, 10], [96, 13], [96, 15], [78, 12], [50, 17],
    [24, 13], [0, 18]], '#5ae0a0');
  for (const [x, y] of [[8, 4], [30, 3], [62, 4], [88, 3], [14, 26], [72, 24], [90, 22]]) {
    pic.set(x, y, '#f1efe0');
  }
  hill(pic, [[0, 33], [28, 30], [60, 32], [96, 29]], '#dfe8f4', '#ffffff', 60);
  hill(pic, [[0, 42], [34, 39], [96, 42]], '#b4c6e0', null, 60);
  hill(pic, [[0, 52], [50, 50], [96, 53]], '#8ea4c8', null, 60);
  ribbon(pic, [[40, 34], [52, 40], [38, 47], [48, 54], [44, 62]],
    { road: '#566488', edge: null, rim: '#f0f6ff' }, widthFrom(34, 16));
  // the red cabin with a snow roof and a lit window
  pic.outlined((layer) => {
    layer.rect(68, 36, 12, 8, '#b8402c');
    layer.poly([[67, 36], [74, 30], [81, 36]], '#e8f0fa');
  }, RIM);
  pic.rect(70, 39, 3, 3, '#ffd870');
  pic.rect(76, 39, 2, 5, '#4a2a24');
  pic.rect(79, 30, 2, 4, '#4a4a58');
  for (const [x, y, size] of [[12, 40, 1], [22, 46, 2], [6, 56, 2], [88, 48, 2], [92, 38, 1],
    [60, 38, 1]]) {
    pine(pic, x, y, size, SNOWY_PINE);
  }
  return pic;
}

/**
 * A palm: a curved trunk and a fan of fronds.
 * @param pic the picture
 * @param x foot px
 * @param foot y px
 * @param high trunk height px
 */
function palm(pic, x, foot, high) {
  const top = foot - high;
  pic.outlined((layer) => {
    layer.rect(x, top, 2, high, '#6a4a30');
    layer.poly([[x - 7, top + 3], [x + 1, top - 1], [x + 9, top + 3], [x + 1, top + 1]], '#3a7a3a');
    layer.poly([[x - 4, top - 3], [x + 1, top - 5], [x + 6, top - 3], [x + 1, top]], '#4a8a44');
  }, RIM);
}

/**
 * Wadi Dusty Bin: a dry river bed between ochre walls, a natural rock arch over the track, palms.
 * @returns the picture
 */
export function drawWadiDustyBin() {
  const pic = newPicture();
  skyBands(pic, ['#e8884a', '#f4a860', '#f8c87c', '#fbe0a0'], [8, 16, 24, 32]);
  sun(pic, 70, 28, 7, '#fff0b8', '#fcd078');
  // the far dunes, then the walls of the wadi, lit left, shaded right
  hill(pic, [[0, 36], [30, 33], [60, 35], [96, 32]], '#e0a458', '#f0c47c', 60);
  pic.poly([[0, 0], [28, 0], [34, 30], [24, 44], [0, 50]], '#b8582e');
  pic.poly([[0, 12], [20, 12], [26, 22], [0, 26]], '#d27a3e');
  pic.poly([[96, 0], [76, 0], [72, 30], [80, 44], [96, 50]], '#8e3e24');
  // the arch: a bridge of rock spanning the gap, light shining through it
  pic.outlined((layer) => {
    layer.poly([[22, 0], [76, 0], [78, 16], [66, 14], [56, 10], [40, 10], [30, 14], [20, 16]],
      '#c8683a');
  }, RIM);
  pic.poly([[40, 10], [56, 10], [60, 11], [36, 11]], '#8e3e24');
  pic.rect(24, 2, 50, 1, '#e08a52');
  // the floor, the track and the sand
  pic.poly([[0, 50], [24, 44], [34, 30], [72, 30], [80, 44], [96, 50], [96, 60], [0, 60]],
    '#e8c27c');
  hill(pic, [[0, 46], [24, 43], [50, 46], [78, 43], [96, 46]], '#d8a85e', '#f0d498', 60);
  pic.poly([[0, 53], [30, 50], [60, 54], [96, 50], [96, 60], [0, 60]], '#c08e48');
  ribbon(pic, [[50, 30], [46, 38], [56, 46], [44, 53], [52, 62]],
    { road: '#f0d8a0', edge: null, rim: '#8a5a30' }, widthFrom(30, 14));
  palm(pic, 14, 56, 20);
  palm(pic, 22, 58, 14);
  palm(pic, 86, 55, 17);
  const red = { mid: '#a8502c', lit: '#cc7040', shade: '#7a3820' };
  rock(pic, 70, 58, 12, red);
  rock(pic, 36, 56, 7, red);
  tufts(pic, [[30, 52], [66, 50]], '#6a8a3a');
  return pic;
}
