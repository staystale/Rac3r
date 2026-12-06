// _g2fam.mjs: one car of each engine family driven 8 s (ArrowUp held): the family the game picked,
// sources alive, and how often each loop's playbackRate tracks rpm / pointRpm (within 15 %).
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  const cars = [['em3-e46', 'six'], ['ordi-arr8', 'ten'], ['volvoh-850t5r', 'five'],
    ['pollo-6r', 'three'], ['citrone-2cv', 'twin'], ['trabunt-601', 'twostroke'],
    ['tesla-m3', 'ev'], ['track-rwd', 'six'], ['hatch-fwd', 'i4']];
  for (const [car, want] of cars) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await gotoGame(page, srv.url + '/?menu=0&guide=0');
    await page.mouse.click(422, 195);
    await page.evaluate((id) => window.__game.launch('thruston', id, {}), car);
    await page.waitForFunction(() => window.__game.audio.newSound, null, { timeout: 15000 });
    await page.keyboard.down('ArrowUp');
    let tracked = 0, total = 0, minSrc = 99, maxSrc = 0, last = null;
    for (let n = 0; n < 16; n++) {
      await page.waitForTimeout(500);
      const got = await page.evaluate(() => ({ ns: window.__game.audio.newSound, rpm: window.__game.car.rpm }));
      last = got.ns;
      minSrc = Math.min(minSrc, got.ns.sources); maxSrc = Math.max(maxSrc, got.ns.sources);
      for (const [, point, rate] of got.ns.rates) {
        total++;
        const clamped = Math.max(got.ns.points[0] * 0.5, Math.min(got.rpm, got.ns.points[got.ns.points.length - 1] * 1.6));
        const want = Math.max(0.35, Math.min(3, clamped / got.ns.points[point]));
        if (Math.abs(rate - want) < 0.15 * rate + 0.05) tracked++;
      }
    }
    await page.keyboard.up('ArrowUp');
    const ok = last.family === want && tracked >= total * 0.9 && minSrc >= 4 && errs.length === 0;
    if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'FAIL', car.padEnd(14), 'family', last.family, '(want ' + want + ') variant', last.variant,
      'sources', minSrc + '-' + maxSrc, 'rate tracks rpm', tracked + '/' + total, 'shots', JSON.stringify(last.shots), errs.length ? errs.join('|') : '');
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
