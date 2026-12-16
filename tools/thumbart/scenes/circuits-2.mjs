// tools/thumbart/scenes/circuits-2.mjs - circuit pictures, batch 2 (worker DY): Yass Marina,
// Bad Wood (Goodwoody), Hockenheem, Mugellow, Knobhill, Croughed, Pembreezy, Blighty Park,
// Snotterton, Dongington Park. Each is the memorable thing of the real place.
import { RIM, TAR, KERB_RED, KERB_WHITE, newSky, cloud, ground, ridgeAt, roundTree, ribbon,
  rimmedBand, fir, GRASS } from '../scenekit.mjs';

const STONE = '#e6dcc0';

/**
 * Yass Marina: the hotel glowing over the track at night, the road running under it.
 * @returns the picture
 */
export function drawYasMarina() {
  const pic = newSky(['#0f1230', '#1c1f4a', '#2e2a62', '#4a3678'], [14, 26, 36, 60]);
  for (const [x, y] of [[6, 3], [20, 8], [34, 4], [70, 6], [88, 3], [92, 11], [14, 14]]) {
    pic.set(x, y, '#d8d4ec');
  }
  // the marina's water behind, the hotel's light on it
  pic.rect(0, 34, 96, 6, '#26306a');
  for (let x = 4; x < 96; x += 9) pic.rect(x, 37 + (x % 4), 4, 1, '#c24a8a');
  // the hotel: a long low body with a lit grid, the roadway through its middle on a bridge
  pic.outlined((layer) => {
    layer.rect(0, 14, 96, 20, '#2a2e5a');
  }, RIM);
  for (let x = 0; x < 96; x += 4) {
    pic.rect(x + 1, 17, 2, 13, x % 8 ? '#3a3a78' : '#5a3a88');
    pic.rect(x + 1, 19, 2, 1, x % 8 ? '#f0a84a' : '#e0508a');
    pic.rect(x + 1, 24, 2, 1, x % 8 ? '#4ac0e0' : '#f0a84a');
  }
  pic.rect(0, 12, 96, 3, '#8a50c8');
  pic.rect(0, 11, 96, 1, '#e060a0');
  pic.outlined((layer) => layer.ellipse(48, 34, 26, 22, '#12142e'), RIM);
  pic.ellipse(48, 34, 24, 20, '#12142e');
  pic.rect(24, 34, 48, 26, '#12142e');
  pic.ellipse(48, 14, 30, 4, '#e060a0');
  pic.ellipse(48, 15, 28, 3, '#2a2e5a');
  // the track through the arch, lit
  pic.poly([[0, 60], [96, 60], [60, 36], [36, 36]], '#34385a');
  pic.poly([[16, 60], [80, 60], [57, 38], [39, 38]], '#444868');
  pic.line(48, 60, 48, 38, '#f0e8a8');
  pic.line(6, 60, 34, 36, '#e0508a', 2);
  pic.line(90, 60, 62, 36, '#4ac0e0', 2);
  // a palm against the glow
  pic.rect(88, 38, 1, 12, '#1a1a30');
  pic.ellipse(86, 38, 5, 1.4, '#122a38');
  pic.ellipse(91, 39, 4, 1.2, '#122a38');
  return pic;
}

/**
 * Bad Wood (Goodwoody): the great house on its down, the circuit round the airfield in front.
 * @returns the picture
 */
