// tools/thumbart/build.mjs - draws the hand-made level thumbnails (96 x 60 art px, saved 3x
// as 288 x 180 PNG into assets/thumbs/art/<level id>.png) and the review sheet.
// node tools/thumbart/build.mjs [sheetDir]   (sheetDir: where the 1x / 4x sheet goes)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from '../lib/png.mjs';
import { Pix } from './pixels.mjs';
import { drawCastleKum } from './castle.mjs';
import { drawColDeTurnip } from './turini.mjs';
import { drawSahelSunrise } from './dakar.mjs';
import { PICTURES_B } from './picturesb.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'assets', 'thumbs', 'art');
// each shipped picture is the art px x this (the menu scales the card canvas to its width)
const SAVE_SCALE = 3;
const PICTURES = { 'castle-cum': drawCastleKum, 'turini-2': drawColDeTurnip,
  'dakar-1': drawSahelSunrise, ...PICTURES_B };
const sheetDir = process.argv[2];

fs.mkdirSync(OUT, { recursive: true });
const drawn = {};
for (const [levelId, draw] of Object.entries(PICTURES)) {
  drawn[levelId] = draw();
  const { width, height, rgba } = drawn[levelId].toRgba(SAVE_SCALE);
  fs.writeFileSync(path.join(OUT, levelId + '.png'), encodePng(width, height, rgba));
}
if (sheetDir) {
  fs.mkdirSync(sheetDir, { recursive: true });
  for (const zoom of [1, 4]) {
    const GAP = 4, count = Object.keys(drawn).length;
    const cellW = 96 * zoom, cellH = 60 * zoom;
    const sheet = new Pix(count * 96 + (count + 1) * 1, 62);
    const width = (cellW + GAP) * count + GAP, height = cellH + GAP * 2;
    const rgba = Buffer.alloc(width * height * 4, 40);
    Object.values(drawn).forEach((pic, index) => {
      const big = pic.toRgba(zoom);
      for (let y = 0; y < big.height; y++) {
        big.rgba.copy(rgba, ((y + GAP) * width + GAP + index * (cellW + GAP)) * 4,
          y * big.width * 4, (y + 1) * big.width * 4);
      }
    });
    for (let at = 3; at < rgba.length; at += 4) rgba[at] = 255;
    fs.writeFileSync(path.join(sheetDir, `sheet-${zoom}x.png`), encodePng(width, height, rgba));
    void sheet;
  }
}
console.log('thumbart: drew', Object.keys(drawn).join(', '));
