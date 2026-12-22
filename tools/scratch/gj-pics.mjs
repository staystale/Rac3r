// gj-pics.mjs - Red Bullock Ring's pictures: the whole-map overview (the menu thumbnail painter) and
// real-game shots at 844x390 and 390x844 at the start and at the CORNERS sharpest corners.
// the pit lane's two ends (PIT_ENTRY_M / PIT_EXIT_M game m from the start line) and one shot AT
// SPEED: the autopilot, AT_SECONDS after the launch.
//   OUT=<folder> CORNERS=2 node tools/scratch/gj-pics.mjs      (a PC job: it opens a browser)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const OUT = process.env.OUT || 'shots/redbullring';
const CORNERS = Number(process.env.CORNERS || 2);
const LEVEL = process.env.LEVEL || 'redbullring';
const SWITCH = process.env.SWITCH === undefined ? '&redbullring=1' : process.env.SWITCH;
// game m along the lap from the start line: the pit lane's entry (at the end of Rindt) and exit
// (on the climb after Turn 1), the mapped lane being about 1000 real m long
const PIT_SPOTS = [['pitentry', -310], ['pitexit', 190]];
const AT_SECONDS = Number(process.env.AT_SECONDS || 24);
const FPS = 60;
const VIEWS = [[844, 390], [390, 844]];
mkdirSync(OUT, { recursive: true });

/** Page side: the sharpest corners (heading change over 30 m each side), 300 m apart. */
function findCorners(count) {
  const track = window.__game.level.subtrack;
  const points = track.pts;
  const stride = Math.max(1, Math.round(points.length / (track.totalDist / 5)));
  const span = Math.round(30 / (track.totalDist / points.length));
  const scores = [];
  for (let i = 0; i < points.length; i += stride) {
    const before = points[(i - span + points.length) % points.length].heading;
    const after = points[(i + span) % points.length].heading;
    let delta = after - before;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    scores.push({ i, delta: Math.abs(delta), dist: points[i].dist });
  }
  scores.sort((a, b) => b.delta - a.delta);
  const chosen = [];
  for (const score of scores) {
    if (chosen.every((c) => Math.abs(c.dist - score.dist) > 300)) chosen.push(score);
    if (chosen.length === count) break;
  }
  return chosen.map((c) => ({ index: c.i, dist: Math.round(c.dist), degrees: Math.round(c.delta * 57.3) }));
}

/** Page side: the point index `metres` along the lap from the start line. */
function indexAlong(metres) {
  const game = window.__game;
  const track = game.level.subtrack;
  const spawn = game.level.spawn;
  let near = 0;
  let best = Infinity;
  track.pts.forEach((point, i) => {
    const gap = Math.hypot(point.x - spawn.x, point.y - spawn.y);
    if (gap < best) { best = gap; near = i; }
  });
  const target = (track.pts[near].dist + metres + track.totalDist) % track.totalDist;
  let pick = 0;
  let pickGap = Infinity;
  track.pts.forEach((point, i) => {
    const gap = Math.abs(point.dist - target);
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
  const corners = await page.evaluate(findCorners, CORNERS);
  console.log(width, height, JSON.stringify(corners));
  for (const [k, corner] of corners.entries()) {
    await page.evaluate(placeAt, corner.index);
    await page.evaluate(() => window.__rt.step(40));
    await page.screenshot({ path: `${OUT}/${LEVEL}-corner${k + 1}-${width}x${height}.png` });
  }
  for (const [name, metres] of PIT_SPOTS) {
    const index = await page.evaluate(indexAlong, metres);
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
