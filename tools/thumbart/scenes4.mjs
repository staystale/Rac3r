// tools/thumbart/scenes4.mjs - the test grounds: the Lab, Surface Bowling Alley, Rough Patch,
// Festival of Splat (crash bench), Test Track, Sandbox. 96 x 60 px, flat colour, few elements.
import {
  newPicture, skyBands, cloud, hill, pine, roundTree, rock, cone, tufts, RIM,
} from './kit.mjs';

/**
 * A rimmed barrel with a lit left and two bands.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param colour the drum colour
 * @param light the lit stripe colour
 */
function barrel(pic, x, y, colour, light) {
  pic.outlined((layer) => layer.rect(x, y, 5, 7, colour), RIM);
  pic.rect(x + 1, y, 1, 7, light);
  pic.rect(x, y + 2, 5, 1, RIM);
  pic.rect(x, y + 5, 5, 1, RIM);
}

/**
 * A tyre stack: rimmed black rings.
 * @param pic the picture
 * @param x left px
 * @param foot y px
 * @param count tyres high
 */
function tyres(pic, x, foot, count) {
  for (let i = 0; i < count; i++) {
    pic.outlined((layer) => layer.rect(x, foot - 3 - i * 3, 8, 3, '#2a2d36'), RIM);
    pic.rect(x + 1, foot - 3 - i * 3, 2, 1, '#50546a');
  }
}

/**
 * The Lab: four square test pads (tarmac, grass, sand, ice) with objects on them.
 * @returns the picture
 */
export function drawLab() {
  const pic = newPicture();
  skyBands(pic, ['#a8c0d8', '#c0d2e2', '#d8e4ee'], [8, 16, 24]);
  pic.rect(0, 24, 96, 36, '#8a8e98');
  // the four pads in perspective
  pic.poly([[8, 30], [46, 30], [44, 42], [2, 42]], '#4c505c');
  pic.poly([[50, 30], [88, 30], [94, 42], [52, 42]], '#5a9a48');
  pic.poly([[2, 46], [44, 46], [42, 58], [-4, 58]], '#e0c27c');
  pic.poly([[52, 46], [94, 46], [100, 58], [54, 58]], '#b4dcf0');
  pic.rect(8, 30, 38, 1, '#e8e8e0');
  pic.rect(50, 30, 38, 1, '#86c06a');
  pic.rect(2, 46, 42, 1, '#f0d898');
  pic.rect(52, 46, 42, 1, '#e4f4fc');
  // the test objects
  for (const [x, y] of [[14, 38], [20, 40], [26, 38]]) cone(pic, x, y);
  barrel(pic, 34, 31, '#d8392b', '#f26a50');
  barrel(pic, 39, 33, '#d8392b', '#f26a50');
  tyres(pic, 66, 40, 2);
  pic.outlined((layer) => layer.rect(74, 34, 12, 4, '#b8bcc4'), RIM);
  pic.rect(74, 34, 12, 1, '#dcdee4');
  rock(pic, 16, 56, 8, { mid: '#b8a070', lit: '#d8c090', shade: '#8a7448' });
  barrel(pic, 64, 50, '#2f68c8', '#5a90e8');
  pic.outlined((layer) => layer.rect(26, 50, 10, 4, '#d8b44a'), RIM);
  return pic;
}

/**
 * Surface Bowling Alley: lanes of different surfaces running to a row of pins.
 * @returns the picture
 */
