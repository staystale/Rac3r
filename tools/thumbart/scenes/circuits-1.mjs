// tools/thumbart/scenes/circuits-1.mjs - circuit pictures, batch 1 (worker DY): Monzarella,
// Spa-Frankenchumps, Moanaco, Le Manky, Snoozuka, Bathworst, Dieatona, Nerdburgring, Brands
// Snatch, Sillystone. Each is the memorable thing of the real place.
import { RIM, TAR, KERB_RED, KERB_WHITE, newSky, cloud, ground, ridgeAt, roundTree, ribbon,
  tinyCar, rimmedBand } from '../scenekit.mjs';

const GRASS = ['#86a666', '#78985a', '#68884c', '#587640'];
const FIR = { lit: '#3f6a46', dark: '#27452f' };

/**
 * A dense, dark conifer in a few flat tiers, for forests (no rim: the mass is the shape).
 * @param pic the picture
 * @param x centre px
 * @param foot the foot row
 * @param height px
 * @param look { lit, dark }
 */
function fir(pic, x, foot, height, look = FIR) {
  const half = Math.max(2, Math.round(height / 4));
  for (let tier = 0; tier < 3; tier++) {
    const top = foot - height + Math.round(tier * height * 0.26);
    const bottom = top + Math.round(height * 0.42);
    const reach = Math.round(half * (0.55 + tier * 0.25));
    pic.poly([[x - reach, bottom], [x + reach + 1, bottom], [x + 0.5, top]], look.lit);
    pic.poly([[x + 0.5, top], [x + reach + 1, bottom], [x + 0.5, bottom]], look.dark);
  }
  pic.rect(x, foot - 1, 1, 2, '#3a2a20');
}

/**
 * Monzarella: the old banking, a weathered concrete wall of road rising to the park's trees.
 * @returns the picture
 */
export function drawMonza() {
  const pic = newSky(['#8fb6d8', '#adcce2', '#cfe0e8'], [12, 22, 60]);
  cloud(pic, 8, 6, 15);
  cloud(pic, 62, 10, 11);
  // the royal park's trees along the top of the banking
  for (let x = -2; x < 100; x += 7) {
    pic.ellipse(x, 22 - ((x * 7) % 5), 6, 5, x % 14 ? '#4a7a44' : '#3a6a3c');
    pic.ellipse(x + 2, 20 - ((x * 3) % 4), 3, 2, '#6a9a56');
  }
  const top = [[0, 36], [24, 31], [48, 23], [72, 16], [96, 11]];
  pic.poly([...top, [96, 60], [0, 60]], RIM);
  const face = top.map(([x, y]) => [x, y + 1]);
  pic.poly([...face, [96, 60], [0, 60]], '#c4c0b2');
  pic.poly([...face.map(([x, y]) => [x, y + 13]), [96, 60], [0, 60]], '#b0ac9e');
  pic.poly([...face.map(([x, y]) => [x, y + 27]), [96, 60], [0, 60]], '#98948a');
  // the joints run down the slope, a weed in some
  for (let x = -6; x < 100; x += 11) {
    const y0 = ridgeAt(top, x) + 2;
    pic.line(x, y0, x - 9, 60, '#857f74');
    if (x % 22) pic.set(x - 3, y0 + 9, '#68884c');
  }
  pic.path(top, '#e2ded2', 1);
  tinyCar(pic, 66, 19, '#d8392b');
  pic.rect(0, 55, 96, 5, GRASS[2]);
  pic.rect(0, 58, 96, 2, GRASS[3]);
  return pic;
}

/**
 * Spa-Frankenchumps: Eau Rouge, the road dropping into the dip and climbing into the forest.
 * @returns the picture
 */
