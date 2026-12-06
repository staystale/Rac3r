// _g2pngdiff.mjs: how much of a screenshot the road-edge band changes: pixels that differ from the
// switch-off shot, and their mean brightness change (0..255). node tools/scratch/_g2pngdiff.mjs <dir>
import { readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';
const dir = process.argv[2];
for (const level of ['gravel', 'snowroad', 'rallycross', 'thruston']) {
  for (const size of ['844x390', '390x844']) {
    const base = decodePng(readFileSync(`${dir}/${level}-off-${size}.png`));
    const line = [];
    for (const look of ['e', 'a', 'b']) {
      const img = decodePng(readFileSync(`${dir}/${level}-${look}-${size}.png`));
      let count = 0, sum = 0;
      for (let i = 0; i < base.rgba.length; i += 4) {
        const diff = (img.rgba[i] + img.rgba[i + 1] + img.rgba[i + 2]
          - base.rgba[i] - base.rgba[i + 1] - base.rgba[i + 2]) / 3;
        if (Math.abs(diff) >= 4) { count++; sum += diff; }
      }
      line.push(`${look}: ${count} px, mean ${count ? (sum / count).toFixed(1) : '0'}`);
    }
    console.log(`${level.padEnd(10)} ${size}  ${line.join(' | ')}`);
  }
}
