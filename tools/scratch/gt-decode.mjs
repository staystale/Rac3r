// gt-decode.mjs <log> <outdir>: writes each "PNG name base64" line of a pc-run log as a file
import { readFileSync, writeFileSync } from 'node:fs';
const [log, out] = process.argv.slice(2);
let count = 0;
for (const line of readFileSync(log, 'utf8').split(/\r?\n/)) {
  const match = /^PNG (\S+) (\S+)/.exec(line);
  if (!match) continue;
  writeFileSync(`${out}/${match[1]}`, Buffer.from(match[2], 'base64'));
  count++;
}
console.log(count, 'pictures');
