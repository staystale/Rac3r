// packsplash.mjs: splash-sfx page (standard template, CARDS only)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const T = readFileSync('../../index.html', 'utf8'), src = JSON.parse(readFileSync('../raw/sources.json', 'utf8')), [dir, repoDir] = process.argv.slice(2);
const SRC = { 'splash-puddle': ['563021', '398032', '487826', '381698', '487825'], 'splash-ford': ['335622', '194969', '381699', '424930', '572425'], 'splash-crawl': ['235625', '154879', '342932', '627004', '803665'] };
const NOTE = { 563021: 'a puddle splash', 398032: 'a plain splash', 487826: 'a car drive-through splash', 381698: 'a car through a burst water main', 487825: 'a car drive-through splash (long)', 335622: 'a car driving through a ford', 194969: 'a car going through a ford', 381699: 'a car through a burst water main (long)', 424930: 'a ford wash (flowing water)', 572425: 'a car on a wet splashy street', 235625: 'water sloshing', 154879: 'a slow water slosh', 342932: 'wading in shallow water', 627004: 'walking through water', 803665: 'wading a small river' };
const B = (f) => [[f, 'Play']];
const card = (code, title, what, kind) => ({ code, title, what, ask: 'Which are right?', options: SRC[kind].map((id, i) => [`${i + 1}: ${NOTE[id]}`, B(`${kind}-${i + 1}.wav`)]) });
const cards = [card('A', 'PUDDLE: a tyre hits a shallow puddle at speed', 'Short splashes, 0.9 to 1.2 s, peak -3 dBFS.', 'splash-puddle'),
  card('B', 'FORD: driving through deeper water', 'Sustained wash loops, 4.1 to 4.5 s, a crossfaded seam, about -22 dB RMS.', 'splash-ford'),
  card('C', 'CRAWL: slowly through water', 'Gentle sloshing loops, 5 s, a crossfaded seam, quieter (-28 dB RMS).', 'splash-crawl')];
const s = T.indexOf('const CARDS = ['), e = T.indexOf('\n];', s) + 3, page = T.slice(0, s) + 'const CARDS = ' + JSON.stringify(cards, null, 1) + ';' + T.slice(e);
let list = 'SPLASH SOUNDS (for ?watersplash). Real recordings (Freesound previews, default client header), 22050 Hz mono. A = one-shots peak -3 dBFS; B and C = steady loops with a 0.5 s crossfaded seam.\n\n';
for (const [kind, ids] of Object.entries(SRC)) ids.forEach((id, i) => { const r = src[id]; list += `${kind}-${i + 1}.wav <- ${r.title} by ${r.author}, ${r.licence}, ${r.page}${/BY/.test(r.licence) ? '  [CREDIT NEEDED]' : ''}\n`; });
for (const d of [dir, repoDir]) { mkdirSync(d, { recursive: true }); for (const f of readdirSync('../splash')) copyFileSync(`../splash/${f}`, `${d}/${f.replace('splash-puddle-', 'splash-puddle-').replace(/^splash-/, 'splash-')}`); writeFileSync(`${d}/index.html`, page); writeFileSync(`${d}/LIST.txt`, list); }
