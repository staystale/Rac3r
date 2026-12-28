// woodroadbake.mjs - bakes the wood deck's road loops (tools/lib/woodroadfx.mjs) into
// assets/sound/woodroad/ and lists them in assets/sound/manifest.json ("woodroad"), changing
// nothing else of the manifest. node tools/woodroadbake.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bakeWoodroad } from './lib/woodroadfx.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const path = root + 'assets/sound/manifest.json';
const text = readFileSync(path, 'utf8');
const manifest = JSON.parse(text);
const rows = bakeWoodroad(root, manifest);
const indent = /^\{\n( +)"/.exec(text)?.[1].length ?? 1;
writeFileSync(path, JSON.stringify(manifest, null, indent) + (text.endsWith('\n') ? '\n' : ''));
for (const row of rows) console.log(row.name, row.seconds + ' s', 'rms ' + row.rms.toFixed(4));