export function drawBowlingAlley() {
  const pic = newPicture();
  pic.rect(0, 0, 96, 28, '#2a2540');
  pic.rect(0, 0, 96, 3, '#3a3458');
  pic.rect(0, 28, 96, 32, '#2a2540');
  const lanes = ['#6a6e7c', '#5a9a48', '#e0c27c', '#f0f6fc', '#8a6a48', '#b4dcf0'];
  const horizon = 28, vanish = 48;
  lanes.forEach((colour, index) => {
    const nearLeft = index * 16, nearRight = nearLeft + 16;
    const farLeft = vanish + (nearLeft - vanish) * 0.6;
    const farRight = vanish + (nearRight - vanish) * 0.6;
    pic.poly([[farLeft, horizon], [farRight, horizon], [nearRight, 60], [nearLeft, 60]], colour);
    pic.poly([[farRight - 0.5, horizon], [farRight + 0.5, horizon], [nearRight + 1, 60],
      [nearRight - 1, 60]], '#17121d');
    // the pins at the lane's end: a white body with a red neck band
    const middle = (farLeft + farRight) / 2;
    for (const offset of [-2.5, 0, 2.5]) {
      pic.rect(middle + offset * 1.6 - 1, horizon - 7, 2, 7, '#f4f4f0');
      pic.rect(middle + offset * 1.6 - 1, horizon - 5, 2, 1, '#d8392b');
    }
  });
  return pic;
}

/**
 * Rough Patch: rolling dirt hills, ruts and humps, boulders and a puddle.
 * @returns the picture
 */
export function drawRoughPatch() {
  const pic = newPicture();
  skyBands(pic, ['#78a8d8', '#98c0e4', '#bcd8ee'], [9, 18, 28]);
  cloud(pic, 12, 8, 16);
  hill(pic, [[0, 32], [16, 26], [34, 31], [56, 24], [78, 30], [96, 27]], '#6a8a48', '#88a860', 60);
  hill(pic, [[0, 42], [14, 36], [30, 42], [50, 35], [70, 43], [86, 37], [96, 40]], '#8a6a44',
    '#a88860', 60);
  hill(pic, [[0, 52], [20, 47], [40, 53], [62, 46], [96, 52]], '#6a4e30', '#8a6c46', 60);
  // ruts and a puddle on the near ground
  pic.path([[0, 56], [30, 54], [60, 57], [96, 55]], '#503a22', 1);
  pic.path([[0, 58], [30, 56], [60, 59], [96, 57]], '#503a22', 1);
  pic.ellipse(60, 56, 9, 2, '#6a8ab0');
  pic.ellipse(58, 55, 5, 1, '#9ab8d8');
  const stone = { mid: '#9a8c7c', lit: '#c0b4a0', shade: '#6a5e50' };
  rock(pic, 10, 52, 10, stone);
  rock(pic, 84, 50, 12, stone);
  rock(pic, 36, 40, 6, stone);
  tufts(pic, [[24, 58], [74, 59], [46, 50]], '#88a860');
  return pic;
}

/**
 * Festival of Splat: bunting over a hazard-striped concrete wall with a splat on it, tyres and cones.
 * @returns the picture
 */
export function drawCrashBench() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [10, 20, 30]);
  cloud(pic, 66, 14, 14);
  // the wall
  pic.rect(0, 30, 96, 14, '#8a8e98');
  pic.rect(0, 30, 96, 2, '#b4b8c0');
  for (let x = -14; x < 100; x += 8) {
    pic.poly([[x, 44], [x + 4, 44], [x + 14, 32], [x + 10, 32]], '#f2c230');
  }
  pic.rect(0, 32, 96, 1, RIM);
  pic.rect(0, 43, 96, 1, RIM);
  pic.rect(0, 44, 96, 16, '#5a5e6a');
  pic.rect(0, 44, 96, 2, '#40434f');
  // the splat: a starburst of orange and red
  const splat = [[62, 38], [66, 31], [68, 36], [75, 33], [72, 38], [80, 40], [72, 42], [74, 48],
    [68, 44], [64, 50], [62, 44], [54, 47], [57, 41], [50, 38], [58, 37]];
  pic.poly(splat, '#d8392b');
  pic.poly([[62, 39], [65, 35], [67, 38], [71, 37], [69, 40], [73, 41], [68, 43], [66, 46],
    [63, 43], [59, 44], [61, 41]], '#f2762a');
  pic.poly([[63, 40], [65, 39], [66, 41], [64, 43]], '#fff2b0');
  // bunting along the top
  const flags = ['#d8392b', '#f2c230', '#3c78d8', '#4aa84a', '#ececec'];
  pic.path([[0, 6], [24, 10], [48, 12], [72, 10], [96, 6]], '#17121d', 1);
  for (let i = 0; i < 16; i++) {
    const x = 3 + i * 6, y = 6 + Math.round(6 * Math.sin((x / 96) * Math.PI));
    pic.poly([[x, y + 1], [x + 4, y + 1], [x + 2, y + 5]], flags[i % flags.length]);
  }
  // tyres, cones and flying bits
  tyres(pic, 8, 56, 3);
  tyres(pic, 18, 56, 2);
  cone(pic, 36, 56);
  cone(pic, 88, 54);
  pic.rect(48, 52, 4, 2, '#2a2d36');
  pic.rect(82, 49, 3, 2, '#f2c230');
  pic.rect(44, 54, 3, 1, '#d8392b');
  return pic;
}

