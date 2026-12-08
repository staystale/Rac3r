// _carsaudit-page.mjs - builds the VEHICLE AUDIT page (scratch; PLAN ONLY: nothing in the game is changed)
// from the node screen (_caraudit.mjs: provenance, class, who names each car, a handling screen) and
// the browser's sprite stats (_carsaudit-stats.mjs: each sprite's pixels, colours, whether its painter
// is its own) plus the verdicts below, which are judgements from reading the rows and the numbers.
//   node tools/scratch/_carsaudit-page.mjs <audit.json> <stats.json> <out dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [AUDIT, STATS, OUT] = process.argv.slice(2);
const audit = JSON.parse(readFileSync(AUDIT, 'utf8')), stats = JSON.parse(readFileSync(STATS, 'utf8'));
const byId = new Map(audit.map((car) => [car.id, car]));
const statsOf = new Map(stats.map((row) => [row.id, row]));

// [id, group, based on, what is wrong, recommendation, note]
const FLAGGED = [
  // ---- the generic painter: the early cars' bodies are one shell by body kind, not the real car's shape
  ['mini-fwd', 'GENERIC LOOK', 'Mini Cooper S 1275 (Mk1), 1960s classic', 'drawn by the generic body painter, the smallest sprite in the game bar the Atom and the Seven; its row has figures but no source', 'REDO', 'a classic and an icon: rebuild the look and check the numbers, as the Super Trucks'],
  ['muscle-rwd', 'GENERIC LOOK', 'Chevrolet Chevelle SS 454 LS6 (1970)', 'generic painter; the numbers are researched (450 hp gross, 4MT). On dirt a quick wheel step at 80 km/h ends 53 deg sideways (under power, as a Chevelle would)', 'REDO', 'a classic muscle car; look first'],
  ['saloon-rwd', 'GENERIC LOOK', 'BMW 330i (E46)', 'generic painter, the numbers researched', 'REDO', 'a well-known car: look'],
  ['estate-4x4', 'GENERIC LOOK', 'Volvo V70 R (2004)', 'generic painter, the numbers researched', 'REDO', 'look'],
  ['wrz-awd', 'GENERIC LOOK', 'Subaru Impreza WRX STI (GD, 2005)', 'generic painter; the rally car everyone knows', 'REDO', 'look; coasting past the limit on dirt ends 16 deg, fine'],
  ['lambo-awd', 'GENERIC LOOK', 'Lamborghini Huracan LP 610-4', 'generic painter for a supercar', 'REDO', 'look'],
  ['rx-super', 'GENERIC LOOK', 'Ford Fiesta RX (World RX supercar)', 'generic painter; the other RX cars have their own looks', 'REDO', 'look'],
  ['kit-2l', 'GENERIC LOOK', 'Peugeot 306 Maxi (F2 kit car, 1996)', 'generic painter; the only car in its class (Kit car 2.0 L)', 'REDO', 'look; do not cull: it is the class'],
  ['drift-s13', 'GENERIC LOOK', 'Nissan Silvia S13, a pro drift build', 'generic painter; the only drift car; the 61 deg step-steer slip is the build working as meant', 'REDO', 'look only'],
  ['banger-f2', 'GENERIC LOOK', 'BriSCA F2 stock car (UK short oval)', 'generic painter, and the row describes "a 2-litre RWD saloon shell": the real F2 is an open single-seater stock car with a small body; no sources. Only car in its class', 'REDO', 'research the real car; or cull with the class'],
  ['tractor', 'GENERIC LOOK', 'JCB Fastrac 8330', 'generic painter; the figures are researched (348 hp, 11.4 t); the only tractor', 'REDO', 'look'],
  // ---- numbers that are placeholders
  ['mikra-r1', 'PLACEHOLDER NUMBERS', 'a "Nissan Micra R1" (no such published figures)', 'its row says "the entry rally car: a 1-litre turbo supermini ... slow, honest, a ladder rung": no real car, no sources; the only car in Rally up to 1.2 L', 'REDO', 'base it on a real entry rally car (the Micra, the Rally4 class) or drop with its class'],
  ['grass-special', 'PLACEHOLDER NUMBERS', 'an autograss special (Class 8-ish space-frame buggy)', 'no sources, only car in Grass track; one of the smallest sprites', 'REDO', 'research real autograss specials'],
  // ---- handling outliers (a step of the wheel at 80 km/h on tarmac ends sideways: the SSTs' fault)
  ['escourt-rs2000', 'HANDLING', 'Ford Escort Mk2 RS2000 (1975-80), 110 PS, 940 kg', 'a quick wheel step at 80 km/h on tarmac ends 38 deg sideways, with only 81 kW to blame', 'REDO', 'a classic; handling from real numbers, as the SSTs'],
  ['doge-challenga383', 'HANDLING', 'Dodge Challenger R/T 383 (1970)', 'step ends 53 deg sideways on tarmac, 34 deg in a hard turn under power', 'REDO', 'a classic muscle car; handling'],
  ['mxfiver-na', 'HANDLING', 'Mazda MX-5 NA (1989-97), 955 kg', 'step ends 20 deg sideways on tarmac', 'REDO', 'a classic; handling'],
  ['volvoh-240folk', 'HANDLING', 'Volvo 240 GL as a folkrace car', 'step ends 21 deg on tarmac (a rear-drive saloon with the light yaw the SSTs had)', 'KEEP', 'tune the yaw if the owner dislikes it; folkrace cars are tail-happy'],
  ['volvoh-740folk', 'HANDLING', 'Volvo 740 GL as a folkrace car', 'step ends 19 deg on tarmac', 'KEEP', 'as the 240'],
  ['honder-ess2000', 'HANDLING', 'Honda S2000 AP1 (1999-2003)', 'a hard turn under power ends 42 deg on tarmac: the real S2000 is known for snap oversteer', 'KEEP', 'as the real car'],
  ['seven-420r', 'HANDLING', 'Caterham Seven 420R (2015)', 'hard turn under power 31 deg, dirt step 27 deg: a 560 kg rear-drive roadster', 'KEEP', 'as the real car; one of the smallest sprites'],
  ['effing-tt', 'HANDLING', 'Ford F-150 trophy truck (SCORE)', 'step ended 21 / 37 / 15 deg on tarmac / dirt / gravel', 'REDO', 'DONE behind ?ttfeel (worker/g2-ttfeel): settles in 1.1 to 1.5 s'],
  // ---- low-detail sprites (fewest colours / least edge detail for their size)
  ['kiya-seed', 'LOW DETAIL', 'Kia cee\'d ED 1.6 (2007-09)', 'the lowest edge detail of any car (0.209 against a mean 0.368): a plain slab; a bland same-era 1.5-1.6 L hatch', 'CULL', 'owner\'s call: Hatch 1.5-1.6 L has 5 cars, 4 left'],
  ['darcia-sandyro', 'LOW DETAIL', 'Dacia Sandero Mk1 (2008-10)', 'a bland budget hatch; class Hatch 1.3-1.4 L', 'CULL', 'owner\'s call: the class has 6 cars, 5 left'],
  ['madza-free', 'LOW DETAIL', 'Mazda3 BK 1.6 (2003-06)', 'a bland same-era hatch', 'CULL', 'owner\'s call: Hatch 1.5-1.6 L 5 cars, 4 left'],
  ['tesla-m3', 'LOW DETAIL', 'Tesla Model 3 Long Range AWD', '11 colours on an 89 px sprite', 'KEEP', 'the only big electric car; look could use a pass'],
  ['saxo-vtr', 'LOW DETAIL', 'Citroen Saxo VTR 1.6', '12 colours', 'KEEP', 'researched; look could use a pass'],
  ['larder-kalina', 'LOW DETAIL', 'Lada Kalina Super 1600', '12 colours; its own row says "THIN: no Kalina S1600 sheet found"', 'REDO', 'numbers are thin: research or cull'],
  ['volvoh-850t5r', 'LOW DETAIL', 'Volvo 850 T-5R estate (1995-96)', 'low edge detail (0.214)', 'KEEP', 'look pass if time'],
  ['doge-chargah', 'LOW DETAIL', 'Dodge Charger R/T 1969', '12 colours on a 99 px sprite; also steps out on dirt', 'REDO', 'a classic muscle car; look and handling'],
  ['citrone-ds3rx', 'LOW DETAIL', 'Citroen DS3 RX Supercar', 'low edge detail (0.201)', 'KEEP', 'look pass if time'],
  // ---- super small old cars
  ['fyat-126', 'SUPER SMALL OLD', 'Fiat 126 650 (1977-87)', '3.05 m, 600 kg, 18 kW: the smallest and slowest car; its own look, sourced', 'KEEP', 'a classic icon; the City class has only 4 cars'],
  ['citrone-2cv', 'SUPER SMALL OLD', 'Citroen 2CV6 Special (1979-90)', '29 PS, 585 kg; sourced', 'KEEP', 'an icon'],
  ['trabunt-601', 'SUPER SMALL OLD', 'Trabant 601', '3.56 m, 615 kg; sourced', 'KEEP', 'an icon'],
  ['folks-beetel1200', 'SUPER SMALL OLD', 'Volkswagen Beetle 1200', '4.07 m, 800 kg; sourced', 'KEEP', 'an icon'],
  ['fyat-uno11', 'SUPER SMALL OLD', 'Fiat Uno 1.1 (1983-85)', '3.65 m; sourced', 'KEEP', 'a classic'],
  ['sixcento-kit', 'SUPER SMALL OLD', 'Fiat Seicento Sporting kit car (Group A)', '3.32 m, 735 kg; sourced to FIA homologation', 'KEEP', 'a real rally car'],
  ['suzooki-capuchino', 'SUPER SMALL OLD', 'Suzuki Cappuccino (1993-95)', '3.30 m kei sports car; 12 colours; sourced', 'KEEP', 'class Sports up to 1.2 L has 4 cars'],
  ['honder-beet', 'SUPER SMALL OLD', 'Honda Beat (1991-96)', '3.30 m kei sports car; sourced', 'KEEP', 'as the Cappuccino'],
  ['dyehatsu-copenn', 'SUPER SMALL OLD', 'Daihatsu Copen (2003-07)', '3.40 m kei sports car; sourced', 'KEEP', 'as the Cappuccino'],
];

