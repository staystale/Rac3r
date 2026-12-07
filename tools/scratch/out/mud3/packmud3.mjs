// packmud3.mjs: mud3 page (standard template, CARDS only): mud-4 split into events, plus more sloppy wet single events
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const T = readFileSync('../../index.html', 'utf8'), src = JSON.parse(readFileSync('../raw/sources.json', 'utf8')), [dir, repoDir] = process.argv.slice(2);
const files = readdirSync('../mud3').filter((f) => f.endsWith('.wav')).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const evt4 = files.filter((f) => f.startsWith('mud-evt-4-')), more = files.filter((f) => f.startsWith('mud-new-'));
const NOTE = { 573937: 'a foot squishing in wet mud', 194456: 'a wet slop and plop', 519456: 'sloppy water', 445968: 'a slimy squelch', 617590: 'wet "flarp" slop', 508179: 'walking through mud, a squelchy step', 627006: 'walking in mud', 445109: 'a mud splat' };
const B = (f, l) => [[f, l || 'Play']];
const cards = [
  { code: 'A', title: 'MUD 4 cut into its events', what: 'mud-4 (the mud footsteps) split into its separate squelch and slap events, one short file each, with a 4 ms fade-in and short tails. For random one-shots on mud. Each peaks at -3 dBFS.', ask: 'Which are clean enough?', options: evt4.map((f, i) => [`${i + 1}`, B(f)]) },
  { code: 'B', title: 'MORE sloppy wet squelches', what: 'Single events cut from more sloppy, squelchy recordings, each with a 4 ms fade-in and a short tail, peak -3 dBFS.', ask: 'Which are right?', options: more.map((f) => { const m = f.match(/mud-new-(\d+)-(\d+)/); return [`${NOTE[m[1]]} (${m[2]})`, B(f)]; }) },
];
const s = T.indexOf('const CARDS = ['), e = T.indexOf('\n];', s) + 3, page = T.slice(0, s) + 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';' + T.slice(e);
let list = 'MUD 3 (worker/i-surfaces). Single events (4 ms fade-in, short tail, peak -3 dBFS), 22050 Hz mono, from real recordings (Freesound previews, default client header), all CC0 (no credit needed).\nmud-evt-4-N = events of the mud footsteps 840086 (Ultra-Edward), the owner\'s mud 4.\n';
for (const id of Object.keys(NOTE)) { const r = src[id]; if (more.some((f) => f.includes(`-${id}-`))) list += `mud-new-${id}-N <- ${r.title} by ${r.author}, ${r.licence}, ${r.page}\n`; }
for (const d of [dir, repoDir]) { mkdirSync(d, { recursive: true }); for (const f of files) copyFileSync(`../mud3/${f}`, `${d}/${f}`); writeFileSync(`${d}/index.html`, page); writeFileSync(`${d}/LIST.txt`, list); }
console.log(evt4.length, more.length);
