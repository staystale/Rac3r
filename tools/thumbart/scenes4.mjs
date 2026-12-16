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
 * The Lab: a pale test hall, a measured grid floor, and a row of test objects: ramp, cones,
 * barrels, a tyre stack, a concrete block and a speed hump.
 * @returns the picture
 */
export function drawLab() {
  const pic = newPicture();
  skyBands(pic, ['#c4d4e4', '#d4e0ec', '#e4ecf4'], [10, 20, 26]);
  pic.rect(0, 0, 96, 3, '#9aaec4');
  pic.rect(0, 26, 96, 34, '#6a7a92');
  pic.rect(0, 26, 96, 1, RIM);
  // the grid: lines to the vanishing point and rows that bunch toward the horizon
  for (let x = -96; x <= 192; x += 24) pic.line(48, 26, x, 60, '#8a9ab2', 1);
  for (const y of [28, 31, 35, 40, 47, 56]) pic.rect(0, y, 96, 1, '#8a9ab2');
  // the measured start line and a yellow speed hump across the near floor
  pic.poly([[0, 52], [96, 52], [96, 56], [0, 56]], '#e8c230');
  for (let x = 0; x < 96; x += 8) pic.rect(x, 52, 4, 4, RIM);
  // the objects, far to near
  pic.outlined((layer) => layer.poly([[6, 38], [24, 38], [24, 28], [20, 28]], '#a8743c'), RIM);
  pic.poly([[20, 28], [24, 28], [24, 38]], '#80562c');
  for (const x of [32, 38, 44, 50]) cone(pic, x, 36);
  barrel(pic, 60, 30, '#d8392b', '#f26a50');
  barrel(pic, 65, 30, '#d8392b', '#f26a50');
  barrel(pic, 62, 25, '#2f68c8', '#5a90e8');
  tyres(pic, 76, 38, 3);
  pic.outlined((layer) => layer.rect(86, 30, 8, 8, '#b8bcc4'), RIM);
  pic.rect(86, 30, 8, 1, '#dcdee4');
  pic.rect(92, 31, 2, 7, '#8a8e98');
  barrel(pic, 14, 46, '#f26a1a', '#f89a5a');
  barrel(pic, 80, 44, '#4aa84a', '#7ac87a');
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
 * Test Track: a patchwork of surfaces (snow, sand, grass, gravel) with one flowing kerbed road
 * across all of them.
 * @returns the picture
 */
export function drawTestTrack() {
  const pic = newPicture();
  pic.rect(0, 0, 96, 60, '#6aa84a');
  pic.poly([[0, 0], [52, 0], [46, 14], [58, 28], [30, 36], [0, 30]], '#f0f6fc');
  pic.poly([[52, 0], [96, 0], [96, 30], [74, 24], [58, 28], [46, 14]], '#e8c878');
  pic.poly([[0, 30], [30, 36], [40, 60], [0, 60]], '#5e9a44');
  pic.poly([[58, 28], [74, 24], [96, 30], [96, 60], [40, 60], [30, 36]], '#b89a6a');
  // texture: pines on the snow, dune lines on the sand, tufts on the grass, stones on the gravel
  for (const [x, y] of [[8, 6], [20, 14], [34, 6], [12, 22]]) {
    pine(pic, x, y + 6, 1, { body: '#2f6a4c', dark: '#1f4a34', lit: '#4a8a66', tip: '#f4f8fc' });
  }
  for (const y of [8, 14, 20]) pic.path([[56, y], [70, y - 3], [88, y]], '#d0aa5a', 1);
  tufts(pic, [[6, 40], [18, 50], [10, 56], [28, 46]], '#86c06a');
  for (const [x, y] of [[50, 44], [66, 38], [80, 46], [70, 54], [88, 40], [56, 52]]) {
    pic.set(x, y, '#8a6e44');
    pic.set(x + 1, y, '#8a6e44');
  }
  // the road: a flowing S, a rim, a tarmac ribbon, a dashed centre line, kerbs on the bends
  const road = [[-4, 14], [22, 12], [44, 20], [48, 30], [30, 38], [22, 48], [40, 54], [70, 50],
    [100, 40]];
  pic.path(road, '#17121d', 9);
  pic.path(road, '#3b3e44', 7);
  for (let i = 1; i < road.length; i++) {
    const [ax, ay] = road[i - 1], [bx, by] = road[i];
    for (let step = 0; step < 4; step += 2) {
      const from = step / 4, to = (step + 1) / 4;
      pic.line(ax + (bx - ax) * from, ay + (by - ay) * from, ax + (bx - ax) * to,
        ay + (by - ay) * to, '#e8e8e0', 1);
    }
  }
  for (const [x, y] of [[50, 31], [47, 26], [28, 42], [24, 44], [26, 52], [32, 55]]) {
    pic.rect(x, y, 2, 2, (x + y) % 4 ? '#d8392b' : '#eceae0');
  }
  pic.outlined((layer) => layer.rect(86, 36, 8, 4, '#e0402c'), RIM);
  pic.rect(88, 37, 3, 2, '#1b2748');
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
