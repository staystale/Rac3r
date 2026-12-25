// tools/thumbart/scenes3.mjs - hill climbs, the drift tracks and the Test Centre: Spikes Peak,
// Shelsley, Prescot, Gurston, Hairwood, Lotion Park, Les Danglers, Slidden Hill, Ebisoo, Mayhem,
// Test Centre. 96 x 60 px, flat colour, few elements.
import {
  newPicture, skyBands, cloud, hill, mountain, pine, roundTree, ribbon, crowd, bale, cone,
  RIM,
} from './kit.mjs';

/**
 * Spikes Peak: the summit rising out of a sea of cloud, the road in hairpins up its face.
 * @returns the picture
 */
export function drawSpikesPeak() {
  const pic = newPicture();
  skyBands(pic, ['#1f4a9a', '#3a6cc0', '#6a98d8', '#a4c4e8'], [10, 20, 32, 40]);
  mountain(pic, 62, 6, 40, 46, { lit: '#b08a6e', shade: '#7a5a46', cap: '#f4f4f8' });
  mountain(pic, 14, 24, 24, 46, { lit: '#a88268', shade: '#6e5240', cap: null });
  // the road: hairpins up the near flank to the summit house
  const zig = [[84, 42], [44, 38], [78, 31], [52, 25], [70, 18], [60, 11]];
  ribbon(pic, zig, { road: '#3c404c', edge: null, rim: '#e0d8c8' }, (y) => (y > 30 ? 3 : 2));
  pic.outlined((layer) => layer.rect(57, 6, 6, 4, '#f0e8dc'), RIM);
  pic.rect(57, 6, 6, 1, '#c0402c');
  // the sea of cloud in front of everything
  pic.poly([[0, 44], [14, 40], [30, 43], [48, 39], [66, 43], [84, 40], [96, 43], [96, 60],
    [0, 60]], '#f4f8fc');
  pic.poly([[0, 52], [20, 49], [44, 53], [70, 50], [96, 53], [96, 60], [0, 60]], '#d4e2f0');
  pic.poly([[0, 57], [40, 55], [96, 58], [96, 60], [0, 60]], '#b4c8e0');
  return pic;
}

/**
 * Shelsley: an old stone-walled hill in autumn woods, a narrow tarmac road climbing to a bend.
 * @returns the picture
 */
export function drawShelsley() {
  const pic = newPicture();
  skyBands(pic, ['#9aa8b4', '#b6c2ca', '#d0d8dc'], [9, 18, 26]);
  cloud(pic, 12, 7, 20, '#dde2e6', '#b8c2ca');
  const gold = { crown: '#c8842c', lit: '#e8a848', shade: '#98581c', trunk: '#4a3626' };
  const rust = { crown: '#a8502a', lit: '#c8704a', shade: '#78361c', trunk: '#4a3626' };
  const green = { crown: '#4a7a3a', lit: '#6a9a4c', shade: '#345a2a', trunk: '#4a3626' };
  hill(pic, [[0, 30], [24, 26], [54, 28], [96, 24]], '#5a7a3a', '#7a9a52', 60);
  for (const [x, y, look] of [[8, 32, gold], [20, 30, rust], [34, 29, green], [78, 28, gold],
    [88, 30, rust]]) {
    roundTree(pic, x, y, 5, look);
  }
  hill(pic, [[0, 38], [40, 35], [96, 38]], '#4a6a30', null, 60);
  const road = [[60, 34], [48, 40], [62, 47], [44, 54], [52, 62]];
  const thickAt = (y) => 4 + Math.floor((y - 34) / 4);
  ribbon(pic, road, { road: '#50545e', edge: null, rim: '#d8d2c4' }, thickAt);
  // the old stone wall along the left, and bales on the bend
  pic.outlined((layer) => layer.rect(0, 44, 34, 7, '#9a9080'), RIM);
  for (let x = 2; x < 34; x += 5) pic.rect(x, 48, 3, 1, '#b8ae9c');
  pic.rect(0, 44, 34, 1, '#bcb2a0');
  bale(pic, 68, 44);
  bale(pic, 73, 46);
  bale(pic, 78, 48);
  roundTree(pic, 10, 60, 8, gold);
  roundTree(pic, 88, 60, 8, rust);
  return pic;
}

