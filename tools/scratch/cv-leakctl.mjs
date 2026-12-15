// cv-leakctl.mjs - control for cv-qualify's restarts: the heap after GC over REPS restarts of the same
// level with ?driftevent OFF (the game as it was), idle SECS each. CHECK_PORT=8194 REPS=6 SECS=50
import { startServer, launchBrowser } from '../lib/browser.mjs';
const REPS = Number(process.env.REPS ?? 6), SECS = Number(process.env.SECS ?? 50);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&drift=1`);
await page.waitForFunction('window.__game', null, { timeout: 30000 });
await page.waitForTimeout(1500);
const heaps = [];
for (let rep = 0; rep < REPS; rep++) {
  await page.evaluate((ai) => window.__game.launch('ebisoo', 'drift-s13', { ai, diff: 2 }), Number(process.env.AI ?? 0));
  await page.waitForTimeout(SECS * 1000);
  await cdp.send('HeapProfiler.collectGarbage');
  heaps.push(Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize / 1024));
}
console.log('heapKB per restart, driftevent off:', heaps.join(' '));
await browser.close(); server.stop?.();
