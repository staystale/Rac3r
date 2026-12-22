// gn-pics.mjs - Notre-Dam's pictures: the whole-map overview (the menu thumbnail painter) and
// real-game shots at 844x390 and 390x844 at the start, at the corners named in SPOTS (game m of
// lap distance from the start of the start straight), at the pit lane's two ends and one shot AT
// SPEED: the autopilot, AT_SECONDS after the launch.
//   OUT=<folder> node tools/scratch/gn-pics.mjs      (a PC job: it opens a browser)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const OUT = process.env.OUT || 'shots/montreal';
const LEVEL = process.env.LEVEL || 'montreal';
const SWITCH = process.env.SWITCH === undefined ? '&montreal=1' : process.env.SWITCH;
// lap distance (game m, 0 at the start line): the corners (lap metres from tools/scratch/gn-lap.mjs
// scaled by 0.4985, the line at 620 real m), the pit lane's entry and exit and the Wall of Champions
// (SPOTS=name:metres,name:metres picks the spots)
const SPOTS = (process.env.SPOTS ? process.env.SPOTS.split(',').map((item) => [item.split(':')[0],
  Number(item.split(':')[1])]) : [['pitstraight', 2080], ['wall', 1945], ['startgrid', 20], ['senna', 75],
  ['hairpin1', 130], ['chicane1', 320], ['bend', 460], ['esses', 600], ['chicane2', 970],
  ['basin', 1100], ['lepingle', 1300], ['backstraight', 1560], ['pitexit', 150]]);
const AT_SECONDS = Number(process.env.AT_SECONDS || 24);
const FPS = 60;
const VIEWS = [[844, 390], [390, 844]];
mkdirSync(OUT, { recursive: true });

/** Page side: the point index at a lap distance (game m). */
function indexAt(metres) {
  const points = window.__game.level.subtrack.pts;
  let pick = 0;
  let pickGap = Infinity;
  points.forEach((point, i) => {
    const gap = Math.abs(point.dist - metres);
    if (gap < pickGap) { pickGap = gap; pick = i; }
  });
  return pick;
}

/** Page side: the car on the track at a point index, facing along it, still. */
function placeAt(index) {
  const game = window.__game;
  const point = game.level.subtrack.pts[index];
  const car = game.car;
  car.x = point.x; car.y = point.y; car.heading = point.heading;
  car.vx = 0; car.vy = 0;
  game.renderer.snap(car);
}

const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
for (const [width, height] of VIEWS) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(installDeterminism);
  await gotoGame(page, `${srv.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&noaudio=1&level=${LEVEL}&autopilot=1${SWITCH}`,
    'window.__rt');
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate(launchLevel, [LEVEL, { car: 'hatch-rwd', ai: 5 }]);
  await page.waitForTimeout(SETTLE_MS);
  await page.evaluate(() => window.__rt.step(30));
  await page.screenshot({ path: `${OUT}/${LEVEL}-start-${width}x${height}.png` });
  if (width === 844) {
    const url = await page.evaluate(() => {
      window.__game.selectLevel(window.__game.level.id);
      return window.__game.renderer.thumbnail(1400).toDataURL();
    });
    writeFileSync(`${OUT}/${LEVEL}-overview.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  for (const [name, metres] of SPOTS) {
    const index = await page.evaluate(indexAt, metres);
    await page.evaluate(placeAt, index);
    await page.evaluate(() => window.__rt.step(40));
    await page.screenshot({ path: `${OUT}/${LEVEL}-${name}-${width}x${height}.png` });
  }
  await page.evaluate(launchLevel, [LEVEL, { car: 'hatch-rwd', ai: 5 }]);
  await page.waitForTimeout(SETTLE_MS);
  for (let done = 0; done < AT_SECONDS * FPS; done += FPS) {
    await page.evaluate((frames) => window.__rt.step(frames), FPS);
    await page.waitForTimeout(20);
  }
  await page.screenshot({ path: `${OUT}/${LEVEL}-speed-${width}x${height}.png`, timeout: 120000 });
  console.log(width, height, 'at speed', JSON.stringify(await page.evaluate(() => {
    const car = window.__game.car;
    return { kph: Math.round(Math.hypot(car.vx, car.vy) * 3.6), x: Math.round(car.x), y: Math.round(car.y) };
  })));
  console.log(`${width}x${height} page errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  bad += errors.length;
  await context.close();
}
await browser.close();
srv.stop();
process.exit(bad ? 1 : 0);
