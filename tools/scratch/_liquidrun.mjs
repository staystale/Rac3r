// _liquidrun.mjs - the four liquids side by side on the alley's TARMAC lane (?testgrounds2),
// driven through by the real car along each block and out onto dry tarmac: after 1 and after 3
// runs, one picture each at a phone size. Water (top left), oil (bottom left), fuel (top right),
// milk (bottom right). OUT=<folder> [EXTRA=&oneliquid=1] node tools/scratch/_liquidrun.mjs [WxH]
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
    + '&testgrounds2=1&night=0' + (process.env.EXTRA || ''), { timeout: 120000 });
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
  // the blocks (5 x 2 cells), and where each run starts (m before its block)
  const runs = await page.evaluate(async () => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    const { spillOil } = await import('/src/world/oil.ts');
    const { getCell, WEAR_CELL, clearWear } = await import('/src/world/wear.ts');
    const laneY = ALLEY_LANES.find((lane) => lane.id === 'tarmac').y;
    clearWear();
    const spots = [['water', -208, -2.8], ['oil', -208, 2.8], ['fuel', -190, -2.8], ['milk', -190, 2.8]];
    for (const [kind, x0, dy] of spots) {
      for (let col = 0; col < 5; col++) for (let row = 0; row < 2; row++) {
        const x = x0 + (col + 0.5) * WEAR_CELL, y = laneY + dy + (row - 0.5) * WEAR_CELL;
        if (kind !== 'water') { spillOil(x, y, 1, kind); continue; }
        const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
        Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0,
          current: 'wet', orig: cell.base });
      }
    }
    return { laneY, spots };
  });
  // a run: the car starts 5 m before a block at 11 m/s and is let go until it is 14 m on (the
  // software-GL page runs slow, so it waits for the place, not for a time)
  const run = async (x0, y) => {
    await page.evaluate(([startX, laneY]) => {
      const car = window.__game.car;
      Object.assign(car, { x: startX, y: laneY, heading: 0, vx: 11, vy: 0, yawRate: 0 });
    }, [x0, y]);
    await page.waitForFunction((target) => window.__game.car.x > target, x0 + 19,
      { timeout: 60000 }).catch(() => console.log('run did not reach', x0 + 19));
  };
  for (let round = 1; round <= 3; round++) {
    for (const [kind, x0, dy] of runs.spots) {
      await run(x0 - 5, runs.laneY + dy);
    }
    if (round === 1 || round === 3) {
      await page.evaluate(([laneY]) => {
        const car = window.__game.car;
        Object.assign(car, { x: -195, y: laneY, heading: 0, vx: 0, vy: 0, yawRate: 0 });
        window.__game.renderer.snap?.(car);
      }, [runs.laneY]);
      await save(`runs-after-${round}`);
    }
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
