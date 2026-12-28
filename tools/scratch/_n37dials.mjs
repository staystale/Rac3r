// _n37dials.mjs - the dials of each rank at difficulty 2 (climbDials) and the traits they make
// (aiTraits), side by side, to see which dial rises and which stands still from rank to rank.
import { climbDials } from '../../src/story/careerramp.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { RIVAL_RANKS } from '../../src/story/ranks.ts';

const rows = RIVAL_RANKS.map(({ rank, from }) => {
  const tune = climbDials(2, from), traits = aiTraits(2, 0, 1, 1, tune);
  return { rank, from, tune, traits };
});
const flat = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) =>
  (value && typeof value === 'object' && !Array.isArray(value) ? flat(value, prefix + key + '.')
    : [[prefix + key, value]]));
for (const part of ['tune', 'traits']) {
  const names = new Set(rows.flatMap((row) => flat(row[part]).map(([key]) => key)));
  console.log(`--- ${part}: ${rows.map((row) => row.rank.padStart(9)).join('')}`);
  for (const name of names) {
    const values = rows.map((row) => flat(row[part]).find(([key]) => key === name)?.[1]);
    if (values.every((one) => typeof one !== 'number' && typeof one !== 'boolean')) continue;
    const text = values.map((one) => (typeof one === 'number' ? one.toFixed(3) : String(one)).padStart(9)).join('');
    const moves = values.some((one) => one !== values[0]);
    console.log(`${moves ? '*' : ' '} ${name.padEnd(26)}${text}`);
  }
}
