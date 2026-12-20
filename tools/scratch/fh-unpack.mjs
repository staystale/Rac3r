// fh-unpack.mjs - writes the pictures of an fh-shots.mjs B64=1 log: node fh-unpack.mjs log outDir
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [log, dir] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const line of readFileSync(log, 'utf8').split(/\r?\n/)) {
  const [tag, name, data] = line.trim().split(' ');
  if (tag === 'PNG' && data) { writeFileSync(`${dir}/${name}`, Buffer.from(data, 'base64')); console.log(name); }
}
