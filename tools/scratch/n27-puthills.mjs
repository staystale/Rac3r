// n27-puthills.mjs - writes the hills of n27-fit-out.txt into the Laguna Seka spec.
import fs from 'node:fs';
const lines = fs.readFileSync('tools/scratch/n27-fit-out.txt', 'utf8').split('\n');
const bumps = JSON.parse(lines[3]);
const text = bumps.map((b) => `    { kind: '${b.kind}', x: ${b.x}, y: ${b.y}, r: ${b.r}, ${b.kind === 'hump' ? 'h' : 'd'}: ${b.h ?? b.d} },`).join('\n');
const file = 'src/world/levels/lagunaseca-venue.ts';
let src = fs.readFileSync(file, 'utf8');
src = src.replace(/  hills: \[\n[\s\S]*?\n  \],/, `  hills: [\n${text}\n  ],`);
src = src.replace(/fitted as \d+ hump/, `fitted as ${bumps.length} hump`).replace(/NED heights fitted as \d+ hills/, `NED heights fitted as ${bumps.length} hills`);
fs.writeFileSync(file, src);
console.log(bumps.length);
