// _tpsum.mjs - one-line totals of _trailpop.mjs output files (early drops by owner / on screen)
import { readFileSync } from 'node:fs';
const sumOf = (obj) => Object.values(obj).reduce((acc, val) => acc + val, 0);
for (const file of process.argv.slice(2)) {
  const out = JSON.parse(readFileSync(file, 'utf8'));
  const early = { you: { on: 0, off: 0 }, ai: { on: 0, off: 0 }, aifar: { on: 0, off: 0 },
    none: { on: 0, off: 0 } };
  for (const kind of Object.values(out.early)) for (const [who, where] of Object.entries(kind)) {
    for (const [spot, num] of Object.entries(where)) {
      early[who] ??= { on: 0, off: 0 };
      early[who][spot] += num;
    }
  }
  let onAll = 0, offAll = 0, thrown = 0;
  for (const who of Object.values(early)) { onAll += who.on; offAll += who.off; }
  for (const kind of Object.values(out.thrown)) thrown += sumOf(kind);
  const kinds = Object.fromEntries(Object.entries(out.thrown).map(([kind, val]) => [kind, sumOf(val)]));
  console.log(file.replace(/.*_tp-/, ''), 'peaks', JSON.stringify(out.peak), 'meanFill', out.meanFill,
    'roomCalls', out.roomCalls, '| early total', onAll + offAll, 'ON SCREEN', onAll,
    'yours', early.you.on + early.you.off, 'ai-on', early.ai.on + early.aifar.on + early.none.on,
    '| thrown', thrown, JSON.stringify(kinds));
}