export function drawGoodwoody() {
  const pic = newSky(['#82b8e4', '#a2cef0', '#c0e0f4'], [12, 24, 36]);
  cloud(pic, 8, 6, 16);
  cloud(pic, 70, 11, 12);
  const down = [[0, 32], [18, 26], [38, 22], [60, 24], [80, 20], [96, 24]];
  ground(pic, down, '#86a666', '#a2c07e');
  for (const [x, foot, radius] of [[8, 34, 5], [86, 32, 5], [92, 34, 4]]) {
    roundTree(pic, x, foot, radius, { lit: '#6b9a4c', mid: '#4f7a3c', dark: '#3d6030' });
  }
  pic.rect(0, 38, 96, 22, GRASS[1]);
  // the house: a pale block with a pediment and columns, a wing each side, grey roofs
  pic.outlined((layer) => {
    layer.rect(10, 28, 76, 12, STONE);
    layer.rect(32, 22, 32, 18, STONE);
    layer.poly([[30, 22], [66, 22], [48, 14]], '#b8b0a0');
    layer.rect(6, 26, 14, 14, STONE);
    layer.rect(76, 26, 14, 14, STONE);
    layer.poly([[4, 26], [22, 26], [13, 20]], '#6a7080');
    layer.poly([[74, 26], [92, 26], [83, 20]], '#6a7080');
  }, RIM);
  pic.poly([[48, 14], [66, 22], [48, 22]], '#8a8a94');
  pic.rect(32, 22, 32, 1, RIM);
  pic.rect(76, 28, 14, 12, '#cfc4a4');
  pic.rect(33, 31, 30, 9, '#cfc4a4');
  for (let x = 35; x < 62; x += 5) pic.rect(x, 26, 2, 14, '#f4ecd4');
  for (const x of [10, 15, 24, 30, 68, 74, 80]) {
    pic.rect(x, 31, 2, 3, '#4a5a78');
    pic.rect(x, 35, 2, 3, '#4a5a78');
  }
  pic.rect(46, 34, 4, 6, '#3b2f2a');
  // a flint wall across the front and the circuit's road before it
  pic.rect(0, 40, 96, 3, '#a8a49a');
  pic.rect(0, 40, 96, 1, '#c8c4b8');
  for (let x = 1; x < 96; x += 4) pic.set(x, 41, '#6e6a60');
  const lap = [[0, 55], [20, 52], [48, 51], [76, 52], [96, 55]];
  ribbon(pic, lap, 5);
  for (let x = 4; x < 96; x += 10) pic.rect(x, 52, 5, 1, '#eceae0');
  return pic;
}

/**
 * Hockenheem: the stadium's tiered stands curving round the track, the forest beyond.
 * @returns the picture
 */
export function drawHockenheim() {
  const pic = newSky(['#8ab6dc', '#a8c8e4', '#c4dcea'], [10, 20, 28]);
  cloud(pic, 60, 6, 14);
  pic.rect(0, 26, 96, 34, '#2f5a3e');
  for (let x = 0; x < 100; x += 4) fir(pic, x, 31 + (x * 3) % 5, 12 + (x * 7) % 5,
    { lit: '#335c42', dark: '#234632' });
  // the stands, curving: rows of crowd going up, in the shades of a day at the Motodrom
  const crowd = ['#d8392b', '#f2c14a', '#4a90c8', '#f0ecdc', '#3a3d4a'];
  pic.outlined((layer) => layer.poly([[0, 52], [0, 22], [26, 24], [52, 30], [76, 40], [96, 52]],
    '#aaa69a'), RIM);
  for (let row = 0; row < 6; row++) {
    for (let x = 1; x < 96; x += 2) {
      const top = ridgeAt([[0, 22], [26, 24], [52, 30], [76, 40], [96, 52]], x) + 3 + row * 4;
      if (top < 52) pic.set(x, top, crowd[(x + row * 3) % crowd.length]);
      if (top + 1 < 52) pic.set(x + 1, top + 1, crowd[(x * 2 + row) % crowd.length]);
    }
  }
  for (let x = 0; x < 96; x += 2) pic.rect(x, 20 + Math.round(x * 0.01 * 24 * 0.5) , 2, 1,
    x % 4 ? '#f0ecdc' : '#d8392b');
  // the track curving through the arena under them, the red and white kerb
  pic.rect(0, 52, 96, 8, '#8a8a7a');
  const road = [[0, 56], [30, 55], [60, 54], [96, 52]];
  ribbon(pic, road, 7);
  for (let x = 0; x < 96; x += 6) pic.rect(x, Math.round(ridgeAt(road, x)) + 4, 3, 1,
    x % 12 ? KERB_WHITE : KERB_RED);
  return pic;
}