mkdirSync(OUT + '/img', { recursive: true });
const rows = FLAGGED.map(([id, group, basedOn, problem, rec, note]) => {
  const car = byId.get(id), sprite = statsOf.get(id);
  if (!car || !sprite) throw new Error('no car ' + id);
  writeFileSync(`${OUT}/img/${id}.png`, Buffer.from(sprite.png.split(',')[1], 'base64'));
  return { id, group, basedOn, problem, rec, note, name: car.name, cls: car.classLabel, classSize: car.classSize,
    users: car.users, len: car.len, wid: car.wid, kg: car.mass, w: sprite.w, h: sprite.h, colours: sprite.colours,
    edge: sprite.edgeShare, own: sprite.ownLook };
});

const SCALE = 4, GROUPS = ['GENERIC LOOK', 'PLACEHOLDER NUMBERS', 'HANDLING', 'LOW DETAIL', 'SUPER SMALL OLD'];
const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const card = (row) => `<figure class="card ${row.rec.toLowerCase()}"><div class="spr" style="width:${row.h * SCALE}px;height:${row.w * SCALE}px"><img src="img/${row.id}.png" alt="${esc(row.name)}" style="width:${row.w * SCALE}px;height:${row.h * SCALE}px;left:${(row.h * SCALE - row.w * SCALE) / 2}px;top:${(row.w * SCALE - row.h * SCALE) / 2}px"></div><figcaption><b>${esc(row.name)}</b><br><span>${row.id}</span><br><em class="tag ${row.rec.toLowerCase()}">${row.rec}</em></figcaption></figure>`;
const section = (group) => `<h2>${group}</h2><div class="sheet">${rows.filter((row) => row.group === group).map(card).join('')}</div>`;
const table = (group) => `<h3>${group}</h3><table><tr><th>car</th><th>based on</th><th>what is wrong</th><th>rec.</th><th>class (cars)</th><th>named by</th></tr>${rows.filter((row) => row.group === group).map((row) => `<tr class="${row.rec.toLowerCase()}"><td><b>${esc(row.name)}</b><br><code>${row.id}</code><br>${row.len} x ${row.wid} m, ${row.kg} kg<br>sprite ${row.w}x${row.h} px, ${row.colours} colours${row.own ? '' : ', GENERIC painter'}</td><td>${esc(row.basedOn)}</td><td>${esc(row.problem)}<br><i>${esc(row.note)}</i></td><td><em class="tag ${row.rec.toLowerCase()}">${row.rec}</em></td><td>${esc(row.cls || '')} (${row.classSize})</td><td>${row.users.length ? esc(row.users.join(', ')) : 'nothing but its class'}</td></tr>`).join('')}</table>`;
const count = (rec) => rows.filter((row) => row.rec === rec).length;
const generic = stats.filter((row) => !row.ownLook).length;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RAC3R vehicle audit</title>
<style>
:root{--bg:#14161b;--card:#1e222a;--ink:#e8e6df;--dim:#9aa0a8;--redo:#e8a317;--cull:#d9534f;--keep:#5cb85c;--line:#2e333d}
@media (prefers-color-scheme: light){:root{--bg:#f3f1ea;--card:#fff;--ink:#1c1e22;--dim:#5f656d;--line:#d8d4c8}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,sans-serif;padding:16px}
h1{font-size:22px;margin:0 0 4px}h2{margin:28px 0 8px;font-size:17px;border-bottom:1px solid var(--line)}h3{font-size:15px;margin:22px 0 6px}
p,li{max-width:70ch}.dim{color:var(--dim)}
.sheet{display:flex;flex-wrap:wrap;gap:12px}
.card{margin:0;padding:8px;background:var(--card);border:2px solid var(--line);border-radius:6px;display:flex;flex-direction:column;align-items:center;max-width:330px}
.card.redo{border-color:var(--redo)}.card.cull{border-color:var(--cull)}.card.keep{border-color:var(--keep)}
.spr{position:relative;background:#5a7a4a;overflow:hidden}.spr img{position:absolute;image-rendering:pixelated;transform:rotate(-90deg)}
figcaption{text-align:center;font-size:13px;margin-top:6px}figcaption span{color:var(--dim);font-size:11px}
.tag{font-style:normal;font-weight:700;padding:1px 7px;border-radius:9px;font-size:12px;color:#111}.tag.redo{background:var(--redo)}.tag.cull{background:var(--cull)}.tag.keep{background:var(--keep)}
table{border-collapse:collapse;width:100%;font-size:13px;margin-bottom:8px}th,td{border:1px solid var(--line);padding:6px;vertical-align:top;text-align:left}th{background:var(--card)}
code{font-size:12px}
@media (max-width:700px){table,tr,td,th{display:block}tr{margin-bottom:10px;border:1px solid var(--line)}th{display:none}td{border:none;border-bottom:1px solid var(--line)}}
</style></head><body>
<h1>Vehicle audit: the under-done cars</h1>
<p class="dim">A PLAN ONLY (owner 12-08: "look for any other suspect under-done vehicles / cull any super small old cars ... if they're classics maybe keep them and redo them the same way"). Nothing has been culled or changed. ${stats.length} roster cars were checked; ${rows.length} are flagged below. REDO = a car worth keeping, rebuilt the research way. CULL = a bland filler the owner would not miss (the owner's call). KEEP = flagged, but fine. Sprites are the garage's own, wheels included, nose up, at x${SCALE}.</p>
<h2>What the screens found</h2>
<ul>
<li><b>${generic} of ${stats.length} cars have no painter of their own</b> (the early cars: the generic shell by body kind, not the real car's shape): ${stats.filter((row) => !row.ownLook).map((row) => row.id).join(', ')}. The other ${stats.length - generic} have one. These are the clearest "low effort" looks.</li>
<li><b>Numbers:</b> nearly every row names its real car and the figures (PS, Nm, kg, tyre size, Cd); the ones that do not are the placeholders (mikra-r1, grass-special, banger-f2) and one with its own "THIN" note (larder-kalina).</li>
<li><b>Handling screen</b> (the Super Trucks' test, a quick step of the wheel at 80 km/h and a hard turn under power at 60, on tarmac and dirt, all 178 cars, node-only): ${audit.filter((car) => car.screen.tarmac.stepEnd >= 10).length} cars end 10 deg or more sideways on tarmac after the step; the worst are the Challenger (53), the Silvia drift car (61, by design), the Escort RS2000 (38), the Volvo folkrace pair (19-21), the MX-5 (20) and the trophy truck (21, fixed behind ?ttfeel). Rear-drive power on dirt spins almost every high-power rear-drive car at 80 km/h; I did not flag those (a 300 hp rear-drive car does).</li>
<li><b>Sprite detail:</b> mean 16 colours and 0.37 edge share (colour changes per pixel); the flagged low-detail cars sit at 11-13 colours or an edge share under 0.22.</li>
<li><b>Verdicts:</b> ${count('REDO')} REDO, ${count('CULL')} CULL, ${count('KEEP')} KEEP.</li>
</ul>
<h2>Things the owner should know before culling</h2>
<ul>
<li>Cars that are the only one in their class: kit-2l (Kit car 2.0 L), mikra-r1 (Rally up to 1.2 L), banger-f2 (Stock car), grass-special (Grass track), drift-s13 (Drift), the tractor. Culling one removes the class from the garage and from VS races; I recommend REDO for all of them, not CULL.</li>
<li>The City class (2CV, Fiat 126, Trabant, Beetle) has exactly four cars: all classics, all sourced. Culling any thins it.</li>
<li>"Named by": several cars appear in ai/trafficCtx.ts (the traffic mix), roadrows.ts (the road versions' rows) or the limiter / turbo physics tables; a cull needs those edited. No level or championship names a car by id, only by class.</li>
</ul>
${GROUPS.map(section).join('')}
<h2>The details</h2>
${GROUPS.map(table).join('')}
</body></html>`;
writeFileSync(OUT + '/index.html', html);
writeFileSync(OUT + '/LIST.txt', `Vehicle audit (a plan; nothing changed). ${rows.length} flagged of ${stats.length}. Built by tools/scratch/_carsaudit-page.mjs from tools/scratch/_caraudit.mjs (node: provenance, class, users, a handling screen) and _carsaudit-stats.mjs (the garage's sprites).\n` + rows.map((row) => `${row.rec.padEnd(5)} ${row.id.padEnd(20)} ${row.group}: ${row.problem}`).join('\n') + '\n');
console.log(rows.length, 'flagged ->', OUT + '/index.html', 'REDO', count('REDO'), 'CULL', count('CULL'), 'KEEP', count('KEEP'));
