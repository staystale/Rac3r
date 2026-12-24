// _stationshot.mjs - a petrol station or services hall on Stockholm, 844x390, from the road
// before it. Each spec is ROAD,KIND,QUERY (KIND canopy or services).
// node tools/scratch/_stationshot.mjs OUTDIR twisty,canopy, twisty,canopy,&stationfix=1 ...
//   -> OUTDIR/station-<n>.png
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [outDir, ...specs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0, index = 0;
for (const spec of specs) {
  const [road, kind, query = ""] = spec.split(",");
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  const base = `${server.url}/?touch=1&guide=0&menu=0&level=highway&car=saloon-rwd`;
  await page.goto(`${base}&hw=${road}${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  await page.touchscreen.tap(422, 195);
  await page.waitForTimeout(3500);
  const found = await page.evaluate(async ([road, kind]) => {
    const game = window.__game, hw = await import('/src/highway.ts'), level = game.level;
    hw.setHighwayPreset(level, road, 'stockholm');
    hw.resetHighway(level);
    const state = level._hw;
    let canopy = null;
    for (let guard = 0; guard < 600 && !canopy; guard++) {
      canopy = level.props.find((prop) => prop.kind === kind);
      const ahead = state.pts.find((pt) => pt.s >= state.best + 150) || state.pts.at(-1);
      if (!canopy) hw.stepHighway(level, { x: ahead.x, y: ahead.y, vx: 0, vy: 0 });
    }
    if (!canopy) return null;
    const at = state.pts.findIndex((pt) => pt.s >= canopy._s - 45);
    const here = state.pts[at], next = state.pts[at + 1];
    const car = game.car;
    car.x = here.x; car.y = here.y; car.vx = 0; car.vy = 0;
    car.heading = Math.atan2(next.y - here.y, next.x - here.x);
    return { dist: canopy._s };
  }, [road, kind]);
  await page.waitForTimeout(1500);
  const file = `${outDir}/station-${++index}.png`;
  await page.screenshot({ path: file });
  const where = found ? found.dist.toFixed(0) : 'NONE';
  console.log(`[${spec}] at ${where} m -> ${file}; page errors: ${errors.join(' | ') || 'none'}`);
  bad += errors.length + (found ? 0 : 1);
  await context.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
