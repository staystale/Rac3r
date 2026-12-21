// tools/sponsorart/designs.mjs - the sponsor brands' DESIGNS: each one drawn twice from the same
// colours and motifs, small (the sticker, 18 x 10) and large (the board, 312 x 42). Comical twists
// on the real brands' looks, no real logo, shape or name: the parody names of NOTES.
import { Pix } from '../thumbart/pixels.mjs';
import { FACES, textWidth, writeText, writeShadowed } from './font.mjs';

export const STICKER_SIZE = { width: 18, height: 10 };
export const BOARD_SIZE = { width: 312, height: 42 };

// every colour of the artwork, by brand
const INK = {
  castrait: { rim: '#04301a', field: '#0d7a3d', deep: '#095a2d', red: '#d6252b',
    white: '#f4f4ee', dark: '#10161a', amber: '#f5b82e',
    amberDark: '#7a4a0a' },
  moanster: { rim: '#7ad11f', field: '#0e110d', deep: '#1b2418', neon: '#9cf02b',
    white: '#f2f6ea', dim: '#4f8f14' },
  spum: { rim: '#2c3037', field: '#aab0ba', deep: '#8a919c', yellow: '#eab308',
    ink: '#23272e', white: '#f4f6f8', tyre: '#1c1e23' },
  ron: { rim: '#a8141c', field: '#ffd21f', deep: '#e6b800', red: '#d6252b', white: '#fffdf0',
    skin: '#f0b890', hair: '#4a2c14', green: '#2e9e4a', ink: '#2a1a14' },
};

/**
 * Lays a small picture given as rows of letters (one colour a letter, '.' nothing).
 * @param pic the Pix
 * @param rows the picture
 * @param left px
 * @param top px
 * @param key letter -> colour
 */
function lay(pic, rows, left, top, key) {
  rows.forEach((row, rowAt) => [...row].forEach((cell, cellAt) => {
    if (key[cell]) pic.set(left + cellAt, top + rowAt, key[cell]);
  }));
}

// ---- CASTRAIT (oil): green and red, a drop that winces as the scissors close in ----

/**
 * The wincing oil drop, amber with a shine, as the sticker (5 x 7 px): two eyes and a mouth.
 * @param pic the Pix
 * @param left px
 * @param top px
 */
function stickerDrop(pic, left, top) {
  const ink = INK.castrait;
  lay(pic, ['..a..', '.aaa.', '.aaa.', 'aaaaa', 'aaaaa', 'aaaaa', '.aaa.'], left, top,
    { a: ink.amber });
  pic.set(left + 1, top + 3, ink.white);
  pic.set(left + 1, top + 4, ink.dark);
  pic.set(left + 3, top + 4, ink.dark);
  pic.set(left + 2, top + 5, ink.dark);
}

/**
 * The wincing oil drop as the board has it (28 x 36 px): a rim, a shine, eyes squeezed shut
 * as > <, a wobbly mouth and a drop of sweat.
 * @param pic the Pix
 * @param left px
 * @param top px
 */
function boardDrop(pic, left, top) {
  const ink = INK.castrait, centre = left + 14;
  pic.outlined((layer) => {
    layer.poly([[centre, top], [left + 24, top + 20], [left + 4, top + 20]], ink.amber);
    layer.ellipse(centre, top + 24, 13, 11, ink.amber);
  }, ink.amberDark);
  pic.rect(left + 6, top + 20, 3, 6, '#ffe48a');
  pic.path([[left + 7, top + 17], [left + 11, top + 20], [left + 7, top + 23]], ink.dark, 2);
  pic.path([[left + 21, top + 17], [left + 17, top + 20], [left + 21, top + 23]], ink.dark, 2);
  pic.path([[left + 9, top + 29], [left + 12, top + 27], [left + 15, top + 29],
    [left + 18, top + 27]], ink.dark, 2);
  pic.rect(left + 28, top + 12, 3, 5, '#7fd8ff');
}

/**
 * Scissors on the board, tips open to the left, a dark pivot where the blades cross, two hollow
 * red rings at the right.
 * @param pic the Pix
 * @param left px of the tips
 * @param top px of the top ring
 */
