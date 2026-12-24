// _hubweather.mjs - the live weather line in the alarm clock: the Story home by day and night
// (rain, dry, snow, heavy rain, scorching) and the pause menu clock in a Story event, both sizes.
// Pictures go to tools/scratch/hw-shots/. node tools/scratch/_hubweather.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./hw-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const BASE = '&story=1&storyhub=1&homeclock=1&menu=1&loadscreen=0&noaudio=1';
const QUERY = BASE + '&worldweather=1';
// game seconds where the world's weather is known (day 12:30, night 23:15)
const MOMENTS = [['rain-day', 649800], ['rain-night', 861300],
  ['dry-night', 688500], ['snow-night', 256500], ['scorch-night', 1293300]];
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }], done: ['tc5'],
  tried: true, started: true } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const errors = [];
const open = async (width, height, seconds, query = QUERY) => {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
    localStorage.setItem('carsim.clock.v1', String(arg.seconds));
  }, { store, seconds });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(2500);
  return { context, page };
};
try {
  for (const [width, height] of [[390, 844], [844, 390]]) {
    for (const [label, seconds] of MOMENTS) {
      const { context, page } = await open(width, height, seconds);
      await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
      await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
        + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
      await page.waitForTimeout(3000);
      const info = await page.evaluate(() => {
        const side = document.querySelector('.hclock .pclock .side');
        const cell = document.querySelector('.hclock').getBoundingClientRect();
        const box = side.getBoundingClientRect();
        return { text: [...side.children].map((el) => el.textContent).join(' / '),
          fits: box.bottom <= cell.bottom + 0.5 && box.top >= cell.top - 0.5
            && box.right <= cell.right + 0.5,
          strip: document.querySelector('#menu .hstrip').getBoundingClientRect().bottom };
      });
      console.log(`${width}x${height} ${label}: ${info.text} | fits ${info.fits} | strip ${Math.round(info.strip)}`);
      if (!info.fits || info.strip > (width > height ? 63 : 103) + 1) bad++;
      await page.screenshot({ path: `${OUT}hub-${label}-${width}x${height}.png`,
        clip: { x: 0, y: 0, width, height: Math.min(height, 150) } });
      await context.close();
    }
    // the strip with the switch off: the height to stay within
    for (const [label, seconds] of [['off-day', 822600], ['off-night', 688500]]) {
      const { context, page } = await open(width, height, seconds, BASE);
      await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
      await page.waitForFunction("document.querySelector('.hmenu')");
      await page.waitForTimeout(2000);
      const off = await page.evaluate(() =>
        document.querySelector('#menu .hstrip').getBoundingClientRect().bottom);
      console.log(`${width}x${height} switch off ${label}: strip ${Math.round(off)}`);
      await context.close();
    }
    for (const [label, seconds] of [['rain-day', 649800], ['dry-night', 688500]]) {
      const { context, page } = await open(width, height, seconds);
      await page.evaluate(() => window.__game.launch('castle-cum', 'hatch-rwd',
        { ai: 0, story: true }));
      await page.waitForTimeout(6000);
      await page.keyboard.press('p');
      await page.waitForTimeout(800);
      const shown = await page.evaluate(() => {
        const clock = document.querySelector('#menu .pclock');
        return clock ? [...clock.querySelector('.side').children].map((el) => el.textContent)
          .join(' / ') : 'NO CLOCK';
      });
      console.log(`${width}x${height} pause ${label}: ${shown}`);
      await page.screenshot({ path: `${OUT}pause-${label}-${width}x${height}.png` });
      await context.close();
    }
  }
} catch (err) {
  console.log('FAIL script error: ' + err);
  bad++;
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
await browser.close();
process.exit(bad || errors.length ? 1 : 0);
