// _n27rounds.mjs - ?onerun + ?eventforecast between rounds, proof for the tyre line: a half-done
// series (round 1 done) with dry-road tyres on the car, a wet set on the rack and a game clock at
// which the next round is called wet (or WEATHER=dry: called dry). Looks at the card, then counts the
// taps CHANGE TYRES, FIT, BACK, START ROUND 2. CHECK_PORT=8196 node tools/scratch/_n27rounds.mjs
// pictures: tools/scratch/n27-rounds/
import { mkdirSync } from 'node:fs';
process.env.WORLDWEATHER = '1'; process.env.STORY = '1'; process.env.STORYEVENTS = '1';
process.env.EVENTFORECAST = '1';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n27-rounds/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const eventId = process.argv[2] || 'banger-bash', wantDry = process.env.WEATHER === 'dry';
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER, TYRES, tyreFits } = await import('../../src/cars.ts');
const { TYRE_USE } = await import('../../src/tyreuse.ts');
const { forecastRounds } = await import('../../src/story/forecast.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { climateOf } = await import('../../src/world/clock.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const carId = E.poolOf(event).find((id) => !id.includes(':') && ROSTER.some((row) => row.id === id));
const row = ROSTER.find((each) => each.id === carId);
const dryTyre = TYRE_USE.dry.find((id) => TYRES.some((tyre) => tyre.id === id && tyreFits(tyre, row)));
const wetTyre = TYRE_USE.wet.find((id) => TYRES.some((tyre) => tyre.id === id && tyreFits(tyre, row)));
const climates = event.venues.map((id) => climateOf(LEVELS.find((item) => item.id === id)));
// a clock early in a game hour at which round 2 is called wet 60 % or more (or called dry)
let clockS = 0;
for (let hour = 9 * 24 + 12; hour < 9 * 24 + 2000 && !clockS; hour++) {
  const [next] = forecastRounds({ eventId, seriesSeason: 1, nowS: hour * 3600 + 60, climates,
    firstRound: 1 });
  const isWet = next.kind === 'rain' || next.kind === 'heavy';
  if (wantDry ? !next.kind && next.pct >= 70 : isWet && next.pct >= 60) clockS = hour * 3600 + 60;
}
console.log('EVENT', eventId, 'CAR', carId, 'DRY', dryTyre, 'WET', wetTyre, 'CLOCK', clockS);
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 340 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 900000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const levels = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const save = { v: 1, diff: 'game', money: 20000, rep: 60, licences: ['driving'],
  owned: [{ id: 'c1', carId, condition: 'good', levels,
    set: { tyre: wantDry ? wetTyre : dryTyre, wear: [0, 0, 0, 0] } }],
  rack: [{ tyre: wantDry ? dryTyre : wetTyre, wear: [0.1, 0.1, 0.1, 0.1] }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] },
  events: { [event.id]: { season: 1, paid: true, dealt: 30, places: [3], pts: [12], best: [3],
    bonus: false, rv: Array.from({ length: event.rivals }, (u, slot) => 10 + slot) } } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg.save }));
  localStorage.setItem('carsim.clock.v1', String(arg.clockS));
}, { save, clockS });
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 1200));
const buttons = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
  .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()
    + ' ' + Math.round(el.getBoundingClientRect().top)));
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + (wantDry ? 'dry-' : 'wet-') + tag + '-' + name + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(500);
}
let taps = 0;
async function tap(words, wait = 1500) {
  await page.locator('#menu button:visible', { hasText: words }).first()
    .click({ timeout: 30000, noWaitAfter: true });
  taps++;
  await page.waitForTimeout(wait);
}
const warn = async () => /TYRES (RAIN|SNOW) LIKELY|TYRES LOOKS DRY|TYRES.{0,12}LIKELY/.test(await text());
await tap(/^STORY$/, 8000);
const card = await text();
console.log('CARD:', card, '|', (await buttons()).join(' | '));
await shot('1-card');
console.log('TYRE LINE ON CARD:', /(RAIN|SNOW) LIKELY|LOOKS DRY/.test(card));
taps = 0;
await tap(/CHANGE TYRES/, 3000);
await shot('2-tyres');
console.log('TYRE SCREEN:', await text());
await tap(/^FIT/, 2500);
console.log('AFTER FIT:', await text());
await tap(/BACK/, 3000);
const after = await text();
console.log('CARD AGAIN:', after);
console.log('TYRE LINE AFTER:', /(RAIN|SNOW) LIKELY|LOOKS DRY/.test(after));
await shot('3-card-again');
await tap(/START ROUND 2/, 500);
console.log('TAPS from the card to the race (change tyres, fit, back, start):', taps);
await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 120000 })
  .catch(() => {});
console.log('IN RACE', await page.evaluate(() => window.__game.mode),
  'tyre on car', await page.evaluate(() => window.__game.car.spec.tyre && window.__game.car.spec.tyre.id));
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
