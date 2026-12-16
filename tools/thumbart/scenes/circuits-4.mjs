// tools/thumbart/scenes/circuits-4.mjs - circuit pictures, batch 4 (worker DY), the stadium and
// rallycross venues: Stade de Prance, The Bird's Mess, Crossover Cross, L.A. Lively, Nitrous Nook,
// Holy Jeez. Each is the memorable thing of the real place.
import { RIM, KERB_RED, KERB_WHITE, newSky, cloud, ground, ridgeAt, ribbon, stars, fir,
  GRASS } from '../scenekit.mjs';

const SEATS = ['#d8392b', '#f2c14a', '#4a90c8', '#f0ecdc'];

/**
 * Stade de Prance: the elliptical roof floating over the bowl, lit at dusk.
 * @returns the picture
 */
export function drawStadePrance() {
  const pic = newSky(['#2a3a78', '#4a5a98', '#8a82b0', '#e0a8a0', '#f4c890'], [10, 20, 28, 35, 40]);
  stars(pic, [[8, 4], [26, 8], [74, 4], [90, 10]], '#d8d8ec');
  pic.rect(0, 40, 96, 20, '#2e3450');
  // the bowl, seats in four colours, the pitch's light
  pic.outlined((layer) => layer.ellipse(48, 44, 44, 12, '#6a7298'), RIM);
  pic.ellipse(48, 44, 44, 12, '#6a7298');
  for (let x = 6; x < 91; x += 2) {
    pic.set(x, 41 + Math.round(Math.abs(x - 48) * 0.07), SEATS[(x / 2) % SEATS.length | 0]);
    pic.set(x + 1, 46 - Math.round(Math.abs(x - 48) * 0.06), SEATS[(x / 2 + 2) % SEATS.length | 0]);
  }
  pic.ellipse(48, 44, 30, 6.5, '#f0e8a8');
  pic.ellipse(48, 44, 26, 5, '#8aba5c');
  // the roof: a great ring floating on thin masts, a pale disc with the oval hole
  pic.outlined((layer) => layer.ellipse(48, 28, 46, 11, '#d8dae8'), RIM);
  pic.ellipse(48, 28, 46, 11, '#d8dae8');
  pic.ellipse(48, 28, 40, 8, '#aab0cc');
  pic.ellipse(48, 28, 30, 5, '#2a3a78');
  pic.ellipse(48, 27, 30, 4.4, '#4a5a98');
  pic.ellipse(48, 26.5, 24, 3, '#8a82b0');
  for (const x of [8, 22, 74, 88]) pic.line(x, 33, x, 42, '#8a8ea8');
  ribbon(pic, [[0, 56], [30, 54], [60, 54], [96, 56]], 4);
  return pic;
}

/**
 * The Bird's Mess: the steel nest, a tangle of bars round a glowing red bowl.
 * @returns the picture
 */
export function drawBirdsmess() {
  const pic = newSky(['#4a5a88', '#6a76a0', '#a08aa8', '#e0a888'], [14, 26, 36, 60]);
  stars(pic, [[6, 4], [90, 6], [30, 10]], '#d8d8ec');
  pic.rect(0, 46, 96, 14, '#3a3a50');
  pic.outlined((layer) => layer.ellipse(48, 32, 44, 22, '#c4472a'), RIM);
  pic.ellipse(48, 32, 44, 22, '#c4472a');
  pic.ellipse(48, 32, 40, 19, '#e8683a');
  pic.ellipse(48, 32, 34, 14, '#f8b060');
  // the nest: long steel bars crossing at angles, all round the shell
  const cover = (x, y) => {
    const nx = (x - 48) / 44, ny = (y - 32) / 22;
    return nx * nx + ny * ny <= 1;
  };
  for (let i = -8; i <= 8; i++) {
    const x0 = 48 + i * 6;
    for (const slant of [-1, 1]) {
      for (let t = 0; t < 40; t++) {
        const x = Math.round(x0 + slant * t * 0.8), y = 12 + t;
        if (cover(x, y) && !(Math.abs(x - 48) < 30 && y > 28 && y < 40)) pic.set(x, y, '#34303c');
      }
    }
  }
  pic.ellipse(48, 32, 24, 7, '#f8b060');
  pic.ellipse(48, 32, 20, 5, '#8aba5c');
  return pic;
}

/**
 * Crossover Cross: two floodlit lanes swapping over on a bridge.
 * @returns the picture
 */
