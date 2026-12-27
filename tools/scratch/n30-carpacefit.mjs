// n30-carpacefit.mjs - THE CAR FACTORS (src/story/carpace-data.ts) from n30-carpace.mjs's rows: on
// each track a lap's pace is the power to weight to a power (the middle of what raising each car
// gave it) times the car's own share; a car's share is the middle of its tracks', and its factor
// that share as so much more power on tarmac.
//   node tools/scratch/n30-carpacefit.mjs ROWS.txt[,ROWS.txt] > src/story/carpace-data.ts
import { readFileSync } from 'node:fs';
const GROUNDS = { 'brands-snatch-indy': 'tarmac', 'castle-cum': 'tarmac', knobhill: 'mixed', 'grass-track': 'loose', killder: 'loose' };
const rows = process.argv[2].split(',').flatMap((file) => readFileSync(file, 'utf8').split('\n').filter((line) => line.startsWith('ROW {')).map((line) => JSON.parse(line.slice(4)))).filter((row) => row.lap);
const middle = (list) => { const sorted = list.slice().sort((one, two) => one - two), at = sorted.length >> 1; return sorted.length % 2 ? sorted[at] : (sorted[at - 1] + sorted[at]) / 2; };
const shares = {}, worths = { tarmac: [], mixed: [], loose: [] };
// (a car whose raise adds little power says nothing of what power is worth)
const ENOUGH_MORE = 1.25;
for (const track of new Set(rows.map((row) => row.track))) {
  const pairs = {};
  for (const row of rows.filter((each) => each.track === track)) (pairs[row.id] ||= [])[row.raised] = row;
  const gains = Object.values(pairs).filter(([stock, raised]) => stock && raised && raised.kw > stock.kw * ENOUGH_MORE).map(([stock, raised]) => Math.log(stock.lap / raised.lap) / Math.log(raised.kw / stock.kw));
  const worth = middle(gains), own = Object.entries(pairs).map(([id, pair]) => [id, middle(pair.filter(Boolean).map((row) => -Math.log(row.lap) - worth * Math.log(row.kw)))]), usual = middle(own.map((each) => each[1]));
  worths[GROUNDS[track]].push(worth);
  for (const [id, share] of own) (shares[id] ||= []).push(share - usual);
  console.error(track, 'cars', own.length, 'worth of power', worth.toFixed(3));
}
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / list.length, tarmac = mean(worths.tarmac);
const cells = Object.entries(shares).sort(([one], [two]) => (one < two ? -1 : 1)).map(([id, list]) => `${/^[a-z]\w*$/.test(id) ? id : `'${id}'`}: ${+Math.exp(middle(list) / tarmac).toFixed(2)}`);
const lines = ['']; for (const cell of cells) { if ((lines.at(-1) + cell).length > 95) lines.push(''); lines[lines.length - 1] += (lines.at(-1) ? ' ' : '  ') + cell + ','; }
console.log(`// story/carpace-data.ts - MEASURED, made by tools/scratch/n30-carpace.mjs and n30-carpacefit.mjs; do
// not edit by hand, run them again when cars or grip change. Every road car driven alone by one
// driver at stock and at ENGINE 7, BODY 6, on two tarmac circuits, a rallycross track, a grass oval
// and a gravel stage.

/** What power to weight is worth in lap time on each ground, against tarmac (there a lap is
 * quicker by kW per tonne to the power ${tarmac.toFixed(3)}). */
export const POWER_WORTH = { ${Object.entries(worths).map(([ground, list]) => ground + ': ' + (mean(list) / tarmac).toFixed(2).replace(/\.?0+$/, '')).join(', ')} };

/** Each car's own factor: its grip, drive and gearing as so many times the power to weight. */
export const CAR_PACE: Record<string, number> = {
${lines.join('\n')}
};`);