/**
 * Prescot: a green lawn slope, the Pardon hairpin ringed with bales, a white marquee and crowd.
 * @returns the picture
 */
export function drawPrescot() {
  const pic = newPicture();
  skyBands(pic, ['#68a8e0', '#8cc0ea', '#b8d8f0'], [9, 18, 26]);
  cloud(pic, 60, 6, 18);
  cloud(pic, 8, 10, 12);
  hill(pic, [[0, 28], [30, 24], [60, 26], [96, 23]], '#3a6e3c', '#52884e', 60);
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  for (const x of [6, 16, 26, 74, 84, 92]) roundTree(pic, x, 30, 5, oak);
  hill(pic, [[0, 36], [40, 33], [96, 36]], '#5a9a48', '#78b860', 60);
  // the marquee
  pic.outlined((layer) => {
    layer.rect(60, 30, 22, 6, '#f4f4f0');
    layer.poly([[58, 30], [71, 24], [84, 30]], '#f4f4f0');
  }, RIM);
  pic.poly([[71, 24], [84, 30], [71, 30]], '#cfd6dc');
  pic.rect(66, 32, 4, 4, '#4a5060');
  // the hairpin, bales on its outside, crowd on the inside
  const road = [[18, 44], [66, 44], [74, 49], [60, 54], [22, 54], [14, 58], [30, 62]];
  ribbon(pic, road, { road: '#4a4e5a', edge: null, rim: '#c8c8c0' }, () => 4);
  for (let i = 0; i < 4; i++) bale(pic, 76 + i, 42 + i * 5 - (i > 1 ? 1 : 0));
  crowd(pic, 30, 51, 12, 2);
  return pic;
}

/**
 * Slidden Hill: a grass amphitheatre, a tight hairpin in its floor, crowds on the banks.
 * @returns the picture
 */
export function drawSliddenHill() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [9, 18, 26]);
  cloud(pic, 14, 8, 16);
  cloud(pic, 66, 5, 14);
  pic.poly([[0, 22], [24, 28], [72, 28], [96, 20], [96, 60], [0, 60]], '#5e9a48');
  hill(pic, [[0, 22], [24, 28], [72, 28], [96, 20]], '#5e9a48', '#86b866', 60);
  pic.poly([[0, 34], [20, 38], [76, 38], [96, 32], [96, 60], [0, 60]], '#4e8a3c');
  pic.poly([[0, 46], [20, 48], [76, 48], [96, 44], [96, 60], [0, 60]], '#3e7a32');
  // spectators along the upper banks
  crowd(pic, 6, 31, 10, 2);
  crowd(pic, 60, 30, 14, 2);
  crowd(pic, 12, 42, 14, 2);
  crowd(pic, 62, 42, 14, 2);
  // the loop: a hairpin round a cone-marked bend, half tarmac half gravel
  const loop = [[10, 53], [56, 54], [76, 52], [78, 46], [66, 43], [30, 44]];
  ribbon(pic, loop, { road: '#4a4e5a', edge: null, rim: '#c8a878' }, () => 4);
  pic.path([[66, 43], [30, 44]], '#b89a6a', 3);
  for (const [x, y] of [[74, 49], [70, 47]]) cone(pic, x, y);
  return pic;
}

/**
 * Ebisoo: a Japanese mountain drift park, tyre-black drift lines on a hairpin.
 * @returns the picture
 */
