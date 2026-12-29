// _carstlecost.mjs - WHAT COSTS FRAME TIME ON A CARSTLE TRACK (?carstle): the rAF callback's mean
// cost (ms, as _carstleshots.mjs FRAMES) for the track as it is, then with one part of the level
// cleared at a time (paint, barriers, lamps, props, zones, covers, solids), each for SECONDS.
// node tools/scratch/_carstlecost.mjs [a] [seconds 20] [dsf 1]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'a', SECONDS = Number(process.argv[3] || 20);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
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
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${KEY}-track`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(422, 195);
await page.waitForTimeout(3500);
const cost = () => page.evaluate((seconds) => new Promise((done) => {
  window.__work.length = 0;
  setTimeout(() => {
    const work = [...window.__work].sort((one, two) => one - two);
    done({ frames: work.length, meanMs: +(work.reduce((sum, ms) => sum + ms, 0) / work.length).toFixed(2) });
  }, seconds * 1000);
}), SECONDS);
await page.waitForTimeout(90000);
console.log('as it is (warm 90 s)', JSON.stringify(await cost()));
// each part emptied IN PLACE (the arrays the renderer holds: world/state.ts and the level's own)
// for a window, then put back
const PARTS = ['PAINT', 'PROPS', 'ZONES', 'BUMPS', 'barriers', 'lamps', 'covers', 'cones'];
for (const part of PARTS) {
  const had = await page.evaluate(async (name) => {
    const state = await import('/src/world/state.ts');
    const list = state[name] || window.__game.level[name];
    window.__kept = [...list];
    list.length = 0;
    return window.__kept.length;
  }, part);
  console.log('without', part, '(' + had + ')', JSON.stringify(await cost()));
  await page.evaluate(async (name) => {
    const state = await import('/src/world/state.ts');
    const list = state[name] || window.__game.level[name];
    list.push(...window.__kept);
  }, part);
}
console.log('as it is again', JSON.stringify(await cost()));
await browser.close();
server.stop?.();
process.exit(0);
