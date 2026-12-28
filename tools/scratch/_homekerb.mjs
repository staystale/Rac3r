// _homekerb.mjs - a home's parked cars as the game's own parked cars (Level.bays, real car sprites)
// against the same cars as the drawn shell props, and against none: the whole frame's cost (the rAF
// callback: sim and draw) at the held home, mean and 95th percentile, runs interleaved, at both
// phone sizes with the home's menu open and shut.
// node tools/scratch/_homekerb.mjs [home terrace|caravan] [rounds 2] [seconds 8]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const HOME = process.argv[2] || 'terrace';
const ROUNDS = Number(process.argv[3]) || 2, SECONDS = Number(process.argv[4]) || 8;
// the cars that are the ones swapped: the terrace's kerb cars, the caravan park's old cars
const SWAPPED = HOME === 'terrace' ? (bay) => bay.lot === 'street' : (bay) => !!bay.carPaint;
const SIZES = [[390, 844], [844, 390]];
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: 24 }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair',
    levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const results = {};
for (let round = 0; round < ROUNDS; round++) for (const [width, height] of SIZES) {
 for (const isShut of [false, true]) for (const variant of ['real', 'shells', 'none']) {
  const context = await browser.newContext({ viewport: { width, height },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((data) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((now) => {
      const began = performance.now();
      try { cb(now); } finally { window.__work.push(performance.now() - began); }
    });
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
    + '&storyhub=1&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=0'
    + (HOME === 'caravan' ? '' : `&homeshow=${HOME}`));
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.evaluate(async ([which, home]) => {
    const { sceneOf } = await import('/src/world/levels/homes/scene.ts');
    const scene = sceneOf(home), bays = scene.bays, props = scene.props;
    const isSwapped = home === 'terrace' ? (bay) => bay.lot === 'street' : (bay) => !!bay.carPaint;
    if (which !== 'real') scene.bays = () => bays().filter((bay) => !isSwapped(bay));
    if (which === 'shells') scene.props = () => [...props(), ...bays().filter(isSwapped)
      .map((bay) => ({ kind: 'parkedcar', x: bay.x, y: bay.y, rot: bay.heading,
        col: bay.carPaint || '#8f949c' }))];
  }, [variant, HOME]);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === '" + (HOME === 'caravan' ? 'storyhub' : 'storyhub-' + HOME) + "' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  if (isShut) await page.addStyleTag({ content: '#menu, .hmenu, .hstrip { display: none !important; }' });
  const times = await page.evaluate((seconds) => new Promise((done) => {
    window.__work.length = 0;
    setTimeout(() => done([...window.__work]), seconds * 1000);
  }), SECONDS);
  const sorted = [...times].sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  (results[`${width}x${height} ${isShut ? 'menu shut' : 'menu open'} ${variant}`] ||= []).push({ mean, p95: sorted[Math.floor(sorted.length * 0.95)] });
  console.log(`round ${round + 1} ${width}x${height} ${isShut ? 'shut' : 'open'} ${variant}: frames ${times.length} mean ${mean.toFixed(2)} ms `
    + `p95 ${sorted[Math.floor(sorted.length * 0.95)].toFixed(2)} ms`);
  await context.close();
 }
}
for (const [variant, runs] of Object.entries(results)) {
  const avg = (key) => runs.reduce((a, b) => a + b[key], 0) / runs.length;
  console.log(`SUMMARY ${variant}: mean ${avg('mean').toFixed(2)} ms, p95 ${avg('p95').toFixed(2)} ms`);
}
await browser.close();
server.stop?.();
process.exit(0);
