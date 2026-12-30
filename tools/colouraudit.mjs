// colouraudit.mjs - THE COLOUR AUDIT (owner 12-15: "every car should have 3 colours" that each show).
// A coverage test (CLAUDE.md simulation rule 12). For EVERY roster car, with EVERY switch on, at
// three build states (stock levels; the race build for a road version = its rally / RX levels;
// every level 10 = all the upgrade parts), the car's real sprite is painted three times in the
// game: its stock colours, then SECOND (trim) changed, then THIRD changed; the pixels that differ
// are counted. A slot that changes under THRESHOLD pixels is DEAD. Exits 1 on any dead slot.
//
//   (in verify, with --quiet: the summary only; ~15 s)
//   CHECK_PORT=8193 node tools/colouraudit.mjs [--quiet] [--out list.txt] [--threshold N] [--only id,id]
//                                              [--set colours3] [--off colours3]
//
// THRESHOLD (default 6 px): a mirror pair is 4 px and a wing end plate 2 px, which no one sees as
// "the colour shows"; a real part (a roof, a stripe, flares, a wing) is dozens of pixels. The
// counts are printed so the number can be argued with.
// FIXED LIVERY (told apart by data, not by a list): a car whose BODY colour change moves under
// FIXED_SHARE of its opaque pixels - its painter covers the player's colours on purpose with
// colours of its own (a sponsor livery). Those are listed apart and are not failures. A car
// whose body colour shows but whose second / third does not is DEAD, never a fixed livery.
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i < 0 ? dflt : args[i + 1]; };
const THRESHOLD = Number(opt('threshold', 6)), FIXED_SHARE = 0.25, OUT = opt('out', '');
const QUIET = args.includes('--quiet'), ONLY = opt('only', ''), OFF = new Set(opt('off', '').split(',').filter(Boolean));

// every switch on (src/core/fixes.ts atLoad names), as thumbcheck.mjs does
const FIXES = fs.readFileSync(new URL('../src/core/fixes.ts', import.meta.url), 'utf8');
const names = [...FIXES.matchAll(/^\s+([a-z0-9]+): atLoad\('/gm)].map((m) => m[1])
  .filter((name) => !OFF.has(name));
const query = names.map((name) => `${name}=1`).join('&');

const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let rows = [], errors = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${srv.url}/?pc=1&${query}`);
  // (every switch at once on a busy machine: the page alone took over a minute)
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  rows = await page.evaluate(async ({ only }) => {
    const cars = await import('/src/cars.ts'), lv = await import('/src/carlevels.ts'),
      ul = await import('/src/upgradelooks.ts');
    const R = window.__game.renderer, out = [];
    const alt = (cur) => (String(cur).toLowerCase() === '#e86fa8' ? '#2f6fd0' : '#e86fa8');
    const read = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const diff = (a, b) => {
      let n = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1]
        || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++;
      return n;
    };
    const ids = only ? only.split(',') : cars.CAR_IDS;
    const max = { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 };
    for (const id of ids) {
      const states = { stock: lv.levelsOf(id, undefined), max };
      const race = lv.rallyLevels(id);
      if (race) states.race = race;
      for (const [state, levels] of Object.entries(states)) {
        const make = (patch) => {
          const spec = cars.applyLivery(cars.spec(id), null);
          Object.assign(spec, patch);
          spec.looks = ul.looksOf(id, levels);
          return spec;
        };
        const base = make({}), spr = (spec) => { const s = R.pixelCar(spec); return read(s.c); };
        const a = spr(base);
        let opaque = 0;
        for (let i = 3; i < a.length; i += 4) if (a[i] > 0) opaque++;
        const s1 = diff(a, spr(make({ paint: alt(base.paint) })));
        const s2 = diff(a, spr(make({ trim: alt(base.trim) })));
        const s3 = diff(a, spr(make({ third: alt(base.third) })));
        out.push({ id, state, opaque, s1, s2, s3, paint: base.paint, trim: base.trim,
          third: base.third, looks: base.looks || '' });
      }
    }
    return out;
  }, { only: ONLY });
} finally {
  await browser.close();
  srv.stop();
}
if (errors.length) console.log('page errors:', errors.join(' | '));

// the verdicts
const lines = [], fixed = new Map(), dead = [];
for (const row of rows) {
  row.fixed = row.s1 < FIXED_SHARE * row.opaque;
  row.dead2 = row.s2 < THRESHOLD; row.dead3 = row.s3 < THRESHOLD;
  const tag = row.fixed ? 'FIXED-LIVERY' : (row.dead2 || row.dead3
    ? 'DEAD' + (row.dead2 ? ' slot2' : '') + (row.dead3 ? ' slot3' : '') : 'ok');
  lines.push(`${row.id.padEnd(26)} ${row.state.padEnd(5)} body ${String(row.s1).padStart(4)} `
    + `slot2 ${String(row.s2).padStart(4)} slot3 ${String(row.s3).padStart(4)} of `
    + `${String(row.opaque).padStart(5)} px  ${tag}`);
  if (row.fixed) fixed.set(row.id, row);
  else if (row.dead2 || row.dead3) dead.push(row);
}
const ids = [...new Set(rows.map((row) => row.id))];
const deadIds = (key, state) => new Set(dead.filter((row) => row[key]
  && (!state || row.state === state)).map((row) => row.id));
const summary = [
  `colouraudit: ${ids.length} cars, ${rows.length} states, ${names.length} switches on, `
  + `threshold ${THRESHOLD} px, fixed livery = body change under ${FIXED_SHARE * 100}% of the sprite`,
  `DEAD slot 2: ${deadIds('dead2').size} cars (${deadIds('dead2', 'stock').size} at stock)`,
  `DEAD slot 3: ${deadIds('dead3').size} cars (${deadIds('dead3', 'stock').size} at stock)`,
  `DEAD either: ${new Set(dead.map((row) => row.id)).size} cars`,
  `FIXED LIVERY (not failures): ${fixed.size}: ${[...fixed.keys()].join(' ')}`,
];
const text = summary.join('\n') + '\n\n' + lines.join('\n') + '\n';
if (OUT) fs.writeFileSync(OUT, text);
console.log(OUT || QUIET ? summary.join("\n") + (OUT ? `\nfull list: ${OUT}` : "") : text);
if (dead.length || errors.length) process.exitCode = 1;
