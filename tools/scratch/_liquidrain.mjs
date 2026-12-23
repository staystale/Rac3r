// _liquidrain.mjs - a rain puddle (the cover field's water) next to a block of oil on the alley's
// TARMAC lane in rain (?rain=0.6, ?testgrounds2): fresh, then after 3 passes of a wheel along two
// rows of both. OUT=<folder> [EXTRA=&oneliquid=1] node tools/scratch/_liquidrain.mjs [WxH]
import fs from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [WIDTH, HEIGHT] = (process.argv[2] || '844x390').split('x').map(Number);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0&rain=0.6' + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  const save = async (name) => {
    await page.waitForTimeout(1500);
    const png = await page.screenshot();
    fs.writeFileSync(`${out}/${name}-${WIDTH}x${HEIGHT}.png`, png);
    if (process.env.EMIT) console.log(`PNG ${name}-${WIDTH}x${HEIGHT}.png ${png.toString('base64')}`);
    console.log('saved', name);
  };
  // an event's rain: the weather's plan runs and the cover field deals its starting water
  await page.evaluate(async () => {
    const weather = await import('/src/world/weather.ts');
    const { resetCoverField, FIELD } = await import('/src/world/coverfield.ts');
    const { clearWear } = await import('/src/world/wear.ts');
    weather.startWeather({ mode: 'rain', season: 2, seed: 7 });
    weather.setWetness(0.8);
    weather.setRain(0.6);
    resetCoverField();
    FIELD.water = 0.5;
    clearWear();
  });
  await page.waitForTimeout(2000);
  // the first run of 4 wet cells in a row of 3 on the lane, and an oil block 5 cells beyond it
  const where = await page.evaluate(async () => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const { fieldCoverAt } = await import('/src/world/coverfield.ts');
    const { spillOil } = await import('/src/world/oil.ts');
    const { WEAR_CELL } = await import('/src/world/wear.ts');
    const laneY = ALLEY_LANES.find((lane) => lane.id === 'tarmac').y;
    const wet = (cx, cy) => fieldCoverAt((cx + 0.5) * WEAR_CELL, (cy + 0.5) * WEAR_CELL) === 'wet';
    const cy0 = Math.floor((laneY - 2.2) / WEAR_CELL);
    for (let cx = Math.floor(-225 / WEAR_CELL); cx < 150; cx++) {
      let ok = true;
      for (let dx = 0; dx < 4 && ok; dx++) for (let dy = 0; dy < 3; dy++) ok = ok && wet(cx + dx, cy0 + dy);
      if (!ok) continue;
      for (let dx = 0; dx < 4; dx++) for (let dy = 0; dy < 3; dy++) {
        spillOil((cx + 5 + dx + 0.5) * WEAR_CELL, (cy0 + dy + 0.5) * WEAR_CELL, 1, 'oil');
      }
      const car = window.__game.car;
      Object.assign(car, { x: (cx + 4.5) * WEAR_CELL, y: (cy0 + 3) * WEAR_CELL + 2.4, heading: 0, vx: 0,
        vy: 0, yawRate: 0 });
      window.__game.renderer.snap?.(car);
      return { cx, cy0 };
    }
    return null;
  });
  console.log('wet run at', JSON.stringify(where));
  if (!where) throw new Error('no wet run of cells found');
  await save('rain-fresh');
  await page.evaluate(async ([place]) => {
    const { passCell, getCell } = await import('/src/world/wear.ts');
    const { notePass } = await import('/src/world/pass.ts');
    notePass({ vx: 1, vy: 0 }, 0, 0.3, 0);
    for (let pass = 0; pass < 3; pass++) for (let col = 0; col < 10; col++) for (const row of [0, 2]) {
      const cell = getCell(place.cx + col, place.cy0 + row, true);
      if (cell && cell.cover) passCell(cell, 18);
    }
  }, [where]);
  await save('rain-after-3-passes');
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