export function drawSpa() {
  const pic = newSky(['#8aa6bc', '#a4bccb', '#c0d0d6'], [10, 20, 60]);
  cloud(pic, 10, 6, 16, '#e4eaee', '#c4d0d8');
  const far = [[0, 30], [20, 24], [44, 26], [70, 18], [96, 20]];
  ground(pic, far, '#3a5a48');
  for (let x = 2; x < 96; x += 5) fir(pic, x, Math.round(ridgeAt(far, x)) + 6, 11,
    { lit: '#335441', dark: '#223e30' });
  const road = [[0, 36, 8], [16, 44, 12], [32, 52, 18], [46, 50, 14], [60, 40, 10],
    [74, 30, 7], [88, 23, 5], [96, 20, 4]];
  pic.poly([[0, 34], ...road.map(([x, y, t]) => [x, y - t / 2 - 5]), [96, 60], [0, 60]],
    GRASS[1]);
  rimmedBand(pic, road, TAR);
  // the red and white kerb on the dip's outer edge
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * 4, y = 60 - Math.round(Math.abs(x - 36) * 0.5);
    pic.rect(x, Math.min(59, y - 2), 3, 1, i % 2 ? KERB_WHITE : KERB_RED);
  }
  // the forest both sides: tall dark firs, big at the corners
  for (const [x, foot, tall] of [[6, 58, 30], [18, 60, 24], [84, 44, 26], [92, 52, 30],
    [74, 40, 20], [64, 34, 14]]) fir(pic, x, foot, tall);
  pic.rect(0, 57, 96, 3, GRASS[3]);
  return pic;
}

/**
 * One yacht: a white hull, a deck, a mast.
 * @param pic the picture
 * @param x left px
 * @param y waterline row
 * @param wide hull width px
 * @param mast the mast's height px
 */
function yacht(pic, x, y, wide, mast) {
  pic.outlined((layer) => {
    layer.poly([[x, y - 3], [x + wide, y - 3], [x + wide - 3, y], [x + 2, y]], '#f2f0ea');
    layer.rect(x + 3, y - 5, wide - 8, 2, '#dcd8cc');
  }, RIM);
  pic.rect(x + 3, y - 4, wide - 8, 1, '#7aa8c8');
  pic.line(x + wide / 2, y - 5, x + wide / 2, y - 5 - mast, RIM);
}

/**
 * Moanaco: the harbour with its yachts under a hillside of flats, the road entering the tunnel.
 * @returns the picture
 */
export function drawMoanaco() {
  const pic = newSky(['#7ab8e6', '#9acaee', '#bcdcf2'], [10, 20, 30]);
  cloud(pic, 52, 5, 14);
  // the hillside of stacked blocks, pastel with terracotta roofs
  ground(pic, [[40, 30], [52, 16], [70, 10], [96, 6]], '#8a9a6c');
  const blocks = [[44, 22, 9, 10, '#f0d6a8'], [54, 17, 8, 14, '#e8b8a0'], [62, 14, 9, 16, '#f2e6c8'],
    [71, 11, 8, 20, '#e8cc98'], [79, 13, 8, 18, '#f0c8b0'], [87, 9, 9, 22, '#f2e2c0'],
    [48, 26, 8, 6, '#f2e6c8'], [58, 24, 7, 8, '#e0b898']];
  for (const [x, y, w, h, colour] of blocks) {
    pic.outlined((layer) => layer.rect(x, y, w, h, colour), RIM);
    pic.rect(x, y, w, 2, '#c4573a');
    for (let wy = y + 4; wy < y + h - 1; wy += 3) {
      for (let wx = x + 1; wx < x + w - 1; wx += 3) pic.set(wx, wy, '#6a7c92');
    }
  }
  // the harbour
  pic.rect(0, 30, 96, 20, '#3f86c4');
  pic.rect(0, 30, 96, 2, '#5aa0d6');
  for (let x = 5; x < 96; x += 13) pic.rect(x, 38 + (x % 3) * 3, 4, 1, '#6aaee0');
  yacht(pic, 32, 40, 24, 9);
  yacht(pic, 60, 46, 28, 11);
  yacht(pic, 6, 34, 14, 6);
  // the quay and the road under the cliff; the tunnel mouth at the left
  pic.rect(0, 48, 96, 12, '#9a9284');
  pic.rect(0, 49, 96, 1, '#c4baa8');
  pic.rect(0, 53, 96, 7, TAR);
  pic.rect(0, 53, 96, 1, '#40434f');
  for (let x = 6; x < 96; x += 9) pic.rect(x, 56, 4, 1, '#eceae0');
  for (let x = 0; x < 96; x += 4) pic.rect(x, 51, 3, 1, x % 8 ? KERB_WHITE : KERB_RED);
  pic.outlined((layer) => {
    layer.rect(0, 16, 22, 44, '#b4a88e');
    layer.ellipse(11, 44, 8.5, 9, '#b4a88e');
  }, RIM);
  pic.rect(0, 16, 22, 3, '#8a7c66');
  pic.ellipse(11, 45, 7, 8, RIM);
  pic.rect(4, 45, 15, 15, RIM);
  pic.rect(0, 53, 22, 7, TAR);
  pic.rect(4, 53, 15, 7, '#1a1c24');
  return pic;
}

