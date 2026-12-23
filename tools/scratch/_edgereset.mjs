// _edgereset.mjs - ?openedge in the real game: a car thrown 246 m past the floor edge at speed
// is put back by the normal reset 250 m out, with nothing new on screen. For each level the car
// is placed 246 m out heading outward; after a few seconds it must be back near its road (or the
// spawn), game.notice empty.
// LEVELS=knobhill,lab node tools/scratch/_edgereset.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
for (const level of (process.env.LEVELS || 'knobhill').split(',')) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0&night=0`
    + '&openedge=1', { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((id) => window.__game.launch(id, 'hatch-fwd', { ai: 0, laps: 1 }), level);
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  const result = await page.evaluate(async () => {
    const bounds = await import('/src/world/bounds.ts');
    const game = window.__game;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    const startX = bounds.FX1 + 246, startY = (bounds.FY0 + bounds.FY1) / 2;
    Object.assign(game.car, { x: startX, y: startY, heading: 0, vx: 25, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
    let farthest = 0, backAfter = null;
    const began = performance.now();
    while (performance.now() - began < 9000) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      farthest = Math.max(farthest, game.car.x - bounds.FX1);
      if (game.car.x < bounds.FX1 + 100 && backAfter === null) backAfter = performance.now() - began;
    }
    return { farthest: Math.round(farthest), backAfterMs: backAfter && Math.round(backAfter),
      now: [Math.round(game.car.x), Math.round(game.car.y)], notice: game.notice || null,
      edge: Math.round(bounds.FX1) };
  });
  console.log('EDGERESET', level, JSON.stringify(result), 'page errors', errors.length);
  await context.close();
}
await browser.close();
process.exit(0);
