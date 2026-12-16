// tools/thumbart/turini.mjs - COL DE TURNIP (turini-2, Hairpin Hullabaloo): a night mountain,
// the road zigzagging up through snow and pines, a rally car's headlights lighting the bend.
// 96 x 60 px.
import { Pix } from './pixels.mjs';

const RIM = '#0a0d1a';
const SKY = ['#090d20', '#0f1731', '#18254a'];
const SNOW = { light: '#c8d8f6', mid: '#7f96c9', dark: '#5c72a8', deep: '#415487' };
const PEAK = { light: '#8fa6d8', dark: '#3b4e86', base: '#2a3a70' };
const ROAD = '#1d2136', ROAD_EDGE = '#2c3350';
const BEAM = ['#fff4a8', '#e6d070', '#b3a152'];

// the road's centre line, near to far (zigzag up the mountain: three legs, two hairpins)
const ROAD_PATH = [[-2, 57], [30, 55], [62, 52], [78, 49], [84, 45], [80, 41], [62, 39],
  [30, 36], [14, 34], [8, 31], [14, 28], [34, 26], [58, 24], [70, 22], [74, 19], [68, 17]];

/**
 * The sky, stars and moon.
 * @param pic the picture
 */
function drawSky(pic) {
  pic.rect(0, 0, 96, 9, SKY[0]);
  pic.rect(0, 9, 96, 8, SKY[1]);
  pic.rect(0, 17, 96, 10, SKY[2]);
  for (const [x, y] of [[6, 3], [14, 8], [26, 4], [36, 10], [44, 2], [52, 7], [60, 12], [72, 3],
    [90, 9], [20, 14], [84, 15], [66, 6]]) {
    pic.set(x, y, '#e6edff');
  }
  for (const [x, y] of [[10, 5], [48, 5], [76, 10]]) {
    pic.set(x, y, '#e6edff');
    pic.set(x - 1, y, '#6a7cb0');
    pic.set(x + 1, y, '#6a7cb0');
    pic.set(x, y - 1, '#6a7cb0');
    pic.set(x, y + 1, '#6a7cb0');
  }
  // the moon: a halo ring, the disc, a shaded side
  pic.ellipse(80, 10, 8, 8, '#1f2f5a');
  pic.ellipse(80, 10, 6, 6, '#f6f1d2');
  pic.ellipse(82, 11, 4, 5, '#d9d1a4');
  pic.ellipse(78, 8, 1, 1, '#c8c090');
  pic.set(76, 12, '#c8c090');
}

/**
 * The far peaks: lit on the left, shaded on the right, snow caps.
 * @param pic the picture
 */
function drawPeaks(pic) {
  const peaks = [[16, 12, 30], [44, 7, 34], [70, 14, 30]];
  for (const [peakX, peakY, span] of peaks) {
    pic.poly([[peakX - span, 28], [peakX, peakY], [peakX + span, 28]], PEAK.base);
    pic.poly([[peakX, peakY], [peakX - 1, 28], [peakX - span, 28]], PEAK.light);
    pic.poly([[peakX, peakY], [peakX + span, 28], [peakX + 3, 28]], PEAK.dark);
    pic.poly([[peakX - 7, peakY + 7], [peakX, peakY], [peakX + 5, peakY + 6], [peakX + 2, peakY + 5],
      [peakX - 1, peakY + 8], [peakX - 3, peakY + 5]], SNOW.light);
  }
}

/**
 * The snowy flank with its ridge line and shaded folds.
 * @param pic the picture
 */
function drawFlank(pic) {
  const ridge = [[0, 24], [10, 21], [26, 22], [40, 19], [58, 20], [74, 17], [88, 19], [96, 21]];
  pic.poly([...ridge, [96, 60], [0, 60]], SNOW.mid);
  pic.path(ridge.map(([x, y]) => [x, y - 1]), SNOW.light, 1);
  pic.path(ridge.map(([x, y]) => [x, y]), RIM, 1);
  pic.path(ridge.map(([x, y]) => [x, y + 1]), SNOW.light, 1);
  // snow folds: a shaded band under each ridge of the hill, stepped
  pic.poly([[0, 44], [24, 41], [50, 43], [70, 47], [96, 50], [96, 60], [0, 60]], SNOW.dark);
  pic.poly([[0, 52], [26, 50], [60, 56], [96, 56], [96, 60], [0, 60]], SNOW.deep);
  pic.path([[0, 43], [24, 40], [50, 42], [70, 46], [96, 49]], SNOW.mid, 1);
  pic.path([[0, 51], [26, 49], [60, 55], [96, 55]], SNOW.dark, 1);
}

/**
 * One pine: stacked skirts with a rim, a dark body, a lit left edge and snow on each skirt.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 * @param size 1 small, 2 large
 */