/**
 * Le Manky: the Dunlop bridge at dusk, a road under it with the lights streaming.
 * @returns the picture
 */
export function drawLeMans() {
  const pic = newSky(['#2b2a5a', '#5a3f7c', '#b4507c', '#f08a4a', '#f8b860'],
    [10, 20, 28, 33, 38]);
  for (const [x, y] of [[8, 4], [24, 9], [60, 3], [82, 8], [92, 3]]) pic.set(x, y, '#d8d0e8');
  const sky = pic.cells.slice();
  // the tyre-shaped arch over the bridge: a ring that shows the sky through
  pic.ellipse(48, 24, 27, 15, RIM);
  pic.ellipse(48, 24, 25, 13, '#5a5a7c');
  pic.ellipse(48, 24, 21, 10, RIM);
  for (let y = 0; y < 60; y++) {
    for (let x = 0; x < 96; x++) {
      const nx = (x - 48) / 21.3, ny = (y - 24) / 10.3;
      if (nx * nx + ny * ny <= 1) pic.cells[y * 96 + x] = sky[y * 96 + x];
    }
  }
  // the far trees, black against the glow
  const trees = [[0, 40], [8, 36], [16, 38], [26, 34], [36, 37], [60, 36], [70, 33], [80, 37],
    [90, 35], [96, 38]];
  ground(pic, trees, '#1c1830');
  pic.rect(0, 38, 96, 22, '#1c1830');
  // the deck and its piers, the road narrowing away under it
  pic.outlined((layer) => {
    layer.rect(0, 22, 96, 6, '#5a5a7c');
    layer.rect(0, 28, 16, 32, '#4a4a68');
    layer.rect(80, 28, 16, 32, '#4a4a68');
  }, RIM);
  pic.rect(0, 22, 96, 1, '#8a8aa8');
  pic.rect(0, 28, 96, 1, '#2a2840');
  pic.rect(0, 29, 16, 31, '#4a4a68');
  pic.rect(80, 29, 16, 31, '#4a4a68');
  pic.rect(0, 29, 5, 31, '#6a6a8a');
  pic.rect(80, 29, 5, 31, '#6a6a8a');
  pic.poly([[16, 60], [80, 60], [58, 37], [38, 37]], '#34324a');
  pic.line(48, 60, 48, 37, '#c4b870');
  pic.line(33, 60, 43, 37, '#e04a3a', 3);
  pic.line(63, 60, 53, 37, '#fff0b0', 3);
  pic.line(24, 60, 41, 37, '#a03030');
  pic.line(72, 60, 55, 37, '#f8d878');
  return pic;
}

/**
 * Snoozuka: the Ferris wheel over the figure-of-eight crossover.
 * @returns the picture
 */
