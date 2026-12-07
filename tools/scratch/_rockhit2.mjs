import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';
const id = process.env.STAGE || 'sardinia', srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const errors = [], page = await openPage(browser, srv.url, id, errors, `&${process.env.QUERYFLAG || id + '=1'}&looserocks=1&noaudio=1&skip=world,ground,car`);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([level]) => window.__game.launch(level, 'rally-4x4', { ai: 0 }), [id]);
  await page.waitForTimeout(400);
  const out = await page.evaluate(() => {
    const game = window.__game, car = game.car, list = game.cones.list, log = [];
    const live = list.find((c) => c.kind === 'stonemid' && !game.level.solids.some((s) => Math.hypot(s.x - c.x, s.y - c.y) < 12));
    car.x = live.x - 10; car.y = live.y; car.heading = 0; car.vx = 14; car.vy = 0;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    for (let i = 0; i < 10; i++) { window.__rt.step(8); log.push([+car.x.toFixed(1), +car.y.toFixed(1), +live.x.toFixed(2), +live.y.toFixed(2), live.asleep, live.mass, live.r, +(car.z || 0).toFixed(2)].join(' ')); }
    return { kinds: Object.keys(live).join(','), log };
  });
  console.log(JSON.stringify(out, null, 0).slice(0, 900));
} finally { await browser.close(); srv.stop(); }