function boardScissors(pic, left, top) {
  const ink = INK.castrait, pivotX = left + 22, pivotY = top + 14;
  pic.outlined((layer) => {
    layer.line(left, pivotY - 6, pivotX + 14, pivotY + 8, ink.white, 3);
    layer.line(left, pivotY + 6, pivotX + 14, pivotY - 8, ink.white, 3);
  }, ink.dark);
  for (const ringY of [pivotY - 11, pivotY + 11]) {
    pic.ellipse(pivotX + 17, ringY, 6, 5, ink.red);
    pic.ellipse(pivotX + 17, ringY, 3, 2, ink.field);
  }
  pic.rect(pivotX - 1, pivotY - 1, 3, 3, ink.dark);
}

/**
 * Scissors on the sticker (7 x 6 px): crossed blades, a hollow red ring at each end.
 * @param pic the Pix
 * @param left px
 * @param top px
 */
function stickerScissors(pic, left, top) {
  const ink = INK.castrait;
  pic.line(left, top, left + 4, top + 5, ink.white);
  pic.line(left, top + 5, left + 4, top, ink.white);
  for (const ringTop of [top - 1, top + 3]) {
    pic.rect(left + 4, ringTop, 3, 3, ink.red);
    pic.set(left + 5, ringTop + 1, ink.field);
  }
}

/** @returns the CASTRAIT sticker */
function castraitSticker() {
  const ink = INK.castrait, pic = new Pix(18, 10);
  pic.rect(0, 0, 18, 10, ink.rim);
  pic.rect(1, 1, 16, 8, ink.field);
  pic.rect(1, 8, 16, 1, ink.red);
  stickerDrop(pic, 2, 1);
  stickerScissors(pic, 10, 3);
  return pic;
}

/** @returns the CASTRAIT board */
function castraitBoard() {
  const ink = INK.castrait, pic = new Pix(312, 42);
  pic.rect(0, 0, 312, 42, ink.rim);
  pic.rect(2, 2, 308, 38, ink.field);
  pic.rect(2, 2, 308, 3, ink.deep);
  pic.rect(2, 35, 308, 5, ink.red);
  pic.rect(2, 35, 308, 1, ink.white);
  boardDrop(pic, 10, 3);
  writeShadowed(pic, FACES.big, 'CASTRAIT', 44, 9, { ink: ink.white, shadow: ink.dark }, 3);
  boardScissors(pic, 194, 6);
  writeShadowed(pic, FACES.big, 'A CUT', 244, 5, { ink: ink.white, shadow: ink.dark }, 2);
  writeShadowed(pic, FACES.big, 'ABOVE', 244, 20, { ink: ink.white, shadow: ink.dark }, 2);
  return pic;
}

// ---- MOANSTER (energy drink): black and neon green, claws, and a monster that cannot be bothered ----

/**
 * Three claw slashes, leaning right: one row at a time, so every slash is a clean parallelogram.
 * @param pic the Pix
 * @param left px (the foot of the first slash)
 * @param top px
 * @param height px
 * @param thick stroke px
 * @param gap px between the slashes' feet
 * @param lean px the head leans over the foot
 */
function claws(pic, left, top, height, thick, gap, lean) {
  for (let slash = 0; slash < 3; slash++) {
    for (let row = 0; row < height; row++) {
      const shift = Math.round((height - 1 - row) * lean / (height - 1));
      pic.rect(left + slash * gap + shift, top + row, thick, 1, INK.moanster.neon);
    }
  }
}

/**
 * The monster's head: a green blob, white eyes under heavy lids, a yawn with a tongue.
 * @param pic the Pix
 * @param centreX px
 * @param centreY px
 * @param radius px
 */
