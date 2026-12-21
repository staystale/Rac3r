// tools/sponsorart/shots.mjs - real-game pictures of the sponsor style sample (?stickersample=N):
// the sticker on the player's bonnet at race zoom (a race on Killder), the four boards beside the
// road, and the Story home's garage zoom (?story&storyhub&hubcar). Both phone sizes.
// node tools/sponsorart/shots.mjs [race|boards|garage] [brand,brand] [844x390]
//   -> tools/scratch/sponsor-shots/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { SPONSOR_BRANDS } from '../../src/sponsors.ts';

const OUT = 'tools/scratch/sponsor-shots/';
mkdirSync(OUT, { recursive: true });
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
// (argv[4], e.g. 844x390, keeps one size)
const SIZES = [[844, 390], [390, 844]].filter(([width, height]) => !process.argv[4]
  || process.argv[4] === width + 'x' + height);
// the brands (a comma list in argv[3] picks some) and their ?stickersample numbers
const ALL = SPONSOR_BRANDS.map((brand) => brand.id);
const BRANDS = process.argv[3] ? process.argv[3].split(',') : ALL;
const numberOf = (brand) => ALL.indexOf(brand) + 1;
// the Story save of a test player (name G)
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4,
  licences: ['driving'], owned: [], done: ['tc1', 'tc2'], tried: true, started: true } };
// boards on Killder to stand in front of: x, y metres, the heading that faces them
const BOARD_SPOTS = [[9, 3, -1.54], [16, 150, -1.26], [83, 118, 1.01], [153, 137, 0.15]];

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];

/** Opens the game at a size with a query; returns the page and its context. */
async function open(width, height, query, story) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  if (story) {
    await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
      JSON.stringify(store)), STORE);
  }
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height} ${query}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0${query}`);
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  // (without the menu the page waits for a tap to start the race)
  // (after a pause: the boot screen's tap listener is added a moment after window.__game)
  if (!/menu=1/.test(query)) {
    await page.waitForTimeout(2000);
    await page.touchscreen.tap(width / 2, height / 2);
  }
  return { page, context };
}

if (want('race')) {
  for (const [width, height] of SIZES) {
    for (const brand of BRANDS) {
      const { page, context } = await open(width, height,
        `&level=killder&car=hatch-rwd&stickersample=${numberOf(brand)}`);
      await page.waitForFunction('window.__game.car && window.__game.level', null,
        { timeout: 120000 });
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `${OUT}race-${brand}-${width}x${height}.png` });
      console.log('race', brand, width, height);
      await context.close();
    }
  }
}

if (want('boards')) {
  // each spot twice: smoothed when turned (the sample) and with hard pixels (&stickerrough=1)
  for (const [width, height] of SIZES) {
    for (const [tag, extra] of [['board', ''], ['boardrough', '&stickerrough=1']]) {
      const { page, context } = await open(width, height,
        '&level=killder&car=hatch-rwd&stickersample=1' + extra);
      await page.waitForFunction('window.__game.car && window.__game.level', null,
        { timeout: 120000 });
      await page.waitForTimeout(2500);
      for (const [index, spot] of BOARD_SPOTS.entries()) {
        await page.evaluate(([x, y, heading]) => {
          const car = window.__game.car;
          // 14 m back from the board along the heading, at rest
          car.x = x - Math.cos(heading) * 14;
          car.y = y - Math.sin(heading) * 14;
          car.heading = heading;
          car.vx = 0;
          car.vy = 0;
        }, spot);
        await page.waitForTimeout(2500);
        await page.screenshot({ path: `${OUT}${tag}-${index + 1}-${width}x${height}.png` });
        console.log(tag, index + 1, width, height);
      }
      await context.close();
    }
  }
}

if (want('garage')) {
  for (const [width, height] of SIZES) {
    for (const brand of BRANDS) {
      const { page, context } = await open(width, height,
        `&menu=1&story=1&storyhub=1&hubcar=hatch-rwd&night=0&stickersample=${numberOf(brand)}`, true);
      await page.waitForTimeout(2500);
      await page.locator('#menu button', { hasText: /^STORY$/ }).first().click({ timeout: 180000 });
      await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub'"
        + " && document.querySelector('.hmenu')", null, { timeout: 120000 });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}home-${brand}-${width}x${height}.png` });
      await page.locator('#menu button', { hasText: /GARAGE/ }).first().click({ timeout: 180000 });
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `${OUT}garage-${brand}-${width}x${height}.png` });
      console.log('garage', brand, width, height);
      await context.close();
    }
  }
}
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
process.exit(errors.length ? 1 : 0);