export function drawCrossoverCross() {
  const pic = newSky(['#1c2250', '#2e3a78', '#4a5a9c'], [14, 28, 34]);
  stars(pic, [[8, 4], [30, 9], [66, 5], [86, 10]], '#d8d8ec');
  pic.rect(0, 34, 96, 26, '#3a4a58');
  // floodlight masts
  for (const x of [8, 88]) {
    pic.rect(x, 8, 2, 28, RIM);
    pic.rect(x - 3, 5, 8, 4, RIM);
    pic.rect(x - 2, 6, 6, 2, '#fff6c8');
    const lean = x < 48 ? 1 : -1;
    pic.poly([[x - 1, 9], [x + 3, 9], [x + 3 + lean * 8, 26], [x - 1 + lean * 8, 26]], '#34447a');
  }
  // the lane underneath, blue, and the bridge over it carrying the red lane across
  pic.path([[0, 50], [30, 46], [66, 46], [96, 50]], RIM, 9);
  pic.path([[0, 50], [30, 46], [66, 46], [96, 50]], '#3a6ab8', 7);
  pic.path([[0, 50], [30, 46], [66, 46], [96, 50]], '#c8dcf4', 1);
  pic.poly([[36, 34], [60, 34], [72, 60], [26, 60]], RIM);
  pic.poly([[38, 34], [58, 34], [69, 60], [29, 60]], '#b83a3a');
  pic.line(48, 35, 48, 60, '#f4d8d0');
  pic.line(37, 34, 28, 60, KERB_WHITE);
  pic.line(59, 34, 70, 60, KERB_WHITE);
  pic.rect(34, 44, 30, 3, RIM);
  pic.rect(35, 40, 28, 1, '#8a2a2a');
  // the blue lane running on under the bridge deck
  pic.rect(32, 52, 34, 3, '#3a6ab8');
  return pic;
}

/**
 * L.A. Lively: palms against the sunset over the arena and the hills.
 * @returns the picture
 */
export function drawLaLively() {
  const pic = newSky(['#4a5aa8', '#a46aa0', '#e8806a', '#f8b058', '#fcd878'], [8, 16, 24, 30, 36]);
  pic.ellipse(60, 33, 9, 9, '#fff0b0');
  ground(pic, [[0, 34], [18, 26], [40, 30], [62, 26], [96, 30]], '#7a5a88', '#9a7aa8');
  // the arena and a few towers on the skyline
  pic.outlined((layer) => {
    layer.ellipse(48, 34, 22, 6, '#6a5a80');
    layer.rect(8, 24, 6, 14, '#5a4a70');
    layer.rect(16, 20, 5, 18, '#6a5a80');
    layer.rect(76, 22, 6, 16, '#5a4a70');
    layer.rect(84, 26, 6, 12, '#6a5a80');
  }, RIM);
  for (const [x, y] of [[10, 27], [10, 31], [18, 24], [18, 29], [78, 26], [78, 30], [86, 30]]) {
    pic.rect(x, y, 2, 1, '#f8d878');
  }
  pic.rect(0, 38, 96, 22, '#3a3050');
  pic.rect(0, 38, 96, 1, '#8a7a98');
  ribbon(pic, [[0, 54], [30, 50], [70, 50], [96, 54]], 7, '#3a3d4a');
  for (let x = 6; x < 96; x += 12) pic.rect(x, 51, 6, 1, '#f0e8a8');
  // palms: a slim bent trunk and a crown of fronds
  for (const [x, foot, tall] of [[10, 52, 30], [24, 56, 24], [80, 52, 28], [90, 58, 32]]) {
    pic.line(x, foot, x + 2, foot - tall, RIM, 3);
    pic.line(x, foot, x + 2, foot - tall, '#6a4a34', 1);
    for (const angle of [-2.9, -2.3, -1.6, -0.9, -0.3, 0.3]) {
      pic.line(x + 2, foot - tall, x + 2 + Math.cos(angle) * 9,
        foot - tall + Math.sin(angle) * 5 + 3, '#173a28', 2);
    }
  }
  return pic;
}

/**
 * Nitrous Nook: the dirt gap jump over the lower road, floodlit, hills behind.
 * @returns the picture
 */
