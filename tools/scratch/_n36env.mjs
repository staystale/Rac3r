// _n36env.mjs LIST SCRIPT: runs a node check with the switches of a link list set (as the PC job cannot set 140).
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const [list, script] = process.argv.slice(2);
for (const kv of fs.readFileSync(list, 'utf8').trim().split(/[&,]/)) { const [k, v] = kv.split('='); process.env[k.toUpperCase()] = v ?? '1'; }
process.argv.splice(2, 2);
await import(pathToFileURL(process.cwd() + '/' + script).href);