export function drawSuzuka() {
  const pic = newSky(['#7ab8e4', '#9ccaee', '#bcdcf2'], [12, 24, 36]);
  cloud(pic, 4, 6, 14);
  cloud(pic, 70, 12, 12);
  ground(pic, [[0, 34], [30, 32], [60, 33], [96, 31]], GRASS[0]);
  pic.rect(0, 34, 96, 26, GRASS[1]);
  pic.rect(0, 50, 96, 10, GRASS[2]);
  // the wheel: a ring, spokes and gondolas on a trestle
  pic.line(30, 14, 22, 36, RIM, 2);
  pic.line(30, 14, 38, 36, RIM, 2);
  pic.ellipse(30, 14, 13.5, 13.5, RIM);
  pic.ellipse(30, 14, 11.5, 11.5, '#bcdcf2');
  const hubX = 30, hubY = 14;
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const endX = hubX + Math.cos(angle) * 12.5, endY = hubY + Math.sin(angle) * 12.5;
    pic.line(hubX, hubY, endX, endY, '#f0ecdc');
    pic.rect(Math.round(endX) - 1, Math.round(endY) - 1, 3, 3,
      i % 2 ? '#d8392b' : '#f2c14a');
  }
  pic.ellipse(hubX, hubY, 2, 2, '#f0ecdc');
  // the figure-of-eight's crossover in front: the road over, the road under
  const under = [[2, 54], [30, 47], [52, 45], [94, 41]];
  pic.path(under.map(([x, y]) => [x, y + 1]), RIM, 8);
  pic.path(under, TAR, 6);
  const over = [[52, 36], [60, 47], [68, 60]];
  pic.path(over.map(([x, y]) => [x + 1, y]), RIM, 10);
  pic.path(over, '#4a4d5c', 8);
  pic.path(over.map(([x, y]) => [x - 3, y]), KERB_WHITE, 1);
  pic.path(over.map(([x, y]) => [x + 3, y]), KERB_WHITE, 1);
  pic.rect(54, 44, 14, 3, '#2a2c36');
  return pic;
}

/**
 * Bathworst: the mountain with the road winding to its summit.
 * @returns the picture
 */
export function drawBathurst() {
  const pic = newSky(['#e8a864', '#f2c27a', '#f8dc98'], [10, 20, 60]);
  pic.ellipse(78, 20, 6, 6, '#fff0c0');
  const mount = [[0, 40], [12, 32], [26, 18], [40, 10], [52, 14], [68, 26], [84, 34], [96, 38]];
  ground(pic, mount, '#6a7a4a', '#98a468');
  pic.poly([[40, 10], [52, 14], [68, 26], [84, 34], [96, 38], [96, 60], [52, 60], [46, 30]],
    '#566640');
  const road = [[8, 46], [30, 41], [44, 36], [28, 31], [40, 26], [50, 21], [43, 16], [41, 12]];
  pic.path(road.map(([x, y]) => [x, y + 1]), RIM, 3);
  pic.path(road, '#c8b48c', 2);
  pic.rect(38, 5, 2, 6, RIM);
  pic.rect(37, 4, 4, 2, '#d8392b');
  pic.rect(0, 46, 96, 14, '#8a8a4c');
  pic.rect(0, 52, 96, 8, '#6e7440');
  // gum trees: pale trunks, olive crowns
  for (const [x, foot, tall] of [[10, 56, 14], [84, 54, 16], [92, 58, 12], [24, 59, 9]]) {
    pic.outlined((layer) => {
      layer.rect(x, foot - tall, 2, tall, '#e0d8c0');
      layer.ellipse(x - 3, foot - tall, 5, 3, '#6a8a4a');
      layer.ellipse(x + 5, foot - tall + 2, 5, 3, '#7a9a54');
    }, RIM);
  }
  return pic;
}

/**
 * Dieatona: the banked oval from above, the grandstands along the front stretch.
 * @returns the picture
 */
