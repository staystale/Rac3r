// _g2lift.mjs: lift-cycle drive (hold ArrowUp 3.5 s, release 1.2 s, x10) with no switches:
// whooshes and blow-offs per car.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const car of ['hatch-fwd', 'saxo-vtr', 'transfit-van']) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await gotoGame(page, srv.url + '/?menu=0&guide=0');
    await page.mouse.click(422, 195);
    await page.evaluate((id) => window.__game.launch('thruston', id, {}), car);
    await page.waitForFunction(() => window.__game.audio.newSound, null, { timeout: 15000 });
    await page.waitForTimeout(1500);
    for (let n = 0; n < 10; n++) {
      await page.keyboard.down('ArrowUp'); await page.waitForTimeout(3500);
      await page.keyboard.up('ArrowUp'); await page.waitForTimeout(1200);
    }
    const got = await page.evaluate(() => window.__game.audio.newSound);
    console.log(car.padEnd(14), 'family', got.family, 'sources', got.sources, 'variant', got.variant, 'whooshes', got.whooshes, 'shots', JSON.stringify(got.shots), 'errs', errs.length ? errs.join('|') : 'none');
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
