// _n31runlink.mjs - runs a node check with the switches of the morning link (tools/scratch/_n31q10.txt)
// set as environment variables, as the check tools read them: node tools/scratch/_n31runlink.mjs tools/x.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const list = readFileSync(new URL('./_n31q10.txt', import.meta.url), 'utf8').trim().split(',');
const env = { ...process.env, CHALLENGES: '1' };
for (const item of list) {
  const [name, value] = item.split('=');
  env[name.toUpperCase()] = value ?? '1';
}
const run = spawnSync(process.execPath, process.argv.slice(2), { env, stdio: 'inherit' });
process.exit(run.status ?? 1);
