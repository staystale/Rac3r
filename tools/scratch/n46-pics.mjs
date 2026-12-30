// n46-pics.mjs - the event card with MORE INFO open for a quick car and a slow car of one class
// (?ownlimits), at 390x844 and 844x390.
// CHECK_PORT=8191 OUT=C:/path EVENT=saloon-series QUICK=jagwar-xtype SLOW=escourt-rs2000 REP=300
//   node tools/scratch/n46-pics.mjs [test]
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n46out';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend',
  'statlimits', 'ownlimits', 'testlimits', 'rankslider'].filter((name, i, list) => list.indexOf(name) === i);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const { stockLevels } = await import('../../src/carlevels.ts');
const E = await import('../../src/story/events.ts');
const event = E.EVENTS.find((each) => each.id === (process.env.EVENT || 'saloon-series'));
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
let page;
async function freshPage(save) {
  if (page) await page.context().close();
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  page = await context.newPage();
  page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
}
async function tap(words, wait = 1000) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 20000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
async function toEvents(width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap(/^EVENTS/);
}
async function openEvent() {
  const name = new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  try {
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: process.env.GROUP || 'CIRCUIT RACING' }) }).first().click({ timeout: 8000,
      noWaitAfter: true });
  } catch (err) {
    console.log('WHY', JSON.stringify(await page.evaluate(async (eventId) => {
      const E = await import('/src/story/events.ts');
      const { storyStore } = await import('/src/story/store.ts');
      const car = storyStore().save.owned[0], event = E.EVENTS.find((one) => one.id === eventId);
      return { car: car.carId, levels: car.levels, fits: E.fitsEvent(event, car.carId, car.levels),
        bracket: E.fitsBracket(event, car.carId, car.levels),
        reason: E.limitReasonOf(event, car.carId, car.levels), folk: E.isFolkLimited(event) };
    }, event.id)));
    console.log('NO GROUP | menu says:', (await page.evaluate(() => document.querySelector('#menu')
      ?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 700));
    await tap(new RegExp(process.env.GROUP || 'CIRCUIT RACING')).catch(() => {});
  }
  await page.waitForTimeout(1200);
  try {
    await tap(name);
  } catch (err) {
    console.log('NO EVENT', event.name, '| menu says:', (await page.evaluate(() =>
      document.querySelector('#menu')?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 400));
    await page.screenshot({ path: OUT + '/stuck.png' });
    throw err;
  }
  await page.waitForTimeout(1200);
}
/** The nearest build of a car that fits the event (a folk race takes upgraded road cars). */
function fitting(car) {
  const stock = stockLevels(car);
  for (let part = 0; part <= 3; part++) for (let engine = stock.engine; engine <= 10; engine++) {
    for (let body = stock.body; body <= 10; body++) {
      const levels = { ...stock, engine, body, suspension: stock.suspension + part,
        drivetrain: stock.drivetrain + part };
      if (E.fitsEvent(event, car, levels)) return levels;
    }
  }
  console.log('NO FITTING BUILD for', car);
  return stock;
}
for (const [place, car] of [['quick', process.env.QUICK], ['slow', process.env.SLOW]]) {
  if (!car) continue;
  const save = { v: 1, diff: 'game', money: 90000, rep: +(process.env.REP || 300),
    licences: ['driving', 'ards', 'circuit'], pick: 'c1',
    owned: [{ id: 'c1', carId: car, condition: 'good',
      levels: process.env.FITBUILD ? fitting(car) : stockLevels(car) }],
    done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await freshPage(save);
    await toEvents(width, height);
    await openEvent();
    try { await tap(/MORE INFO/, 900); } catch (err) {
      console.log('NO MORE INFO | menu says:', (await page.evaluate(() => document.querySelector('#menu')?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 500));
      await page.screenshot({ path: OUT + '/stuck2.png' });
      throw err;
    }
    await page.evaluate(() => { document.querySelector('#menu .pane').scrollTop = 99999; });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/card-${place}-${label}.png` });
    console.log('card', place, car, label);
  }
}
if (process.argv[2] === 'test') {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await freshPage({ v: 1, diff: 'game', money: 1000, rep: 5, licences: ['driving'], owned: [] });
    await page.setViewportSize({ width, height });
    await page.goto(`${server.url}/?touch=1${LINK}&testmode=1`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    console.log('MENU', (await page.evaluate(() => document.querySelector('#menu')?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 200));
    await page.screenshot({ path: `${OUT}/test-start-${label}.png` });
  }
}
await browser.close();
server.close?.();
process.exit(0);
