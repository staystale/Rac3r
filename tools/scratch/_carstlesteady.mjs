// _carstlesteady.mjs - THE STEADY FRAME COST of levels, warmed up (?carstle): each level is
// loaded, left WARM seconds (its ground tiles painted, the JIT warm), then the rAF callback's mean
// and 95th percentile are taken for SECONDS. 844x390 at 2x, software GL, as _carstleshots.mjs.
// node tools/scratch/_carstlesteady.mjs <level ids, comma> [warm 20] [seconds 30]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const IDS = (process.argv[2] || 'storyhub-carstle-a-track').split(',');
const WARM = Number(process.argv[3] || 20), SECONDS = Number(process.argv[4] || 30);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const id of IDS) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (frame) => raf((now) => {
      const began = performance.now();
      try { frame(now); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
    + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(422, 195);
  await page.waitForTimeout(WARM * 1000);
  const out = await page.evaluate((seconds) => new Promise((done) => {
    window.__work.length = 0;
    setTimeout(() => {
      const work = [...window.__work].sort((one, two) => one - two);
      done({ frames: work.length, meanMs: +(work.reduce((sum, ms) => sum + ms, 0) / work.length).toFixed(2),
        p95Ms: +work[Math.floor(work.length * 0.95)].toFixed(2) });
    }, seconds * 1000);
  }), SECONDS);
  console.log(id, JSON.stringify(out));
  await context.close();
}
await browser.close();
server.stop?.();
process.exit(0);
