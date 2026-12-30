// _n60stripsheet.mjs - the frames of _n60strip.mjs as one strip: up to COUNT frames picked evenly
// from the folder, side by side, each labelled with its number and game second.
// node tools/scratch/_n60stripsheet.mjs <frames dir> <out png> [count 8]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { decodePng, encodePng } from '../lib/png.mjs';
import { writeText } from '../lib/pixfont.mjs';

const DIR = resolve(process.argv[2] || '.'), OUT = resolve(process.argv[3] || 'strip.png');
const COUNT = Number(process.argv[4]) || 8, WIDTH = 330, GAP = 8, HEAD = 22;
const names = readdirSync(DIR).filter((name) => name.endsWith('.png')).sort();
const picked = Array.from({ length: Math.min(COUNT, names.length) }, (unused, i) =>
  names[Math.round(i * (names.length - 1) / Math.max(1, Math.min(COUNT, names.length) - 1))]);
const shots = picked.map((name) => {
  const src = decodePng(readFileSync(resolve(DIR, name)));
  const height = Math.round(src.height * WIDTH / src.width), step = src.width / WIDTH;
  const rgba = Buffer.alloc(WIDTH * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < WIDTH; x++) {
    const at = (Math.min(src.height - 1, Math.floor(y * step)) * src.width + Math.floor(x * step)) * 4;
    rgba.set(src.rgba.subarray(at, at + 4), (y * WIDTH + x) * 4);
  }
  return { name, height, rgba };
});
const rowHigh = Math.max(...shots.map((shot) => shot.height));
const perRow = Math.min(4, shots.length), rows = Math.ceil(shots.length / perRow);
const width = GAP + perRow * (WIDTH + GAP), height = GAP + rows * (HEAD + rowHigh + GAP);
const canvas = { width, height, rgba: Buffer.alloc(width * height * 4) };
for (let i = 0; i < canvas.rgba.length; i += 4) canvas.rgba.set([20, 22, 28, 255], i);
shots.forEach((shot, i) => {
  const left = GAP + (i % perRow) * (WIDTH + GAP), top = GAP + Math.floor(i / perRow) * (HEAD + rowHigh + GAP);
  const label = shot.name.replace('.png', '').replace(/^\d+-/, '').toUpperCase();
  writeText(canvas, `${i + 1} ${label}`, left, top + 3, 2, [232, 230, 223]);
  for (let y = 0; y < shot.height; y++) {
    canvas.rgba.set(shot.rgba.subarray(y * WIDTH * 4, (y + 1) * WIDTH * 4),
      ((top + HEAD + y) * width + left) * 4);
  }
});
writeFileSync(OUT, encodePng(width, height, canvas.rgba));
console.log('strip', picked.join(' '));
