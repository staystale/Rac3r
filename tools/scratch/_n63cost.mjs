// _n63cost.mjs - THE CARSTLE'S TRACK WITH YOUR CARS STANDING BESIDE IT (?homegarage): the cost of a
// frame (the rAF callback: sim and draw; the renderer's own frame call) while the AI drives the
// laps (?autopilot) with 0, 100 and 250 cars at home; also how many standing cars are awake (among
// the traffic: drawn and in the contact pass) and how many pictures are kept.
// node tools/scratch/_n63cost.mjs [layouts a,b,c] [counts 0,100,250] [seconds 25]
// env: SIZE=440x746 PICS=dir (a picture each 6 s) NIGHT=1
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const KEYS = (process.argv[2] || 'a,b,c').split(','), COUNTS = (process.argv[3] || '0,100,250')
  .split(',').map(Number), SECONDS = Number(process.argv[4] || 25);
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
if (process.env.PICS) mkdirSync(process.env.PICS, { recursive: true });
const storeOf = (count, key) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: key, cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: Math.max(1, count) }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const ROUNDS = Number(process.env.ROUNDS || 1), RESULTS = {};
for (let round = 0; round < ROUNDS; round++) for (const key of KEYS) for (const count of COUNTS) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((store) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.__draw = [];
    window.requestAnimationFrame = (frame) => raf((now) => {
      const began = performance.now();
      try { frame(now); } finally { window.__work.push(performance.now() - began); }
    });
  }, storeOf(count, key));
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (err) => errors.push(`${key} ${count}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&homebuy=1&carstle=1&owncards=1&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0'
    + `&flylive=1&flyfields=1&noaudio=1&guide=0&autopilot=1&night=${process.env.NIGHT ? 1 : 0}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /THE CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)", null,
    { timeout: 180000 });
  await page.waitForTimeout(8000);
  // (the renderer's own frame call, apart from the whole callback: sim = callback - frame)
  await page.evaluate(() => {
    const renderer = window.__game.renderer, real = renderer.frame;
    renderer.frame = (...args) => {
      const began = performance.now();
      const out = real.apply(renderer, args);
      window.__draw.push(performance.now() - began);
      return out;
    };
  });
  const frames = [];
  const taken = await page.evaluate(() => { window.__work.length = 0; return performance.now(); });
  for (let second = 0; second < SECONDS; second += 6) {
    await page.waitForTimeout(6000);
    if (process.env.PICS) await page.screenshot({ path: `${process.env.PICS}/${key}-${count}-${second}.png` });
    frames.push(await page.evaluate(() => [window.__game.traffic.cars.length,
      window.__game.traffic.parked.length, Math.round(window.__game.car.x), Math.round(window.__game.car.y),
      Math.round(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6)]));
  }
  const work = await page.evaluate(() => [...window.__work].sort((one, two) => one - two));
  const draw = await page.evaluate(() => window.__draw.reduce((sum, ms) => sum + ms, 0)
    / Math.max(1, window.__draw.length));
  const mean = work.reduce((sum, ms) => sum + ms, 0) / work.length;
  console.log(`${key} cars=${count}: draw (renderer.frame) mean ${draw.toFixed(2)} ms; frames ${work.length} mean ${mean.toFixed(2)} ms, p95 `
    + `${work[Math.floor(work.length * 0.95)].toFixed(2)}, longest ${work[work.length - 1].toFixed(1)}; `
    + `[awake, standing, x, y, km/h] ${JSON.stringify(frames)}`);
  (RESULTS[key + ' ' + count] ||= []).push({ mean, draw, longest: work[work.length - 1],
    p95: work[Math.floor(work.length * 0.95)] });
  await context.close();
  void taken;
}
for (const [label, runs] of Object.entries(RESULTS)) {
  const avg = (key) => runs.reduce((sum, run) => sum + run[key], 0) / runs.length;
  console.log(`SUMMARY ${label} cars over ${runs.length} runs: callback ${avg('mean').toFixed(2)} ms, `
    + `draw ${avg('draw').toFixed(2)}, p95 ${avg('p95').toFixed(1)}, longest frame in each run `
    + runs.map((run) => run.longest.toFixed(0)).join('/'));
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
