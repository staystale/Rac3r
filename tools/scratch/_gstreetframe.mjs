// _gstreetframe.mjs - FRAME COST OF A STREET RACE FIELD (?streetraces; S5): ms of the game's own
// frame callback (its rAF callback), CPU x4 (the phone stand-in), median / p95 / mean of 600
// frames, for a street race of GF_RIVALS rivals with traffic and litter on. The FPS readout is
// meaningless here: this times the callback. GF_RIVALS=3,20 node tools/scratch/_gstreetframe.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const fields = (process.env.GF_RIVALS || '3,20').split(',').map(Number);
const server = await startServer(), browser = await launchBrowser();
try {
  for (const rivals of fields) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.log('PAGE ERROR', String(error).slice(0, 100)));
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.__work = [];
      window.requestAnimationFrame = (callback) => raf((time) => {
        const began = performance.now();
        try { callback(time); } finally { window.__work.push(performance.now() - began); }
      });
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU || 4) });
    await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`,
      { timeout: 120000 });
    await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
    await page.evaluate(async (count) => {
      const street = await import('/src/story/streetrace.ts');
      window.__game.launch('highway', 'hatch-fwd', { ai: count, diff: 1, aiCars: 'class',
        aiTune: street.streetTune(1, 300), road: 'motorway', scenery: 'countryside',
        traffic: 0.6, litter: 0.5, finish: 'km5' });
    }, rivals);
    await page.waitForTimeout(8000);
    await page.mouse.click(422, 195);
    await page.evaluate(() => { window.__work.length = 0; window.__game.setAutopilot?.(true); });
    await page.waitForFunction('window.__work.length > 650', null, { timeout: 280000 });
    const work = await page.evaluate(() => window.__work.slice(50, 650));
    work.sort((first, second) => first - second);
    const mean = work.reduce((sum, ms) => sum + ms, 0) / work.length;
    console.log(JSON.stringify({ rivals, frames: work.length, medianMs: +work[300].toFixed(2),
      p95Ms: +work[570].toFixed(2), meanMs: +mean.toFixed(2) }));
    await context.close();
  }
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