function yawn(pic, centreX, centreY, radius) {
  const ink = INK.moanster, unit = radius / 14;
  const at = (value) => Math.round(value * unit);
  pic.ellipse(centreX, centreY, radius, radius, ink.neon);
  for (const side of [-1, 1]) {
    pic.rect(centreX + side * at(6) - at(3), centreY - at(8), at(6), at(5), ink.white);
    pic.rect(centreX + side * at(6) - at(3), centreY - at(8), at(6), at(2), ink.dim);
    pic.rect(centreX + side * at(6) - at(1), centreY - at(5), at(2), at(2), ink.field);
  }
  pic.ellipse(centreX, centreY + at(5), at(7), at(6), ink.field);
  pic.ellipse(centreX, centreY + at(8), at(4), at(3), '#d6403a');
}

/** @returns the MOANSTER sticker: three claws and the M */
function moansterSticker() {
  const ink = INK.moanster, pic = new Pix(18, 10);
  pic.rect(0, 0, 18, 10, ink.rim);
  pic.rect(1, 1, 16, 8, ink.field);
  claws(pic, 1, 1, 8, 2, 3, 2);
  writeText(pic, FACES.small, 'M', 12, 2, ink.neon, 1);
  pic.rect(12, 8, 4, 1, ink.dim);
  return pic;
}

/** @returns the MOANSTER board */
function moansterBoard() {
  const ink = INK.moanster, pic = new Pix(312, 42);
  pic.rect(0, 0, 312, 42, ink.rim);
  pic.rect(2, 2, 308, 38, ink.field);
  pic.rect(2, 2, 308, 2, ink.deep);
  claws(pic, 10, 5, 32, 5, 12, 10);
  writeShadowed(pic, FACES.big, 'MOANSTER', 58, 8, { ink: ink.neon, shadow: ink.dim }, 3);
  for (const drip of [[64, 8], [98, 5], [136, 10]]) {
    pic.rect(58 + drip[0] - 6, 27, 3, drip[1] + 2, ink.neon);
  }
  writeShadowed(pic, FACES.big, 'ENERGY', 206, 8, { ink: ink.white, shadow: ink.dim }, 2);
  writeText(pic, FACES.big, '(EVENTUALLY)', 206, 26, ink.neon, 1);
  yawn(pic, 296, 21, 12);
  return pic;
}

// ---- SPUM (budget tyres and oil): grey and yellow, foam, a tyre that is nearly round ----

/**
 * A foam of bubbles along a row.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param width px
 * @param radius the biggest bubble, px
 */
function foam(pic, left, top, width, radius) {
  const ink = INK.spum;
  for (let at = 0; at < width; at += radius * 2 + 1) {
    const size = 1 + ((at / (radius * 2 + 1)) % 2 === 0 ? radius : Math.max(1, radius - 1));
    pic.ellipse(left + at + size, top + size, size, size, ink.white);
  }
}

/** @returns the SPUM sticker */
function spumSticker() {
  const ink = INK.spum, pic = new Pix(18, 10);
  pic.rect(0, 0, 18, 10, ink.rim);
  pic.rect(1, 1, 16, 8, ink.field);
  pic.rect(1, 1, 16, 2, ink.yellow);
  for (const bubble of [[3, 1], [7, 2], [11, 1], [15, 2]]) pic.set(bubble[0], bubble[1], ink.white);
  writeText(pic, FACES.small, 'SPUM', 1, 3, ink.ink, 1);
  pic.rect(1, 8, 16, 1, ink.yellow);
  return pic;
}

/**
 * The nearly round tyre: a lumpy ring wider than it is tall, the hub a different shade.
 * @param pic the Pix
 * @param centreX px
 * @param centreY px
 */
function lumpyTyre(pic, centreX, centreY) {
  const ink = INK.spum;
  pic.ellipse(centreX, centreY, 17, 15, ink.tyre);
  pic.ellipse(centreX - 1, centreY, 9, 8, ink.field);
  pic.ellipse(centreX - 1, centreY, 4, 4, ink.deep);
  pic.rect(centreX - 20, centreY - 3, 3, 6, ink.tyre);
  for (let step = 0; step < 6; step++) pic.rect(centreX - 14 + step * 6, centreY - 16, 2, 2, ink.deep);
}