/**
 * Test Track: a flowing road whose stretches change surface (tarmac, gravel, snow, grass, sand).
 * @returns the picture
 */
export function drawTestTrack() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [9, 18, 26]);
  cloud(pic, 66, 7, 16);
  hill(pic, [[0, 28], [30, 25], [62, 27], [96, 24]], '#6a8a58', '#88a870', 60);
  pic.rect(0, 30, 96, 30, '#5e9248');
  const bends = [[60, 30], [30, 36], [22, 43], [50, 48], [74, 53], [62, 58], [44, 62]];
  const surfaces = [['#3c404c', '#26331f'], ['#b89a6a', '#26331f'], ['#f0f6fc', '#26331f'],
    ['#6aa84a', '#26331f'], ['#e8c878', '#26331f'], ['#4a4e5a', '#26331f']];
  const thickAt = (y) => Math.round(3 + (y - 30) * 0.22);
  // the rims first, then the roads, so a joint is not cut by the next stretch's rim
  for (const pass of [1, 0]) {
    for (let i = 1; i < bends.length; i++) {
      const [ax, ay] = bends[i - 1], [bx, by] = bends[i];
      const thick = thickAt((ay + by) / 2);
      pic.line(ax, ay, bx, by, surfaces[i - 1][pass], pass ? thick + 2 : thick);
    }
  }
  for (const [x, y] of [[10, 40], [84, 38], [88, 54], [8, 56], [26, 34]]) {
    pine(pic, x, y, 1, { body: '#2f6a3c', dark: '#1f4a2c', lit: '#4a8a52', tip: null });
  }
  return pic;
}

/**
 * Sandbox: a sandy playground with a wooden ramp, barrels, tyres and cones.
 * @returns the picture
 */
export function drawSandbox() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [9, 18, 28]);
  cloud(pic, 10, 7, 16);
  cloud(pic, 60, 12, 14);
  hill(pic, [[0, 30], [40, 28], [96, 29]], '#e4c47c', '#f0d898', 60);
  pic.rect(0, 33, 96, 27, '#d8b468');
  pic.poly([[0, 46], [30, 42], [70, 44], [96, 41], [96, 60], [0, 60]], '#c8a458');
  // a wooden ramp
  pic.outlined((layer) => {
    layer.poly([[30, 50], [52, 50], [52, 41], [48, 41]], '#a8743c');
  }, RIM);
  pic.poly([[48, 41], [52, 41], [52, 50]], '#80562c');
  pic.path([[34, 49], [48, 42]], '#c8944c', 1);
  barrel(pic, 66, 44, '#d8392b', '#f26a50');
  barrel(pic, 72, 46, '#2f68c8', '#5a90e8');
  barrel(pic, 78, 44, '#d8392b', '#f26a50');
  tyres(pic, 10, 50, 2);
  for (const [x, y] of [[20, 56], [58, 56], [86, 54]]) cone(pic, x, y);
  roundTree(pic, 88, 32, 5, { crown: '#4f8a3c', lit: '#6aa44c', shade: '#3a6a2c', trunk: '#5a3a28' });
  return pic;
}
