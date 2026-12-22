// brands/makers-c.mjs - CAR MAKERS, sheet C: the makes that had no emblem. One emblem function
// each (pic, cx, cy, radius), a comic twist on the name, never a copy of a real logo. The parts of
// a figure are in sticker cells (20 x 14, the middle at 10, 7) and grow with the radius.
import { rampOf, rimStops, CHROME } from '../style.mjs';
import { makerDesign, figure } from '../motifs.mjs';

const INK = '#0b0d12', WHITE = '#fbfcfe', GLASS = '#b9dcf2', TYRE = '#2a2d34', SILVER = '#d5dbe4';
const ramp = (base) => rimStops(rampOf(base));
const flip = (points) => points.map(([x, y]) => [20 - x, y]);
// a lens-shaped petal from a base point to a tip, widest in the middle
const petal = (from, tip, width, colour) => {
  const [bx, by] = from, [tx, ty] = tip, mx = (bx + tx) / 2, my = (by + ty) / 2;
  const length = Math.hypot(tx - bx, ty - by), nx = -(ty - by) / length, ny = (tx - bx) / length;
  return { colour, poly: [from, [mx + nx * width, my + ny * width], tip,
    [mx - nx * width, my - ny * width]] };
};

// TESLUR (Tesla): a red plug with a white lightning bolt on it - charged, but where is the socket
function teslur(pic, cx, cy, r) {
  const bolt = [[11.6, 4.8, 8.6, 7.4], [8.6, 7.4, 11.4, 7.4], [11.4, 7.4, 8.8, 10]];
  figure(pic, cx, cy, r, [
    { colour: '#4a505c', line: [10, 10, 10, 12.2, 1.6] },
    { colour: '#4a505c', line: [10, 12.2, 16.4, 12.4, 1.4] },
    { colour: SILVER, line: [7, 5, 7, 0.8, 1.9] },
    { colour: SILVER, line: [13, 5, 13, 0.8, 1.9] },
    { colour: '#d8262d', poly: [[4.6, 4.4], [15.4, 4.4], [16, 7.4], [15.4, 10.6], [4.6, 10.6],
      [4, 7.4]] },
    ...bolt.map(([x0, y0, x1, y1]) => ({ colour: WHITE, line: [x0, y0, x1, y1, 1.4] })),
  ]);
}

// JAGWAR (Jaguar): a cat in an army helmet - the leaper goes to war
function jagwar(pic, cx, cy, r) {
  const cream = '#f4efe0', green = '#2a6a3a', spot = '#3a3f4a';
  const ear = [[4.2, 6.6], [4, 2.6], [8, 5]];
  figure(pic, cx, cy, r, [
    { colour: cream, poly: ear }, { colour: cream, poly: flip(ear) },
    { colour: cream, oval: [10, 8.6, 5.8, 4.6] },
    { colour: green, oval: [10, 5.4, 4.8, 3.2] },
    { colour: '#1f4a2a', poly: [[3.6, 6.4], [16.4, 6.4], [15.6, 7.6], [4.4, 7.6]] },
    { colour: '#e8ecf2', poly: [[9, 2.4], [11, 2.4], [10.4, 4.2], [9.6, 4.2]] },
    { colour: '#f7c81e', oval: [7.4, 9, 0.9, 1.1] },
    { colour: '#f7c81e', oval: [12.6, 9, 0.9, 1.1] },
    { colour: INK, oval: [7.4, 9, 0.35, 0.8] }, { colour: INK, oval: [12.6, 9, 0.35, 0.8] },
    { colour: '#e8607a', poly: [[9, 10.4], [11, 10.4], [10, 11.4]] },
    { colour: spot, oval: [5.6, 11, 0.5, 0.5] }, { colour: spot, oval: [14.4, 11, 0.5, 0.5] },
    { colour: spot, line: [7.6, 12, 4, 12.6, 0.7] },
    { colour: spot, line: [12.4, 12, 16, 12.6, 0.7] },
  ]);
}

// LOTUSS (Lotus): a lotus flower on its pad - add lightness, subtract petals
function lotuss(pic, cx, cy, r) {
  const base = [10, 10.6], light = '#ffe97a', gold = '#f7c81e';
  figure(pic, cx, cy, r, [
    { colour: '#2f9a3a', oval: [10, 11.4, 8.6, 2] },
    petal(base, [2.4, 6.2], 1.6, gold), petal(base, [17.6, 6.2], 1.6, gold),
    petal(base, [5, 2.2], 1.8, gold), petal(base, [15, 2.2], 1.8, gold),
    petal(base, [10, 0.8], 2.2, light),
    { colour: '#e8a020', oval: [10, 9.6, 1.5, 1] },
  ]);
}

// BENTLEE (Bentley): a green disc with a big B and short silver wings - one of them bent
function bentlee(pic, cx, cy, r) {
  const silver = '#dfe4ec', dim = '#9aa4b4', green = '#17362a';
  const lefts = [[0.6, 3.2], [0.2, 5.8], [1, 8.4]], rights = [[19.4, 6.6], [19, 9.2], [17.6, 11.6]];
  figure(pic, cx, cy, r, [
    ...lefts.map((tip, i) => petal([6, 7.2], tip, 1.3, i % 2 ? dim : silver)),
    ...rights.map((tip, i) => petal([14, 7.2], tip, 1.3, i % 2 ? dim : silver)),
    { colour: silver, oval: [10, 7, 5.8, 6.2] },
    { colour: green, oval: [10, 7, 4.9, 5.3] },
    { colour: WHITE, line: [8, 3.8, 8, 10.2, 1.7] },
    { colour: WHITE, oval: [10.4, 5.6, 2.3, 1.8] }, { colour: WHITE, oval: [10.6, 8.6, 2.6, 2] },
    { colour: green, oval: [10.6, 5.6, 0.9, 0.6] }, { colour: green, oval: [10.9, 8.6, 1.1, 0.8] },
  ]);
}