export function drawDieatona() {
  const pic = newSky(['#7aa860'], [60]);
  // the oval from the outside in: the wall, three steps of banking going up the slope, the
  // tarmac with its white line, the grass apron, the lake
  const rings = [[46, 26, RIM], [45, 25, '#e0dcd0'], [44, 24, '#aaa69a'], [40, 21, '#8e8a80'],
    [36, 18, '#72706a'], [31, 14, '#3a3d4a'], [30, 13, '#eceae0'], [29, 12, '#3a3d4a'],
    [24, 9, '#7aa860'], [20, 7, '#4a90c8'], [18, 5, '#6ab0e0']];
  for (const [rx, ry, colour] of rings) pic.ellipse(48, 28, rx, ry, colour);
  // the front stretch's grandstands: a tall block with its crowd, a roof, a tower beside it
  pic.outlined((layer) => {
    layer.rect(12, 48, 72, 9, '#b4b0a4');
    layer.rect(8, 44, 5, 13, '#c8c4b8');
  }, RIM);
  pic.rect(12, 47, 72, 1, '#d8392b');
  for (let x = 13; x < 83; x += 2) {
    pic.set(x, 50, x % 4 ? '#4a90c8' : '#f2c14a');
    pic.set(x, 53, x % 4 ? '#f2c14a' : '#d8392b');
  }
  pic.rect(12, 56, 72, 1, '#6e6a60');
  for (const x of [4, 91]) {
    pic.rect(x, 46, 1, 8, '#6a4a30');
    pic.ellipse(x, 44, 4, 1.4, '#3f7a3c');
    pic.ellipse(x + 2, 46, 3, 1, '#4f8a44');
  }
  return pic;
}

/**
 * Nerdburgring: the Karussell's concrete bowl among the dark forest.
 * @returns the picture
 */
export function drawNordschlep() {
  const pic = newSky(['#a4b8b4', '#b8c8c0', '#ccd8d0'], [12, 22, 60]);
  const woods = [[0, 26], [14, 20], [30, 22], [48, 16], [66, 21], [82, 17], [96, 22]];
  ground(pic, woods, '#2c4a38');
  pic.rect(0, 26, 96, 34, '#2c4a38');
  for (let x = 0; x < 100; x += 5) fir(pic, x, 33 + (x * 3) % 7, 16 + (x * 7) % 5,
    { lit: '#2f5440', dark: '#1e3a2c' });
  for (let x = 2; x < 100; x += 7) fir(pic, x, 42 + (x * 5) % 6, 18 + (x * 3) % 6);
  // the Karussell: the road turns into a banked concrete bowl and comes out the other side
  pic.ellipse(48, 44, 34, 14, RIM);
  pic.ellipse(48, 44, 33, 13, '#b4b0a4');
  pic.ellipse(48, 44, 26, 9.5, '#8e8a80');
  pic.ellipse(48, 44, 19, 6, '#2c4a38');
  for (let x = 18; x <= 78; x += 5) {
    const reach = (x - 48) / 34;
    pic.line(48 + reach * 19, 44 + Math.sqrt(Math.max(0, 1 - reach * reach * 0.3)) * 6,
      48 + reach * 33, 44 + Math.sqrt(Math.max(0, 1 - reach * reach)) * 13, '#706c62');
  }
  ribbon(pic, [[0, 57], [20, 55], [34, 53], [44, 51]], 4);
  for (let x = 0; x < 100; x += 8) fir(pic, x, 62, 12 + (x * 5) % 6, FIR);
  return pic;
}

/**
 * Brands Snatch: Paddock Hill, the road dropping off the crest into the bend, a crowd on the bank.
 * @returns the picture
 */
