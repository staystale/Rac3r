// tyreshots.mjs - ?realtyres before (the game as it was) and after, side by side:
//   1. the game: a tyre wall, a lone stack close up, and a wheel thrown off the car beside it
//      (Spa, the rally car; day), at game zoom 1.0 and 2.0;
//   2. the garage's RIMS screen (Naffcar, an orange rim) at 390x844.
// OUT=<folder> node tools/tyreshots.mjs <tag>
import fs from 'node:fs';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const tag = process.argv[2] || 'tyres', out = process.env.OUT || '.';
fs.mkdirSync(out, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const VARIANTS = ['', '&realtyres=1'];
// ms: the level build and the fly-in; the start lights; the thrown wheel's settle
const LOAD_WAIT_MS = 5000, START_WAIT_MS = 6500, SETTLE_MS = 2500;
// Spa's tyre wall by the road: its x, y (m); the car stands this far from it, towards the road
const WALL_AT = [-62, 152, 3];

/** Puts two pictures side by side in one PNG. */
async function pair(name, shots, width, height) {
  const page = await (await browser.newContext({ viewport: { width: width * 2 + 10, height } }))
    .newPage();
  const html = shots.map((shot) => `<img src="data:image/png;base64,${shot.toString('base64')}"`
    + ` style="width:${width}px;height:${height}px;margin-right:10px">`).join('');
  await page.setContent(`<body style="margin:0;background:#c00;display:flex">${html}</body>`);
  fs.writeFileSync(`${out}/${tag}-${name}.png`, await page.screenshot());
  console.log('saved', `${tag}-${name}.png`);
}

/** The game: the wall at the corner, a thrown wheel, a stack close up. */
async function gameShots(variant) {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1&loadscreen=0${variant}`);
  await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
  await page.evaluate(() => window.__game.launch('spa', 'rally-4x4',
    { ai: 0, laps: 1, weather: { mode: 'dry', season: 2 }, time: 13 }));
  await page.waitForTimeout(LOAD_WAIT_MS);
  await page.mouse.click(422, 195);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  await page.waitForTimeout(START_WAIT_MS);
  const shots = [];
  for (const [zoom, throwWheel] of [[1, true], [2, false]]) {
    await page.evaluate(async ([at, value, spawn]) => {
      const game = window.__game, tw = await import('/src/world/tyrewall.ts');
      const hit = tw.querySubtrack(game.level.subtrack, at[0], at[1]);
      const road = tw.onTrack(game.level.subtrack, hit.trackDist, 0, {});
      const away = Math.hypot(at[0] - road.x, at[1] - road.y) || 1;
      const pose = { x: at[0] + (road.x - at[0]) / away * at[2],
        y: at[1] + (road.y - at[1]) / away * at[2], rot: road.rot };
      Object.assign(game.car, { x: pose.x, y: pose.y, heading: pose.rot, vx: 0, vy: 0, yawRate: 0 });
      game.renderer.debugZoom(value);
      if (spawn) game.car.wheelSpawn = [0];
    }, [WALL_AT, zoom, throwWheel]);
    await page.waitForTimeout(SETTLE_MS);
    shots.push(await page.screenshot());
  }
  await context.close();
  return shots;
}

/** The garage's RIMS screen: a colour and the five-spoke pattern picked. */
async function rimsShot(variant) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&noaudio=1&carpaint=1${variant}`);
  await page.waitForTimeout(2500);
  const tap = async (text) => {
    await page.waitForTimeout(600);
    await page.locator('#menu button', { hasText: text }).first().click({ timeout: 30000 });
  };
  for (const text of ['TEST MODE', 'OVALS', 'Naffcar', 'GARAGE', 'RIMS']) await tap(text);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const sub = [...document.querySelectorAll('#menu .sub')].find((el) => el.textContent === 'COLOUR');
    const grid = sub && sub.nextElementSibling;
    const button = grid && grid.querySelectorAll('button')[4];
    if (button) button.click();
    const five = [...document.querySelectorAll('#menu button')].find((el) => el.textContent === 'SPLIT');
    if (five) five.click();
  });
  await page.waitForTimeout(500);
  const shot = await page.screenshot();
  await context.close();
  return shot;
}

try {
  const games = [];
  for (const variant of VARIANTS) games.push(await gameShots(variant));
  await pair('wheel-1x', games.map((list) => list[0]), 844, 390);
  await pair('stack-2x', games.map((list) => list[1]), 844, 390);
  const rims = [];
  for (const variant of VARIANTS) rims.push(await rimsShot(variant));
  await pair('rims', rims, 390, 844);
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
