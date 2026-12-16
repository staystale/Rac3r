// tools/thumbart/castle.mjs - CASTLE KUM (castle-cum): a stone castle on the hill, the circuit's
// ribbon winding past behind it and a red car on the far straight. 96 x 60 px.
import { Pix } from './pixels.mjs';

const RIM = '#17121d';
const SKY = ['#78b4e4', '#98c8ee', '#b8dcf4'];
const STONE = { light: '#d6d0bd', mid: '#aaa492', dark: '#7d786d', deep: '#58554f' };
const ROOF = { light: '#d0523a', dark: '#97302a' };
const GRASS = ['#86a666', '#78985a', '#68884c', '#587640'];
const TAR = '#2b2e39', TAR_LIGHT = '#40434f';

/**
 * The sky: three flat bands and a few clouds.
 * @param pic the picture
 */
function drawSky(pic) {
  pic.rect(0, 0, 96, 12, SKY[0]);
  pic.rect(0, 12, 96, 9, SKY[1]);
  pic.rect(0, 21, 96, 20, SKY[2]);
  const cloud = (x, y, wide) => {
    pic.rect(x + 1, y, wide - 2, 1, '#f3f9fc');
    pic.rect(x, y + 1, wide, 2, '#f3f9fc');
    pic.rect(x + 2, y - 1, Math.floor(wide / 2), 1, '#f3f9fc');
    pic.rect(x + 1, y + 3, wide - 2, 1, '#d2e6f2');
  };
  cloud(6, 7, 14);
  cloud(66, 4, 18);
  cloud(40, 13, 9);
}

/**
 * The far hill, with the track's ribbon along its ridge and a red car on it.
 * @param pic the picture
 */
function drawHillAndCircuit(pic) {
  const ridge = [[0, 24], [16, 21], [34, 19], [48, 18], [62, 19], [80, 21], [96, 22]];
  pic.poly([...ridge, [96, 60], [0, 60]], GRASS[0]);
  pic.path(ridge.map(([x, y]) => [x, y - 1]), '#a2c07e', 1);
  // the circuit: a ribbon along the hill behind the castle, a bend and kerbs on the right
  const ribbon = [[0, 31], [7, 28], [14, 26], [26, 26], [36, 28], [52, 28], [62, 28], [70, 26],
    [82, 25],
    [90, 27], [95, 31]];
  pic.path(ribbon.map(([x, y]) => [x, y + 1]), RIM, 4);
  pic.path(ribbon, TAR, 3);
  pic.path(ribbon.map(([x, y]) => [x, y - 1]), TAR_LIGHT, 1);
  for (let i = 0; i < 4; i++) {
    pic.set(84 + i * 2, 29 - Math.floor(i / 2), i % 2 ? '#eceae0' : '#d8392b');
  }
  // the red car on the far straight, nose to the right
  pic.outlined((layer) => {
    layer.rect(86, 25, 5, 3, '#e03a2a');
    layer.set(88, 26, '#2a2d36');
    layer.set(90, 25, '#ffd24a');
    
  }, RIM);
}

/**
 * The stone castle: curtain wall, keep, two round towers with red cones, gatehouse, flag.
 * @param pic the picture
 */
function drawCastle(pic) {
  const base = 50;
  pic.outlined((layer) => {
    layer.rect(24, 36, 48, base - 36, STONE.mid);       // curtain wall
    layer.rect(38, 24, 20, base - 24, STONE.mid);       // keep
    layer.ellipse(19, 39, 6, 0.1, STONE.mid);
    layer.rect(13, 32, 12, base - 32, STONE.mid);       // left tower
    layer.rect(71, 32, 12, base - 32, STONE.mid);       // right tower
    // roofs
    layer.poly([[11, 32], [27, 32], [19, 20]], ROOF.light);
    layer.poly([[69, 32], [85, 32], [77, 20]], ROOF.light);
    layer.poly([[36, 24], [60, 24], [48, 14]], ROOF.light);
  }, RIM);
  // battlements on the wall and the keep: merlons stand above the top edge
  for (let x = 25; x < 71; x += 4) pic.rect(x, 34, 2, 2, STONE.mid);
  // shading: the right third of every block is in shadow, the left lit, a dark foot
  shadeBlock(pic, 24, 36, 48, base - 36);
  shadeBlock(pic, 13, 32, 12, base - 32);
  shadeBlock(pic, 71, 32, 12, base - 32);
  shadeBlock(pic, 38, 24, 20, base - 24);
  for (let x = 38; x < 58; x += 4) pic.rect(x, 22, 2, 2, STONE.light);
  for (let x = 38; x < 58; x += 4) pic.rect(x, 22, 2, 1, RIM);
  // roof shade: right half darker, a rim line along the eaves
  pic.poly([[48, 14], [60, 24], [48, 24]], ROOF.dark);
  pic.poly([[19, 20], [27, 32], [19, 32]], ROOF.dark);
  pic.poly([[77, 20], [85, 32], [77, 32]], ROOF.dark);
  pic.line(11, 32, 27, 32, RIM);
  pic.line(69, 32, 85, 32, RIM);
  pic.line(36, 24, 60, 24, RIM);
  // flag on the keep
  pic.line(48, 6, 48, 14, RIM);
  pic.poly([[49, 6], [56, 8], [49, 10]], '#f2762a');
  pic.line(49, 10, 56, 8, RIM);
  drawWindowsAndGate(pic, base);
}