export function drawEbisoo() {
  const pic = newPicture();
  skyBands(pic, ['#5a98d8', '#82b4e4', '#b4d4ee'], [9, 18, 28]);
  cloud(pic, 60, 7, 18);
  mountain(pic, 34, 8, 40, 34, { lit: '#7a96a8', shade: '#506a80', cap: '#f4f8fc' });
  mountain(pic, 78, 18, 26, 34, { lit: '#6a8a76', shade: '#46664f', cap: null });
  hill(pic, [[0, 34], [40, 31], [96, 33]], '#3f6a50', '#5a8a68', 60);
  const cedar = { body: '#1c4034', dark: '#122c24', lit: '#346a54', tip: null };
  for (const [x, y, size] of [[6, 38, 2], [16, 36, 1], [88, 38, 2], [78, 36, 1], [92, 50, 2]]) {
    pine(pic, x, y, size, cedar);
  }
  hill(pic, [[0, 42], [96, 42]], '#4a7a58', null, 60);
  // the hairpin: tarmac, a white kerb line on the outside, red and white kerbs
  const road = [[8, 46], [60, 46], [82, 49], [60, 55], [20, 56]];
  ribbon(pic, road, { road: '#3c404c', edge: null, rim: '#e8e8e0' }, () => 6);
  for (let i = 0; i < 6; i++) pic.rect(76 + i, 44 + i, 2, 2, i % 2 ? '#e8e8e0' : '#d8392b');
  // tyre-black drift lines swinging round the hairpin, and a tyre wall on its outside
  pic.path([[14, 50], [44, 50], [66, 51], [74, 53]], '#23252d', 1);
  pic.path([[16, 52], [46, 53], [62, 54]], '#23252d', 1);
  for (const x of [84, 88, 92]) {
    pic.outlined((layer) => layer.rect(x, 52, 3, 3, '#2a2c34'), RIM);
    pic.rect(x + 1, 53, 1, 1, '#5a5e6a');
  }
  return pic;
}

/**
 * Mayhem Sportsland: a floodlit drift course at dusk, the long concrete wall the cars slide along,
 * scraped with tyre marks, and smoke still hanging over the bend.
 * @returns the picture
 */
export function drawMayhem() {
  const pic = newPicture();
  skyBands(pic, ['#2a2450', '#5a3468', '#a8486a', '#ee8656'], [8, 16, 23, 30]);
  hill(pic, [[0, 27], [22, 23], [46, 28], [70, 22], [96, 26]], '#3a2c50', '#54406a', 60);
  // the grandstand: a roof, the crowd under it
  pic.outlined((layer) => layer.rect(8, 22, 34, 3, '#d8d4c8'), RIM);
  pic.rect(10, 25, 30, 9, '#2a2434');
  crowd(pic, 12, 30, 13, 2);
  crowd(pic, 11, 34, 14, 2);
  // two floodlight masts, lit
  for (const mast of [52, 86]) {
    pic.rect(mast, 12, 1, 24, '#17121d');
    pic.outlined((layer) => layer.rect(mast - 3, 9, 7, 3, '#fff4c0'), RIM);
  }
  hill(pic, [[0, 35], [96, 35]], '#4e6a46', '#6a8858', 60);
  // the bend sweeping from the left round to the front right
  const road = [[4, 42], [44, 42], [68, 44], [80, 49], [78, 57]];
  ribbon(pic, road, { road: '#383c48', edge: null, rim: '#e8e8e0' }, (y) => (y > 46 ? 10 : 8));
  // the wall on its outside: pale concrete, a dark top gap, tyre scrapes
  const wall = [[0, 36], [46, 36], [72, 38], [88, 44], [91, 58]];
  pic.path(wall, RIM, 5);
  pic.path(wall, '#c8c4b8', 3);
  for (const [x, y, wide] of [[30, 36, 9], [48, 37, 8], [63, 38, 7]]) {
    pic.rect(x, y, wide, 1, '#4a4650');
  }
  // drift lines, and the smoke they left
  pic.path([[10, 41], [44, 41], [66, 43], [76, 48]], '#1e2028', 1);
  pic.path([[8, 44], [44, 44], [63, 46], [72, 50]], '#1e2028', 1);
  for (const [x, y, size] of [[58, 40, 4], [63, 38, 5], [69, 41, 4], [74, 45, 3]]) {
    pic.ellipse(x, y, size, size, '#b8b0c4');
    pic.ellipse(x - 1, y - 1, size - 1, size - 1, '#dcd6e2');
  }
  for (const [x, y] of [[40, 53], [48, 54], [56, 56]]) cone(pic, x, y);
  return pic;
}