export function drawBrands() {
  const pic = newSky(['#78b0e4', '#98c6ee', '#b8dcf4'], [14, 24, 60]);
  cloud(pic, 58, 6, 18);
  cloud(pic, 8, 11, 12);
  const hill = [[0, 22], [20, 20], [40, 30], [60, 44], [80, 54], [96, 58]];
  ground(pic, [[0, 24], [30, 22], [60, 28], [96, 34]], '#78985a', '#a2c07e');
  ground(pic, hill, GRASS[1], '#a2c07e');
  // the road: narrow at the crest, wide as it falls to the corner
  const road = [[0, 22, 3], [14, 23, 4], [28, 30, 6], [42, 40, 9], [56, 50, 13], [70, 56, 18],
    [84, 58, 22], [96, 58, 26]];
  rimmedBand(pic, road, TAR);
  for (let i = 0; i < 7; i++) {
    const x = 62 + i * 5, y = 62 - Math.round(i * 0.6);
    pic.rect(x, Math.min(59, y - 3), 3, 1, i % 2 ? KERB_WHITE : KERB_RED);
  }
  // spectators on the bank above the corner
  const colours = ['#d8392b', '#f2c14a', '#4a90c8', '#f0ecdc', '#e8762a'];
  for (let i = 0; i < 26; i++) {
    const x = 6 + i * 3 + (i % 2), y = 33 + ((i * 7) % 9) + Math.round(x * 0.1);
    pic.set(x, y, colours[i % colours.length]);
  }
  // the tyre wall at the foot of the drop
  for (let x = 0; x < 52; x += 3) pic.rect(x, 56, 3, 3, x % 6 ? '#2a2c34' : '#383a46');
  roundTree(pic, 6, 31, 5, { lit: '#6b9a4c', mid: '#4f7a3c', dark: '#3d6030' });
  return pic;
}

/**
 * Sillystone: the Wing, a swept roof over the pit straight on the flat airfield.
 * @returns the picture
 */
export function drawSillystone() {
  const pic = newSky(['#7ab4e4', '#9ccaee', '#bcdcf2'], [14, 26, 36]);
  cloud(pic, 6, 8, 18);
  cloud(pic, 64, 5, 14);
  cloud(pic, 44, 17, 9);
  pic.rect(0, 36, 96, 24, '#86a666');
  pic.rect(0, 40, 96, 6, '#78985a');
  // the Wing: a long upswept roof, a glass front under it
  pic.outlined((layer) => {
    layer.poly([[4, 36], [34, 30], [64, 24], [92, 14], [94, 19], [66, 31], [36, 38], [4, 40]],
      '#e8ecf0');
  }, RIM);
  pic.poly([[4, 40], [36, 38], [66, 31], [94, 19], [94, 22], [66, 36], [36, 43], [4, 44]],
    '#4a7cae');
  pic.poly([[4, 36], [34, 30], [64, 24], [92, 14], [90, 17], [64, 27], [34, 34], [4, 39]],
    '#c4ccd6');
  for (let x = 10; x < 92; x += 8) pic.line(x, 40 + (x < 40 ? 0 : -Math.round((x - 40) * 0.2)),
    x, 44, '#2a4a70');
  pic.rect(0, 44, 96, 16, '#3a3d4a');
  pic.rect(0, 44, 96, 1, '#5a5d6a');
  pic.rect(0, 45, 96, 1, RIM);
  for (let x = 0; x < 96; x += 3) pic.rect(x, 46, 2, 1, x % 6 ? KERB_RED : KERB_WHITE);
  for (let x = 4; x < 96; x += 12) pic.rect(x, 52, 7, 1, '#eceae0');
  pic.rect(0, 59, 96, 1, '#5a5d6a');
  return pic;
}

export const PICTURES = {
  monza: drawMonza, spa: drawSpa, moanaco: drawMoanaco, lemans: drawLeMans,
  suzuka: drawSuzuka, bathurst: drawBathurst, dieatona: drawDieatona,
  nordschlep: drawNordschlep, 'brands-snatch': drawBrands, sillystone: drawSillystone,
};
