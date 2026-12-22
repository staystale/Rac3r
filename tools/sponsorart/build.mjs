// tools/sponsorart/build.mjs - writes every sponsor brand's two pictures to assets/sponsors/
// (<id>-sticker.png, <id>-board.png) and the preview sheet for the owner: each sticker at 1x and
// 6x and each board at 1x and 3x, the name under it.
//   node tools/sponsorart/build.mjs [preview-folder] [--batch=id,id,...]
// (without --batch every picture is written; with it only those brands' pictures, and the sheet)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pix, rgbOf } from '../thumbart/pixels.mjs';
import { encodePng } from '../lib/png.mjs';
import { SPONSOR_BRANDS, STICKER_PX, BOARD_PX } from '../../src/sponsors.ts';
import { DESIGNS } from './brands/index.mjs';
import { dieCut } from './style.mjs';
import { FACES, writeText } from './font.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'assets', 'sponsors');
const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const batchArg = process.argv.find((arg) => arg.startsWith('--batch='));
const BATCH = batchArg ? batchArg.slice(8).split(',') : null;
const PREVIEW = args[0] || path.join(ROOT, 'tools', 'scratch', 'sponsor-preview');
const SHEET_BACK = '#3b4350', SHEET_INK = '#f2f2ee', GAP = 12;

const STICKER_SIZE = STICKER_PX, BOARD_SIZE = BOARD_PX;

/**
 * A brand's sticker: a box sticker as drawn, a SHAPED one drawn on a see-through ground and die-cut.
 * @param id the brand id
 * @returns the Pix
 */
function stickerOf(id) {
  const design = DESIGNS[id];
  if (!design.SHAPED) return design.sticker();
  const size = design.STICKER_SIZE || { width: 18, height: 10 };
  const pic = new Pix(size.width, size.height);
  pic.shaped = true;
  design.sticker(pic);
  return dieCut(pic);
}

// (the designs are checked against the sizes the game draws them at)
for (const brand of SPONSOR_BRANDS) {
  if (BATCH && !BATCH.includes(brand.id)) continue;
  const made = [stickerOf(brand.id), DESIGNS[brand.id].board()];
  if (made[0].width > STICKER_PX.width || made[0].height > STICKER_PX.height
    || made[1].width !== BOARD_PX.width || made[1].height !== BOARD_PX.height) {
    throw new Error(brand.id + ': a picture is not the size in src/sponsors.ts');
  }
}
/**
 * A picture as RGBA bytes (nothing set = see-through).
 * @param pic the Pix
 * @returns the bytes
 */
function rgbaOf(pic) {
  const rgba = Buffer.alloc(pic.width * pic.height * 4);
  pic.cells.forEach((colour, index) => {
    if (!colour) return;
    const [red, green, blue] = rgbOf(colour);
    rgba.set([red, green, blue, 255], index * 4);
  });
  return rgba;
}

/**
 * Lays a picture on the sheet, each pixel scale x scale.
 * @param sheet the sheet's Pix
 * @param pic the picture
 * @param left px
 * @param top px
 * @param scale whole-number zoom
 */
function stamp(sheet, pic, left, top, scale) {
  pic.cells.forEach((colour, index) => {
    if (!colour) return;
    sheet.rect(left + (index % pic.width) * scale, top + Math.floor(index / pic.width) * scale,
      scale, scale, colour);
  });
}

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PREVIEW, { recursive: true });
const BOARD_BIG = 3, STICKER_BIG = 6, NAME_ROW = 20;
const blockHeight = NAME_ROW + STICKER_SIZE.height * STICKER_BIG + GAP
  + BOARD_SIZE.height * BOARD_BIG + GAP * 2;
const shown = SPONSOR_BRANDS.filter((brand) => !BATCH || BATCH.includes(brand.id));
const sheet = new Pix(BOARD_SIZE.width * BOARD_BIG + GAP * 2, shown.length * blockHeight + GAP);
sheet.rect(0, 0, sheet.width, sheet.height, SHEET_BACK);
let top = GAP;
for (const brand of SPONSOR_BRANDS) {
  if (!shown.includes(brand)) continue;
  const sticker = stickerOf(brand.id), board = DESIGNS[brand.id].board();
  for (const [kind, pic] of [['sticker', sticker], ['board', board]]) {
    fs.writeFileSync(path.join(OUT, `${brand.id}-${kind}.png`),
      encodePng(pic.width, pic.height, rgbaOf(pic)));
  }
  const rowTop = top + NAME_ROW;
  stamp(sheet, sticker, GAP, rowTop, 1);
  stamp(sheet, sticker, GAP + STICKER_SIZE.width + GAP, rowTop, STICKER_BIG);
  const boardLeft = GAP + (STICKER_SIZE.width + GAP) * 2 + STICKER_SIZE.width * STICKER_BIG;
  stamp(sheet, board, boardLeft, rowTop, 1);
  stamp(sheet, board, GAP, rowTop + STICKER_SIZE.height * STICKER_BIG + GAP, BOARD_BIG);
  writeText(sheet, FACES.big, brand.name + '  (' + brand.tier.toUpperCase() + ')', GAP,
    rowTop + STICKER_SIZE.height * STICKER_BIG + GAP + BOARD_SIZE.height * BOARD_BIG + 4,
    SHEET_INK, 1);
  top += blockHeight;
}
fs.writeFileSync(path.join(PREVIEW, 'sheet.png'),
  encodePng(sheet.width, sheet.height, rgbaOf(sheet)));
console.log('wrote', shown.length * 2, 'pictures to', OUT, 'and', PREVIEW);
