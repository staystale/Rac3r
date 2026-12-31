// n61-table.mjs - the flights of a folder side by side, switch off against on: over all runs, the
// flight's length, every hold of any phase, and what painting the land cost.
// node tools/scratch/n61-table.mjs dir [dir ...]
import { readdirSync, readFileSync } from 'node:fs';

const flights = new Map();
for (const dir of process.argv.slice(2)) for (const name of readdirSync(dir)) {
  const found = /^(on|off)-(\w+)-caravan(-x\d+)?-r(\d+)-(in|out)\.json$/.exec(name);
  if (!found) continue;
  const [, side, level, cpu = '', , way] = found, { rows, stats } = JSON.parse(readFileSync(
    `${dir}/${name}`, 'utf8'));
  const flown = rows.filter((row) => row.phase && row.phase !== 'ready');
  const gaps = flown.slice(1).map((row, index) => ({ ms: row.t - flown[index].t, phase: row.phase }));
  const over = (least) => gaps.filter((gap) => gap.ms > least).length;
  const longest = gaps.reduce((most, gap) => (gap.ms > most.ms ? gap : most), { ms: 0 });
  const key = `${level}${cpu} ${way}`, list = flights.get(key) ?? { off: [], on: [] };
  const phases = {}, missed = {};
  for (const { ms, phase } of gaps) {
    if (ms > 34) phases[phase] = (phases[phase] ?? 0) + 1;
    if (ms > 25) missed[phase] = (missed[phase] ?? 0) + 1;
  }
  const tapped = rows.filter((row) => row.phase === 'ready');
  list[side].push({ held: rows.filter((row, index) => index && rows[index - 1].phase === 'ready'
      && row.t - rows[index - 1].t > 34).length,
    ready: tapped.length ? flown[0].t - tapped[0].t : 0, s: (flown.at(-1).t - flown[0].t) / 1000, 25: over(25), 34: over(34),
    50: over(51), longest, stats, phases, missed, broken: stats.dropped });
  flights.set(key, list);
}
const one = (values, digits = 0) => values.map((value) => value.toFixed(digits)).join('/');
for (const [key, sides] of [...flights].sort()) {
  console.log(`\n${key}`);
  for (const side of ['off', 'on']) {
    const runs = sides[side];
    if (!runs.length) continue;
    const of = (read) => runs.map(read), per = (name) => one(of(({ stats }) => (stats[name] ?? 0)
      / Math.max(1, stats.stripsPainted)), 0);
    console.log(`  ${side.padEnd(3)} s ${one(of((run) => run.s), 1)} | over 25: ${one(of((run) =>
      run[25]))} | over 34: ${one(of((run) => run[34]))} | over 50: ${one(of((run) => run[50]))
    } | longest ${of(({ longest }) => `${longest.ms.toFixed(0)} ${longest.phase}`).join(', ')}`);
    console.log(`      over 25 by phase ${of(({ missed }) => JSON.stringify(missed)
      .replace(/[{}"]/g, '')).join(' / ')}`);
    console.log(`      over 34 by phase ${of(({ phases }) => JSON.stringify(phases)
      .replace(/[{}"]/g, '')).join(' / ')}; dropped ${one(of((run) => run.broken))}; ms from tap to climb ${
      one(of((run) => run.ready))} (over 34 in it ${of((run) => run.held).join('/')}); waits ${one(of(({ stats }) => stats.waits))}, fields slowed ${
      one(of(({ stats }) => stats.slowed))}; sheets the menu made ${
      one(of(({ stats }) => stats.ahead ?? 0))}; machine ${one(of(({ stats }) => stats.load ?? 0))
    }`);
    console.log(`      strips ${one(of(({ stats }) => stats.stripsPainted))}; ms a strip: sheet ${
      per('sheetMs')}, land ${per('landMs')}, strip ${per('stripMs')}; slices ${one(of(({ stats }) =>
      stats.pieces ?? 0))}, longest ${one(of(({ stats }) => stats.pieceMost ?? 0), 1)
    } (sheet ${one(of(({ stats }) => stats.sheetMost ?? 0), 1)}, land ${one(of(({ stats }) =>
      stats.landMost ?? 0), 1)}, strip ${one(of(({ stats }) => stats.stripMost ?? 0), 1)}); MB ${
      one(of(({ stats }) => stats.mostStripMb + stats.mostSheetMb + stats.denseMb))}`);
    const idle = of(({ stats }) => stats.idle ?? {});
    const each = (name, digits) => one(idle.map((had) => had[name] ?? 0), digits);
    console.log(`      the menu or home before it, left alone: frames ${each('frames')}, mean ${
      each('mean', 1)} ms, over 25: ${each('over25')}, over 34: ${each('over34')}, longest ${
      each('longest')}, own work ${each('work', 1)} ms a frame; painted ahead since the start ${
      each('aheadMs')} ms, longest piece ${each('aheadMost', 1)}`);
    console.log(`      race: ${idle.map((had) => had.race || '-').join(' / ')}`);
  }
}