// SARB (Saab): a silver jet from above, blue roundels - it was a jet before it was a car
function sarb(pic, cx, cy, r) {
  const blue = '#2a56c8';
  figure(pic, cx, cy, r, [
    { colour: SILVER, poly: [[6, 7], [11.8, 1], [13.6, 1], [12.4, 6.6]] },
    { colour: SILVER, poly: [[6, 7], [11.8, 13], [13.6, 13], [12.4, 7.4]] },
    { colour: SILVER, poly: [[3, 7], [1.2, 3], [3.2, 3], [5.6, 6.4]] },
    { colour: SILVER, poly: [[3, 7], [1.2, 11], [3.2, 11], [5.6, 7.6]] },
    { colour: SILVER, line: [1.6, 7, 17.4, 7, 2.6] },
    { colour: blue, poly: [[15, 5.8], [18.8, 7], [15, 8.2]] },
    { colour: '#7fd8ff', oval: [12.4, 7, 1.9, 0.9] },
    { colour: blue, oval: [10, 3.6, 0.8, 0.8] }, { colour: blue, oval: [10, 10.4, 0.8, 0.8] },
  ]);
}

// TRABUNT (Trabant): a little pale-blue car made of a cardboard box, flaps up, smoke behind
function trabunt(pic, cx, cy, r) {
  const card = '#d8a860';
  figure(pic, cx, cy, r, [
    { colour: WHITE, oval: [2.6, 6.4, 1.7, 1.5] }, { colour: WHITE, oval: [1.8, 4.4, 1.2, 1.1] },
    { colour: card, poly: [[4, 4], [5.6, 0.6], [9.6, 3.4], [9.6, 4.6]] },
    { colour: '#b88840', poly: [[16, 4], [14.4, 0.6], [10.4, 3.4], [10.4, 4.6]] },
    { colour: '#9fd0f0', poly: [[3.6, 4], [16.4, 4], [17.6, 10.6], [2.4, 10.6]] },
    { colour: GLASS, poly: [[5, 5], [15, 5], [15.4, 7.6], [4.6, 7.6]] },
    { colour: card, poly: [[9, 4], [11, 4], [11, 7.6], [9, 7.6]] },
    { colour: '#f7e04a', oval: [5.2, 9.2, 1, 1] }, { colour: '#f7e04a', oval: [14.8, 9.2, 1, 1] },
    { colour: TYRE, poly: [[3, 10], [6, 10], [6, 12.6], [3, 12.6]] },
    { colour: TYRE, poly: [[14, 10], [17, 10], [17, 12.6], [14, 12.6]] },
  ]);
}

// SMURT (Smart): a tiny car in a graduation cap - tiny car, big brain
function smurt(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#f7c81e', line: [16.4, 4, 16.4, 7, 0.8] },
    { colour: '#f7c81e', oval: [16.4, 7.4, 0.9, 0.9] },
    { colour: SILVER, poly: [[1, 10.4], [1.4, 8], [4, 7.2], [16, 7.2], [18.8, 8.4], [19, 10.4]] },
    { colour: '#f7d41e', poly: [[4.6, 7.2], [6, 4], [13, 4], [14.8, 7.2]] },
    { colour: GLASS, poly: [[6.2, 6.6], [7, 4.8], [9.6, 4.8], [9.6, 6.6]] },
    { colour: GLASS, poly: [[10.4, 6.6], [10.4, 4.8], [12.4, 4.8], [13.4, 6.6]] },
    { colour: INK, poly: [[10, 0.6], [16.6, 2.6], [10, 4.4], [3.4, 2.6]] },
    { colour: '#3a3f4a', poly: [[7, 3.4], [13, 3.4], [13, 4.6], [7, 4.6]] },
    { colour: TYRE, oval: [5, 10.6, 2.2, 2.2] }, { colour: TYRE, oval: [15, 10.6, 2.2, 2.2] },
    { colour: '#aab0ba', oval: [5, 10.6, 0.9, 0.9] },
    { colour: '#aab0ba', oval: [15, 10.6, 0.9, 0.9] },
  ]);
}

// SCANYAH (Scania): a blue truck cab, front on, a barcode for a grille and a red scanner beam
function scanyah(pic, cx, cy, r) {
  const bars = [4.6, 6, 6.8, 8.4, 9.2, 10.6, 12, 12.8, 14.4];
  figure(pic, cx, cy, r, [
    { colour: '#2a56c8', poly: [[3.4, 1.4], [16.6, 1.4], [17.4, 11.4], [2.6, 11.4]] },
    { colour: GLASS, poly: [[4.8, 2.4], [15.2, 2.4], [15.6, 5.6], [4.4, 5.6]] },
    { colour: '#f7c81e', poly: [[4.4, 6.6], [15.6, 6.6], [15.6, 10.4], [4.4, 10.4]] },
    ...bars.map((x, i) => ({ colour: INK, line: [x, 6.8, x, 10.2, i % 3 === 0 ? 1.1 : 0.7] })),
    { colour: TYRE, poly: [[1.6, 9.6], [3.6, 9.6], [3.6, 13], [1.6, 13]] },
    { colour: TYRE, poly: [[16.4, 9.6], [18.4, 9.6], [18.4, 13], [16.4, 13]] },
    { colour: '#ff3a2a', line: [0.8, 8.2, 19.2, 8.2, 0.9] },
  ]);
}

