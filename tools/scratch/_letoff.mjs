// _letoff.mjs - the police let a Story career off once: on the first highway run the car stands
// still with a star until the police box it in, twice. The first time: the warning card, no fine,
// the run goes on; the second: BUSTED, the early fine, the run over. Then the loans' lock before
// and after. Link switches from RAC3R_QUERY.   node tools/scratch/_letoff.mjs [W H]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const width = Number(process.argv[2] || 390), height = Number(process.argv[3] || 660);
const OUT = 'tools/scratch/letoff';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
await context.addInitScript(() => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
    diff: 'realish', money: 900, rep: 0, licences: ['driving'], owned: [{ id: 'c1',
      carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3, suspension: 3,
        drivetrain: 3, quality: 6 } }], done: ['tc5'], tried: true, started: true } }));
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
await tap(/^BANK/);
await tap(/LOANS/);
console.log('LOANS BEFORE', await menuText());
await shot('1-loans-before');
await tap(/BACK/);
await tap(/HOME/);
await tap(/^EVENTS/);
await tap(/HIGHWAY RUN/);
await tap(/START RUN/);
await page.waitForFunction("window.__game.flow && window.__game.level?.id === 'highway' "
  + "&& window.__game.flow.state === 'racing'", null, { timeout: 600000 });
await page.evaluate(() => {
  window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0,
    reverse: 0 });
});
for (const round of [1, 2]) {
  const began = Date.now();
  let card = null;
  while (!card && Date.now() - began < 120000) {
    card = await page.evaluate((seenAt) => {
      const { traffic, car, busted } = window.__game;
      if (busted && busted.at > seenAt) return { ...busted, state: window.__game.flow?.state };
      const heat = traffic.police().heats.get(car);
      if (!heat) return null;
      // (boxed in, without the wait for a police car to come by)
      Object.defineProperty(heat, 'bustT', { get: () => 5, set() {}, configurable: true });
      heat.stars = Math.max(1, heat.stars);
      return null;
    }, round === 1 ? 0 : globalThis.firstAt);
    if (!card) await page.waitForTimeout(400);
  }
  globalThis.firstAt = card?.at;
  await shot(`${round + 1}-caught`);
  console.log('CAUGHT', round, JSON.stringify(card), 'after', Date.now() - began, 'ms', await saved());
  if (!card) { bad++; break; }
}
await page.waitForTimeout(5000);
await shot('4-results');
console.log('RESULTS', await menuText());
await tap(/ACCEPT/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 600000 });
await page.waitForTimeout(2000);
console.log('AFTER', await saved());
await tap(/^BANK/);
await tap(/LOANS/);
console.log('LOANS AFTER', await menuText());
await shot('5-loans-after');
console.log('page errors: ' + bad);
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
