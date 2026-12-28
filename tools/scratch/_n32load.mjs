// _n32load.mjs - does a page with a switch load: the time to window.__game and every page / console
// error, with and without ?halflight=1, at night in rain, 844x390 (what comebackcheck's sideways
// scene opens). Measure only.
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer();
for (const extra of ['', '&halflight=1', '', '&halflight=1']) {
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push('page: ' + err.message));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text().slice(0, 150)); });
    const began = Date.now();
    await page.goto(`${server.url}/?touch=1&guide=0&rules=0&noaudio=1&menu=0&loadscreen=0&night=0.8&rain=0.6${extra}`);
    let ok = true;
    try { await page.waitForFunction(() => !!window.__game, null, { polling: 50, timeout: 150000 }); } catch { ok = false; }
    console.log(`${extra || 'plain'}: ${ok ? 'loaded' : 'NOT loaded'} in ${((Date.now() - began) / 1000).toFixed(1)} s, errors: ${errors.length ? errors.slice(0, 3).join(' || ') : 'none'}`);
  } finally { await browser.close(); }
}
server.stop();
