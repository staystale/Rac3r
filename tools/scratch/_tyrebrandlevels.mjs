// _tyrebrandlevels.mjs - ?tyrebrand on levels with tyre stacks: a picture beside the first stack
// with the switch off and on, how many stacks and which brands, and the frame cost (ms the game
// work takes a frame, CPU x4, car parked beside the stacks), off and on, alternating.
// node tools/scratch/_tyrebrandlevels.mjs [levelIds, comma separated] -> tools/scratch/tyrebrand-shots/
// CPU=4 DSF=2 ROUNDS=2
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./tyrebrand-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LEVELS = (process.argv[2] || 'naffcar,grass-track,stage-sahara-sandpants').split(',');
const CPU = Number(process.env.CPU || 4), DSF = Number(process.env.DSF || 2);
const ROUNDS = Number(process.env.ROUNDS || 2);

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** One run: the level with the switch on or off, the car beside its first stack. */
async function run(levelId, isOn, shotName) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((now) => {
      const began = performance.now();
      try { cb(now); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${levelId} ${isOn}: ${err}`));
  const client = await context.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(`${server.url}/?touch=1&guide=0&level=${levelId}&car=hatch-rwd&night=0`
    + `&tyrebrand=${isOn ? 1 : 0}`);
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(6000);
  const found = await page.evaluate(async () => {
    const game = window.__game, list = game.cones.list;
    const stacks = list.filter((obj) => obj.kind === 'tyrestack' || obj.kind === 'tyre');
    const brands = {};
    for (const obj of stacks) brands[obj.brand || 'none'] = (brands[obj.brand || 'none'] || 0) + 1;
    const first = stacks[Math.floor(stacks.length / 2)];
    if (first) {
      const vehicle = await import('/src/vehicle.ts');
      vehicle.reset(game.car, first.x - 5, first.y + 4, 0);
    }
    return { count: stacks.length, brands };
  });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__work.length = 0; });
  await page.waitForTimeout(6000);
  const work = await page.evaluate(() => [...window.__work].sort((a, b) => a - b));
  const at = (share) => +work[Math.min(work.length - 1, Math.floor(work.length * share))].toFixed(2);
  if (shotName) await page.screenshot({ path: `${OUT}${shotName}.png` });
  await context.close();
  return { found, frames: work.length, median: at(0.5), p95: at(0.95) };
}

for (const levelId of LEVELS) {
  const rows = { off: [], on: [] };
  for (let round = 0; round < ROUNDS; round++) for (const isOn of [false, true]) {
    const result = await run(levelId, isOn, round === 0 ? `level-${levelId}-${isOn ? 'on' : 'off'}` : '');
    rows[isOn ? 'on' : 'off'].push(result);
  }
  console.log(levelId, 'stacks', JSON.stringify(rows.on[0].found));
  console.log(levelId, 'work ms off', JSON.stringify(rows.off.map((r) => [r.frames, r.median, r.p95])),
    'on', JSON.stringify(rows.on.map((r) => [r.frames, r.median, r.p95])));
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
console.log('pictures in', OUT);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
