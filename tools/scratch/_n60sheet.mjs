// _n60sheet.mjs - before / after sheets from the pictures _n60shots.mjs makes: for each home and
// size one PNG, the cars shown (none, half, all) across, BEFORE above and AFTER below; the phone's
// menu is cut off the upright pictures. A strip of frames is made with STRIP=<dir>.
// node tools/scratch/_n60sheet.mjs <before dir> <after dir> <out dir> [ids terrace,semi]
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { decodePng, encodePng } from '../lib/png.mjs';
import { writeText } from '../lib/pixfont.mjs';

const [BEFORE, AFTER, OUT] = [2, 3, 4].map((at) => resolve(process.argv[at] || '.'));
const IDS = (process.argv[5] || 'terrace,semi').split(',');
mkdirSync(OUT, { recursive: true });

/** A picture read, its top share kept, scaled (box average) to a width. */
function load(path, width, keepShare) {
  const src = decodePng(readFileSync(path));
  const keepRows = Math.round(src.height * keepShare);
  const height = Math.round(keepRows * width / src.width), step = src.width / width;
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sum = [0, 0, 0], x0 = Math.floor(x * step), x1 = Math.max(x0 + 1, Math.floor((x + 1) * step));
    const y0 = Math.floor(y * step), y1 = Math.min(keepRows, Math.max(y0 + 1, Math.floor((y + 1) * step)));
    let count = 0;
    for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) {
      const at = (sy * src.width + sx) * 4;
      sum[0] += src.rgba[at]; sum[1] += src.rgba[at + 1]; sum[2] += src.rgba[at + 2];
      count++;
    }
    const to = (y * width + x) * 4;
    rgba[to] = sum[0] / (count || 1); rgba[to + 1] = sum[1] / (count || 1);
    rgba[to + 2] = sum[2] / (count || 1);
    rgba[to + 3] = 255;
  }
  return { width, height, rgba };
}

/** Pastes a picture into a canvas. */
function paste(canvas, picture, left, top) {
  for (let y = 0; y < picture.height; y++) {
    const from = y * picture.width * 4, to = ((top + y) * canvas.width + left) * 4;
    canvas.rgba.set(picture.rgba.subarray(from, from + picture.width * 4), to);
  }
}

/** The file of a kind: the one in the folder that starts with the name (a -nopasser tag too). */
const find = (dir, start) => readdirSync(dir).find((name) => name.startsWith(start + '.')
  || name.startsWith(start + '-nopasser'));

const GAP = 10, HEAD = 26;
for (const id of IDS) for (const size of ['440x746', '844x390']) {
  const names = readdirSync(AFTER).filter((name) => name.startsWith(`${id}-${size}-`));
  const counts = [...new Set(names.map((name) => name.split('-')[2].replace(/\D.*$/, '')))]
    .sort((one, two) => Number(one) - Number(two));
  if (!counts.length) continue;
  const wide = size === '844x390', width = wide ? 420 : 280, keep = wide ? 1 : 0.62;
  const shots = counts.map((count) => [load(resolve(BEFORE, find(BEFORE, `${id}-${size}-${count}`)),
    width, keep), load(resolve(AFTER, find(AFTER, `${id}-${size}-${count}`)), width, keep)]);
  const rowHigh = Math.max(...shots.map((pair) => pair[0].height));
  const canvasW = GAP + counts.length * (width + GAP), canvasH = GAP + 2 * (HEAD + rowHigh + GAP);
  const canvas = { width: canvasW, height: canvasH, rgba: Buffer.alloc(canvasW * canvasH * 4) };
  for (let i = 0; i < canvas.rgba.length; i += 4) canvas.rgba.set([20, 22, 28, 255], i);
  [0, 1].forEach((row) => {
    shots.forEach((pair, col) => {
      const left = GAP + col * (width + GAP), top = GAP + row * (HEAD + rowHigh + GAP);
      writeText(canvas, `${row ? 'AFTER' : 'BEFORE'} - ${counts[col]} CARS`, left, top + 4, 2,
        [232, 230, 223]);
      paste(canvas, pair[row], left, top + HEAD);
    });
  });
  writeFileSync(resolve(OUT, `${id}-${size}-sheet.png`), encodePng(canvasW, canvasH, canvas.rgba));
  console.log('sheet', id, size, counts.join(','));
}