// KAMASS (Kamaz): a camel in a blue blanket - the Dakar truck, and it has the hump
function kamass(pic, cx, cy, r) {
  const sand = '#f2cf8a', shade = '#c8a060';
  figure(pic, cx, cy, r, [
    { colour: shade, line: [5, 8, 5, 12.8, 1.3] },
    { colour: shade, line: [13.4, 8, 13.4, 12.8, 1.3] },
    { colour: sand, line: [6.6, 8, 6.6, 12.8, 1.3] },
    { colour: sand, line: [11.8, 8, 11.8, 12.8, 1.3] },
    { colour: sand, line: [3.8, 6.6, 2.4, 10, 1] },
    { colour: sand, oval: [9, 7.2, 5.6, 2.4] },
    { colour: sand, oval: [6.8, 4.4, 1.8, 2] }, { colour: sand, oval: [11.2, 4.4, 1.8, 2] },
    { colour: '#2a56c8', poly: [[5.2, 5], [12.8, 5], [13, 8.6], [5, 8.6]] },
    { colour: sand, poly: [[13.2, 6.6], [14.4, 2.2], [16.2, 2.2], [15.4, 7.2]] },
    { colour: sand, oval: [16.8, 3, 2, 1.3] },
    { colour: INK, oval: [16.6, 2.5, 0.4, 0.4] },
  ]);
}

// FENT (Fendt): a green tractor with a big red-hubbed back wheel and a dented bonnet
function fent(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: WHITE, oval: [3.4, 1.4, 1, 0.8] }, { colour: WHITE, oval: [4.6, 0.8, 0.8, 0.6] },
    { colour: '#8a919d', line: [3.6, 6.4, 3.6, 2, 1] },
    { colour: '#2f9a3a', poly: [[1.6, 6.2], [9.4, 6.2], [9.4, 10.2], [1.6, 9.2]] },
    { colour: '#1f6a3a', poly: [[4.8, 6.2], [6.4, 7.4], [5.6, 6.2]] },
    { colour: '#2f9a3a', poly: [[9, 2.6], [15.8, 2.6], [16, 9], [9, 9]] },
    { colour: GLASS, poly: [[10, 3.6], [14.8, 3.6], [14.8, 7], [10, 7]] },
    { colour: TYRE, oval: [4.4, 10.8, 2.2, 2.2] },
    { colour: TYRE, oval: [14, 9.4, 4, 4] },
    { colour: '#e84a3a', oval: [14, 9.4, 1.8, 1.8] },
  ]);
}

// MASSIE (Massey): a red tractor with a loader bucket full of mud - messy, but it works
function massie(pic, cx, cy, r) {
  const red = '#d8262d', mud = '#8a5a2a';
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [9, 6.6, 16.8, 8.4, 1.3] },
    { colour: mud, poly: [[16, 7.6], [19.4, 7], [19, 11.4], [16.4, 11.4]] },
    { colour: red, poly: [[8.6, 5.2], [15, 5.8], [15, 9.4], [8.6, 9.4]] },
    { colour: red, poly: [[1.6, 2.2], [9.2, 2.2], [9.6, 8.6], [1.6, 8.6]] },
    { colour: GLASS, poly: [[2.8, 3.2], [8, 3.2], [8.2, 6.6], [2.8, 6.6]] },
    { colour: TYRE, oval: [5.4, 9.2, 4, 4] }, { colour: '#b8bec8', oval: [5.4, 9.2, 1.6, 1.6] },
    { colour: TYRE, oval: [12.6, 11, 2.2, 2.2] }, { colour: mud, oval: [3.6, 12.6, 1.2, 0.8] },
    { colour: mud, oval: [7.6, 4.4, 0.8, 0.8] },
  ]);
}

// ACE (AEC): a red double-decker with a cream band and an ace of hearts up on the roof
function ace(pic, cx, cy, r) {
  const windows = [3.4, 6.2, 9, 11.8, 14.6];
  figure(pic, cx, cy, r, [
    { colour: WHITE, poly: [[7.6, 0.4], [12.4, 0.4], [12.4, 4], [7.6, 4]] },
    { colour: '#d8262d', poly: [[9.2, 1.4], [10, 2.2], [10.8, 1.4], [10.8, 2.8], [10, 3.6],
      [9.2, 2.8]] },
    { colour: '#d8262d', poly: [[1, 4], [19, 4], [19, 11], [1, 11]] },
    { colour: '#f4efe0', line: [1, 7.4, 19, 7.4, 1] },
    ...windows.map((x) => ({ colour: GLASS, poly: [[x, 4.8], [x + 1.8, 4.8], [x + 1.8, 6.6],
      [x, 6.6]] })),
    ...windows.map((x) => ({ colour: GLASS, poly: [[x, 8.2], [x + 1.8, 8.2], [x + 1.8, 9.8],
      [x, 9.8]] })),
    { colour: TYRE, oval: [4.4, 11.2, 1.8, 1.8] }, { colour: TYRE, oval: [15.6, 11.2, 1.8, 1.8] },
  ]);
}

