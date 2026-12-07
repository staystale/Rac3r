// _rockhit.mjs: a car drives into a loose stone made of a small rock (?looserocks): the stone moves, the car goes on.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';
const id = process.env.STAGE || 'sardinia', srv = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const errors = [], page = await openPage(browser, srv.url, id, errors, `&${process.env.QUERYFLAG || id + '=1'}&looserocks=1&noaudio=1&skip=world,ground,car`);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(([level]) => window.__game.launch(level, 'rally-4x4', { ai: 0 }), [id]);
  await page.waitForTimeout(400);
  const out = await page.evaluate(() => {
    const game = window.__game, car = game.car, list = game.cones.list;
    const clear = (c) => !game.level.solids.some((s) => Math.hypot(s.x - c.x, s.y - c.y) < 12) && !list.some((o) => o !== c && o.kind !== 'tapepost' && Math.hypot(o.x - c.x, o.y - c.y) < 8);
    const picks = list.filter((c) => c.kind === 'stonemid' && clear(c)).slice(0, 8);
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    let moved = 0; const dist = [];
    for (const live of picks) {
      const start = { x: live.x, y: live.y };
      car.x = live.x - 10; car.y = live.y; car.heading = 0; car.vx = 14; car.vy = 0;
      for (let i = 0; i < 6; i++) window.__rt.step(8);
      const d = Math.hypot(live.x - start.x, live.y - start.y);
      dist.push(+d.toFixed(1)); if (d > 0.3) moved++;
    }
    return { tried: picks.length, moved, dist, bigRocksLeft: game.level.props.filter((p) => p.kind === 'rock').length, looseStones: list.filter((c) => /^stone/.test(c.kind)).length };
  });
  console.log(id, JSON.stringify(out), errors.slice(0, 2).join('|'));
} finally { await browser.close(); srv.stop(); }
