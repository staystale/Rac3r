// _diagtable.mjs - the table of _feltdiag.mjs runs. node tools/scratch/_diagtable.mjs <file.jsonl>
import { readFileSync } from 'node:fs';
for (const line of readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean)) {
  const r = JSON.parse(line);
  if (r.error) { console.log(r.mode, r.seed, r.felt, 'ERROR', r.error); continue; }
  const ai = r.ai.map((a) => `${a.vMean}/${a.vMin}/${a.slowS}s f${a.fMin}-${a.fMean}`).join('  ');
  console.log(`${r.mode} s${r.seed} ${r.felt ? 'ON ' : 'off'} patch ${r.path.patchShare} mu ${r.path.muMean} plan ${r.path.planMean} | ${ai}`);
}
