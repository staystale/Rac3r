// _liquidshots.mjs - each liquid as the game draws it today at a phone size (?testgrounds2): the
// alley's WATER, OIL, FUEL and MILK lanes parked beside, and driven along three times; and a
// crash-sized spill of each laid on the TARMAC lane.
// OUT=<folder> node tools/scratch/_liquidshots.mjs [WxH]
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
  page.on('console', (msg) => { if (msg.type() === 'error') console.log('CONSOLE', msg.text()); });
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0`
    + '&testgrounds2=1&night=0' + (process.env.EXTRA || ''), { timeout: 120000 });
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('bowling-alley', 'hatch-fwd', { ai: 0, laps: 1 }));
  await page.waitForTimeout(6000);
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  const put = (x, y) => page.evaluate(([px, py]) => {
    const game = window.__game;
    Object.assign(game.car, { x: px, y: py, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    game.renderer.snap?.(game.car);
  }, [x, y]);
  const save = async (name) => {
    await page.waitForTimeout(1500);
    const png = await page.screenshot();
    fs.writeFileSync(`${out}/${name}-${WIDTH}x${HEIGHT}.png`, png);
    // (EMIT=1: the picture goes to stdout too, for a job run on the other PC)
    if (process.env.EMIT) console.log(`PNG ${name}-${WIDTH}x${HEIGHT}.png ${png.toString('base64')}`);
    console.log('saved', name);
  };
  const laneY = (id) => page.evaluate(async (laneId) => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    return ALLEY_LANES.find((lane) => lane.id === laneId)?.y;
  }, id);
  for (const id of (process.env.LANES || 'water,oil,fuel,milk').split(',')) {
    const y = await laneY(id);
    await put(150, y - 1.4);
    await save(`lane-${id}-parked`);
    for (let run = 0; run < 3; run++) {
      await page.evaluate(([laneY0]) => {
        const car = window.__game.car;
        Object.assign(car, { x: 150, y: laneY0 - 1.4, heading: 0, vx: 11, vy: 0, yawRate: 0 });
      }, [y]);
      await page.waitForTimeout(2200);
    }
    await save(`lane-${id}-after-3-runs`);
  }
  const roadY = await laneY('tarmac');
  for (const kind of (process.env.SPILLS ?? 'oil,fuel,milk,water').split(',').filter(Boolean)) {
    await page.evaluate(async ([kindId, laneY0]) => {
      const { spillOil } = await import('/src/world/oil.ts');
      const { getCell, WEAR_CELL } = await import('/src/world/wear.ts');
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 8; i++) {
        const angle = rnd() * 6.283, reach = rnd() * 3.6;
        const x = -196 + Math.cos(angle) * reach, y = laneY0 + Math.sin(angle) * reach;
        if (kindId !== 'water') { spillOil(x, y, 3, kindId); continue; }
        const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
        Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0,
          current: 'wet', orig: cell.base, waterGen: 3 });
      }
    }, [kind, roadY]);
    await put(-208, roadY + 3.5);
    await save(`spill-${kind}-on-tarmac`);
    await page.evaluate(([laneY0]) => {
      const car = window.__game.car;
      Object.assign(car, { x: -210, y: laneY0 - 0.6, heading: 0, vx: 11, vy: 0, yawRate: 0 });
    }, [roadY]);
    await page.waitForTimeout(1600);
    await save(`spill-${kind}-driven-through`);
    await page.evaluate(async () => {
      const { clearWear } = await import('/src/world/wear.ts');
      clearWear();
    });
  }
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
