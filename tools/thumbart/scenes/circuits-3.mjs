// tools/thumbart/scenes/circuits-3.mjs - circuit pictures, batch 3 (worker DY): Cadwallop Park,
// Malarkey Park, Anglesleazy, Thruston, Oulton Pork, Grass Track, Stock Car, Old Wobbly,
// Naffcar, Wobbly Stadium. Each is the memorable thing of the real place.
import { RIM, TAR, KERB_RED, KERB_WHITE, newSky, cloud, ground, roundTree, ribbon,
  stars, GRASS } from '../scenekit.mjs';

const OAK = { lit: '#6b9a4c', mid: '#4f7a3c', dark: '#3d6030' };
const AUTUMN = { lit: '#e8a43a', mid: '#c4672a', dark: '#8a3a22' };

/**
 * Cadwallop Park: the Mountain, the road climbing hard between oaks and dropping over the crest.
 * @returns the picture
 */
export function drawCadwallop() {
  const pic = newSky(['#86b4dc', '#a6cae8', '#c4dcee'], [14, 24, 60]);
  cloud(pic, 10, 6, 18);
  cloud(pic, 62, 10, 14);
  ground(pic, [[0, 26], [30, 22], [48, 20], [70, 23], [96, 26]], '#6a8a4c', '#8aa866');
  // the crest: the road rises to a notch at the top of the picture's hill
  pic.poly([[0, 28], [38, 24], [48, 21], [58, 24], [96, 28], [96, 60], [0, 60]], GRASS[1]);
  pic.outlined((layer) => {
    layer.poly([[46, 22], [50, 22], [58, 60], [32, 60]], TAR);
  }, RIM);
  pic.line(48, 24, 46, 60, '#c8c4b0');
  for (let i = 0; i < 6; i++) {
    const y = 36 + i * 4;
    const wide = 5 + (y - 22) * 0.42;
    pic.set(Math.round(48 - wide / 2 - 1), y, i % 2 ? KERB_WHITE : KERB_RED);
    pic.set(Math.round(48 + wide / 2 + 3), y, i % 2 ? KERB_RED : KERB_WHITE);
  }
  // oaks lining the climb, bigger toward us
  for (const [x, foot, radius] of [[34, 34, 4], [62, 34, 4], [24, 40, 6], [72, 40, 6],
    [10, 52, 8], [86, 52, 8], [28, 26, 3], [68, 26, 3]]) roundTree(pic, x, foot, radius, OAK);
  return pic;
}

/**
 * Malarkey Park: the lake with the road hugging its shore round the hairpin.
 * @returns the picture
 */
export function drawMalarkey() {
  const pic = newSky(['#7ab4e4', '#9acaee', '#bcdcf2'], [8, 16, 20]);
  cloud(pic, 60, 4, 14);
  pic.rect(0, 20, 96, 40, GRASS[1]);
  pic.rect(0, 20, 96, 1, '#a2c07e');
  // the lake, with the sky in it
  pic.outlined((layer) => {
    layer.ellipse(44, 40, 30, 12, '#4a90c8');
  }, RIM);
  pic.ellipse(44, 41, 28, 10, '#6ab0e0');
  pic.rect(18, 38, 10, 1, '#9acaee');
  pic.rect(50, 42, 12, 1, '#9acaee');
  pic.rect(30, 45, 8, 1, '#4a90c8');
  // the road round the shore: along the far side, the hairpin at the right, back in front
  const lap = [[6, 26], [30, 25], [60, 26], [82, 30], [90, 40], [82, 52], [56, 56], [28, 56],
    [10, 54]];
  ribbon(pic, lap, 4);
  for (let i = 0; i < 5; i++) pic.rect(88 + (i % 2), 36 + i * 2, 2, 1, i % 2 ? KERB_WHITE
    : KERB_RED);
  // trees on the banks
  for (const [x, foot, radius] of [[6, 22, 4], [80, 22, 4], [92, 24, 4], [4, 52, 5],
    [94, 56, 5]]) roundTree(pic, x, foot, radius, OAK);
  return pic;
}

/**
 * Anglesleazy: the lighthouse on its rock, the sea and the mountains across the strait.
 * @returns the picture
 */
