// _tpshow.mjs - prints a _trailpop.mjs output file as a per-kind table
import { readFileSync } from 'node:fs';
const o = JSON.parse(readFileSync(process.argv[2], 'utf8'));
console.log(JSON.stringify(o.cfg), 'wallS', o.wallS, 'ai', o.ai, 'view', o.view.join(','), 'ppm', o.ppm);
console.log('peak per pool', JSON.stringify(o.peak), 'peakAll', o.peakAll, 'meanFill', o.meanFill);
const kinds = new Set([...Object.keys(o.thrown), ...Object.keys(o.early), ...Object.keys(o.live)]);
for (const k of kinds) {
  const t = o.thrown[k] || {}, e = o.early[k] || {}, l = o.live[k] || {};
  const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
  const ed = (who, w) => (e[who] && e[who][w]) || 0;
  console.log(k.padEnd(18), 'thrown you', t.you || 0, 'ai', t.ai || 0, '| live you', l.you || 0, 'ai', l.ai || 0,
    '| EARLY you on', ed('you', 'on'), 'off', ed('you', 'off'), '| ai on', ed('ai', 'on'), 'off', ed('ai', 'off'),
    '| aifar off', ed('aifar', 'off'), 'thrown aifar', t.aifar || 0, '| none on', ed('none', 'on'), 'off', ed('none', 'off'), '(total', sum(Object.values(e).flatMap((v) => Object.values(v))) , ')');
}
console.log('timeline [s,pool0,pool1]', JSON.stringify(o.line));
console.log('first on-screen early drops', JSON.stringify(o.detail.slice(0, 5)));
