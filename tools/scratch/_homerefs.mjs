// _homerefs.mjs - what each home's sound should measure on its own bus: the unweighted RMS (dBFS) of
// the game's table rendered offline (beds plus one-shots, no cars or police), 2 seeds of 60 s, and,
// when DEMO is a folder of the demo3 mixes (01-caravan.mp3 ...), of those mixes' day and night halves.
// env: HOMESOUND_LIBS, HOMESOUND_SRC; DEMO=<folder>
//   node tools/scratch/_homerefs.mjs
import { RATE, readSource } from '../lib/homesoundlib.mjs';
import { buildPools, buildTakes } from '../lib/homesoundstems.mjs';
import { gameTable, HOMES } from '../lib/homesoundhomes.mjs';
import { renderBeds, renderShots } from '../lib/homesoundmix.mjs';

const rms = (sig) => { let sum = 0; for (const val of sig) sum += val * val; return 10 * Math.log10(sum / sig.length + 1e-12); };
const stuff = { pools: await buildPools(), takes: await buildTakes() };
const table = gameTable(), ids = Object.keys(HOMES);
const lines = [];
for (const [idx, home] of ids.entries()) {
  const gameId = Object.keys(table)[idx];
  for (const when of ['day', 'night']) {
    const levels = [];
    for (const seed of ['a', 'b']) {
      const spec = table[gameId][when];
      const bed = renderBeds(stuff.pools, spec.beds, 60, `${gameId}-${when}-${seed}`);
      const shots = renderShots(stuff.takes, spec.shots, 60, `${gameId}-${when}-${seed}`, false);
      const mix = bed.map((val, i) => val + (shots.left[i] + shots.right[i]) / 2);
      levels.push(rms(mix.slice(RATE * 2, RATE * 58)));
    }
    let demo = '';
    if (process.env.DEMO) {
      const file = `${process.env.DEMO}/0${idx + 1}-${home}.mp3`;
      const sig = await readSource(file), from = when === 'day' ? 2 : 63, to = when === 'day' ? 58 : 118;
      demo = `  demo3 ${rms(sig.slice(Math.round(from * RATE), Math.round(to * RATE))).toFixed(1)}`;
    }
    lines.push(`${gameId.padEnd(9)} ${when.padEnd(5)} table ${((levels[0] + levels[1]) / 2).toFixed(1)}${demo}`);
  }
}
console.log(lines.join('\n'));
