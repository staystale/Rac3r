// n28-pics.mjs - writes the "PIC name base64" lines of a job's output as pictures and prints the
// rest: node tools/scratch/n28-pics.mjs OUTPUT.txt FOLDER PREFIX
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [from, folder, prefix = ''] = process.argv.slice(2);
mkdirSync(folder, { recursive: true });
for (const line of readFileSync(from, 'utf8').split(/\r?\n/)) {
  const match = /^PIC (\S+) (\S+)$/.exec(line);
  if (!match) { console.log(line.slice(0, 900)); continue; }
  writeFileSync(folder + '/' + prefix + match[1] + '.jpg', Buffer.from(match[2], 'base64'));
}
