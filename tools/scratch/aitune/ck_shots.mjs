// ck_shots.mjs (worker CK) - pictures of the worst failures: the car parked ON the road at the failure's
// road metre, 844x390. node ck_shots.mjs outdir  (CHECK_PORT=8193)
import { startServer, launchBrowser, gotoGame } from '../../lib/browser.mjs';
const out = process.argv[2];
const SPOTS = [['fafe', 2030, 10.3], ['turini', 481, 12.4], ['corsica', 2100, 20], ['estonia', 1000, 20], ['dakar-3', 3700, 17], ['moanaco', 1000, 0]];
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const [lv, at, off] of SPOTS) {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
    page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&dev=1&estonia=1&seed=1`);
    await page.evaluate(([l]) => window.__game.launch(l, 'rally-4x4', { ai: 0 }), [lv]);
    await page.mouse.click(420, 200);
    await page.waitForTimeout(4000);
    await page.evaluate(async ([a]) => {
      const T = await import('/src/world/tyrewall.ts'); const g = window.__game; const sub = (await import('/src/world/state.ts')).LEVEL.subtrack;
      const p = T.onTrack(sub, a, 0, {}); g.car.x = p.x; g.car.y = p.y; g.car.heading = p.rot; g.car.vx = g.car.vy = 0;
    }, [at]);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/ck-${lv}-${at}.png` });
    console.log('shot', lv, at, off);
    await page.close();
  }
} finally { await browser.close(); server.stop(); }
