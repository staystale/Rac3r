// n44-flywarm-diff.mjs - compares the fly pictures of an off run and an on run (n44-flywarm-run.mjs
// with SHOTS=1): each picture of one run is matched with the picture of the other run of the same
// phase nearest in metres flown, and the share of pixels that differ is printed.
// node tools/scratch/n44-flywarm-diff.mjs <dir> [off-tag] [on-tag]
import { readdirSync, readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';

const dir = process.argv[2], offTag = process.argv[3] || 'off-shots', onTag = process.argv[4] || 'on-shots';
const list = (tag) => readdirSync(dir).filter((name) => name.startsWith(tag) && name.endsWith('.png'))
  .map((name) => {
    const [, phase, metres] = name.replace('.png', '').match(/-\d+-(\w+)-(-?\d+)$/);
    return { name, phase, metres: Number(metres) };
  });
const offs = list(offTag), ons = list(onTag);
console.log(`${offs.length} off pictures, ${ons.length} on pictures`);
const rows = [];
for (const off of offs) {
  const same = ons.filter((one) => one.phase === off.phase);
  if (!same.length) continue;
  const near = same.reduce((best, one) => (Math.abs(one.metres - off.metres)
    < Math.abs(best.metres - off.metres) ? one : best));
  const left = decodePng(readFileSync(`${dir}/${off.name}`)), right = decodePng(readFileSync(`${dir}/${near.name}`));
  if (left.width !== right.width || left.height !== right.height) continue;
  let differ = 0, big = 0;
  for (let at = 0; at < left.width * left.height * 4; at += 4) {
    const delta = Math.abs(left.rgba[at] - right.rgba[at]) + Math.abs(left.rgba[at + 1] - right.rgba[at + 1])
      + Math.abs(left.rgba[at + 2] - right.rgba[at + 2]);
    if (delta > 0) differ++;
    if (delta > 60) big++;
  }
  const total = left.width * left.height;
  rows.push({ phase: off.phase, off: off.metres, on: near.metres, same: (100 - 100 * differ / total).toFixed(2),
    big: (100 * big / total).toFixed(3) });
}
for (const row of rows) {
  console.log(`${row.phase.padEnd(8)} off ${row.off} m  on ${row.on} m  identical px ${row.same} %  `
    + `px off by more than 60: ${row.big} %`);
}
const worst = rows.reduce((most, row) => Math.max(most, Number(row.big)), 0);
console.log(`most pixels off by more than 60 in any pair: ${worst} %`);