// ALPHA ROMERO (Alfa Romeo): a green snake with a red rose in its mouth - mind the bite
function alpharomero(pic, cx, cy, r) {
  const green = '#2f9a3a', belly = '#8fe08a';
  figure(pic, cx, cy, r, [
    { colour: green, line: [1.6, 11.8, 5.6, 12.4, 2.2] },
    { colour: green, line: [5.6, 12.4, 10.8, 10.4, 2.2] },
    { colour: green, line: [10.8, 10.4, 8, 7.4, 2.2] },
    { colour: green, line: [8, 7.4, 12, 5.4, 2.2] },
    { colour: green, line: [12, 5.4, 14.6, 3.6, 2.2] },
    { colour: belly, line: [6.2, 11.4, 10, 9.9, 0.8] },
    { colour: green, oval: [15.2, 3, 2.2, 1.7] },
    { colour: '#d8262d', oval: [18, 2.4, 1.5, 1.5] },
    { colour: '#9a1820', oval: [18, 2.4, 0.6, 0.6] },
    { colour: '#2a7a3a', line: [16.8, 3.6, 18.6, 5.4, 0.9] },
    { colour: '#f7c81e', oval: [15, 2.6, 0.5, 0.5] },
  ]);
}

// OLSBUGS (Oldsmobile): a red ladybird with a rocket flame - blast off, little bug
function olsbugs(pic, cx, cy, r) {
  const legs = [[6.4, 11.6], [9, 12.4], [11.6, 11.6]];
  figure(pic, cx, cy, r, [
    { colour: '#f7a020', poly: [[3.6, 4.4], [0.4, 7.4], [3.6, 10.4]] },
    { colour: '#fff0a0', poly: [[3.6, 5.8], [1.8, 7.4], [3.6, 9]] },
    ...legs.map(([x, y]) => ({ colour: INK, line: [x, 9, x + 0.4, y, 1] })),
    ...legs.map(([x, y]) => ({ colour: INK, line: [x, 6, x + 0.4, 14 - y, 1] })),
    { colour: INK, line: [14.6, 4.8, 16.6, 2.6, 0.8] },
    { colour: INK, line: [14.6, 9.2, 16.6, 11.4, 0.8] },
    { colour: '#d8262d', oval: [9, 7.4, 5.8, 4.6] },
    { colour: INK, oval: [15, 7.4, 2.6, 2.6] },
    { colour: INK, line: [9, 3, 9, 11.8, 0.8] },
    { colour: INK, oval: [7, 5.4, 0.9, 0.9] }, { colour: INK, oval: [11.2, 5.4, 0.9, 0.9] },
    { colour: INK, oval: [6.4, 9, 0.9, 0.9] }, { colour: INK, oval: [11.8, 9.4, 0.9, 0.9] },
    { colour: WHITE, oval: [15.4, 6.4, 0.6, 0.6] }, { colour: WHITE, oval: [15.4, 8.4, 0.6, 0.6] },
  ]);
}

// LARDER (Lada): a block of lard with a little blue sail stuck in it - a boat made of butter
function larder(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#2a56c8', poly: [[10.8, 0.8], [10.8, 5.6], [16.2, 5.6]] },
    { colour: '#d8262d', poly: [[10, 0.6], [10, 2.2], [8.4, 1.4]] },
    { colour: '#8a919d', line: [10.2, 0.8, 10.2, 7, 0.9] },
    { colour: '#f7f2dc', poly: [[2.4, 6], [4.8, 4], [17.6, 4], [15.2, 6]] },
    { colour: '#d9d2b0', poly: [[15.2, 6], [17.6, 4], [17.6, 10], [15.2, 12]] },
    { colour: WHITE, poly: [[2.4, 6], [15.2, 6], [15.2, 12], [2.4, 12]] },
    { colour: '#c8d8ee', line: [4, 9, 13.6, 9, 0.7] },
    { colour: '#2a56c8', poly: [[3, 7], [4.6, 7], [4.6, 8], [3, 8]] },
  ]);
}

// ALEXANDAR (Alexander): a blue bus from the front with a radar dish on top - alexa, radar
function alexandar(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [10, 2.4, 10, 4, 1] },
    { colour: SILVER, oval: [10, 2, 3.8, 1.3] },
    { colour: '#d8262d', oval: [10, 1.6, 0.7, 0.7] },
    { colour: '#2a56c8', poly: [[3.4, 3.8], [16.6, 3.8], [17.2, 11], [2.8, 11]] },
    { colour: INK, poly: [[5.4, 4.4], [14.6, 4.4], [14.6, 5.4], [5.4, 5.4]] },
    { colour: GLASS, poly: [[4.8, 5.8], [15.2, 5.8], [15.4, 8.8], [4.6, 8.8]] },
    { colour: '#f7e04a', oval: [5.4, 9.8, 1, 0.9] },
    { colour: '#f7e04a', oval: [14.6, 9.8, 1, 0.9] },
    { colour: WHITE, poly: [[8, 9.6], [12, 9.6], [12, 10.6], [8, 10.6]] },
    { colour: TYRE, poly: [[2, 10], [4, 10], [4, 12.8], [2, 12.8]] },
    { colour: TYRE, poly: [[16, 10], [18, 10], [18, 12.8], [16, 12.8]] },
  ]);
}