/**
 * The Test Centre: a learner site on a grey morning, cones, bay lines, a zebra crossing and beacon.
 * @returns the picture
 */
export function drawTestCentre() {
  const pic = newPicture();
  skyBands(pic, ['#a8b6c4', '#bcc8d2', '#d0d8de'], [9, 18, 28]);
  cloud(pic, 10, 8, 20, '#dde2e6', '#b8c2ca');
  cloud(pic, 64, 12, 16, '#dde2e6', '#b8c2ca');
  hill(pic, [[0, 30], [50, 28], [96, 30]], '#6a8a58', null, 60);
  pic.rect(0, 30, 96, 30, '#5a5e6a');
  // the test centre building: flat roof, door, windows
  pic.outlined((layer) => layer.rect(14, 18, 36, 12, '#e8dcc4'), RIM);
  pic.rect(14, 18, 36, 2, '#8a7a64');
  pic.rect(30, 23, 6, 7, '#3a4258');
  for (const x of [17, 24, 40, 44]) pic.rect(x, 23, 3, 3, '#7a9ab8');
  // bay lines
  for (let i = 0; i < 8; i++) pic.rect(6 + i * 7, 34, 1, 8, '#d8d8d0');
  pic.rect(6, 34, 50, 1, '#d8d8d0');
  // a zebra crossing across the road
  for (let i = 0; i < 6; i++) pic.rect(60 + i * 5, 44, 3, 12, '#e8e8e0');
  // the cone slalom
  for (const [x, y] of [[10, 52], [22, 56], [34, 52], [46, 56]]) cone(pic, x, y);
  // belisha beacon
  pic.outlined((layer) => {
    layer.rect(82, 30, 2, 14, '#e8e8e0');
    layer.ellipse(83, 28, 3, 3, '#f2a01a');
  }, RIM);
  for (const y of [33, 37, 41]) pic.rect(82, y, 2, 2, '#17121d');
  return pic;
}

/**
 * Gurston Frown: open pale chalk downland, a lone beech, the road dropping then climbing round a
 * hairpin ringed with bales.
 * @returns the picture
 */
export function drawGurston() {
  const pic = newPicture();
  skyBands(pic, ['#78b4e4', '#9cccee', '#c8e2f2'], [9, 18, 26]);
  cloud(pic, 14, 7, 18);
  cloud(pic, 62, 11, 12);
  hill(pic, [[0, 26], [26, 21], [58, 25], [96, 19]], '#7aa860', '#9cc47a', 60);
  hill(pic, [[0, 34], [40, 30], [96, 33]], '#6a9a50', '#8cb868', 60);
  const beech = { crown: '#4a7a3a', lit: '#6a9a4c', shade: '#345a2a', trunk: '#4a3626' };
  roundTree(pic, 84, 31, 6, beech);
  const road = [[8, 44], [30, 47], [64, 44], [76, 48], [62, 53], [30, 53], [20, 57], [40, 60]];
  ribbon(pic, road, { road: '#4a4e5a', edge: null, rim: '#d8d4c0' }, () => 4);
  for (let i = 0; i < 4; i++) bale(pic, 78 + i, 44 + i * 4);
  crowd(pic, 40, 50, 12, 2);
  return pic;
}

/**
 * Hairwood Hill: a long wooded-edged parkland hillside, a grey quarry face, the road twisting up
 * it in a row of bends.
 * @returns the picture
 */
