// _repairtally.mjs - the repair bill against the crashes: on the first highway run the car is driven
// into the barrier for real, RESET is tapped, again and again; what each crash should cost (worked
// out here from the car's damage) is summed and compared with the results page and the bank.
// Link switches from RAC3R_QUERY.   node tools/scratch/_repairtally.mjs [W H]
import { mkdirSync } from 'node:fs';
import { hurtOf, repairCost } from '../../src/story/repairbill.ts';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const width = Number(process.argv[2] || 390), height = Number(process.argv[3] || 660);
const OUT = 'tools/scratch/repairtally';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
await context.addInitScript(() => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
    diff: 'realish', money: 900, rep: 0, licences: ['driving'], owned: [{ id: 'c1',
      carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3, suspension: 3,
        drivetrain: 3, quality: 6 } }], done: ['tc5', 'cop-letoff'], tried: true, started: true } }));
});
const page = await context.newPage();
let bad = 0;
page.on('pageerror', (error) => { bad++; console.log('PAGE ERROR', error.stack); });
const shot = (tag) => page.screenshot({ path: `${OUT}/${tag}-${width}.png` });
const tap = async (label) => {
  const button = page.locator('#menu button', { hasText: label }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => { each.scrollIntoView({ block: 'center' }); each.click(); });
  await page.waitForTimeout(1200);
};
const menuText = () => page.evaluate(() => document.querySelector('#menu').innerText
  .replace(/\s+/g, ' ').slice(0, 700));
const saved = () => page.evaluate(() => {
  const { save } = JSON.parse(localStorage.getItem('carsim.story.v1'));
  return JSON.stringify({ money: save.money, rep: save.rep, done: save.done });
});
await page.goto(`${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
await page.waitForTimeout(3000);
await tap(/^STORY/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 600000 });
await page.waitForTimeout(2000);
await tap(/^EVENTS/);
await tap(/HIGHWAY RUN/);
await tap(/START RUN/);
await page.waitForFunction("window.__game.flow && window.__game.level?.id === 'highway' "
  + "&& window.__game.flow.state === 'racing'", null, { timeout: 600000 });
const LEVELS = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 6 };
const damage = () => page.evaluate(() => {
  const { car } = window.__game;
  return { dmg: car.dmg, engSeized: car.engSeized, engPowerK: car.engPowerK, wheelOff: car.wheelOff,
    suspOff: car.suspOff, partsOff: car.partsOff, glassOut: car.glassOut,
    dents: car.crushL, roof: car.roofDmg, punctured: car.leak ?? null,
    ms: Math.round(Math.hypot(car.vx, car.vy)) };
});
const priced = (hurt) => repairCost('yawris-xp90', LEVELS, hurtOf(hurt));
let expected = 0;
for (let crash = 1; crash <= 4; crash++) {
  await page.evaluate((side) => {
    window.__game.input.update = () => ({ steer: side, throttle: 1, brake: 0, handbrake: 0,
      reverse: 0 });
  }, crash % 2 ? 0.25 : -0.25);
  const began = Date.now();
  let hurt = await damage();
  while (Date.now() - began < 90000 && priced(hurt) < 20) {
    await page.waitForTimeout(500);
    hurt = await damage();
  }
  await shot('crash-' + crash);
  // (read and reset in one go, so nothing is hurt in between)
  hurt = await page.evaluate(() => {
    const { car } = window.__game;
    const read = { dmg: [...car.dmg], engSeized: car.engSeized, engPowerK: car.engPowerK,
      wheelOff: [...car.wheelOff], suspOff: [...car.suspOff], partsOff: car.partsOff,
      glassOut: car.glassOut };
    return read;
  });
  await page.keyboard.press('r');
  await page.waitForTimeout(400);
  const after = await damage();
  expected += priced(hurt);
  console.log('CRASH', crash, 'cost', priced(hurt), 'sum', expected, JSON.stringify(hurt),
    'after reset', JSON.stringify(after.dmg));
}
await page.evaluate(() => {
  window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0,
    reverse: 0 });
  const heat = window.__game.traffic.police().heats.get(window.__game.car);
  Object.defineProperty(heat, 'bustT', { get: () => 5, set() {}, configurable: true });
  heat.stars = 1;
});
const last = await damage();
expected += priced(last);
console.log('AT THE END', priced(last), 'SUM', expected);
await page.waitForTimeout(6000);
await shot('results');
console.log('RESULTS', await menuText());
await tap(/ACCEPT/);
await page.waitForTimeout(3000);
console.log('AFTER', await saved());
console.log('page errors: ' + bad);
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