export function drawAnglesleazy() {
  const pic = newSky(['#6ea8dc', '#8cc0e8', '#b0d4ee', '#d4e6f2'], [10, 18, 26, 30]);
  cloud(pic, 62, 5, 16);
  cloud(pic, 8, 9, 12);
  // the mountains over the water, blue and far
  ground(pic, [[0, 30], [14, 22], [28, 18], [40, 24], [56, 20], [72, 26], [96, 28]], '#7a98c0',
    '#9ab4d4');
  pic.rect(0, 30, 96, 14, '#3f86c4');
  pic.rect(0, 30, 96, 1, '#6aaee0');
  for (let x = 4; x < 96; x += 10) pic.rect(x, 34 + (x % 4) * 2, 5, 1, '#8ac4ec');
  // the lighthouse on the rock: white tower, a red band, a lantern
  pic.outlined((layer) => {
    layer.poly([[10, 50], [8, 50], [22, 50], [16, 36], [38, 40], [44, 50]], '#7a7468');
  }, RIM);
  pic.poly([[8, 50], [24, 50], [18, 38], [34, 41], [42, 50]], '#8a8478');
  pic.rect(8, 48, 34, 2, '#6a6458');
  pic.outlined((layer) => {
    layer.poly([[22, 38], [30, 38], [29, 18], [23, 18]], '#f4f2ea');
    layer.rect(22, 14, 8, 4, '#2a2c34');
    layer.poly([[22, 14], [30, 14], [26, 10]], '#d8392b');
  }, RIM);
  pic.rect(23, 26, 6, 3, '#d8392b');
  pic.rect(23, 32, 6, 3, '#d8392b');
  pic.rect(24, 15, 4, 2, '#fff0a0');
  pic.rect(0, 50, 96, 10, '#78985a');
  // the circuit along the clifftop
  ribbon(pic, [[0, 57], [30, 55], [60, 53], [96, 50]], 5);
  for (let i = 0; i < 7; i++) pic.rect(64 + i * 3, 52 - Math.round(i * 0.4), 3, 1,
    i % 2 ? KERB_WHITE : KERB_RED);
  return pic;
}

/**
 * Thruston: the long flat-out straight between rails to the horizon, the low sun behind.
 * @returns the picture
 */
export function drawThruston() {
  const pic = newSky(['#7a98c8', '#c4a0b0', '#f0b878', '#f8d890'], [8, 18, 28, 36]);
  pic.ellipse(70, 34, 10, 8, '#fff0c0');
  pic.rect(0, 36, 96, 24, '#7c9a58');
  pic.rect(0, 36, 96, 1, '#a2b870');
  // the straight, to a point, under two rails
  pic.poly([[2, 60], [94, 60], [52, 37], [44, 37]], RIM);
  pic.poly([[8, 60], [88, 60], [51, 38], [45, 38]], '#4a4d5a');
  pic.poly([[26, 60], [70, 60], [50, 38], [46, 38]], '#5a5d6c');
  for (let i = 0; i < 6; i++) pic.rect(47 + Math.round(i * 0.1), 40 + i * 4 + i, 1 + Math.floor(i / 2),
    2 + Math.floor(i / 2), '#eceae0');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const t = i / 11, y = 38 + t * t * 22;
      const x = 48 + side * (3 + t * t * 42);
      pic.rect(Math.round(x) - 1, Math.round(y), 3, 1, i % 2 ? '#d8d4c8' : '#a8a498');
    }
  }
  // the chicane's kerbs at the far end
  pic.rect(44, 36, 2, 2, KERB_RED);
  pic.rect(50, 36, 2, 2, KERB_WHITE);
  // the tower at the end of the field, black against the glow
  pic.rect(80, 30, 2, 6, RIM);
  pic.rect(78, 28, 6, 3, RIM);
  pic.rect(4, 31, 12, 5, RIM);
  return pic;
}

/**
 * Oulton Pork: autumn parkland, the footbridge over the road and a deer on the bank.
 * @returns the picture
 */
