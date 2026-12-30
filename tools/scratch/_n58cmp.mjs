// _n58cmp.mjs - compares two folders of pictures pixel by pixel: node tools/scratch/_n58cmp.mjs A B
import { readdirSync, readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';

const [one, two] = [process.argv[2], process.argv[3]];
for (const name of readdirSync(one).filter((file) => file.endsWith('.png')).sort()) {
  let other;
  try { other = decodePng(readFileSync(`${two}/${name}`)); } catch { console.log(name, 'MISSING'); continue; }
  const first = decodePng(readFileSync(`${one}/${name}`));
  let different = 0;
  for (let i = 0; i < first.data.length; i += 4) {
    if (first.data[i] !== other.data[i] || first.data[i + 1] !== other.data[i + 1]
      || first.data[i + 2] !== other.data[i + 2]) different++;
  }
  console.log(name, first.width + 'x' + first.height, 'pixels different:', different,
    '(' + (100 * different / (first.width * first.height)).toFixed(3) + ' %)');
}
