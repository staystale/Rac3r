// _n58cmp.mjs - compares two folders of pictures pixel by pixel: node tools/scratch/_n58cmp.mjs A B
import { readdirSync, readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';

const [one, two] = [process.argv[2], process.argv[3]];
for (const name of readdirSync(one).filter((file) => file.endsWith('.png')).sort()) {
  let other;
  try { other = decodePng(readFileSync(`${two}/${name}`)); } catch { console.log(name, 'MISSING'); continue; }
  const first = decodePng(readFileSync(`${one}/${name}`));
  let different = 0;
  for (let i = 0; i < first.rgba.length; i += 4) {
    if (first.rgba[i] !== other.rgba[i] || first.rgba[i + 1] !== other.rgba[i + 1]
      || first.rgba[i + 2] !== other.rgba[i + 2]) different++;
  }
  console.log(name, first.width + 'x' + first.height, 'pixels different:', different,
    '(' + (100 * different / (first.width * first.height)).toFixed(3) + ' %)');
}
