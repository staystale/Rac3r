// tyresymcheck.mjs - THE TYRES SIT THE SAME ON BOTH SIDES, walked over the whole roster (coverage
// test, CLAUDE.md rule 12): for every car's real tyre widths (front and rear) and every wheel
// track from 0 to 60 px, on a picture whose middle is a whole or a half pixel, the tyres the garage
// lift draws (render/wheelrows.ts liftTyreY) stick out of the body's edge by the same number of
// pixels on both sides, and the in-game wheel track (whole pixels, same both sides) does too. The
// browser measure of the real painters is tools/tyresymsheet.mjs. Exit 1 on any difference.
//   node tools/tyresymcheck.mjs
process.env.TYRESYM = '1';
const { ROSTER } = await import('../src/cars.ts');
const { makeCar } = await import('../src/vehicle.ts');
const { drawnSpec, tyreBox } = await import('../src/render/cars.ts');
const { liftTyreY } = await import('../src/render/wheelrows.ts');

const widths = new Set();
for (const row of ROSTER) {
  const spec = drawnSpec(makeCar(row.id).spec);
  widths.add(tyreBox(spec, false).wid);
  widths.add(tyreBox(spec, true).wid);
}
import { readFileSync } from 'node:fs';
const painter = readFileSync(new URL('../src/render/liftcar.ts', import.meta.url), 'utf8');
const fails = [];
if (!painter.includes('liftTyreY(')) fails.push('the garage lift no longer places its tyres by liftTyreY');
let tested = 0;
for (const wid of widths) {
  for (let half = 0; half <= 60; half++) {
    for (const middle of [20, 20.5]) {
      const topEdge = liftTyreY(middle, -1, half, wid) - wid / 2;
      const bottomEdge = liftTyreY(middle, 1, half, wid) + wid / 2;
      tested++;
      const topGap = middle - topEdge, bottomGap = bottomEdge - middle;
      if (!Number.isInteger(topEdge) || topGap !== bottomGap) {
        fails.push(`tyre ${wid} px, half track ${half}, middle ${middle}: top ${topGap} bottom ${bottomGap}`);
      }
    }
  }
}
console.log(`tyresym: ${ROSTER.length} cars, ${widths.size} tyre widths, ${tested} placements, `
  + `${fails.length} lopsided`);
for (const line of fails.slice(0, 10)) console.log('  FAIL ' + line);
process.exit(fails.length ? 1 : 0);