// STADYUM (stadium): a round stadium in red, white and blue seats, with two floodlights
function stadyum(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [3, 6, 3, 1.6, 0.9] },
    { colour: '#8a919d', line: [17, 6, 17, 1.6, 0.9] },
    { colour: '#fff2a0', poly: [[1.2, 0.4], [4.8, 0.4], [4.8, 2], [1.2, 2]] },
    { colour: '#fff2a0', poly: [[15.2, 0.4], [18.8, 0.4], [18.8, 2], [15.2, 2]] },
    { colour: '#d8262d', oval: [10, 8.4, 8.8, 5] },
    { colour: WHITE, oval: [10, 8.4, 7.2, 3.9] },
    { colour: '#2a56c8', oval: [10, 8.4, 5.6, 2.9] },
    { colour: '#3aa04a', oval: [10, 8.4, 4, 1.9] },
    { colour: WHITE, line: [10, 6.9, 10, 9.9, 0.5] },
  ]);
}

// GRAVEDIGGA (Grave Digger): a skull with neon eyes and a shovel behind it
function gravedigga(pic, cx, cy, r) {
  const neon = '#39ff3a', bone = '#f4efe0';
  figure(pic, cx, cy, r, [
    { colour: '#8a5a2a', line: [1.6, 12.8, 15.6, 1.8, 1.1] },
    { colour: '#6a7280', poly: [[14.6, 0.6], [18.8, 2.2], [17.4, 4.6], [13.4, 2.4]] },
    { colour: bone, oval: [9.6, 6.2, 5, 4.6] },
    { colour: bone, poly: [[6.8, 8.8], [12.8, 8.8], [12.4, 12.6], [7.2, 12.6]] },
    { colour: neon, oval: [7.6, 6.4, 1.5, 1.8] }, { colour: neon, oval: [11.8, 6.4, 1.5, 1.8] },
    { colour: INK, poly: [[9.6, 8.2], [10.6, 9.8], [8.6, 9.8]] },
    { colour: INK, line: [8.4, 11, 8.4, 12.4, 0.5] },
    { colour: INK, line: [9.7, 11, 9.7, 12.4, 0.5] },
    { colour: INK, line: [11, 11, 11, 12.4, 0.5] },
  ]);
}

// BIGFUT (Bigfoot): a blue monster truck on four-foot tyres - big feet
function bigfut(pic, cx, cy, r) {
  const wheels = [[4.8, 9.6], [15.2, 9.6]];
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [5, 6.6, 5, 9.6, 1] },
    { colour: '#8a919d', line: [15, 6.6, 15, 9.6, 1] },
    { colour: '#2a56c8', poly: [[2.6, 6.6], [3, 4.8], [7, 4.4], [8.2, 1.4], [13, 1.4], [14.2, 4.4],
      [17.2, 4.8], [17.6, 6.8]] },
    { colour: GLASS, poly: [[8.8, 2.4], [12.6, 2.4], [13.4, 4.2], [8, 4.2]] },
    { colour: '#e8353b', line: [3.2, 5.8, 17, 5.8, 0.8] },
    ...wheels.map(([x, y]) => ({ colour: TYRE, oval: [x, y, 3.6, 3.6] })),
    ...wheels.map(([x, y]) => ({ colour: '#e8353b', oval: [x, y, 1.5, 1.5] })),
    ...wheels.map(([x, y]) => ({ colour: '#fbfcfe', oval: [x, y, 0.5, 0.5] })),
  ]);
}

// EL TORRO (bull): a black bull with a tyre for a nose ring
function eltorro(pic, cx, cy, r) {
  const horn = '#f4efe0', ear = [[4.4, 6], [1.4, 5.4], [3, 8]];
  figure(pic, cx, cy, r, [
    { colour: horn, line: [6.8, 4.6, 3.8, 3.8, 1.5] },
    { colour: horn, line: [3.8, 3.8, 2.2, 0.8, 1.2] },
    { colour: horn, line: [13.2, 4.6, 16.2, 3.8, 1.5] },
    { colour: horn, line: [16.2, 3.8, 17.8, 0.8, 1.2] },
    { colour: '#3a3f4a', poly: ear }, { colour: '#3a3f4a', poly: flip(ear) },
    { colour: '#2a2d34', poly: [[5.6, 4.4], [14.4, 4.4], [13.4, 9], [11.8, 12.4], [8.2, 12.4],
      [6.6, 9]] },
    { colour: '#8a5a4a', oval: [10, 10.6, 2.8, 1.8] },
    { colour: INK, oval: [8.8, 10.4, 0.4, 0.5] }, { colour: INK, oval: [11.2, 10.4, 0.4, 0.5] },
    { colour: '#e8262d', oval: [10, 12.4, 1.7, 1.5] },
    { colour: '#8a5a4a', oval: [10, 12.2, 0.8, 0.6] },
    { colour: WHITE, oval: [7.6, 6.8, 1, 0.8] }, { colour: WHITE, oval: [12.4, 6.8, 1, 0.8] },
    { colour: '#e8262d', oval: [7.8, 6.8, 0.5, 0.6] },
    { colour: '#e8262d', oval: [12.2, 6.8, 0.5, 0.6] },
  ]);
}