export function drawOultonpork() {
  const pic = newSky(['#8cb6d8', '#acccdf', '#cadde6'], [12, 22, 32]);
  cloud(pic, 60, 6, 16, '#eef2f2', '#d0dcdc');
  ground(pic, [[0, 32], [28, 28], [56, 30], [96, 27]], '#98a458', '#b8c070');
  pic.rect(0, 33, 96, 27, '#8a9a50');
  for (const [x, foot, radius, look] of [[6, 36, 6, AUTUMN], [20, 32, 5, OAK], [78, 32, 6, AUTUMN],
    [90, 34, 6, AUTUMN], [66, 30, 4, OAK]]) roundTree(pic, x, foot, radius, look);
  // the road dipping under the stone footbridge
  pic.poly([[16, 60], [80, 60], [60, 36], [36, 36]], RIM);
  pic.poly([[20, 60], [76, 60], [58, 37], [38, 37]], TAR);
  pic.line(48, 60, 48, 38, '#c8c4b0');
  pic.outlined((layer) => {
    layer.rect(20, 22, 56, 8, '#b8b0a0');
    layer.rect(24, 30, 10, 30, '#a8a090');
    layer.rect(62, 30, 10, 30, '#a8a090');
    layer.ellipse(48, 31, 17, 8, '#b8b0a0');
  }, RIM);
  pic.ellipse(48, 33, 13, 7, '#2a2c34');
  pic.rect(35, 33, 26, 27, '#2a2c34');
  pic.poly([[20, 60], [76, 60], [58, 40], [38, 40]], TAR);
  pic.line(48, 60, 48, 40, '#c8c4b0');
  pic.rect(20, 22, 56, 2, '#d4ccbc');
  for (let x = 22; x < 76; x += 4) pic.rect(x, 20, 2, 2, '#a8a090');
  // the deer on the bank at the right
  pic.rect(82, 46, 7, 3, '#a8683a');
  pic.rect(82, 49, 1, 4, '#a8683a');
  pic.rect(88, 49, 1, 4, '#a8683a');
  pic.rect(88, 43, 2, 4, '#a8683a');
  pic.rect(89, 41, 3, 2, '#a8683a');
  pic.set(90, 39, '#d8c8a0');
  pic.set(92, 39, '#d8c8a0');
  pic.set(90, 40, '#d8c8a0');
  pic.set(92, 40, '#d8c8a0');
  return pic;
}

/**
 * Grass Track: a mown oval in a hayfield, bales round it, dust in the air.
 * @returns the picture
 */
export function drawGrassTrack() {
  const pic = newSky(['#a8c870'], [60]);
  for (let y = 0; y < 60; y += 6) pic.rect(0, y, 96, 3, '#9ebe68');
  pic.ellipse(48, 30, 44, 24, RIM);
  pic.ellipse(48, 30, 43, 23, '#8a6a42');
  pic.ellipse(48, 30, 38, 19, '#7aa04c');
  pic.ellipse(48, 30, 30, 12, '#a8c870');
  for (let y = 22; y < 40; y += 4) pic.rect(24, y, 48, 2, '#9ebe68');
  // the track's worn dark line and the bales round the outside
  pic.ellipse(48, 30, 35, 16, '#6a5030');
  pic.ellipse(48, 30, 31, 13, '#7aa04c');
  for (let i = 0; i < 26; i++) {
    const angle = i / 26 * Math.PI * 2;
    const x = 48 + Math.cos(angle) * 46, y = 30 + Math.sin(angle) * 26;
    pic.outlined((layer) => layer.rect(Math.round(x) - 2, Math.round(y) - 1, 4, 3, '#e8c85a'),
      RIM);
    pic.rect(Math.round(x) - 2, Math.round(y), 4, 1, '#c8a63a');
  }
  roundTree(pic, 6, 14, 4, OAK);
  roundTree(pic, 90, 58, 4, OAK);
  return pic;
}

/**
 * Stock Car: the short oval at dusk, floodlights on, a wall of tyres and the crowd fence.
 * @returns the picture
 */
