// _n30story.mjs - one round of a Story championship on a new loose oval, through the Story menus (real
// taps, the game's AI driver at the wheel, 1 lap): node tools/scratch/_n30story.mjs <event id> <round>
// (GRASSOVALS, MIXROUNDS, EARLYEVENTS, MOREEVENTS are set by the caller; the earlier rounds are
// already in the save). Page errors fail it.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const OUT = new URL('./n30story/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const [eventId, roundArg] = process.argv.slice(2), startRound = Number(roundArg), wide = false, mode = 'up';
const size = { width: 390, height: 844 };
const E = await import('../../src/story/events.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const carId = E.poolOf(event)[0];
console.log('EVENT', event.id, event.kind, event.venues.join(' '), 'car', carId, 'round', startRound);
const LAPS = process.env.EVLAPS || '1';
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents ards '
  + 'storypaint hwbonus homeclock worldweather grassovals mixrounds earlyevents moreevents morecircuits repladder')
  .split(' ').map((name) => '&' + name + '=1').join('') + '&evlaps=' + LAPS + '&menu=1&loadscreen=0';
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 2400000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const rivals = Array.from({ length: event.rivals }, (_, i) => 20 + i);
const done = startRound - 1;
const save = { v: 1, diff: 'game', money: 3000, rep: Math.max(30, event.rep + 5), licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId, condition: 'good', levels: LV }], pick: 'c1',
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] },
  events: done ? { [event.id]: { season: 1, paid: true, dealt: 30, places: Array(done).fill(3),
    pts: Array(done).fill(8), best: Array(done).fill(3), bonus: false, rv: rivals } } : {} };
const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 900));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
const shot = (name) => page.screenshot({ path: OUT + mode + (process.env.TAG || '') + '-' + name + '.png' });
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 30000, noWaitAfter: true });
  } catch (err) {
    await shot('stuck');
    console.log('STUCK waiting for', String(words), 'MENU:', await text(), 'BUTTONS:', await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()).join(' | ')));
    throw err;
  }
  await page.waitForTimeout(wait);
}
// the game's own racing AI driver takes the wheel of the player's car for the round
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99)); let still = 0; let sim = 0;
  game.input.update = (dt) => {
    const rivals = (game.ai ?? []).map((rival) => rival.car);
    sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0;
    if (still > 5) { still = 0; game.reset(); }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false, shiftDown: false };
  };
});
async function raceRound(label) {
  await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await drive();
  const t0 = Date.now();
  while (Date.now() - t0 < 900000) {
    await page.waitForTimeout(5000);
    const now = await text();
    if (/ACCEPT/.test(now)) break;
  }
  await page.waitForTimeout(800);
  await shot(label + '-results');
  console.log(label + ' RESULTS:', await text());
}
const GROUP = { grass: /GRASS TRACK/, stock: /STOCK CARS/ }[event.kind];
async function openCard() {
  await tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3500);
  await tap(/^EVENTS/); await tap(GROUP); await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
}
await openCard();
await shot('card');
console.log('CARD:', await text());
await tap(new RegExp('START ROUND ' + startRound), 500);
await raceRound('round' + startRound);
const venue = await page.evaluate(() => window.__game.level.id);
const dark = await page.evaluate(async () => (await import('/src/world/daylight.ts')).DAYLIGHT.darkness);
console.log('RACED ON LEVEL', venue, 'expected', event.venues[startRound - 1], 'darkness', dark.toFixed(2));
await tap(/ACCEPT/, 3000);
await shot('after');
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length || venue !== event.venues[startRound - 1] ? 1 : 0);