/**
 * Lit left, shaded right, brick joints, dark foot on a stone block.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param w width px
 * @param h height px
 */
function shadeBlock(pic, x, y, w, h) {
  pic.rect(x, y, Math.ceil(w / 3), h, STONE.light);
  pic.rect(x + w - Math.ceil(w / 3), y, Math.ceil(w / 3), h, STONE.dark);
  for (let row = y + 3; row < y + h - 2; row += 4) {
    for (let col = x + ((row - y) % 8 ? 2 : 0); col < x + w; col += 4) {
      const lit = col < x + w / 3, dim = col >= x + w - w / 3;
      pic.set(col, row, lit ? STONE.mid : dim ? STONE.deep : STONE.dark);
    }
  }
  pic.rect(x, y + h - 2, w, 2, STONE.deep);
}

/**
 * Arrow slits and the gatehouse arch with its portcullis.
 * @param pic the picture
 * @param base ground line px
 */
function drawWindowsAndGate(pic, base) {
  for (const [x, y] of [[18, 37], [76, 37], [44, 29], [52, 29], [30, 40], [64, 40]]) {
    pic.rect(x, y, 1, 3, RIM);
  }
  pic.rect(43, base - 11, 10, 11, RIM);
  pic.ellipse(47.5, base - 11, 4.5, 3.5, RIM);
  pic.rect(44, base - 10, 8, 10, '#3b2f2a');
  pic.ellipse(47.5, base - 11, 3.5, 2.5, '#3b2f2a');
  for (let x = 45; x < 52; x += 2) pic.line(x, base - 12, x, base - 1, '#8a8478');
  for (let y = base - 9; y < base; y += 3) pic.line(44, y, 51, y, '#8a8478');
  // the light on the arch
  pic.rect(41, base - 2, 14, 2, '#c8b078');
}

/**
 * The grass in front: three steps of green, tufts, a tree each side and the kerbed road corner.
 * @param pic the picture
 */
function drawForeground(pic) {
  pic.rect(0, 50, 96, 4, GRASS[1]);
  pic.rect(0, 54, 96, 3, GRASS[2]);
  pic.rect(0, 57, 96, 3, GRASS[3]);
  // the circuit's near corner, bottom right: tarmac with red and white kerb
  pic.poly([[66, 60], [96, 60], [96, 52], [88, 54], [78, 57]], RIM);
  pic.poly([[68, 60], [96, 60], [96, 54], [88, 56], [79, 58]], TAR);
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 5;
    pic.rect(x, 59 - Math.floor(i * 0.8), 3, 1, i % 2 ? '#eceae0' : '#d8392b');
  }
  for (const [x, y] of [[8, 53], [30, 55], [58, 54], [4, 58], [40, 58]]) {
    pic.set(x, y, GRASS[0]);
    pic.set(x + 1, y - 1, GRASS[0]);
    pic.set(x + 2, y, GRASS[0]);
  }
  tree(pic, 6, 48);
  tree(pic, 90, 46);
}

/**
 * A round tree with a rim, lit left, shaded right.
 * @param pic the picture
 * @param x trunk px
 * @param y foot px
 */
function tree(pic, x, y) {
  pic.outlined((layer) => {
    layer.rect(x - 1, y - 4, 2, 5, '#6a4a30');
    layer.ellipse(x, y - 8, 5, 5, '#4f7a3c');
  }, RIM);
  pic.ellipse(x - 1, y - 9, 3, 3, '#6b9a4c');
  pic.rect(x + 2, y - 9, 2, 4, '#3d6030');
}

/**
 * Castle Kum.
 * @returns the picture
 */
export function drawCastleKum() {
  const pic = new Pix(96, 60);
  drawSky(pic);
  drawHillAndCircuit(pic);
  drawCastle(pic);
  drawForeground(pic);
  return pic;
}