// JON DEAR (John Deere): a yellow stag with big pale antlers - nothing runs like a dear
function jondear(pic, cx, cy, r) {
  const fur = '#f7c81e', horn = '#f4efe0';
  const left = [[7.4, 5, 4.6, 3, 1.3], [4.6, 3, 3.6, 0.6, 1], [4.6, 3, 1.4, 3, 1],
    [6.2, 4.2, 5.4, 1.2, 1]];
  figure(pic, cx, cy, r, [
    ...left.map(([x0, y0, x1, y1, thick]) => ({ colour: horn, line: [x0, y0, x1, y1, thick] })),
    ...left.map(([x0, y0, x1, y1, thick]) =>
      ({ colour: horn, line: [20 - x0, y0, 20 - x1, y1, thick] })),
    { colour: fur, oval: [5.4, 6.8, 2, 1.1] }, { colour: fur, oval: [14.6, 6.8, 2, 1.1] },
    { colour: fur, poly: [[6.2, 5], [13.8, 5], [11.8, 12.6], [8.2, 12.6]] },
    { colour: '#8a5a2a', oval: [10, 11.6, 1.6, 1.2] },
    { colour: INK, oval: [8, 7.8, 0.6, 0.7] }, { colour: INK, oval: [12, 7.8, 0.6, 0.7] },
    { colour: '#2a7a2a', oval: [10, 11.4, 0.7, 0.5] },
  ]);
}

// BAK (BAC): one silver armchair with a steering wheel - one seat, no back-seat drivers
function bak(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [4, 11, 4, 13.2, 1.3] },
    { colour: '#8a919d', line: [16, 11, 16, 13.2, 1.3] },
    { colour: SILVER, poly: [[5, 1.2], [15, 1.2], [15.4, 8], [4.6, 8]] },
    { colour: '#d8262d', poly: [[2.4, 5], [5.2, 5], [5.2, 11.4], [2.4, 11.4]] },
    { colour: '#d8262d', poly: [[14.8, 5], [17.6, 5], [17.6, 11.4], [14.8, 11.4]] },
    { colour: '#d8262d', poly: [[4.6, 8], [15.4, 8], [15.4, 11.4], [4.6, 11.4]] },
    { colour: TYRE, oval: [10, 4.6, 2.6, 2.6] },
    { colour: SILVER, oval: [10, 4.6, 1.4, 1.4] },
    { colour: TYRE, line: [10, 4.6, 10, 7.2, 0.9] },
  ]);
}

// REBELION (Rebellion): a black racing helmet with a bright red mohawk
function rebelion(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#d8262d', poly: [[5.2, 5], [5.6, 0.8], [7.6, 3.6]] },
    { colour: '#d8262d', poly: [[7, 3.6], [8.6, 0.4], [10.6, 3.2]] },
    { colour: '#d8262d', poly: [[9.6, 3.2], [11.6, 0.4], [13, 3.6]] },
    { colour: '#d8262d', poly: [[12.4, 3.6], [14.4, 0.8], [14.8, 5]] },
    { colour: '#2a2d34', oval: [10, 8.2, 5.6, 5] },
    { colour: '#d8262d', poly: [[4.6, 6.2], [15.4, 6.2], [15.6, 7], [4.4, 7]] },
    { colour: '#7fd8ff', poly: [[5.6, 8], [14.4, 8], [14, 11], [6, 11]] },
    { colour: WHITE, poly: [[6.4, 8.6], [8.6, 8.6], [7.6, 9.4]] },
    { colour: INK, line: [10, 8, 10, 11, 0.5] },
  ]);
}

// SKOOL (school): a yellow school bus with a red stop sign swung out on its side
function skool(pic, cx, cy, r) {
  const windows = [4.2, 6.6, 9, 11.4];
  figure(pic, cx, cy, r, [
    { colour: '#d8262d', poly: [[0.6, 1.6], [2.2, 0.6], [3.8, 0.6], [5.4, 1.6], [5.4, 3.2],
      [3.8, 4.2], [2.2, 4.2], [0.6, 3.2]] },
    { colour: '#f7c81e', poly: [[1.4, 4.4], [15, 4.4], [15.4, 6.4], [19, 7], [19, 11.4],
      [1.4, 11.4]] },
    { colour: INK, line: [1.6, 8.4, 18.8, 8.4, 0.9] },
    ...windows.map((x) => ({ colour: GLASS, poly: [[x, 5], [x + 1.8, 5], [x + 1.8, 7.2],
      [x, 7.2]] })),
    { colour: GLASS, poly: [[14, 5.6], [15, 5.6], [15.4, 7.2], [14, 7.2]] },
    { colour: TYRE, oval: [5, 11.4, 1.9, 1.9] }, { colour: TYRE, oval: [15, 11.4, 1.9, 1.9] },
  ]);
}

// TORO ROSSA (Toro Rosso): a small red bull with big blue wings - the little brother
function torrorossa(pic, cx, cy, r) {
  const red = '#e8262d';
  figure(pic, cx, cy, r, [
    { colour: '#2a56c8', poly: [[10, 6.4], [3, 0.4], [4, 3.8], [0.8, 3], [4.2, 6.6], [1.8, 6.8]] },
    { colour: '#7fb8e8', poly: [[9.4, 6.2], [5.4, 2], [5.8, 5.4]] },
    { colour: red, line: [4.6, 8.6, 4.4, 12.8, 1.8] },
    { colour: red, line: [7.2, 8.6, 7.2, 12.8, 1.8] },
    { colour: red, line: [11.2, 8.6, 11.4, 12.8, 1.8] },
    { colour: red, line: [13.4, 8.6, 14, 12.8, 1.8] },
    { colour: red, oval: [9, 7.2, 5.6, 2.8] },
    { colour: red, poly: [[12.8, 4.6], [17, 5], [18.8, 7.4], [17.4, 9.8], [13.6, 9.2]] },
    { colour: '#f4efe0', line: [14.4, 4.8, 13.6, 1.6, 1.5] },
    { colour: '#f4efe0', line: [17, 5.2, 18.8, 2.4, 1.5] },
    { colour: INK, oval: [15.8, 6.6, 0.5, 0.5] },
  ]);
}