function pine(pic, x, y, size) {
  const tiers = size === 2 ? 3 : 2, tierHigh = size === 2 ? 4 : 3;
  const halfBase = size === 2 ? 4 : 3;
  pic.outlined((layer) => {
    layer.rect(x, y - 1, 1, 2, '#2b1b1e');
    for (let tier = 0; tier < tiers; tier++) {
      const top = y - 1 - (tiers - tier) * tierHigh + (tier === 0 ? -1 : 0) + 1;
      const half = Math.round(halfBase * (tier + 1.2) / (tiers + 0.2));
      layer.poly([[x - half, top + tierHigh + 1], [x + 0.5, top - 1], [x + half + 1, top + tierHigh + 1]],
        '#102c2e');
      layer.rect(x - half + 1, top + tierHigh, 2 * half - 1, 1, '#0b1f22');
    }
  }, RIM);
  for (let tier = 0; tier < tiers; tier++) {
    const top = y - 1 - (tiers - tier) * tierHigh + (tier === 0 ? -1 : 0) + 1;
    pic.set(x, top, '#e1ebff');
    pic.set(x - 1, top + 1, '#1f5456');
    pic.set(x + 1, top + 1, '#a9bde6');
  }
}

/**
 * The road: a snow bank each side, the road, centre edge flecks; thicker near.
 * @param pic the picture
 */
function drawRoad(pic) {
  for (let i = 1; i < ROAD_PATH.length; i++) {
    const [ax, ay] = ROAD_PATH[i - 1], [bx, by] = ROAD_PATH[i];
    const thick = Math.max(3, Math.round(7 - (60 - (ay + by) / 2) / 7));
    pic.line(ax, ay, bx, by, SNOW.light, thick + 2);
  }
  for (let i = 1; i < ROAD_PATH.length; i++) {
    const [ax, ay] = ROAD_PATH[i - 1], [bx, by] = ROAD_PATH[i];
    const thick = Math.max(3, Math.round(7 - (60 - (ay + by) / 2) / 7));
    pic.line(ax, ay, bx, by, ROAD, thick);
    pic.line(ax, ay + Math.floor(thick / 2), bx, by + Math.floor(thick / 2), ROAD_EDGE, 1);
  }
}

/**
 * Headlight beams: lights the road pixels (and snow) ahead of the car in three steps.
 * @param pic the picture
 * @param x nose px
 * @param y nose px
 */
function drawBeams(pic, x, y) {
  const steps = [[5, 6, 0], [13, 12, 1], [21, 17, 2]];
  for (const [reach, spread, tint] of steps.reverse()) {
    const beam = new Pix(96, 60);
    beam.poly([[x, y - 1], [x + reach + 8, y - spread / 2 - 1], [x + reach + 8, y + spread / 2 + 1],
      [x, y + 1]], '#fff');
    for (let py = 0; py < 60; py++) {
      for (let px = 0; px < 96; px++) {
        if (!beam.get(px, py)) continue;
        const under = pic.get(px, py);
        if (under === ROAD || under === ROAD_EDGE) pic.set(px, py, BEAM[tint]);
        else if (under === SNOW.mid || under === SNOW.light) pic.set(px, py, '#c9c98e');
      }
    }
  }
}

/**
 * The rally car: a blue and white hatch seen from above and behind-left, lights on.
 * @param pic the picture
 * @param x left px
 * @param y top px
 */
function drawCar(pic, x, y) {
  pic.outlined((layer) => {
    layer.rect(x, y, 10, 5, '#2f68c8');
    layer.rect(x + 1, y, 3, 5, '#2457a8');
    layer.rect(x + 4, y + 1, 3, 3, '#e9eef8');
    layer.rect(x + 7, y + 1, 2, 3, '#1b2748');
    layer.rect(x, y + 4, 10, 1, '#1b3d7a');
    layer.set(x + 9, y, '#fff7c0');
    layer.set(x + 9, y + 4, '#fff7c0');
    layer.set(x + 1, y + 5, '#101420');
    layer.set(x + 7, y + 5, '#101420');
  }, RIM);
}

/**
 * Col de Turnip, night.
 * @returns the picture
 */
export function drawColDeTurnip() {
  const pic = new Pix(96, 60);
  drawSky(pic);
  drawPeaks(pic);
  drawFlank(pic);
  for (const [x, y, size] of [[6, 30, 1], [20, 24, 1], [26, 33, 1], [48, 33, 1], [90, 28, 1],
    [66, 35, 2], [4, 47, 2], [44, 48, 2], [52, 44, 1], [92, 40, 2]]) {
    pine(pic, x, y, size);
  }
  drawRoad(pic);
  drawBeams(pic, 62, 52);
  drawCar(pic, 52, 50);
  for (const [x, y, size] of [[12, 55, 2], [40, 58, 2], [90, 57, 2], [86, 22, 1]]) {
    pine(pic, x, y, size);
  }
  return pic;
}
