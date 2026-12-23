// _liquidframe.mjs - MEASURE ONLY: ms of the game's own frame work (its rAF callback; the wear
// driver below runs outside the timing) on a wet level in rain, with a wheel wearing wet cells
// every frame: 40 liquid cells passed a frame (water puddle and oil), laid again as they clear, so
// the field's mask loop has dirty cells all the time.
// ?oneliquid on or off by EXTRA. CPU=4 (the phone stand-in, default). Prints median / p95 / mean of
// 600 frames. node tools/scratch/_liquidframe.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer(), browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.__rawRaf = raf;
    window.requestAnimationFrame = (callback) => raf((time) => {
      const began = performance.now();
      try { callback(time); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU || 4) });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(422, 195);
  await page.evaluate(async () => {
    const weather = await import('/src/world/weather.ts');
    const { resetCoverField, FIELD } = await import('/src/world/coverfield.ts');
    const { clearWear, getCell, passCell, WEAR_CELL } = await import('/src/world/wear.ts');
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const { notePass } = await import('/src/world/pass.ts');
    const { spillOil } = await import('/src/world/oil.ts');
    weather.startWeather({ mode: 'rain', season: 2, seed: 7 });
    weather.setWetness(0.8);
    weather.setRain(0.6);
    resetCoverField();
    FIELD.water = 0.5;
    clearWear();
    const laneY = ALLEY_LANES.find((lane) => lane.id === 'tarmac').y;
    const car = window.__game.car;
    Object.assign(car, { x: -140, y: laneY, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    window.__game.renderer.snap?.(car);
    notePass({ vx: 1, vy: 0 }, 0, 0.3, 0);
    // 40 cells a frame: 6 columns wide round the car, relaid when wiped (oil) so there is always
    // liquid to take squares off
    const base = Math.floor(-146 / WEAR_CELL), row0 = Math.floor((laneY - 3) / WEAR_CELL);
    let frame = 0;
    const tick = () => {
      for (let n = 0; n < 40; n++) {
        const col = base + (n * 7 + frame) % 12, row = row0 + n % 4;
        const cell = getCell(col, row, true);
        if (n % 2) spillOil((col + 0.5) * WEAR_CELL, (row + 0.5) * WEAR_CELL, 1, 'oil');
        if (cell && cell.cover) passCell(cell, 18);
      }
      frame++;
      window.__rawRaf(tick);
    };
    window.__work.length = 0;
    tick();
  });
  await page.waitForFunction('window.__work.length > 700', null, { timeout: 120000 });
  const work = await page.evaluate(() => window.__work.slice(100, 700));
  work.sort((a, b) => a - b);
  const mean = work.reduce((sum, ms) => sum + ms, 0) / work.length;
  console.log(JSON.stringify({ extra: process.env.EXTRA || 'off', frames: work.length,
    medianMs: +work[300].toFixed(2), p95Ms: +work[570].toFixed(2), meanMs: +mean.toFixed(2) }));
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
