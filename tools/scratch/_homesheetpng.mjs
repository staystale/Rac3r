// _homesheetpng.mjs - one labelled sheet PNG for each home, composed in node (no browser): the phone
// upright with its menu over the scene, the scene alone, and the phone on its side the same two
// ways, from the pictures _homeshots.mjs makes. A small built-in font writes the labels.
// node tools/scratch/_homesheetpng.mjs <pictures dir> <out dir> [night]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { decodePng, encodePng } from '../lib/png.mjs';
import { writeText } from '../lib/pixfont.mjs';

const DIR = resolve(process.argv[2] || 'homeshots'), OUT = resolve(process.argv[3] || DIR);
const SUFFIX = process.argv[4] === 'night' ? '-night' : '';
mkdirSync(OUT, { recursive: true });
// id, name, rep, cars, tyre sets, the frame the phone fits (m)
const HOMES = [
  ['caravan', 'STATIC CARAVAN', 0, 10, 20, '56 X 40'], ['flat', 'FLAT', 200, 16, 30, '56 X 40'],
  ['terrace', 'TERRACED HOUSE', 400, 24, 40, '64 X 50'],
  ['semi', 'SEMI WITH A DRIVE', 600, 36, 50, '76 X 54'],
  ['detached', 'DETACHED + GARAGE', 800, 60, 75, '96 X 68'],
  ['mansion', 'MANSION + GATES', 1000, 100, 100, '124 X 88'],
  ['carstle', 'THE CARSTLE', 1500, 100, 150, '160 X 114']];
/** A picture read and scaled (box average) to a width. */
function loadScaled(path, width) {
  const src = decodePng(readFileSync(path)), height = Math.round(src.height * width / src.width);
  const rgba = Buffer.alloc(width * height * 4), step = src.width / width;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const sum = [0, 0, 0], x0 = Math.floor(x * step), x1 = Math.max(x0 + 1, Math.floor((x + 1) * step));
    const y0 = Math.floor(y * step), y1 = Math.max(y0 + 1, Math.floor((y + 1) * step));
    let count = 0;
    for (let sy = y0; sy < y1; sy++) for (let sx = x0; sx < x1; sx++) {
      const at = (sy * src.width + sx) * 4;
      sum[0] += src.rgba[at]; sum[1] += src.rgba[at + 1]; sum[2] += src.rgba[at + 2];
      count++;
    }
    const to = (y * width + x) * 4;
    rgba[to] = sum[0] / count; rgba[to + 1] = sum[1] / count; rgba[to + 2] = sum[2] / count;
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

for (const [id, name, rep, cars, sets, frame] of HOMES) {
  const file = (size, kind) => resolve(DIR, `${id}-${size}${SUFFIX}-${kind}.png`);
  if (![file('390x844', 'menu'), file('844x390', 'menu')].every(existsSync)) continue;
  const tall = [loadScaled(file('390x844', 'menu'), 300), loadScaled(file('390x844', 'alone'), 300)];
  const wide = [loadScaled(file('844x390', 'menu'), 640), loadScaled(file('844x390', 'alone'), 640)];
  const gap = 12, head = 64, width = gap * 4 + 300 * 2 + 640;
  const height = head + gap + Math.max(tall[0].height, wide[0].height * 2 + gap) + gap + 30;
  const canvas = { width, height, rgba: Buffer.alloc(width * height * 4) };
  for (let i = 0; i < canvas.rgba.length; i += 4) canvas.rgba.set([20, 22, 28, 255], i);
  writeText(canvas, `${name} ${SUFFIX ? '- NIGHT' : ''}`, gap, 10, 3, [232, 230, 223]);
  writeText(canvas, `REP ${rep} - ${cars} CARS - ${sets} TYRE SETS - THE PHONE SHOWS ${frame} M`,
    gap, 40, 2, [190, 190, 180]);
  paste(canvas, tall[0], gap, head + gap);
  paste(canvas, tall[1], gap * 2 + 300, head + gap);
  paste(canvas, wide[0], gap * 3 + 600, head + gap);
  paste(canvas, wide[1], gap * 3 + 600, head + gap * 2 + wide[0].height);
  writeText(canvas, 'LEFT: MENU OVER THE SCENE, SCENE ALONE. RIGHT: THE PHONE ON ITS SIDE, SAME.',
    gap, height - 22, 2, [150, 150, 140]);
  writeFileSync(resolve(OUT, `home-${id}${SUFFIX}.png`), encodePng(width, height, canvas.rgba));
  console.log('sheet', id);
}
