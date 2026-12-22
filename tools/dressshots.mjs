// dressshots.mjs - a level's sponsor dressing before (&sponsorboards=1: the game as it was) and
// after (&sponsorboards=1&stagesigns=1&trackdressing=1), side by side, at both phone sizes, day (dry) and night (dry). The car is
// put on each spot, the camera zoom pinned to a moving car's. Spots: <name>=<roadDistM> (the
// car on the road there, facing along it) or <name>=x,y,headingRad.
// OUT=<folder> node tools/dressshots.mjs <levelId> <tag> <spot ...>
import fs from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const [levelId, tag, ...spots] = process.argv.slice(2);
const out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const SETS = [['day', 13], ['night', 23]];
const BASE = '&sponsorboards=1&stagesigns=1&loadscreen=0';
const AFTER = BASE + '&trackdressing=1';
const VARIANTS = process.env.AFTER_ONLY ? [AFTER] : ['&sponsorboards=1&loadscreen=0', AFTER];
// SIZES=390x844 limits the pictures to one phone size
const SIZES = (process.env.SIZES || '844x390,390x844').split(',').map((one) => one.split('x').map(Number));
// ms: the level build, the loading card and the fly-in, all done behind this wait; and the
// settle after the car is put on its spot
const LOAD_WAIT_MS = 5000, SETTLE_MS = 1500, SHOT_TIMEOUT_MS = 120000;
// the camera zoom pinned for the picture: about 100 km/h's, which the speed zoom gives a moving
// car (a car standing still is zoomed right in), in landscape and in portrait
const ZOOM_LANDSCAPE = 0.6, ZOOM_PORTRAIT = 0.42;

/**
 * In the page: puts the car on a spot, facing along it.
 * @param where the spot: road distance, or "x,y,heading"
 */
async function placeCar(where) {
  const game = window.__game, tw = await import('/src/world/tyrewall.ts');
  let pose = null;
  if (where.includes(',')) {
    const [x, y, rot] = where.split(',').map(Number);
    pose = { x, y, rot };
  } else pose = tw.onTrack(game.level.subtrack, +where, 0, {});
  Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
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
  await page.waitForTimeout(LOAD_WAIT_MS);
  await page.mouse.click(width / 2, height / 2);
  const zoom = width > height ? ZOOM_LANDSCAPE : ZOOM_PORTRAIT;
  await page.evaluate((value) => window.__game.renderer.debugZoom(value), zoom);
  const shots = [];
  for (const spot of spots) {
    await page.evaluate(placeCar, spot.split('=')[1]);
    await page.waitForTimeout(SETTLE_MS);
    shots.push(await page.screenshot({ timeout: SHOT_TIMEOUT_MS }));
  }
  await context.close();
  return shots;
}

try {
  for (const size of SIZES) for (const [dayName, hour] of SETS) {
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
