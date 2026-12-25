// _homecarsshots.mjs - the Story home with N parked cars (?homecars): pictures with every tap area
// outlined over its car, and where each tap box sits against the car's true place on the screen.
// node tools/scratch/_homecarsshots.mjs <out dir> [counts, e.g. 1,6,12] [mix]
// env: EXTRA=&x=1 more switches
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'homecars') + '/';
const COUNTS = (process.argv[3] || '1,6,12').split(',').map(Number);
const MIX = process.argv[4] === 'mix', NIGHT = process.argv[4] === 'night' ? 1 : 0;
mkdirSync(OUT, { recursive: true });
// real cars of the roster that fit a space (not a bus or a truck), spread over the list
const CARS = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const BUS = 'skool-bus';
const storeOf = (count) => {
  const ids = Array.from({ length: count }, (unused, i) => CARS[i % CARS.length]);
  if (MIX && count > 3) ids[2] = BUS;
  return { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4, licences: [],
    owned: ids.map((carId, i) => ({ id: 'c' + (i + 1), carId, condition: 'fair',
      levels: stockLevels(carId), uses: i * 3 })), done: ['tc1', 'tc2'], tried: true,
    started: true } };
};
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of [[390, 844], [844, 390]]) for (const count of COUNTS) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), storeOf(count));
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${count} ${width}: ${err}`));
  page.on('console', (msg) => msg.type() === 'error' && console.log('console:', msg.text()));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + `&menu=1&loadscreen=0&night=${NIGHT}${process.env.EXTRA || ''}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  // (?flyfields: the menu is up before the camera has landed)
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  await page.addStyleTag({ content: '#menu .htap { outline: 2px solid #ff2d55 !important; }' });
  const report = await page.evaluate(() => {
    const game = window.__game, renderer = game.renderer;
    const taps = [...document.querySelectorAll('#menu .htap')].map((zone) => {
      const box = zone.getBoundingClientRect();
      return [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2),
        Math.round(box.width), Math.round(box.height)];
    });
    const car = game.car, truth = renderer.toScreenX && [Math.round(renderer.toScreenX(car.x)),
      Math.round(renderer.toScreenY(car.y))];
    return { taps, truth, parked: game.traffic.parked.length, cars: game.traffic.cars.length,
      carOff: car.engineOff, parkedOff: game.traffic.parked.filter((e) => e.isHome)
        .every((e) => e.car.engineOff), lights: car.lightsOn };
  });
  console.log(`${width}x${height} cars=${count}`, JSON.stringify(report));
  await page.screenshot({ path: `${OUT}home-${MIX ? 'mix-' : ''}${count}-${width}x${height}.png` });
  if (count === 6 && width === 390) {
    // a tap on the third car opens THAT car in the garage
    const want = storeOf(count).save.owned[2].carId;
    await page.locator('#menu .htap').nth(2).click();
    await page.waitForTimeout(2500);
    console.log('tap on car 3:', want, 'player car now', await page.evaluate(
      () => window.__game.car.spec.id), 'garage open', await page.evaluate(
      () => !!document.querySelector('#menu .garage, #menu .gscreen, #menu [class*=garage]')));
    await page.screenshot({ path: `${OUT}tap-car3-${width}x${height}.png` });
    // BACK from the garage: the view eases back; the tap boxes must follow it
    await page.locator('#menu button', { hasText: /BACK/ }).first().click();
    for (const wait of [150, 400, 2500]) {
      await page.waitForTimeout(wait);
      console.log('after BACK +' + wait + ' ms: first tap vs car', await page.evaluate(() => {
        const box = document.querySelectorAll('#menu .htap')[2].getBoundingClientRect();
        const car = window.__game.car, shown = window.__game.renderer;
        return JSON.stringify({ tap: [Math.round(box.x + box.width / 2),
          Math.round(box.y + box.height / 2)], car: [Math.round(shown.toScreenX(car.x)),
          Math.round(shown.toScreenY(car.y))] });
      }));
    }
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
