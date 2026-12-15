// cy-maptable.mjs - prints cy-map.mjs's output as a table: node cy-maptable.mjs <file>
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
for (const R of [...new Set(rows.map((r) => r.R))]) { console.log('R', R);
  for (const V of [...new Set(rows.map((r) => r.V))]) console.log('  V', V, rows.filter((r) => r.R === R && r.V === V).map((r) => `${r.aim}deg:${r.heldPct}%@${r.v}/a${r.a_lat}`).join('  ')); }