export function drawHairwood() {
  const pic = newPicture();
  skyBands(pic, ['#9aa8b4', '#b6c2ca', '#d0d8dc'], [9, 18, 26]);
  cloud(pic, 10, 8, 20, '#dde2e6', '#b8c2ca');
  hill(pic, [[0, 24], [34, 20], [70, 24], [96, 21]], '#4a7a3a', '#6a9a4c', 60);
  // the quarry face
  pic.poly([[62, 22], [88, 20], [92, 30], [66, 31]], '#9a9488');
  pic.poly([[66, 22], [88, 21], [90, 25], [68, 26]], '#b6b0a2');
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  for (const x of [6, 18, 30, 44]) roundTree(pic, x, 31, 5, oak);
  hill(pic, [[0, 36], [40, 33], [96, 36]], '#5a9a48', '#78b860', 60);
  const road = [[10, 58], [60, 56], [78, 51], [56, 47], [28, 45], [18, 41], [40, 38], [70, 36]];
  ribbon(pic, road, { road: '#4a4e5a', edge: null, rim: '#c8c8c0' }, (y) => (y > 46 ? 4 : 3));
  for (let i = 0; i < 3; i++) bale(pic, 80, 49 + i * 3);
  crowd(pic, 36, 52, 12, 2);
  return pic;
}

/**
 * Lotion Park: green parkland under great oaks, a hall behind, the road looping down and round a
 * hairpin.
 * @returns the picture
 */
export function drawLoton() {
  const pic = newPicture();
  skyBands(pic, ['#68a8e0', '#8cc0ea', '#b8d8f0'], [9, 18, 26]);
  cloud(pic, 58, 7, 18);
  hill(pic, [[0, 27], [32, 24], [64, 27], [96, 24]], '#3a6e3c', '#52884e', 60);
  // the hall
  pic.outlined((layer) => {
    layer.rect(12, 21, 26, 8, '#c4a888');
    layer.poly([[10, 21], [25, 15], [40, 21]], '#7a5a4a');
  }, RIM);
  pic.rect(22, 24, 4, 5, '#4a3626');
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  for (const x of [50, 62, 78, 90]) roundTree(pic, x, 31, 7, oak);
  hill(pic, [[0, 37], [48, 34], [96, 37]], '#5a9a48', '#78b860', 60);
  const road = [[6, 42], [40, 46], [74, 44], [84, 49], [70, 54], [34, 53], [12, 58], [44, 60]];
  ribbon(pic, road, { road: '#4a4e5a', edge: null, rim: '#c8c8c0' }, () => 4);
  for (let i = 0; i < 4; i++) bale(pic, 86 + (i > 1 ? 1 : 0), 45 + i * 3);
  crowd(pic, 36, 49, 12, 2);
  return pic;
}

/**
 * Les Danglers: a Jura mountain road - dark spruce woods either side, a long sweeping climb up a
 * green slope to a col, hairpins ringed with bales.
 * @returns the picture
 */
export function drawRangiers() {
  const pic = newPicture();
  skyBands(pic, ['#7aa8d8', '#9cc4e8', '#c4dcf0'], [9, 18, 26]);
  cloud(pic, 64, 6, 18);
  hill(pic, [[0, 30], [30, 22], [66, 18], [96, 24]], '#3a5e3a', '#4e7a48', 60);
  const spruce = { body: '#1c4034', dark: '#122c24', lit: '#346a54', tip: null };
  for (const x of [4, 12, 20, 30, 40, 54, 66, 76, 86, 92]) {
    pine(pic, x, 37 - (x % 4), 1 + (x % 3 ? 1 : 0), spruce);
  }
  hill(pic, [[0, 38], [40, 34], [96, 36]], '#5a9a48', '#78b860', 60);
  const road = [[8, 58], [40, 54], [74, 50], [60, 46], [30, 44], [42, 40], [70, 37], [88, 32]];
  ribbon(pic, road, { road: '#4a4e5a', edge: null, rim: '#c8c8c0' }, (y) => (y > 44 ? 4 : 3));
  for (let i = 0; i < 3; i++) bale(pic, 77, 46 + i * 3);
  crowd(pic, 34, 50, 12, 2);
  return pic;
}
