// _afaudio.mjs - worker AF: hunt the rare "[car sim] audio.update threw" - the menu demo, then many session swaps
// (launch / back to the menu demo / launch another), at 390x844, console errors and the stack head logged.
// CHECK_PORT=8183 node tools/scratch/_afaudio.mjs [rounds] [extra query]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const rounds = Number(process.argv[2] || 20), extra = process.argv[3] || '';
const srv = await startServer(); const b = await launchBrowser(); let hits = 0;
try {
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push('PAGEERR ' + e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await gotoGame(page, srv.url + '/?touch=1&menu=1&guide=0' + extra);
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { timeout: 60000, polling: 250 });
  const combos = [['naffcar', 'rally-4x4'], ['thruston', 'hatch-rwd'], ['slidden-hill', 'rally-4x4'], ['knobhill', 'rally-4x4']];
  for (let r = 0; r < rounds; r++) {
    await page.waitForTimeout(700 + (r * 137) % 900);   // the demo runs a random while
    const [lv, car] = combos[r % combos.length];
    await page.evaluate(([lv, car]) => window.__game.launch(lv, car, { ai: 3 }), [lv, car]);
    await page.waitForTimeout(300 + (r * 211) % 1500);
    if (r % 2) await page.evaluate(() => { const g = window.__game; if (g.toMenu) g.toMenu(); });
  }
  await page.waitForTimeout(1500);
  console.log('rounds', rounds, 'errors', errs.length); for (const e of errs.slice(0, 8)) console.log(' ', e.slice(0, 400));
} finally { await b.close(); srv.stop(); }
