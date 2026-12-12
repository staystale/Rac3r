// _flatlook.mjs - the ground of each level at the start, the same zoom, 844x390 and 390x844, for the
// "WRC levels look flat" check. node tools/scratch/_flatlook.mjs [outdir] [levels,comma]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const out = process.argv[2] || 'tools/scratch/out/flatlook';
const LEVELS = (process.argv[3] || 'sardinia,ouninpohja,safari,acropolis,turini,knobhill,stage-llanfairsheepdip').split(',');
mkdirSync(out, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
for (const [W, H] of [[844, 390], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (error) => console.log('ERR', error.message));
  await gotoGame(page, `${server.url}/?pc=1&menu=0&guide=0&rules=0&noaudio=1&sardinia=1&ouninpohja=1&safari=1&acropolis=1&turini=1`);
  await page.mouse.click(W / 2, H / 2);
  await page.waitForTimeout(600);
  for (const id of LEVELS) {
    await page.evaluate(async (id) => {
      const st = await import('/src/game/state.ts');
      st.shared.started = true;
      window.__game.launch(id, 'hatch-fwd', { ai: 0 });
    }, id);
    await page.waitForTimeout(3500);
    await page.evaluate(() => window.__game.renderer.debugZoom(6));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${id}-${W}x${H}.png` });
    console.log(id, W, H);
  }
  await page.context().close();
}
await browser.close(); server.stop();