export function drawStockCar() {
  const pic = newSky(['#2a2c5a', '#4a3c72', '#8a4a74', '#d8784a'], [12, 22, 30, 36]);
  stars(pic, [[10, 4], [28, 8], [50, 3], [74, 6], [88, 10]], '#d8d0e8');
  pic.rect(0, 36, 96, 24, '#2a2d38');
  // the floodlights: tall pylons, a lit bank of lamps, a cone of light down
  for (const x of [14, 48, 82]) {
    pic.rect(x, 14, 2, 24, RIM);
    pic.rect(x - 4, 10, 10, 5, RIM);
    pic.rect(x - 3, 11, 8, 3, '#fff6c8');
    pic.poly([[x - 3, 15], [x + 5, 15], [x + 16, 36], [x - 14, 36]], '#3a3a58');
  }
  // the crowd fence along the far side
  pic.rect(0, 34, 96, 3, '#5a5a6a');
  for (let x = 0; x < 96; x += 3) pic.rect(x, 30 + (x % 5), 2, 4, x % 2 ? '#2a2c38' : '#3a3a4a');
  for (let x = 1; x < 96; x += 4) pic.set(x, 31 + (x % 3), '#f2c14a');
  // the track
  pic.rect(0, 38, 96, 14, '#3a3d4a');
  pic.rect(0, 38, 96, 1, '#8a8a98');
  for (let x = 2; x < 96; x += 14) pic.rect(x, 45, 7, 1, '#eceae0');
  // the tyre wall in front, white-painted tops
  for (let row = 0; row < 3; row++) {
    for (let x = row % 2 * 3; x < 96; x += 6) {
      pic.outlined((layer) => layer.rect(x, 52 + row * 3, 5, 3, '#2a2c34'), RIM);
      pic.rect(x + 1, 52 + row * 3, 3, 1, x % 12 ? '#eceae0' : '#d8392b');
    }
  }
  return pic;
}

/**
 * Old Wobbly: the twin towers of the old stadium, lit against the evening.
 * @returns the picture
 */
export function drawOldWobbly() {
  const pic = newSky(['#3a4a8a', '#5a6aa2', '#8a8cb8', '#d8a89a', '#f2c488'], [10, 20, 28, 36, 42]);
  stars(pic, [[8, 4], [22, 9], [70, 5], [88, 8]], '#d8d8ec');
  cloud(pic, 60, 14, 16, '#c4b4c8', null);
  pic.rect(0, 42, 96, 18, '#4a5a48');
  // the stadium's long low bowl with the towers at its end
  pic.outlined((layer) => layer.rect(6, 36, 84, 10, '#b8b4a8'), RIM);
  pic.rect(6, 38, 84, 1, '#d8d4c8');
  for (let x = 8; x < 88; x += 3) pic.set(x, 41 + (x % 2), x % 6 ? '#8a867c' : '#d8392b');
  for (const x of [26, 62]) {
    pic.outlined((layer) => {
      layer.rect(x, 16, 8, 24, '#f2efe6');
      layer.ellipse(x + 4, 16, 5, 4, '#f2efe6');
      layer.rect(x + 3, 6, 2, 8, '#f2efe6');
    }, RIM);
    pic.rect(x + 5, 16, 3, 24, '#c4c0b2');
    pic.ellipse(x + 4, 15, 3, 2.4, '#d8d4c8');
    pic.rect(x + 2, 22, 4, 2, '#7a7468');
    pic.rect(x + 2, 29, 4, 2, '#7a7468');
    pic.rect(x + 3, 5, 2, 2, '#f8e08a');
  }
  pic.rect(34, 24, 28, 12, '#f2efe6');
  pic.rect(34, 24, 28, 1, RIM);
  pic.rect(34, 25, 28, 11, '#e0dcd0');
  for (let x = 36; x < 60; x += 4) pic.rect(x, 28, 2, 4, '#6a7a98');
  ribbon(pic, [[0, 56], [30, 53], [60, 53], [96, 56]], 5);
  for (let x = 6; x < 96; x += 10) pic.rect(x, 54, 5, 1, '#eceae0');
  return pic;
}

/**
 * Naffcar: the finish line on the banked super-speedway, the whole grandstand rising behind.
 * @returns the picture
 */
