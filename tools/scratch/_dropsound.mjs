// _dropsound.mjs - DOWNLOADS THAT FAIL: every sound file is refused for the first BLOCK_S seconds
// (default 4; past every quick refetch), then let through. Do the sounds come in by themselves?
// BLOCK_S=999 refuses them for good: the same check must then say MISSING.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser(), BLOCK_S = +(process.env.BLOCK_S || 4);
const page = await browser.newPage({ viewport: { width: 860, height: 860 } });
page.on('pageerror', (err) => console.log('ERROR', err.message));
let refused = 0, until = Infinity;
await page.route('**/assets/sound/**', (route) => {
  if (Date.now() < until) { refused++; return route.abort(); }
  return route.continue();
});
try {
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&rules=0`);
  await page.waitForTimeout(800);
  await page.mouse.click(430, 430);
  until = Date.now() + BLOCK_S * 1000;
  await page.evaluate(() => window.__game.launch('brands-snatch-indy', 'hatch-rwd', { ai: 3, laps: 5 }));
  for (let at = 0; at < 6; at++) {
    await page.waitForTimeout(5000);
    console.log(`${(at + 1) * 5} s`, await page.evaluate(async () => {
      const [engine, liquid, crash] = await Promise.all(['audionew', 'audioliquid', 'audiocrash'].map((name) => import(`/src/${name}.ts`)));
      const voice = engine.newSoundDebug();
      return JSON.stringify({ engine: voice && voice.points.length ? 'IN' : 'MISSING', liquid: liquid.liquidReady() ? 'IN' : 'MISSING', crash: crash.crashBankDebug().state });
    }));
  }
  console.log('refused', refused);
} finally { await browser.close(); server.stop(); }
console.log('DONE');
