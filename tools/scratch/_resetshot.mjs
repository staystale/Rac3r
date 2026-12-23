// _resetshot.mjs - PICTURES OF RESET: a level driven by the demo driver for 8 s, the car stopped
// 25 m off the road (turned square away and driven out), a picture, RESET, a picture.
// OUT=<dir> LEVEL=slidden-hill QUERY="&openedge=1" node tools/scratch/_resetshot.mjs 844x390
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const out = process.env.OUT || 'tools/scratch/resetshots';
const level = process.env.LEVEL || 'slidden-hill';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
  isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
  + (process.env.QUERY || ''), { timeout: 120000 });
await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 3 }), level);
await page.waitForTimeout(6000);
await page.mouse.click(WIDTH / 2, HEIGHT / 2);
await page.evaluate(async () => {
  const lab = await import('/src/lab.ts');
  const { createAutoDriver } = await import('/src/ai/autodrive.ts');
  const game = window.__game, sub = game.level.subtrack;
  const driver = createAutoDriver(sub);
  game.input.update = () => driver.drive(game.car);
  await new Promise((resolve) => setTimeout(resolve, 8000));
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const hit = lab.querySubtrack(sub, game.car.x, game.car.y);
  const centre = lab.onTrack(sub, hit.trackDist, 0, {}), across = lab.onTrack(sub, hit.trackDist, 1, {});
  const sign = ((game.car.x - centre.x) * (across.x - centre.x)
    + (game.car.y - centre.y) * (across.y - centre.y)) < 0 ? -1 : 1;
  game.car.heading = Math.atan2((across.y - centre.y) * sign, (across.x - centre.x) * sign);
  game.input.update = () => ({ steer: 0, throttle: 0.7, brake: 0, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
  for (let i = 0; i < 80; i++) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (lab.querySubtrack(sub, game.car.x, game.car.y).dist > 25) break;
  }
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
  await new Promise((resolve) => setTimeout(resolve, 1500));
});
fs.writeFileSync(`${out}/${level}-before-${WIDTH}x${HEIGHT}.png`, await page.screenshot());
const where = await page.evaluate(async () => {
  const lab = await import('/src/lab.ts');
  const game = window.__game, sub = game.level.subtrack;
  const before = lab.querySubtrack(sub, game.car.x, game.car.y);
  const record = game.car._driven ? { dist: Math.round(game.car._driven.dist),
    sinceM: Math.round(game.car._driven.sinceM), held: !!game.car._driven.held } : null;
  const joker = game.lastOnJoker ? Math.round(game.lastOnJoker.along) : null;
  game.reset();
  await new Promise((resolve) => setTimeout(resolve, 1200));
  const after = lab.querySubtrack(sub, game.car.x, game.car.y);
  return { before: Math.round(before.trackDist), offM: +before.dist.toFixed(1),
    after: Math.round(after.trackDist), record, lastOnJoker: joker, lap: Math.round(sub.totalDist) };
});
fs.writeFileSync(`${out}/${level}-after-${WIDTH}x${HEIGHT}.png`, await page.screenshot());
console.log('RESETSHOT', level, JSON.stringify(where));
await browser.close();
process.exit(0);
