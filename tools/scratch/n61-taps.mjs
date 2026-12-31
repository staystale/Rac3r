// n61-taps.mjs - the ways home of a folder, tapped at several moments of the menu race
// (n61-flyrec.mjs TAPS): where the car was and how it went, the wait, the held frames, and whether
// any frame showed ground no sheet was painted for.
// node tools/scratch/n61-taps.mjs dir
import { readdirSync, readFileSync } from 'node:fs';

const [dir] = process.argv.slice(2), WIDE = 440, HIGH = 746, SPOTS = 9 * 17;

/** @returns the share of a live frame's screen with no sheet under it (0: tiles, or all painted) */
function bareShare(row, peak) {
  if (row.covered || !(row.zoom < 0.28)) return 0;
  const ppm = row.ppm * row.zoom / peak;
  let bare = 0;
  for (let spot = 0; spot < SPOTS; spot++) {
    const x = row.camX + ((spot % 9) / 4 - 1) * WIDE / 2 / ppm * 0.998;
    const y = row.camY + (Math.floor(spot / 9) / 8 - 1) * HIGH / 2 / ppm * 0.998;
    if (!row.sheets.some(([left, top, right, bottom]) => x >= left - 0.02 && x <= right + 0.02
      && y >= top - 0.02 && y <= bottom + 0.02)) bare++;
  }
  return bare / SPOTS;
}

for (const name of readdirSync(dir).filter((each) => /-in\.json$/.test(each)).sort()) {
  const { rows, stats } = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));
  const asked = rows.filter(({ phase }) => phase === 'ready'), flown = rows.filter(({ phase }) =>
    phase && phase !== 'ready');
  const over = (list, ms) => list.slice(1).filter((row, index) => row.t - list[index].t > ms).length;
  const peak = Math.min(...flown.map(({ zoom }) => zoom));
  const bares = flown.map((row) => bareShare(row, peak));
  const last = asked.at(-1), first = asked[0], seconds = (last.t - first.t) / 1000;
  console.log(`${name.replace(/-caravan|\.json/g, '').padEnd(24)} car ${Math.round(first.camX)} ${
    Math.round(first.camY)}, ${Math.round((last.camY - first.camY) / seconds)} m/s south; wait ${
    Math.round(flown[0].t - first.t)} ms, over 25 in it ${over(asked, 25)}, over 34 ${
    over(asked, 34)}; flight over 25 ${over(flown, 25)}, over 34 ${over(flown, 34)}; frames with bare`
    + ` ground ${bares.filter((share) => share > 0).length} of ${flown.length}, most ${
      Math.round(Math.max(...bares) * 100)}% of the screen; south slack ${
      stats.southSlackM?.toFixed?.(0) ?? '-'} m; dropped ${stats.dropped}`);
}