export function drawNitrousNook() {
  const pic = newSky(['#3a3a78', '#7a5a8c', '#d8784a', '#f4a860'], [10, 20, 30, 36]);
  stars(pic, [[8, 4], [34, 8], [70, 5], [86, 12]], '#d8d0e8');
  ground(pic, [[0, 36], [14, 26], [32, 30], [52, 22], [76, 28], [96, 32]], '#6a4a5a', '#8a6a76');
  pic.rect(0, 36, 96, 24, '#a8683a');
  pic.rect(0, 36, 96, 1, '#c8885a');
  for (let x = 4; x < 96; x += 11) pic.rect(x, 40 + (x % 5) * 4, 5, 1, '#8a5030');
  // floodlights
  for (const x of [10, 86]) {
    pic.rect(x, 12, 2, 26, RIM);
    pic.rect(x - 3, 9, 8, 4, RIM);
    pic.rect(x - 2, 10, 6, 2, '#fff6c8');
  }
  // the lower road passing under the gap, a gravel-dusted tarmac
  pic.rect(0, 50, 96, 8, RIM);
  pic.rect(0, 51, 96, 6, '#3a3d4a');
  for (let x = 4; x < 96; x += 14) pic.rect(x, 54, 6, 1, '#eceae0');
  // the table: a dirt ramp up, the gap, the landing, the lip painted
  pic.outlined((layer) => {
    layer.poly([[0, 50], [0, 44], [30, 36], [34, 36], [34, 50]], '#c8884a');
    layer.poly([[62, 50], [62, 36], [66, 36], [96, 44], [96, 50]], '#c8884a');
  }, RIM);
  pic.poly([[0, 46], [30, 38], [34, 38], [34, 40], [30, 40], [0, 48]], '#e8a868');
  pic.poly([[62, 38], [66, 38], [96, 46], [96, 48], [66, 40], [62, 40]], '#e8a868');
  pic.rect(30, 36, 4, 2, KERB_RED);
  pic.rect(30, 38, 4, 2, KERB_WHITE);
  pic.poly([[34, 50], [62, 50], [62, 44], [34, 44]], '#2a2430');
  return pic;
}

/**
 * Holy Jeez: a red Swedish cottage by the river in the pine forest, the gravel crest.
 * @returns the picture
 */
export function drawHolyJeez() {
  const pic = newSky(['#8ab8dc', '#a8cae4', '#c8dcec'], [12, 24, 30]);
  cloud(pic, 60, 6, 16);
  cloud(pic, 8, 10, 12);
  // the far pine ridge
  const ridge = [[0, 28], [20, 22], [44, 24], [70, 20], [96, 24]];
  ground(pic, ridge, '#2f5a3e');
  for (let x = 0; x < 100; x += 4) fir(pic, x, Math.round(ridgeAt(ridge, x)) + 8, 14,
    { lit: '#335c42', dark: '#234632' });
  // the river, still and blue
  pic.rect(0, 32, 96, 8, '#4a86b8');
  pic.rect(0, 32, 96, 1, '#8ac0e0');
  for (let x = 8; x < 96; x += 14) pic.rect(x, 36, 6, 1, '#6aa6d0');
  pic.rect(0, 40, 96, 20, GRASS[1]);
  // the falu-red cottage: white corners and window frames, a dark roof
  pic.outlined((layer) => {
    layer.rect(52, 36, 26, 12, '#b83a2a');
    layer.poly([[50, 36], [80, 36], [65, 27]], '#3a3a44');
  }, RIM);
  pic.rect(52, 36, 2, 12, '#f0ecdc');
  pic.rect(76, 36, 2, 12, '#f0ecdc');
  for (const x of [57, 69]) {
    pic.rect(x, 39, 4, 4, '#f0ecdc');
    pic.rect(x + 1, 40, 2, 2, '#4a5a78');
  }
  pic.rect(64, 42, 4, 6, '#f0ecdc');
  // the gravel road over the crest and on, the tarmac turn of the rallycross in front
  const road = [[0, 58], [24, 54], [40, 50], [46, 47]];
  ribbon(pic, road, 6, '#a89878');
  pic.path([[0, 58], [24, 54], [40, 50]].map(([x, y]) => [x, y - 3]), '#c8b890', 1);
  for (const [x, foot, tall] of [[8, 52, 26], [18, 46, 20], [88, 56, 28], [94, 50, 22]]) {
    fir(pic, x, foot, tall);
  }
  return pic;
}

export const PICTURES = {
  stadeprance: drawStadePrance, birdsmess: drawBirdsmess, crossovercross: drawCrossoverCross,
  xgayms: drawLaLively, nitrousnook: drawNitrousNook, holyjeez: drawHolyJeez,
};
