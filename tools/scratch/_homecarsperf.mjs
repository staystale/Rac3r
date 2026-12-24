// _homecarsperf.mjs - the Story home's frame cost with N parked cars (?homecars), runs of each
// count interleaved: ms of the game's own renderer.frame call, mean and 95th percentile over a
// few seconds of the held hub. node tools/scratch/_homecarsperf.mjs [counts 1,12,100] [rounds 3]
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const COUNTS = (process.argv[2] || '1,12,100').split(',').map(Number);
const ROUNDS = Number(process.argv[3]) || 3;
const CARS = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 9 === 3).map((row) => row.id);
const storeOf = (count) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000,
  rep: 4, licences: [], owned: Array.from({ length: count }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: CARS[i % CARS.length], condition: 'fair', levels: stockLevels(CARS[i % CARS.length]) })),
  done: ['tc1', 'tc2'], tried: true, started: true } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const results = {};
for (let round = 0; round < ROUNDS; round++) for (const count of COUNTS) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), storeOf(count));
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&menu=1&loadscreen=0&night=0');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.evaluate(async (cars) => {
    (await import('/src/story/homes.ts')).HOMES[0].cars = cars;
  }, Math.max(12, count));
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(4000);
  const times = await page.evaluate(() => new Promise((done) => {
    const renderer = window.__game.renderer, real = renderer.frame, spent = [];
    renderer.frame = (...args) => {
      const began = performance.now();
      const out = real.apply(renderer, args);
      spent.push(performance.now() - began);
      return out;
    };
    setTimeout(() => {
      renderer.frame = real;
      done(spent);
    }, 6000);
  }));
  const sorted = [...times].sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  (results[count] ||= []).push({ mean, p95: sorted[Math.floor(sorted.length * 0.95)],
    frames: times.length });
  console.log(`round ${round + 1} cars=${count} frames=${times.length} mean=${mean.toFixed(2)} ms `
    + `p95=${sorted[Math.floor(sorted.length * 0.95)].toFixed(2)} ms`);
  await context.close();
}
for (const count of COUNTS) {
  const runs = results[count], avg = (key) => runs.reduce((a, b) => a + b[key], 0) / runs.length;
  console.log(`SUMMARY cars=${count}: mean ${avg('mean').toFixed(2)} ms, p95 ${avg('p95').toFixed(2)}`
    + ` ms over ${runs.length} runs`);
}
await browser.close();
server.stop?.();
process.exit(0);
