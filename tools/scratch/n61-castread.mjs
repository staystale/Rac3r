// n61-castread.mjs - reads a CAST=1 recording (n61-flyrec.mjs): how far the land moved on the glass
// from one shown picture to the next (the best match of the rows), against the time between them.
// node tools/scratch/n61-castread.mjs dir/tag-cast dir/tag.json
import { readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';

const [dir, rowsFile] = process.argv.slice(2);
const list = JSON.parse(readFileSync(`${dir}/cast.json`, 'utf8'));
const { rows, long } = JSON.parse(readFileSync(rowsFile, 'utf8'));
const MOST = 60;

/** The picture's grey values, a column in four, the middle of the screen. */
function grey(name) {
  const { width, height, data } = decodePng(readFileSync(`${dir}/${name}.png`));
  const cols = [];
  for (let col = Math.round(width * 0.1); col < width * 0.9; col += 4) cols.push(col);
  const out = new Float32Array(cols.length * height);
  for (let row = 0; row < height; row++) cols.forEach((col, at) => {
    const from = (row * width + col) * (data.length / width / height);
    out[row * cols.length + at] = data[from] + data[from + 1] + data[from + 2];
  });
  return { out, wide: cols.length, height };
}
/** The shift down (px) that lays one picture on the next. */
function shift(first, second) {
  let best = 0, least = Infinity;
  for (let move = -MOST; move <= MOST; move++) {
    let sum = 0, count = 0;
    for (let row = 70; row < first.height - 70; row += 2) for (let at = 0; at < first.wide; at++) {
      sum += Math.abs(first.out[row * first.wide + at] - second.out[(row + move) * first.wide + at]);
      count++;
    }
    const mean = sum / count + Math.abs(move) * 0.001;
    if (mean < least) { least = mean; best = move; }
  }
  return { best, least };
}
let last = null;
const seen = [];
for (const one of list) {
  const picture = grey(one.name), row = rows.findLast((entry) => entry.t <= one.t);
  if (last && row?.phase) {
    const { best, least } = shift(last.picture, picture);
    seen.push({ t: one.t, dt: one.t - last.t, move: best * 2, least, phase: row.phase });
  }
  last = { picture, t: one.t };
}
for (const phase of ['climb', 'cruise', 'leaving', 'look', 'joining', 'over', 'landing']) {
  const own = seen.filter((one) => one.phase === phase);
  if (!own.length) continue;
  const still = own.filter((one) => !one.move).reduce((sum, one) => sum + one.dt, 0);
  const speeds = own.map((one) => one.move / one.dt * 1000).sort((one, two) => one - two);
  console.log(`  ${phase.padEnd(8)} ${own.length} pictures, longest gap ${Math.max(...own.map(
    (one) => one.dt)).toFixed(0)} ms, standing still ${still.toFixed(0)} ms, css px/s p10 ${
    speeds[Math.floor(own.length * 0.1)].toFixed(0)} p50 ${speeds[own.length >> 1].toFixed(0)
  } p90 ${speeds[Math.floor(own.length * 0.9)].toFixed(0)}`);
}
for (const one of long.filter((entry) => entry.ms > 90)) {
  const during = seen.filter((entry) => entry.t > one.t && entry.t < one.t + one.ms);
  console.log(`  main thread held ${one.ms.toFixed(0)} ms: ${during.length} pictures shown in it, `
    + `moves ${during.map((entry) => `${entry.move}/${entry.dt.toFixed(0)}`).join(' ')}`);
}
