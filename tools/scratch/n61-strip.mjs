// n61-strip.mjs - PART OF A FLIGHT LAID OUT (n61-flyrec.mjs SHOTS=1): ten pictures between two of
// its numbers, five a row at half size, to judge how a land gives way.
// node tools/scratch/n61-strip.mjs dir/tag from to out.png
import { readFileSync, writeFileSync } from 'node:fs';
import { decodePng, encodePng } from '../lib/png.mjs';

const [dir, from, to, out] = process.argv.slice(2), COUNT = 10, ACROSS = 5;
const nameOf = (index) => String(Math.round(Number(from)
  + index * (to - from) / (COUNT - 1))).padStart(3, '0');
const pictures = Array.from({ length: COUNT },
  (_, index) => decodePng(readFileSync(`${dir}/${nameOf(index)}.png`)));
const wide = pictures[0].width >> 1, high = pictures[0].height >> 1;
const rgba = Buffer.alloc(wide * ACROSS * high * 2 * 4, 255);
pictures.forEach((picture, index) => {
  const atX = (index % ACROSS) * wide, atY = Math.floor(index / ACROSS) * high;
  for (let row = 0; row < high; row++) {
    for (let col = 0; col < wide; col++) {
      const old = (row * 2 * picture.width + col * 2) * 4;
      picture.rgba.copy(rgba, ((atY + row) * wide * ACROSS + atX + col) * 4, old, old + 3);
    }
  }
});
writeFileSync(out, encodePng(wide * ACROSS, high * 2, rgba));