/** @returns the SPUM board */
function spumBoard() {
  const ink = INK.spum, pic = new Pix(312, 42);
  pic.rect(0, 0, 312, 42, ink.rim);
  pic.rect(2, 2, 308, 38, ink.field);
  pic.rect(2, 2, 308, 5, ink.yellow);
  pic.rect(2, 35, 308, 5, ink.yellow);
  foam(pic, 60, 5, 250, 3);
  lumpyTyre(pic, 28, 21);
  writeShadowed(pic, FACES.big, 'SPUM', 54, 11, { ink: ink.ink, shadow: ink.white }, 4);
  pic.rect(154, 9, 3, 24, ink.rim);
  writeText(pic, FACES.big, 'NEARLY ROUND', 164, 11, ink.ink, 2);
  writeText(pic, FACES.big, 'TYRES AND OIL. PROBABLY.', 164, 28, ink.rim, 1);
  return pic;
}

// ---- HONEST RON'S CAR SALES (a local dealer): yellow and red, a moustache, trust me ----

/**
 * Ron's face: a grin, a thick moustache, a shifty glance.
 * @param pic the Pix
 * @param left px
 * @param top px
 * @param cell px a drawing cell is
 */
function ronFace(pic, left, top, cell) {
  const ink = INK.ron;
  pic.rect(left, top, 6 * cell, 6 * cell, ink.skin);
  pic.rect(left, top, 6 * cell, cell, ink.hair);
  pic.rect(left + cell, top + 2 * cell, cell, cell, ink.ink);
  pic.rect(left + 4 * cell, top + 2 * cell, cell, cell, ink.ink);
  pic.rect(left, top + 4 * cell, 6 * cell, cell, ink.hair);
  pic.rect(left + cell, top + 5 * cell, 4 * cell, cell, ink.white);
}

/** @returns the RON sticker */
function ronSticker() {
  const ink = INK.ron, pic = new Pix(18, 10);
  pic.rect(0, 0, 18, 10, ink.rim);
  pic.rect(1, 1, 16, 8, ink.field);
  writeText(pic, FACES.small, 'RON', 2, 2, ink.red, 1);
  pic.rect(2, 8, 14, 1, ink.red);
  pic.rect(14, 2, 3, 4, ink.skin);
  pic.rect(14, 2, 3, 1, ink.hair);
  pic.set(14, 3, ink.ink);
  pic.set(16, 3, ink.ink);
  pic.rect(14, 5, 3, 1, ink.hair);
  return pic;
}

/**
 * A row of bunting along the top edge.
 * @param pic the Pix
 */
function bunting(pic) {
  const ink = INK.ron, colours = [ink.red, ink.white, ink.green];
  for (let at = 0; at < 308; at += 10) {
    const colour = colours[(at / 10) % 3];
    for (let row = 0; row < 4; row++) pic.rect(2 + at + row, 2 + row, 10 - row * 2, 1, colour);
  }
}

/** @returns the RON board: the name big, the small print small */
function ronBoard() {
  const ink = INK.ron, pic = new Pix(312, 42);
  pic.rect(0, 0, 312, 42, ink.rim);
  pic.rect(2, 2, 308, 38, ink.field);
  bunting(pic);
  writeShadowed(pic, FACES.big, "HONEST RON'S", 10, 9, { ink: ink.red, shadow: ink.deep }, 3);
  writeText(pic, FACES.big, 'CAR SALES', 10, 32, ink.ink, 1);
  pic.rect(76, 31, 66, 9, ink.red);
  writeText(pic, FACES.big, 'TRUST ME!', 79, 32, ink.white, 1);
  writeText(pic, FACES.big, 'NO REFUNDS', 150, 32, ink.rim, 1);
  ronFace(pic, 276, 9, 5);
  return pic;
}

/** The designs by brand id: { sticker, board } each returning a Pix. */
export const DESIGNS = {
  castrait: { sticker: castraitSticker, board: castraitBoard },
  moanster: { sticker: moansterSticker, board: moansterBoard },
  spum: { sticker: spumSticker, board: spumBoard },
  ron: { sticker: ronSticker, board: ronBoard },
};