/**
 * Mugellow: Tuscan hills, cypress rows and a villa, the road winding through.
 * @returns the picture
 */
export function drawMugello() {
  const pic = newSky(['#7eb4e4', '#9cc8ee', '#c4dcea', '#f2dcb0'], [10, 20, 28, 32]);
  cloud(pic, 66, 6, 16);
  cloud(pic, 8, 10, 11);
  ground(pic, [[0, 32], [24, 27], [50, 30], [76, 25], [96, 28]], '#a8b878', '#c4cc8c');
  ground(pic, [[0, 40], [20, 36], [46, 38], [70, 34], [96, 38]], '#8a9e5c', '#a8ba74');
  ground(pic, [[0, 48], [30, 44], [60, 46], [96, 44]], '#c4b660', '#d8ca78');
  // vine rows on the golden slope
  for (let y = 47; y < 60; y += 3) pic.line(0, y, 96, y - 3, '#a89c48');
  pic.rect(0, 52, 96, 8, '#6e8e48');
  // a villa on the middle hill: cream walls, terracotta roof, a tower
  pic.outlined((layer) => {
    layer.rect(50, 30, 14, 7, '#f0e4c4');
    layer.rect(60, 25, 5, 12, '#f0e4c4');
    layer.poly([[48, 30], [66, 30], [57, 26]], '#c4573a');
    layer.poly([[59, 25], [66, 25], [62, 21]], '#c4573a');
  }, RIM);
  pic.rect(53, 33, 2, 2, '#4a5a78');
  pic.rect(58, 33, 2, 2, '#4a5a78');
  // cypresses: tall thin dark ovals, in a row up the lane
  for (const [x, foot, tall] of [[40, 38, 11], [44, 39, 12], [48, 38, 10], [76, 36, 10],
    [80, 37, 12], [10, 40, 9], [14, 41, 10], [18, 41, 9]]) {
    pic.outlined((layer) => {
      layer.ellipse(x, foot - tall / 2, 1.5, tall / 2, '#2f5a3a');
    }, RIM);
    pic.rect(x, foot - tall + 2, 1, tall - 3, '#4a8050');
  }
  const road = [[0, 56], [22, 52], [40, 48], [58, 46], [74, 44], [96, 40]];
  ribbon(pic, road, 4);
  for (let i = 0; i < 6; i++) pic.rect(58 + i * 3, 44 - Math.round(i * 0.3), 2, 1,
    i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

/**
 * Knobhill: a Fife hillside of heather and gorse, the circuit climbing it, a stone wall.
 * @returns the picture
 */
export function drawKnobhill() {
  const pic = newSky(['#8c9cb4', '#a8b4c6', '#c4ccd8'], [12, 22, 60]);
  cloud(pic, 10, 6, 22, '#dde4ea', '#b8c4d0');
  cloud(pic, 56, 12, 16, '#dde4ea', '#b8c4d0');
  ground(pic, [[0, 30], [20, 20], [44, 14], [70, 22], [96, 26]], '#6a5a7e', '#8a7a9e');
  ground(pic, [[0, 40], [24, 32], [50, 30], [76, 34], [96, 36]], '#7a6a8c', '#9a8aa8');
  pic.rect(0, 44, 96, 16, '#6e8a52');
  for (let i = 0; i < 40; i++) {
    const x = (i * 29) % 96, y = 26 + (i * 13) % 32;
    if (y > ridgeAt([[0, 30], [20, 20], [44, 14], [70, 22], [96, 26]], x)) {
      pic.set(x, y, i % 3 ? '#9a7ab0' : '#e8c83a');
    }
  }
  // the circuit climbing up the hill and turning at the hairpin
  const lap = [[0, 58], [24, 54], [50, 50], [70, 44], [74, 38], [60, 34], [46, 34], [38, 30],
    [48, 26]];
  ribbon(pic, lap, 4);
  for (let i = 0; i < 5; i++) pic.rect(72 + i * 0, 38 + i, 1, 1, KERB_RED);
  // a dry stone wall across the foreground and a few sheep as white dots
  pic.rect(0, 50, 30, 4, '#8a867c');
  pic.rect(0, 50, 30, 1, '#aaa69a');
  for (let x = 1; x < 30; x += 4) pic.set(x, 52, '#5a564e');
  for (const [x, y] of [[82, 50], [86, 52], [90, 49]]) {
    pic.rect(x, y, 2, 1, '#f0ecdc');
    pic.set(x + 2, y, RIM);
  }
  return pic;
}

/**
 * Croughed: the old airfield's control tower and windsock on the flat Yorkshire ground.
 * @returns the picture
 */
export function drawCroughed() {
  const pic = newSky(['#86b4dc', '#a4c8e8', '#c4dcee'], [12, 24, 36]);
  cloud(pic, 52, 6, 20);
  cloud(pic, 6, 10, 12);
  pic.rect(0, 36, 96, 24, '#7c9c5c');
  pic.rect(0, 36, 96, 1, '#a2c07e');
  // a hangar and the tower
  pic.outlined((layer) => {
    layer.rect(4, 28, 28, 9, '#a8a49a');
    layer.ellipse(18, 30, 14, 5, '#a8a49a');
  }, RIM);
  pic.rect(8, 31, 20, 6, '#6e6a60');
  for (let x = 9; x < 28; x += 3) pic.line(x, 31, x, 36, '#58544c');
  pic.outlined((layer) => {
    layer.rect(58, 24, 12, 13, '#cfc8b4');
    layer.rect(56, 20, 16, 5, '#cfc8b4');
    layer.rect(62, 14, 4, 6, '#cfc8b4');
  }, RIM);
  pic.rect(57, 21, 14, 3, '#4a7cae');
  pic.rect(59, 28, 3, 3, '#4a5a78');
  pic.rect(65, 28, 3, 3, '#4a5a78');
  pic.rect(62, 31, 4, 6, '#6e6a60');
  pic.line(64, 14, 64, 9, RIM);
  // the windsock, full, orange and white bands
  pic.rect(65, 9, 8, 3, '#e8762a');
  for (let x = 67; x < 73; x += 3) pic.rect(x, 9, 1, 3, '#f0ecdc');
  // the circuit on the old runway, the hairpin kerbed in front
  pic.poly([[0, 54], [96, 54], [96, 60], [0, 60]], '#3a3d4a');
  ribbon(pic, [[0, 46], [40, 44], [76, 44], [96, 48]], 5);
  for (let x = 8; x < 90; x += 10) pic.rect(x, 45, 5, 1, '#eceae0');
  for (let i = 0; i < 6; i++) pic.rect(4 + i * 3, 56, 3, 1, i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

/**
 * Pembreezy: the dunes and the bay, the circuit along the sand and the forest behind.
 * @returns the picture
 */
export function drawPembreezy() {
  const pic = newSky(['#7ab8e4', '#9cccee', '#bcdcf2'], [10, 20, 28]);
  cloud(pic, 8, 5, 18);
  cloud(pic, 60, 9, 13);
  pic.rect(0, 26, 96, 8, '#3f86c4');
  pic.rect(0, 26, 96, 1, '#6aaee0');
  for (let x = 6; x < 96; x += 11) pic.rect(x, 29 + (x % 3), 5, 1, '#8ac4ec');
  // the Gower, a low blue shape across the bay
  ground(pic, [[0, 26], [22, 23], [50, 24], [80, 22], [96, 25]], '#6a8ab0');
  pic.rect(0, 26, 96, 1, '#3f86c4');
  // dunes: pale sand with marram tufts, the forest dark behind them on the right
  ground(pic, [[40, 36], [60, 31], [80, 30], [96, 31]], '#2f5a3e');
  for (let x = 44; x < 96; x += 4) fir(pic, x, 36 + (x % 3), 10, { lit: '#335c42',
    dark: '#234632' });
  ground(pic, [[0, 36], [20, 32], [40, 36], [60, 40], [96, 38]], '#e6d49a', '#f4e8b8');
  ground(pic, [[0, 46], [24, 42], [50, 46], [96, 44]], '#d8c47e', '#ecdca0');
  for (const [x, y] of [[8, 34], [16, 33], [30, 37], [62, 39], [76, 38], [50, 44], [20, 44]]) {
    pic.line(x, y, x - 1, y - 3, '#6a8a48');
    pic.line(x, y, x + 1, y - 3, '#6a8a48');
    pic.line(x, y, x, y - 4, '#7a9a54');
  }
  pic.rect(0, 50, 96, 10, '#9aa874');
  ribbon(pic, [[0, 56], [28, 53], [56, 52], [96, 55]], 5);
  for (let i = 0; i < 6; i++) pic.rect(60 + i * 3, 52, 3, 1, i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

/**
 * Blighty Park: a runway to the horizon under a big sky, a Nissen hut each side.
 * @returns the picture
 */
export function drawBlighty() {
  const pic = newSky(['#74a8d8', '#92bee4', '#b2d4ee', '#d0e4f0'], [12, 22, 30, 34]);
  cloud(pic, 6, 5, 22);
  cloud(pic, 50, 8, 16);
  cloud(pic, 74, 16, 10);
  pic.rect(0, 34, 96, 26, '#86a666');
  pic.rect(0, 34, 96, 1, '#a2c07e');
  // the runway in perspective, its centre dashes, threshold stripes near
  pic.poly([[22, 60], [74, 60], [53, 35], [43, 35]], '#4a4d5a');
  pic.poly([[28, 60], [68, 60], [52, 35], [44, 35]], '#555866');
  for (let i = 0; i < 6; i++) {
    const y = 38 + i * i * 0.8 + i * 2;
    if (y < 58) pic.rect(48 - Math.round(i / 3), Math.round(y), 1 + Math.round(i / 3) * 2,
      1 + Math.round(i / 2), '#eceae0');
  }
  for (let i = 0; i < 6; i++) pic.rect(31 + i * 5, 55, 3, 2, '#eceae0');
  // the Nissen huts: corrugated half-cylinders with a dark end
  for (const [x, wide] of [[4, 22], [72, 20]]) {
    pic.outlined((layer) => {
      layer.ellipse(x + wide / 2, 42, wide / 2, 9, '#8a8e96');
      layer.rect(x, 42, wide, 6, '#8a8e96');
    }, RIM);
    for (let k = x + 2; k < x + wide - 1; k += 3) pic.line(k, 34, k, 47, '#6e727c');
    pic.rect(x + wide - 5, 42, 4, 6, RIM);
  }
  pic.rect(0, 49, 96, 11, '#7a9a5c');
  pic.rect(0, 50, 20, 10, '#7a9a5c');
  ribbon(pic, [[0, 58], [20, 56], [30, 56]], 3);
  return pic;
}

/**
 * Snotterton: a Norfolk windmill over rapeseed fields under a huge sky.
 * @returns the picture
 */
export function drawSnotterton() {
  const pic = newSky(['#6ea4dc', '#8cbae6', '#aed0ee', '#cce2f2'], [12, 22, 30, 34]);
  cloud(pic, 4, 6, 20);
  cloud(pic, 66, 5, 18);
  cloud(pic, 30, 14, 12);
  pic.rect(0, 34, 96, 26, '#e8c83a');
  // the fields in stripes, rapeseed yellow and the green between
  pic.rect(0, 34, 96, 3, '#e8d24a');
  pic.rect(0, 37, 96, 5, '#d8b832');
  pic.rect(0, 42, 96, 1, '#86a666');
  pic.poly([[0, 44], [96, 40], [96, 44], [0, 48]], '#78985a');
  pic.poly([[0, 48], [96, 44], [96, 60], [0, 60]], '#d8b832');
  // a hedge line on the horizon
  for (let x = 0; x < 96; x += 6) pic.ellipse(x, 34, 4, 2, x % 12 ? '#4f7a3c' : '#3d6030');
  // the tower windmill: white, tapering, black cap, four sails
  pic.outlined((layer) => {
    layer.poly([[26, 44], [38, 44], [36, 20], [28, 20]], '#f0ecdc');
    layer.ellipse(32, 19, 5, 3, '#2a2c34');
  }, RIM);
  pic.rect(28, 20, 3, 24, '#d8d4c4');
  pic.rect(31, 30, 3, 5, '#4a5a78');
  const hubX = 32, hubY = 20;
  for (const angle of [0.5, 2.07, 3.64, 5.21]) {
    const tipX = hubX + Math.cos(angle) * 17, tipY = hubY + Math.sin(angle) * 17;
    pic.line(hubX, hubY, tipX, tipY, RIM, 2);
    pic.line(hubX + Math.cos(angle) * 5, hubY + Math.sin(angle) * 5, tipX, tipY, '#eceae0');
  }
  ribbon(pic, [[0, 56], [30, 54], [60, 53], [96, 54]], 4);
  for (let x = 6; x < 96; x += 10) pic.rect(x, 54, 5, 1, '#eceae0');
  return pic;
}

/**
 * Dongington Park: oak parkland, the road dipping through the Craner Curves, a jet overhead.
 * @returns the picture
 */
export function drawDongington() {
  const pic = newSky(['#7ab4e4', '#9acaee', '#bcdcf2'], [12, 24, 60]);
  cloud(pic, 8, 7, 14);
  cloud(pic, 60, 13, 12);
  // the airliner over the park, a trail behind it
  pic.line(40, 8, 12, 14, '#e8f2f8');
  pic.outlined((layer) => {
    layer.rect(40, 7, 8, 2, '#f0f4f6');
    layer.poly([[43, 9], [47, 9], [43, 12]], '#d8dee4');
  }, '#5a7a9c');
  ground(pic, [[0, 28], [24, 24], [50, 26], [76, 22], [96, 26]], '#78985a', '#98b874');
  ground(pic, [[0, 38], [28, 32], [60, 34], [96, 32]], '#6a8a4c', '#8aa866');
  // oaks on the slopes
  for (const [x, foot, radius] of [[10, 34, 6], [26, 30, 5], [78, 32, 6], [90, 30, 5],
    [64, 28, 4], [50, 28, 4]]) {
    roundTree(pic, x, foot, radius, { lit: '#6b9a4c', mid: '#4f7a3c', dark: '#3d6030' });
  }
  pic.rect(0, 40, 96, 20, '#78985a');
  // the Craner Curves: down into the dip and up out of it, kerbs on the way
  const road = [[0, 38, 5], [18, 42, 8], [36, 50, 12], [52, 54, 14], [68, 50, 12], [84, 44, 9],
    [96, 40, 7]];
  rimmedBand(pic, road, TAR);
  for (let i = 0; i < 7; i++) pic.rect(40 + i * 3, 59 - Math.round(i * 0.3), 3, 1,
    i % 2 ? KERB_WHITE : KERB_RED);
  pic.rect(0, 57, 96, 3, GRASS[3]);
  for (let x = 0; x < 96; x += 14) pic.rect(x, 52 + (x % 7), 2, 1, GRASS[3]);
  return pic;
}

export const PICTURES = {
  yasmarina: drawYasMarina, goodwoody: drawGoodwoody, hockenheim: drawHockenheim,
  mugello: drawMugello, 'knobhill-circuit': drawKnobhill, croughed: drawCroughed,
  pembreezy: drawPembreezy, blighty: drawBlighty, snotterton: drawSnotterton,
  dongington: drawDongington,
};
// the Knobhill rallycross is the same hill
export const ALSO = { 'knobhill-circuit': ['knobhill'] };
