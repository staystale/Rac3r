// _liquidtow.mjs - a car towing the caravan (?towing) through a patch of liquid and on over dry road:
// one picture 12 m past the patch and one 30 m past it, and the numbers: how far past the patch the
// last square of the liquid was laid (the car's and the caravan's six wheels together).
// LIQUID=oil|wet|fuel|milk (default oil) OUT=<folder> [EXTRA=&oneliquid=1] node tools/scratch/_liquidtow.mjs
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const out = process.env.OUT || '.';
const KIND = process.env.LIQUID || 'oil';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&towing=1&level=brands-snatch&car=hatch-fwd`
    + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game', null, { timeout: 240000 });
  await page.touchscreen.tap(400, 200);
  await page.waitForTimeout(1500);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.evaluate(() => {
    const game = window.__game;
    game.launch('brands-snatch', 'hatch-fwd', { ai: 0, laps: 0, tow: 'caravan-single' });
    game.input.update = () => {
      const speed = game.car.t ? game.car.t.vLong : 0;
      return { steer: 0, throttle: speed < 8 ? 0.6 : 0.1, brake: 0, handbrake: 0, reverse: 0,
        shiftUp: false, shiftDown: false };
    };
  });
  await page.waitForTimeout(3000);
  // a 5 x 5 cell patch of the liquid 40 m ahead of the car along its heading
  const patch = await page.evaluate(async (kind) => {
    const { spillOil } = await import('/src/world/oil.ts');
    const { getCell, WEAR_CELL, clearWear } = await import('/src/world/wear.ts');
    const car = window.__game.car;
    const cx = car.x + Math.cos(car.heading) * 40, cy = car.y + Math.sin(car.heading) * 40;
    for (let col = -2; col <= 2; col++) for (let row = -2; row <= 2; row++) {
      const x = cx + col * WEAR_CELL, y = cy + row * WEAR_CELL;
      if (kind !== 'wet') { spillOil(x, y, 1, kind); continue; }
      const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
      Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0,
        current: 'wet', orig: cell.base });
    }
    return { cx, cy, heading: car.heading };
  }, KIND);
  const farthest = () => page.evaluate(async ([kind, spot]) => {
    const { wearMap, WEAR_CELL } = await import('/src/world/wear.ts');
    const { liquidCoverAt } = await import('/src/world/liquids.ts');
    let far = 0, squares = 0;
    for (const cell of wearMap.values()) {
      if (cell.cover !== kind) continue;
      for (let index = 0; index < 9; index++) {
        const sx = cell.cx * WEAR_CELL + (index % 3) * 0.5 + 0.25;
        const sy = cell.cy * WEAR_CELL + Math.floor(index / 3) * 0.5 + 0.25;
        if (liquidCoverAt(cell, sx, sy) !== kind) continue;
        const along = (sx - spot.cx) * Math.cos(spot.heading) + (sy - spot.cy) * Math.sin(spot.heading);
        if (along > 3.75) { squares++; far = Math.max(far, along - 3.75); }
      }
    }
    return { far: +far.toFixed(1), squares };
  }, [KIND, patch]);
  const past = () => page.evaluate((spot) => {
    const car = window.__game.car;
    return (car.x - spot.cx) * Math.cos(spot.heading) + (car.y - spot.cy) * Math.sin(spot.heading) - 3.75;
  }, patch);
  const shoot = async (name, metres) => {
    await page.waitForFunction(([spot, target]) => {
      const car = window.__game.car;
      return (car.x - spot.cx) * Math.cos(spot.heading) + (car.y - spot.cy) * Math.sin(spot.heading) - 3.75 > target;
    }, [patch, metres], { timeout: 120000 });
    const png = await page.screenshot();
    fs.writeFileSync(`${out}/${name}-${KIND}-844x390.png`, png);
    if (process.env.EMIT) console.log(`PNG ${name}-${KIND}-844x390.png ${png.toString('base64')}`);
    console.log(name, KIND, 'car', (await past()).toFixed(1), 'm past the patch;', JSON.stringify(await farthest()));
  };
  await shoot('tow-past-12m', 12);
  await shoot('tow-past-30m', 30);
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
