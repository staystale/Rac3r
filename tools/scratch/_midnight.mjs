// _midnight.mjs - MIDNIGHT MEETUP in the real game (?elusive): the list before, during and after its
// hours, then paid for and raced. RAC3R_QUERY=<the link's query, commas for &> node tools/scratch/_midnight.mjs
import fs from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = 'tools/scratch/playtest', REP = Number(process.env.REP || 24);
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser(), errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const save = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 6000, rep: REP, licences: ['driving'],
  done: ['tc5', 'hw-first'], tried: true, started: true, owned: [{ id: 'c0', carId: 'hatch-rwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 7 } }], rack: [] } };
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await context.addInitScript((store) => { if (!localStorage.getItem('carsim.story.v1')) localStorage.setItem('carsim.story.v1', store); }, JSON.stringify(save));
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGE ERROR', err.message); });
await page.goto(`${server.url}/?touch=1&guide=0&rules=0&noaudio=1&menu=1&loadscreen=0${extraQuery()}`);
await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 180000 });
const setHour = (hour) => page.evaluate(async (want) => {
  const { CLOCK } = await import('/src/world/clock.ts');
  CLOCK.globalS = 40 * 86400 + want * 3600; return CLOCK.isOn; }, hour);
const press = (words) => page.evaluate((want) => {
  const found = [...document.querySelectorAll('#menu button')].find((el) => el.offsetParent && el.innerText.toUpperCase().includes(want));
  if (found) found.click(); return found ? found.innerText.replace(/\s+/g, ' ') : null; }, words);
const text = () => page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((el) => el.offsetParent)
  .map((el) => el.innerText.replace(/\s+/g, ' ')).join(' | '));
const shot = (name) => page.screenshot({ path: `${OUT}/mm-${name}.png` });
const waitFor = async (words, ms = 180000) => {
  await page.waitForFunction((want) => [...document.querySelectorAll('#menu button')].some((el) => el.offsetParent && el.innerText.toUpperCase().includes(want)), words, { timeout: ms })
    .catch(async () => { await shot('stuck'); console.log('NO BUTTON', words, 'have:', await text()); process.exit(3); });
};
await waitFor('STORY'); await page.waitForTimeout(2000);
console.log('story', await press('STORY'));
await waitFor('EVENTS');
await page.waitForTimeout(3000);
console.log('clock on', await setHour(23.6));
console.log('events', await press('EVENTS')); await page.waitForTimeout(1200);
console.log('street', await press('STREET RACES')); await page.waitForTimeout(1200);
await setHour(23.6); await page.waitForTimeout(1500);
console.log('23:36', await text());
await setHour(23.76); await page.waitForTimeout(2500);
console.log('23:46', await text()); await shot('list');
await setHour(0.27 + 24); await page.waitForTimeout(2500);
console.log('00:16', await text());
await setHour(23.8); await page.waitForTimeout(2500);
console.log('open', await press('MIDNIGHT MEETUP')); await page.waitForTimeout(1500);
console.log('card', (await page.evaluate(() => document.querySelector('#menu').innerText)).replace(/\s+/g, ' ')); await shot('card');
for (const words of ['PAY', 'ENTER', 'ACCEPT', 'RACE', 'GO', 'START']) {
  const state = await page.evaluate(() => window.__game.mode ?? null);
  const done = await press(words); console.log(words, done, state);
  await page.waitForTimeout(2500);
  if (await page.evaluate(() => (window.__game.ai ?? []).length > 3 && !document.querySelector('#menu .pane')?.offsetParent)) break;
}
await page.waitForTimeout(20000); await shot('grid');
const field = await page.evaluate(async () => { const { shared } = await import('/src/game/state.ts');
  return { up: shared.aiUp, traffic: shared.trafficDensity, slot: shared.gridSlot, tune: shared.aiTune, finish: shared.hwFinish,
    ai: window.__game.ai.map((each) => each.car.spec.id + ' x' + each.car.mods.power.toFixed(2)) }; });
console.log('field', JSON.stringify(field));
await page.evaluate(() => { const pedal = { key: 'w', code: 'KeyW', bubbles: true }; window.dispatchEvent(new KeyboardEvent('keydown', pedal)); document.dispatchEvent(new KeyboardEvent('keydown', pedal)); });
for (let i = 0; i < 6; i++) { await page.waitForTimeout(15000); console.log('t', i, await page.evaluate(() => { const c = window.__game.car;
  return [c.x, c.y, Math.hypot(c.vx, c.vy) * 2.237, window.__game.position].map((n) => Math.round(n)).join(' '); })); await shot('race' + i); }
console.log('page errors', errors.length);
await browser.close(); server.close?.(); process.exit(0);
