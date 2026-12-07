// packmud4.mjs: mud4 page (standard template, CARDS only): foley squish / squeeze / squelch single events
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const T = readFileSync('../../index.html', 'utf8'), src = JSON.parse(readFileSync('../raw/sources.json', 'utf8')), [dir, repoDir] = process.argv.slice(2);
const files = readdirSync('../mud4').filter((f) => f.endsWith('.wav')).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const NOTE = { 575333: 'squishing gel between hands', 802616: 'squishes for mud, fruit and blood', 575332: 'squeezing a wet sponge in a bowl', 571471: 'squeezing a big wet sponge', 516866: 'a wet sponge squeezed', 547446: 'squelching', 441526: 'water gloops and glops', 649982: 'a squelch sound effect', 221089: 'squishy oobleck goo' };
const options = files.map((f) => { const m = f.match(/mud-foley-(\d+)-(\d+)/); return [`${NOTE[m[1]]} (${m[2]})`, [[f, 'Play']]]; });
const cards = [{ code: 'A', title: 'MUD FOLEY: squish, squeeze, squelch', what: 'Single events from foley recordings: squeezing wet sponges, squishing gel and goo, squelches and gloops. No footsteps, no talking. 0.15 to 0.63 s each, 4 ms fade-in and short tails, peak -3 dBFS.', ask: 'Which are right for mud?', options }];
const s = T.indexOf('const CARDS = ['), e = T.indexOf('\n];', s) + 3, page = T.slice(0, s) + 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';' + T.slice(e);
let list = 'MUD 4 (worker/i-surfaces). Foley squish / squeeze / squelch single events (22050 Hz mono, 4 ms fade-in, short tail, peak -3 dBFS) from real recordings (Freesound previews, default client header), all CC0 (no credit needed).\n';
for (const id of Object.keys(NOTE)) if (files.some((f) => f.includes(`-${id}-`))) { const r = src[id]; list += `mud-foley-${id}-N <- ${r.title} by ${r.author}, ${r.licence}, ${r.page}\n`; }
for (const d of [dir, repoDir]) { mkdirSync(d, { recursive: true }); for (const f of files) copyFileSync(`../mud4/${f}`, `${d}/${f}`); writeFileSync(`${d}/index.html`, page); writeFileSync(`${d}/LIST.txt`, list); }
console.log(files.length, 'events');
