// _h_nancar.mjs - which car goes non-finite? Knobhill, 19 AI, 60 s: every 100 ms every car's x, y,
// vx, vy, heading, and the first puff with a non-finite place are read.
import { startServer, launchBrowser } from '../lib/browser.mjs';
const srv = await startServer(), browser = await launchBrowser();
const seeds = (process.env.SEEDS || '2').split(',');
try {
  for (const seed of seeds) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => {
      window.__nan = { cars: [], puffBirth: null };
      const push0 = Array.prototype.push;
      Array.prototype.push = function (...items) {
        const item = items[0];
        if (!window.__nan.puffBirth && item && typeof item === 'object' && 'r0' in item
          && 'grow' in item && !Number.isFinite(item.x + item.y + item.vx + item.vy)) {
          window.__nan.puffBirth = JSON.stringify({ x: item.x, y: item.y, vx: item.vx, vy: item.vy,
            rgb: item.rgb, ai: item.ai, stack: new Error().stack.split('\n').slice(2, 6).join(' | ') });
        }
        return push0.apply(this, items);
      };
    });
    const page = await ctx.newPage();
    await page.goto(`${srv.url}/?touch=1&guide=0&menu=0&rules=0&level=knobhill&seed=${seed}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.evaluate(() => window.__game.launch('knobhill', 'rally-4x4', { ai: 19, rx: true }));
    await page.waitForTimeout(1500);
    await page.mouse.click(195, 422);
    await page.waitForTimeout(800);
    await page.evaluate(async () => {
      const game = window.__game, auto = await import('/src/ai/autodrive.ts');
      const driver = auto.createAutoDriver(game.level.subtrack);
      game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
      const start = performance.now();
      setInterval(() => {
        const cars = [['player', game.car], ...(game.ai || []).map((r, i) => ['ai' + i, r.car]),
          ...(game.traffic ? game.traffic.cars.map((c, i) => ['tr' + i, c]) : [])];
        for (const [name, car] of cars) {
          const bad = ['x', 'y', 'vx', 'vy', 'heading'].filter((k) => !Number.isFinite(car[k]));
          if (bad.length && window.__nan.cars.length < 6) {
            window.__nan.cars.push({ t: ((performance.now() - start) / 1000).toFixed(1), name, bad,
              x: car.x, y: car.y, vx: car.vx, vy: car.vy, heading: car.heading });
          }
        }
      }, 100);
    });
    await page.waitForTimeout(60000);
    const out = await page.evaluate(async () => ({ nan: window.__nan,
      why: window.__nanwhy, stats: (await import('/src/render/puffstat.ts')).peekPuffStats().removed.notNumber }));
    console.log(`seed ${seed}: notNumber ${JSON.stringify(out.stats)} cars ${JSON.stringify(out.nan.cars)} birth ${out.nan.puffBirth} WHY ${out.why}`);
    await ctx.close();
  }
} finally { await browser.close(); srv.stop(); }
