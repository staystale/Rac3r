// tools/thumbart/scenes/carstle.mjs - THE CARSTLE (?carstle, the home's own track in Test mode): the
// grey stone wall with its two round towers and the gatehouse, the moat in front, the wooden
// bridge to the gate, the lawn, and the road in front. 96 x 60 px, drawn in the game's own stone
// and wood colours (render/props/estate.ts) in the circuits' hand. One picture for the three
// tracks round the castle (onepicture.mjs SAME_TRACK).
import { RIM, TAR, TAR_LIGHT, KERB_RED, KERB_WHITE, GRASS, newSky, cloud, ground, rimmedBand }
  from '../scenekit.mjs';

const STONE = { light: '#cdc8b6', mid: '#a9a89f', dark: '#7f7d76', deep: '#58554f' };
const CONE = ['#76808f', '#5f6978'];
const WATER = ['#34507c', '#4a6a9c', '#27406a'];
const WOOD = ['#8a6a42', '#9a7a50'], BEAM = '#3a2a1c';

/**
 * Lit left, shaded right, a dark foot on a stone block, courses of joints.
 * @param pic the picture
 * @param x left px
 * @param y top px
 * @param wide width px
 * @param high height px
 */
function shade(pic, x, y, wide, high) {
  pic.rect(x, y, Math.ceil(wide / 3), high, STONE.light);
  pic.rect(x + wide - Math.ceil(wide / 3), y, Math.ceil(wide / 3), high, STONE.dark);
  for (let row = y + 3; row < y + high - 2; row += 4) {
    for (let col = x + ((row - y) % 8 ? 2 : 0); col < x + wide; col += 4) {
      pic.set(col, row, col < x + wide / 3 ? STONE.mid : col >= x + wide - wide / 3
        ? STONE.deep : STONE.dark);
    }
  }
  pic.rect(x, y + high - 2, wide, 2, STONE.deep);
}

/**
 * The Carstle seen from the lawn in front of its moat.
 * @returns the picture
 */
export function drawCarstle() {
  const pic = newSky(['#78b4e4', '#98c8ee', '#b8dcf4'], [12, 21, 34]);
  cloud(pic, 6, 6, 14);
  cloud(pic, 68, 4, 18);
  cloud(pic, 40, 11, 9);
  // the far lawn behind the walls
  ground(pic, [[0, 24], [30, 22], [66, 22], [96, 24]], GRASS[0], '#a2c07e');
  const foot = 34;
  // wall, keep, towers and gatehouse in one rim
  pic.outlined((layer) => {
    layer.rect(14, 24, 68, foot - 24, STONE.mid);     // the curtain wall
    layer.rect(34, 14, 28, foot - 14, STONE.mid);     // the keep behind the gate
    layer.rect(6, 20, 14, foot - 20, STONE.mid);      // west tower
    layer.rect(76, 20, 14, foot - 20, STONE.mid);     // east tower
    layer.rect(40, 20, 16, foot - 20, STONE.mid);     // the gatehouse
    layer.poly([[4, 20], [22, 20], [13, 11]], CONE[0]);
    layer.poly([[74, 20], [92, 20], [83, 11]], CONE[0]);
  }, RIM);
  shade(pic, 14, 24, 68, foot - 24);
  shade(pic, 6, 20, 14, foot - 20);
  shade(pic, 76, 20, 14, foot - 20);
  shade(pic, 34, 14, 28, foot - 14);
  shade(pic, 40, 20, 16, foot - 20);
  pic.poly([[13, 11], [22, 20], [13, 20]], CONE[1]);
  pic.poly([[83, 11], [92, 20], [83, 20]], CONE[1]);
  pic.line(4, 20, 22, 20, RIM);
  pic.line(74, 20, 92, 20, RIM);
  // merlons along the wall, the keep and the gatehouse
  for (let x = 15; x < 81; x += 4) if (x < 38 || x > 56) pic.rect(x, 22, 2, 2, STONE.mid);
  for (let x = 35; x < 61; x += 4) pic.rect(x, 12, 2, 2, STONE.light);
  // the flag on the keep
  pic.line(48, 4, 48, 12, RIM);
  pic.poly([[49, 4], [56, 6], [49, 8]], KERB_RED);
  // arrow slits and the gate's arch
  for (const [x, y] of [[10, 25], [84, 25], [22, 28], [72, 28], [44, 24], [52, 24]]) {
    pic.rect(x, y, 1, 3, RIM);
  }
  pic.rect(44, foot - 10, 8, 10, RIM);
  pic.ellipse(47.5, foot - 10, 4, 3, RIM);
  pic.rect(45, foot - 9, 6, 9, '#3b2f2a');
  pic.ellipse(47.5, foot - 10, 3, 2, '#3b2f2a');
  // the moat: water in two tones with ripples, a stone bank each side
  pic.rect(0, foot, 96, 1, STONE.dark);
  pic.rect(0, foot + 1, 96, 7, WATER[0]);
  pic.rect(0, foot + 6, 96, 2, WATER[2]);
  for (let x = 3; x < 96; x += 11) pic.rect(x, foot + 2 + (x % 3), 5, 1, WATER[1]);
  pic.rect(0, foot + 8, 96, 1, STONE.light);
  pic.rect(0, foot + 9, 96, 1, STONE.mid);
  // the wooden bridge: planks across, beams down both sides
  pic.rect(42, foot, 12, 10, WOOD[0]);
  for (let y = foot + 1; y < foot + 10; y += 2) pic.rect(43, y, 10, 1, WOOD[1]);
  pic.rect(41, foot, 1, 10, BEAM);
  pic.rect(54, foot, 1, 10, BEAM);
  // the lawn in front, three steps of green, then the road
  pic.rect(0, foot + 10, 96, 4, GRASS[1]);
  pic.rect(0, foot + 14, 96, 3, GRASS[2]);
  pic.rect(0, 51, 96, 9, GRASS[3]);
  const road = [[0, 56, 6], [30, 54, 6], [60, 55, 7], [96, 52, 7]];
  rimmedBand(pic, road, TAR);
  pic.path(road.map(([x, y]) => [x, y - 3]), KERB_RED, 1);
  for (let i = 0; i < 6; i++) pic.rect(64 + i * 3, 50 - Math.round(i * 0.3), 3, 1,
    i % 2 ? KERB_WHITE : KERB_RED);
  pic.path(road.map(([x, y]) => [x, y - 1]), TAR_LIGHT, 1);
  return pic;
}

export const PICTURES = { carstle: drawCarstle };
// the three tracks round the castle are one track to the card (its picture is the castle's)
export const ALSO = { carstle: ['storyhub-carstle-a-track', 'storyhub-carstle-b-track',
  'storyhub-carstle-c-track'] };
