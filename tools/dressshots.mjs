// dressshots.mjs - a level's sponsor dressing before (&sponsorboards=1&stagesigns=1) and after
// (&trackdressing=1 too), side by side, at both phone sizes, day (dry) and night (dry). The car
// stands where each spot says, at its road distance's heading. Spots: <name>=<roadDistM> (the
// car on the road there, facing along it) or <name>=x,y,headingRad. Boards of the level to look
// at are the ones near the car. OUT=<folder> node tools/dressshots.mjs <levelId> <tag> <spot ...>
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const [levelId, tag, ...spots] = process.argv.slice(2);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const SETS = [['day', 13], ['night', 23]];
const BASE = '&sponsorboards=1&stagesigns=1&loadscreen=0';
const VARIANTS = process.env.AFTER_ONLY ? [BASE + '&trackdressing=1']
  : [BASE, BASE + '&trackdressing=1'];
// ms: the level build, the loading card and the fly-in, all done behind this wait; the start
// lights; how long the car may take to reach its spot
const LOAD_WAIT_MS = 4000, START_WAIT_MS = 6500, DRIVE_LIMIT_MS = 25000;
// m: the car is put this far before a road spot and driven up to it (the camera is zoomed by
// speed, so a car standing still is not what a player sees)
const LEAD_M = 170;

/**
 * In the page: puts the car LEAD_M before the spot and drives it there (a road spot: the
 * autodriver; an x,y,heading spot: flat out along the heading, 3 s).
 * @param where the spot: road distance, or "x,y,heading"
 * @param lead metres before a road spot
 * @param limit ms the drive may take
 */
async function driveTo([where, lead, limit]) {
  const game = window.__game, tw = await import('/src/world/tyrewall.ts');
  const auto = await import('/src/ai/autodrive.ts');
  const sub = game.level.subtrack;
  const isXY = where.includes(',');
  const goal = isXY ? 0 : +where;
  const pose = isXY ? { x: +where.split(',')[0], y: +where.split(',')[1], rot: +where.split(',')[2] }
    : tw.onTrack(sub, ((goal - lead) % sub.totalDist + sub.totalDist) % sub.totalDist, 0, {});
  Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
  const driver = auto.createAutoDriver(sub);
  game.input.update = () => (isXY ? { steer: 0, throttle: 1, brake: 0, handbrake: 0 }
    : { ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
  const t0 = performance.now();
  while (performance.now() - t0 < limit) {
    await new Promise((wait) => setTimeout(wait, 100));
    if (isXY ? performance.now() - t0 > 3000
      : tw.querySubtrack(sub, game.car.x, game.car.y).trackDist >= goal) break;
  }
}

/** One page of one variant: a picture at each spot, in turn (one build and start for all). */
async function shootAll(size, variantQuery, hour) {
  const [width, height] = size;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1${variantQuery}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(([level, time]) => window.__game.launch(level, 'rally-4x4',
    { ai: 0, laps: 1, weather: { mode: 'dry', season: 2 }, time }), [levelId, hour]);
  await page.waitForTimeout(LOAD_WAIT_MS + 1000);
  await page.mouse.click(width / 2, height / 2);
  // (the race starts on a key press; the field goes on the green about 4 s after it)
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(START_WAIT_MS);
  const shots = [];
  for (const spot of spots) {
    await page.evaluate(driveTo, [spot.split('=')[1], LEAD_M, DRIVE_LIMIT_MS]);
    await page.waitForTimeout(300);
    shots.push(await page.screenshot());
  }
  await context.close();
  return shots;
}

try {
  for (const size of [[844, 390], [390, 844]]) for (const [dayName, hour] of SETS) {
    const runs = [];
    for (const query of VARIANTS) runs.push(await shootAll(size, query, hour));
    for (const [index, spot] of spots.entries()) {
      const pair = runs.map((run) => run[index]);
      const page = await (await browser.newContext({ viewport: { width: size[0] * pair.length
        + 10 * (pair.length - 1), height: size[1] } })).newPage();
      const html = pair.map((shot) => `<img src="data:image/png;base64,${shot.toString('base64')}"`
        + ` style="width:${size[0]}px;height:${size[1]}px;margin-right:10px">`).join('');
      await page.setContent(`<body style="margin:0;background:#c00;display:flex">${html}</body>`);
      const name = `${tag}-${spot.split('=')[0]}-${dayName}-${size.join('x')}.png`;
      fs.writeFileSync(`${out}/${name}`, await page.screenshot());
      console.log(`saved ${name}`);
    }
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
