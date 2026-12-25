// climbshots.mjs - A HILL CLIMB'S PICTURES FROM THE REAL GAME at phone size (844x390): the car put
// on the road at the start line, at its two sharpest corners and at the finish, then the whole
// map (the menu's thumbnail painter) and the map zoomed right out, as PNGs.
//   OUT=<folder> node tools/climbshots.mjs <levelId> [extra query, e.g. &moreclimbs=1]
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const [levelId, extra = '&moreclimbs=1'] = process.argv.slice(2);
const out = process.env.OUT || 'shots/climbs';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
// ms: the level build and the fly-in, then the settle after the car is moved; the camera zoom
// pinned to about a moving car's at 100 km/h
const LOAD_WAIT_MS = 6000, SETTLE_MS = 1500, ZOOM = 0.6, MAP_ZOOM = 0.04;

/** In the page: the road distances of the start, the two sharpest corners and the finish. */
function spotsOf() {
  const game = window.__game, level = game.level, sub = level.subtrack, finish = level.stage.finish;
  const course = sub.pts.filter((pt) => pt.dist >= 0 && pt.dist <= finish);
  const heading = (index) => Math.atan2(course[Math.min(course.length - 1, index + 1)].y
    - course[Math.max(0, index - 1)].y, course[Math.min(course.length - 1, index + 1)].x
    - course[Math.max(0, index - 1)].x);
  const step = Math.max(1, Math.round(course.length / (finish / 2)));
  const turns = [];
  for (let i = 15 * step; i < course.length - 15 * step; i += step) {
    const turn = Math.abs(Math.atan2(Math.sin(heading(i + 15 * step) - heading(i - 15 * step)),
      Math.cos(heading(i + 15 * step) - heading(i - 15 * step))));
    turns.push({ dist: course[i].dist, turn });
  }
  turns.sort((one, two) => two.turn - one.turn);
  const corners = [];
  for (const entry of turns) if (corners.every((c) => Math.abs(c - entry.dist) > 150)) corners.push(entry.dist);
  return [6, ...corners.slice(0, 2).sort((a, b) => a - b), finish - 4];
}

/** In the page: the car on the road at a distance, facing along it. */
async function placeCar(dist) {
  const game = window.__game, tw = await import('/src/world/tyrewall.ts');
  const pose = tw.onTrack(game.level.subtrack, dist, 0, {});
  Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
}

try {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0${extra}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate((level) => window.__game.launch(level, 'hatch-rwd',
    { ai: 0, laps: 1, weather: { mode: 'dry', season: 2 }, time: 13 }), levelId);
  await page.waitForTimeout(LOAD_WAIT_MS);
  await page.mouse.click(422, 195);
  const spots = await page.evaluate(spotsOf);
  console.log(levelId, 'spots', JSON.stringify(spots.map(Math.round)));
  await page.evaluate((value) => window.__game.renderer.debugZoom(value), ZOOM);
  const names = ['start', 'corner1', 'corner2', 'finish'];
  for (const [index, dist] of spots.entries()) {
    await page.evaluate(placeCar, dist);
    await page.waitForTimeout(SETTLE_MS);
    await page.screenshot({ path: `${out}/${levelId}-${names[index]}.png` });
    console.log('saved', `${levelId}-${names[index]}.png`);
  }
  // (the whole map: the menu's thumbnail painter, then the game's camera pulled right out)
  const url = await page.evaluate(() => {
    window.__game.selectLevel(window.__game.level.id);
    return window.__game.renderer.thumbnail(960).toDataURL();
  });
  fs.writeFileSync(`${out}/${levelId}-map.png`, Buffer.from(url.split(',')[1], 'base64'));
  await page.evaluate((value) => window.__game.renderer.debugZoom(value), MAP_ZOOM);
  await page.evaluate(placeCar, spots[2]);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: `${out}/${levelId}-zoomout.png` });
  console.log('saved map and zoomout');
  await context.close();
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
