// _spritehash32.mjs - a picture hash of car sprites, to prove a change draws nothing else: every
// roster car at its stock levels, every race version at its race levels, and the hill climb
// cars' roads at a grid of ENGINE x BODY levels (the rest stock). Writes {token: hash} JSON.
// node tools/scratch/_spritehash32.mjs out.json
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] || 'tools/scratch/_spritehash32.json';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  const hashes = await page.evaluate(async () => {
    const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts');
    const lv = await import('/src/carlevels.ts'), lk = await import('/src/upgradelooks.ts');
    const ls = await import('/src/levelspec.ts'), rv = await import('/src/raceversions.ts');
    const r = window.__game.renderer, result = {};
    const hashOf = (spec) => {
      const pic = r.pixelCarWithWheels(spec), canvas = pic.c || pic.canvas || pic;
      const url = canvas.toDataURL();
      let h = 5381;
      for (let i = 0; i < url.length; i++) h = ((h * 33) ^ url.charCodeAt(i)) >>> 0;
      return h + ':' + url.length;
    };
    const specAt = (id, key, levels) => ({ ...cars.applyLivery(veh.makeCar(id).spec, null),
      ...(levels ? { ...(ls.levelSpecOf(key, levels) || {}), looks: lk.looksOf(id, levels) } : {}) });
    for (const row of cars.ROSTER) result[row.id + '@stock'] = hashOf(specAt(row.id, row.id, null));
    for (const key of Object.keys(rv.RACE_VERSIONS)) {
      const id = rv.roadIdOf(key), levels = lv.rallyLevels(key);
      if (cars.ROSTER.some((row) => row.id === id)) result[key + '@race'] = hashOf(specAt(id, key, levels));
    }
    const grid = ['pugoat-405mi16', 'ordi-kwattro', 'pugoat-208r4', 'lanced-evo9', 'escourt-cossie',
      'suzooki-escoodo'];
    for (const id of grid) {
      if (!cars.ROSTER.some((row) => row.id === id)) continue;
      for (let engine = 1; engine <= 10; engine++) {
        for (let body = 1; body <= 10; body++) {
          const levels = { ...lv.stockLevels(id), engine, body };
          result[id + '@E' + engine + 'B' + body] = hashOf(specAt(id, id, levels));
        }
      }
    }
    return result;
  });
  writeFileSync(out, JSON.stringify(hashes));
  console.log('saved ' + out + ' ' + Object.keys(hashes).length + (errors.length ? ' | PAGE ERRORS ' + errors.slice(0, 2).join(' | ') : ''));
} finally { await browser.close(); server.stop(); }
