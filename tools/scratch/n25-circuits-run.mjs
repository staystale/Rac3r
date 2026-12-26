// n25-circuits-run.mjs - PC browser run of the ?morecircuits events in ONE page load: a Story save at
// rep 800 with a fitting car of each event (the picked car is set in the page), EVENTS > CIRCUIT RACING
// > the event > START ROUND 1 (?evlaps=1): the grid size, the laps asked, 0 page errors; pictures of the
// card (390x660 and 844x340) for SHOT events; then PAUSE > HOME > ACCEPT back to the hub.
//   CHECK_PORT=8191 node tools/scratch/n25-circuits-run.mjs [eventId ...]   (all 15 when none)
// env: SHOT=id,id (events to photograph, default three), REP (800), LIST=1: only the greyed list at REP
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
process.env.MORECIRCUITS = '1'; process.env.STORYEVENTS = '1'; process.env.STORY = '1';
process.env.EVENTLIMIT = '1';
const OUT = new URL('./n25-circuits/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER } = await import('../../src/cars.ts');
const { MORE_CIRCUITS } = await import('../../src/story/circuitrows.ts');
const ids = process.argv.slice(2), list = ids.length ? MORE_CIRCUITS.filter((each) => ids.includes(
  each.id)) : MORE_CIRCUITS;
const SHOT = (process.env.SHOT || 'tinned-sardine-trophy,pocket-rocket-cup,big-badge-brawl').split(',');
const REP = Number(process.env.REP) || 800;
function pickCar(event) {
  const cars = [...(event.roadCars ?? []), ...E.poolOf(event)].filter((id) => !id.includes(':')
    && ROSTER.some((row) => row.id === id));
  for (const carId of cars) {
    const levels = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
    if (E.fitsEvent(event, carId, levels)) return { carId, levels };
  }
  throw new Error('no fitting car for ' + event.id);
}
const owned = list.map((event, index) => ({ id: 'c' + index, ...pickCar(event), condition: 'good',
  eventId: event.id }));
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 340 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'morecircuits eventlimit ards storypaint hwbonus homeclock worldweather').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 2300000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 900000, rep: REP, licences: ['driving'],
  owned: owned.map(({ eventId, ...car }) => car), done: ['tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 1400));
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + name + '-' + tag + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(400);
}
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 40000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await text());
    await page.screenshot({ path: OUT + 'stuck.png' });
    throw err;
  }
  await page.waitForTimeout(wait);
}
const toList = async () => {
  await tap(/^EVENTS/);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm', {
    hasText: 'CIRCUIT RACING' }) }).first().click({ timeout: 40000, noWaitAfter: true });
  await page.waitForTimeout(1200);
};
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 600000 });
await page.waitForTimeout(3500);
await toList();
console.log('LIST:', await text());
await shot('list-rep' + REP);
// (the list scrolls: its middle and its bottom, where the ladder rows sit)
const scrollTo = (where) => page.evaluate((spot) => {
  const buttons = [...document.querySelectorAll('#menu button')].filter((one) => one.offsetParent);
  buttons[spot === 'bottom' ? buttons.length - 2 : Math.floor(buttons.length / 2)]
    .scrollIntoView({ block: 'center' });
}, where);
await scrollTo('middle');
await shot('list-middle-rep' + REP);
await scrollTo('bottom');
await shot('list-bottom-rep' + REP);
if (process.env.LIST) {
  const ladder = MORE_CIRCUITS.find((each) => each.ladder);
  await tap(new RegExp(ladder.name));
  console.log('GREYED CARD:', await text());
  await shot('greyed-card-rep' + REP);
  console.log('page errors:', errors.length);
  await browser.close(); server.stop(); process.exit(0);
}
const names = (event) => new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
for (let index = 0; index < list.length; index++) {
  const event = list[index], car = owned[index];
  await page.evaluate(async (carUid) => {
    const { storyStore } = await import('/src/story/store.ts');
    storyStore().save.pick = storyStore().save.owned.find((each) => each.id === carUid).carId;
  }, car.id);
  if (index) await toList();
  await tap(names(event));
  console.log('CARD', event.id, 'car', car.carId, ':', await text());
  if (SHOT.includes(event.id)) {
    await shot('card-' + event.id);
    await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((one) =>
      one.textContent.includes('MORE INFO'))?.click());
    await page.waitForTimeout(400);
    await shot('more-' + event.id);
  }
  await tap(/START ROUND 1/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 400000 }).catch(() => {});
  await page.waitForTimeout(4000);
  const info = await page.evaluate(() => ({ mode: window.__game.mode, ai: window.__game.ai.length,
    laps: window.__game.flow?.laps, level: window.__game.level?.id, car: window.__game.car?.spec?.id }));
  console.log('STARTED', event.id, JSON.stringify(info), 'rivals asked', event.rivals,
    'laps asked', 1, 'errors so far', errors.length);
  await page.keyboard.press('p');
  await page.waitForTimeout(1500);
  await tap(/^HOME$/, 1500);
  await tap(/ACCEPT|CONTINUE|OK/, 3000).catch(() => console.log('NO ACCEPT:', ''));
  console.log('AFTER:', (await text()).slice(0, 200));
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
