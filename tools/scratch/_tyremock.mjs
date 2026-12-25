// _tyremock.mjs - pictures for the tyre screens' mock-up: today's rack, shop and Test tyre
// screens, then the home scene alone (no menu) framed on the rack and cars in the middle band.
// node tools/scratch/_tyremock.mjs   Pictures: tools/scratch/playtest/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./playtest/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&realtyres=1&tyrebrand=1&fluidcool=1';
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const MODELS = ['wrz-awd', 'hatch-rwd', 'fjord-fiestah', 'saloon-rwd'];
const RACK = [['road-sport', 0.35], ['kum-wet', 0.12], ['gravel', 0.48], ['studded', 0.05],
  ['all-season', 0.62], ['ms-sporty', 0.2], ['mud-plugger', 0.3], ['pre-spun', 0.1]];
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 4200, rep: 24,
  licences: ['driving'], done: ['tc5', 'hw-first'], tried: true, started: true,
  owned: MODELS.map((carId, index) => ({ id: 'c' + index, carId, condition: 'good', levels })),
  rack: RACK.map(([tyre, worn]) => ({ tyre, wear: [worn, worn, worn, worn] })) } };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const press = async (page, text) => {
  const button = page.locator('#menu button:visible', { hasText: text }).first();
  // (a plain click times out at double size: the software drawing is too slow for it)
  await button.evaluate((el) => el.click(), null, { timeout: 60000 });
  await page.waitForTimeout(1800);
};
const shot = (page, name) => page.screenshot({ path: OUT + name + '.png' });
try {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const tag = width < height ? 'tall' : 'wide';
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
    }, STORE);
    const page = await context.newPage();
    page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    await press(page, /^GARAGE/);
    await press(page, /TYRE RACK/);
    await page.waitForTimeout(1500);
    await shot(page, 'now-rack-' + tag);
    // the scene alone, framed in the middle band the new layout leaves free
    const area = width < height ? { x: 0, y: 310, w: 390, h: 250 } : { x: 270, y: 50, w: 304, h: 270 };
    for (const [name, picked] of [['plain', null], ['pick', 5]]) {
      await page.evaluate(async ({ free, index }) => {
        document.querySelector('#menu').style.visibility = 'hidden';
        const rack = await import('/src/game/hubrack.ts');
        const scene = await import('/src/game/hubscene.ts');
        const parked = await import('/src/game/hubcars.ts');
        rack.pickStack(index);
        const cars = parked.homeCarCorners().filter(Boolean).flat();
        scene.frameRack(8, free, cars.length ? cars : [window.__game.car]);
      }, { free: area, index: picked });
      await page.waitForTimeout(3000);
      await shot(page, 'scene-' + name + '-' + tag);
    }
    await page.evaluate(async () => {
      (await import('/src/game/hubrack.ts')).pickStack(null);
      (await import('/src/game/hubscene.ts')).focusCar();
    });
    await page.waitForTimeout(2500);
    await shot(page, 'scene-car-' + tag);
    await page.evaluate(() => { document.querySelector('#menu').style.visibility = ''; });
    await press(page, /GARAGE/);
    await press(page, /BUY TYRES/);
    await shot(page, 'now-shop-' + tag);
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    console.log('main buttons', await page.locator('#menu button:visible').allInnerTexts());
    try {
      await press(page, /^(TEST GARAGE|GARAGE|CARS)/);
      await shot(page, 'now-test0-' + tag);
      if (await page.locator('#menu button:visible', { hasText: /^TYRES/ }).count() === 0) {
        console.log('then', await page.locator('#menu button:visible').allInnerTexts());
        await press(page, /GARAGE/);
      }
      await shot(page, 'now-testgarage-' + tag);
      await press(page, /^TYRES/);
      await shot(page, 'now-testtyres-' + tag);
    } catch (err) { console.log('test part', String(err).slice(0, 200)); }
    await context.close();
  }
  console.log('DONE');
} catch (err) {
  console.log('SCRIPT ERROR', err);
} finally {
  await browser.close();
  process.exit(0);
}
