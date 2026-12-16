import fs from 'fs';
const load = (p) => fs.readFileSync(p, 'utf8').split('\n').filter((l) => l[0] === '{').map((l) => { const d = JSON.parse(l); delete d.msTick; delete d.wallS; delete d.yields; return JSON.stringify(d); });
const a = load(process.argv[2]), b = load(process.argv[3]);
a.forEach((line, i) => console.log(i, line === b[i] ? 'SAME' : 'DIFF'));