// WILLUMS (Williams): a last will and testament - a scroll with a red seal and a blue ribbon
function willums(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#2a56c8', poly: [[11.4, 10], [10.4, 13.2], [11.8, 12.4], [12.6, 13.4], [13, 10]] },
    { colour: '#f4efe0', poly: [[4.2, 2.6], [15.8, 2.6], [15.8, 11.2], [4.2, 11.2]] },
    { colour: '#d8b878', oval: [4.2, 6.9, 1.5, 4.5] },
    { colour: '#d8b878', oval: [15.8, 6.9, 1.5, 4.5] },
    { colour: '#2a56c8', line: [6.2, 4.6, 13.8, 4.6, 0.9] },
    { colour: '#2a56c8', line: [6.2, 6.6, 13.8, 6.6, 0.9] },
    { colour: '#2a56c8', line: [6.2, 8.6, 10.2, 8.6, 0.9] },
    { colour: '#d8262d', oval: [12.4, 9.2, 1.8, 1.8] },
    { colour: '#a01820', oval: [12.4, 9.2, 0.8, 0.8] },
  ]);
}

// FORCE INDYA (Force India): two crossed light swords, one orange, one green - the force is with ya
function forceindya(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [2.4, 12.8, 5, 10.2, 1.8] },
    { colour: '#8a919d', line: [17.6, 12.8, 15, 10.2, 1.8] },
    { colour: '#2f9a3a', line: [15, 10.2, 3.4, 1.4, 2.4] },
    { colour: '#9fe8b0', line: [15, 10.2, 3.6, 1.6, 1] },
    { colour: '#f47b20', line: [5, 10.2, 16.6, 1.4, 2.4] },
    { colour: '#ffe0a0', line: [5, 10.2, 16.4, 1.6, 1] },
    { colour: WHITE, poly: [[10, 3.6], [11, 5.8], [13, 6.2], [11, 6.8], [10, 8.8], [9, 6.8],
      [7, 6.2],
      [9, 5.8]] },
  ]);
}

// DALARA (Dallara): a blue single-seater from above, with its wings - every racer's chassis
function dalara(pic, cx, cy, r) {
  figure(pic, cx, cy, r, [
    { colour: WHITE, poly: [[0.8, 2], [3.2, 2], [3.2, 12], [0.8, 12]] },
    { colour: '#2a56c8', poly: [[0.8, 4], [2, 4], [2, 10], [0.8, 10]] },
    { colour: TYRE, poly: [[3.6, 1.2], [8, 1.2], [8, 4.4], [3.6, 4.4]] },
    { colour: TYRE, poly: [[3.6, 9.6], [8, 9.6], [8, 12.8], [3.6, 12.8]] },
    { colour: TYRE, poly: [[12.6, 1.8], [16.4, 1.8], [16.4, 4.6], [12.6, 4.6]] },
    { colour: TYRE, poly: [[12.6, 9.4], [16.4, 9.4], [16.4, 12.2], [12.6, 12.2]] },
    { colour: '#2a56c8', poly: [[3, 6], [10, 5.2], [16.6, 6.2], [19, 6.8], [19, 7.2], [16.6, 7.8],
      [10, 8.8], [3, 8]] },
    { colour: WHITE, line: [10, 7, 17.6, 7, 0.9] },
    { colour: WHITE, oval: [8.2, 7, 1.7, 1.5] }, { colour: '#d8262d', oval: [8.2, 7, 0.8, 0.8] },
    { colour: WHITE, poly: [[17.6, 3], [19.2, 3], [19.2, 11], [17.6, 11]] },
  ]);
}

// NAFFCAR (NASCAR): a yellow stock car with a big number and a chequered flag - left turns only
function naffcar(pic, cx, cy, r) {
  const squares = [[14.4, 0.6, WHITE], [16.4, 0.6, INK], [18.4, 0.6, WHITE], [14.4, 2.2, INK],
    [16.4, 2.2, WHITE], [18.4, 2.2, INK]];
  figure(pic, cx, cy, r, [
    { colour: '#8a919d', line: [14, 6, 14, 0.4, 0.8] },
    ...squares.map(([x, y, colour]) => ({ colour, poly: [[x, y], [x + 2, y], [x + 2, y + 1.6],
      [x, y + 1.6]] })),
    { colour: '#f7c81e', poly: [[0.6, 10.2], [1, 6.8], [5, 5.8], [7, 3.4], [13, 3.4], [15, 5.8],
      [19.2, 6.8], [19.4, 10.2]] },
    { colour: INK, poly: [[0.4, 4.2], [3.4, 4.2], [3.4, 5.2], [0.4, 5.2]] },
    { colour: GLASS, poly: [[7.8, 4.2], [12.4, 4.2], [13.4, 5.8], [7, 5.8]] },
    { colour: WHITE, oval: [10, 8, 1.7, 1.5] }, { colour: INK, oval: [10, 8, 0.8, 1] },
    { colour: TYRE, oval: [4.8, 10.4, 2.4, 2.4] }, { colour: TYRE, oval: [15.2, 10.4, 2.4, 2.4] },
    { colour: '#aab0ba', oval: [4.8, 10.4, 1, 1] }, { colour: '#aab0ba', oval: [15.2, 10.4, 1, 1] },
  ]);
}

