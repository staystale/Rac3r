// _liquidside.mjs - the four liquids side by side on the alley's TARMAC lane (?testgrounds2), fresh
// and after 3 passes of a wheel over two lines of each: one picture each at a phone size.
// OUT=<folder> [EXTRA=&oneliquid=1] node tools/scratch/_liquidside.mjs [WxH]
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
  const roadY = await page.evaluate(async () => {
    const { ALLEY_LANES } = await import('/src/world/levels/testgrounds-alley.ts');
    return ALLEY_LANES.find((lane) => lane.id === 'tarmac').y;
  });
  const save = async (name) => {
    await page.waitForTimeout(1500);
    const png = await page.screenshot();
    fs.writeFileSync(`${out}/${name}-${WIDTH}x${HEIGHT}.png`, png);
    if (process.env.EMIT) console.log(`PNG ${name}-${WIDTH}x${HEIGHT}.png ${png.toString('base64')}`);
    console.log('saved', name);
  };
  // four blocks of 4 x 3 cells, a cell between them: water, oil, fuel, milk
  await page.evaluate(async ([laneY]) => {
    const { spillOil } = await import('/src/world/oil.ts');
    const { getCell, WEAR_CELL, clearWear } = await import('/src/world/wear.ts');
    clearWear();
    const kinds = ['water', 'oil', 'fuel', 'milk'];
    kinds.forEach((kind, k) => {
      for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
        const x = -222 + (k * 5 + col) * WEAR_CELL + 0.75, y = laneY - 2.2 + row * WEAR_CELL;
        if (kind !== 'water') { spillOil(x, y, 1, kind); continue; }
        const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
        Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0,
          current: 'wet', orig: cell.base });
      }
    });
    Object.assign(window.__game.car, { x: -208, y: laneY + 4.6, heading: 0, vx: 0, vy: 0, yawRate: 0 });
    window.__game.renderer.snap?.(window.__game.car);
  }, [roadY]);
  await save('side-fresh');
  await page.evaluate(async ([laneY]) => {
    const { passCell, getCell, WEAR_CELL } = await import('/src/world/wear.ts');
    const { notePass } = await import('/src/world/pass.ts');
    notePass({ vx: 1, vy: 0 }, 0, 0.3, 0);
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < 20; k++) for (const row of [0, 2]) {
      const x = -222 + k * WEAR_CELL + 0.75, y = laneY - 2.2 + row * WEAR_CELL;
      const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL));
      if (cell && cell.cover) passCell(cell, 18);
    }
  }, [roadY]);
  await save('side-after-3-passes');
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