export function drawNaffcar() {
  const pic = newSky(['#5aa4e0', '#7ab8ea', '#a0cef0'], [10, 20, 26]);
  cloud(pic, 66, 5, 14);
  // the grandstand: the whole far side in tiers of crowd, a roof line on top
  const crowd = ['#d8392b', '#f2c14a', '#4a90c8', '#f0ecdc', '#2a2d38', '#e8762a'];
  pic.outlined((layer) => layer.rect(0, 14, 96, 24, '#8e8a80'), RIM);
  pic.rect(0, 14, 96, 2, '#d8d4c8');
  for (let row = 0; row < 6; row++) {
    pic.rect(0, 21 + row * 3, 96, 1, '#6e6a60');
    for (let x = row % 2; x < 96; x += 2) {
      pic.set(x, 19 + row * 3, crowd[(x * 3 + row * 5) % crowd.length]);
    }
  }
  // the high banking: a steep concrete wall sweeping across, the tarmac under it
  pic.poly([[0, 36], [96, 36], [96, 44], [0, 48]], '#b4b0a4');
  pic.poly([[0, 48], [96, 44], [96, 60], [0, 60]], '#3a3d4a');
  pic.line(0, 48, 96, 44, '#eceae0');
  // the chequered finish across the road
  for (let col = 0; col < 12; col++) {
    for (let row = 0; row < 3; row++) {
      pic.rect(30 + col * 3, 50 + row * 3 + Math.round(col * -0.1), 3, 3,
        (col + row) % 2 ? '#eceae0' : RIM);
    }
  }
  // the gantry over it
  pic.outlined((layer) => {
    layer.rect(24, 28, 3, 22, '#c4c0b2');
    layer.rect(69, 28, 3, 22, '#c4c0b2');
    layer.rect(24, 26, 48, 4, '#d8392b');
  }, RIM);
  pic.rect(26, 27, 44, 2, '#eceae0');
  pic.rect(0, 56, 96, 4, '#2e3040');
  for (let x = 0; x < 96; x += 8) pic.rect(x, 57, 4, 1, '#eceae0');
  return pic;
}

/**
 * Wobbly Stadium: the great white arch over the floodlit bowl.
 * @returns the picture
 */
export function drawWobbly() {
  const pic = newSky(['#222a5a', '#3a3e7a', '#6a5a92', '#c46a78', '#f0a068'], [10, 22, 30, 36, 42]);
  stars(pic, [[6, 3], [18, 8], [40, 4], [84, 6], [92, 14]], '#d8d8ec');
  // the bowl: a low dark ring lit from inside, the pitch's glow above its rim
  pic.rect(0, 42, 96, 18, '#2a3050');
  pic.outlined((layer) => layer.ellipse(48, 44, 46, 10, '#566090'), RIM);
  pic.ellipse(48, 44, 46, 10, '#566090');
  pic.ellipse(48, 44, 40, 7, '#f0e8a8');
  pic.ellipse(48, 44, 34, 5, '#8aba5c');
  for (let x = 6; x < 92; x += 4) pic.set(x, 38 + Math.round(Math.abs(x - 48) * 0.04),
    x % 8 ? '#fff6c8' : '#f8c868');
  // the arch: a great white curve, its feet at the stadium's ends, a mast of cables from it
  const feet = [[10, 44], [86, 44]];
  pic.outlined((layer) => {
    for (let t = 0; t <= 1.0001; t += 0.01) {
      const x = feet[0][0] + (feet[1][0] - feet[0][0]) * t;
      const y = 44 - Math.sin(t * Math.PI) * 38;
      layer.rect(Math.round(x), Math.round(y), 2, 3, '#f4f2ea');
    }
  }, RIM);
  for (let t = 0.08; t < 0.95; t += 0.06) {
    const x = feet[0][0] + (feet[1][0] - feet[0][0]) * t;
    const y = 44 - Math.sin(t * Math.PI) * 38;
    pic.line(x, y + 3, x + (t < 0.5 ? 2 : -2), 40, '#a8a4c0');
  }
  ribbon(pic, [[0, 56], [30, 54], [60, 54], [96, 56]], 4);
  return pic;
}

export const PICTURES = {
  cadwallop: drawCadwallop, malarkey: drawMalarkey, anglesleazy: drawAnglesleazy,
  thruston: drawThruston, oultonpork: drawOultonpork, 'grass-track': drawGrassTrack,
  'stock-car': drawStockCar, oldwobbly: drawOldWobbly, naffcar: drawNaffcar,
  wobbly: drawWobbly,
};