const SPEC = [
  ['teslur', teslur, '#1d2028', 'TESLUR', '#d8262d', 'RANGE ANXIETY INCLUDED.'],
  ['jagwar', jagwar, '#1d5a34', 'JAGWAR', '#f4efe0', 'GRACE, PACE AND TANKS.'],
  ['lotuss', lotuss, '#1f6a3a', 'LOTUSS', '#f7d41e', 'ADD LIGHTNESS. SUBTRACT PETALS.'],
  ['bentlee', bentlee, '#14301f', 'BENTLEE', '#c8d0dc', 'SLIGHTLY BENT. VERY POSH.'],
  ['sarb', sarb, '#1d3f9a', 'SARB', '#c8d0dc', 'IT WAS A JET FIRST.'],
  ['trabunt', trabunt, '#9fd0f0', 'TRABUNT', '#fbfcfe', 'MOSTLY CARDBOARD.'],
  ['smurt', smurt, '#7a828f', 'SMURT', '#f7d41e', 'HALF A CAR. TWICE AS SMURT.'],
  ['scanyah', scanyah, '#1d3f9a', 'SCANYAH', '#f7c81e', 'SCANS YA. HAULS YA.'],
  ['kamass', kamass, '#2a56c8', 'KAMASS', '#f47b20', 'DUNES? WE HAVE THE HUMP.'],
  ['fent', fent, '#1f6a3a', 'FENT', '#ff5a4a', 'A FIELD DAY, EVERY DAY.'],
  ['massie', massie, '#c8202c', 'MASSIE', '#dfe4ec', 'MESSY, BUT IT WORKS.'],
  ['ace', ace, '#c8202c', 'ACE', '#f4efe0', 'TOP DECK. TOP TRUMPS.'],
  ['alpharomero', alpharomero, '#c8202c', 'ALPHA ROMERO', '#a8f0b0', 'MIND THE BITE.'],
  ['olsbugs', olsbugs, '#1d2028', 'OLSBUGS', '#d8262d', 'BLAST OFF, LITTLE BUG.'],
  ['larder', larder, '#e8e4f0', 'LARDER', '#2a56c8', 'SPREADS EASILY.'],
  ['alexandar', alexandar, '#1d3f9a', 'ALEXANDAR', '#fbfcfe', 'DING DING. HOLD ON.'],
  ['stadyum', stadyum, '#c8202c', 'STADYUM', '#fbfcfe', 'SEATS EVERYONE. BUCKLE UP.'],
  ['gravedigga', gravedigga, '#15171c', 'GRAVEDIGGA', '#39ff3a', 'SIX FEET UNDER. FULL THROTTLE.'],
  ['bigfut', bigfut, '#2a56c8', 'BIGFUT', '#ff4a4a', 'SIGHTINGS CONFIRMED.'],
  ['eltorro', eltorro, '#15171c', 'EL TORRO', '#e8262d', 'RED CAPE. NO BRAKES.'],
  ['jondear', jondear, '#2a7a2a', 'JON DEAR', '#f7d41e', 'NOTHING RUNS LIKE A DEAR.'],
  ['bak', bak, '#7a828f', 'BAK', '#d8262d', 'ONE SEAT. NO BACK-SEAT DRIVERS.'],
  ['rebelion', rebelion, '#15171c', 'REBELION', '#d8262d', 'BREAKS RULES. NOT BRAKES.'],
  ['skool', skool, '#f7c81e', 'SKOOL', '#1d2028', 'NO RUNNING IN THE CORRIDORS.'],
  ['torrorossa', torrorossa, '#1d3f9a', 'TORO ROSSA', '#ff4a3a', 'SMALLER WINGS. SAME BULL.'],
  ['willums', willums, '#2a56c8', 'WILLUMS', '#fbfcfe', 'LEFT TO THE TEAM.'],
  ['forceindya', forceindya, '#1f6a3a', 'FORCE INDYA', '#ff9a30', 'MAY THE FORCE BE WITH YA.'],
  ['dalara', dalara, '#1b3a7a', 'DALARA', '#fbfcfe', 'EVERYONE\'S CHASSIS.'],
  ['naffcar', naffcar, '#f7c81e', 'NAFFCAR', '#1d2028', 'TURN LEFT. REPEAT.'],
];

// a light plate gets a chrome rim and dark small print; a dark one a rim in the name's colour
const LIGHT_PLATES = ['#e8e4f0', '#9fd0f0'];
const isLight = (base) => LIGHT_PLATES.includes(base);

/** The sheet C designs by id. */
export const MAKERS_C = Object.fromEntries(SPEC.map(([id, emblem, base, name, tone, slogan]) => [id,
  makerDesign({ emblem, base,
    rim: isLight(base) ? CHROME : ramp(tone === '#fbfcfe' ? '#c8d0dc' : tone),
    name, nameRamp: rampOf(tone, 0.5), slogan,
    sloganRamp: rampOf(isLight(base) || base === '#f7c81e' ? '#2a2d34' : '#e8ecf2', 0.4) })]));
