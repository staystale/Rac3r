// carflickcheck.mjs - ?carflick, in the real game: on every card that steps through your cars
// (event, street race, highway run, track day, challenge) step to a car that is NOT the car at
// home, then press MORE INFO, TYRES, UPGRADES, START and BACK and read which car each used: all
// must be the car SHOWN (START is read from the Story run it begins; the car at home is read after
// START and after BACK). Fails with a line per card and press. Needs a browser (the PC):
// CHECK_PORT=8191 node tools/carflickcheck.mjs   (ONLY=event,street,hw,trackday,challenge)
import { readFileSync } from 'node:fs';
import { startServer, launchBrowser } from './lib/browser.mjs';

const SW = [...readFileSync(new URL('./scratch/_n31link.txt', import.meta.url), 'utf8').trim()
  .split(',').map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend',
'statlimits', 'ownlimits', 'classfit', 'raceadvice', 'challenges', 'carflick']
  .filter((name, at, list) => list.indexOf(name) === at);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const { EVENTS, fitsEvent, rawPoolOf } = await import('../src/story/events.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const { ROSTER } = await import('../src/cars.ts');
const event = EVENTS.find((each) => each.id === 'bumper-to-bumper');
// three cars of the event's own pool: they fit the event, and the open cards take any car
const cars = rawPoolOf(event).filter((id) => stockLevels(id) && ROSTER.some((row) => row.id === id)
  && fitsEvent(event, id, stockLevels(id))).slice(0, 3);
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
let failed = 0, page, context;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const save = { v: 1, diff: 'game', money: 90000, rep: 259, licences: ['driving', 'ards'],
  owned: cars.map((carId, at) => ({ id: 'c' + (at + 1), carId, condition: 'good',
    levels: stockLevels(carId) })), pick: cars[0], done: ['tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };

async function fresh() {
  if (context) await context.close();
  context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 1 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  page = await context.newPage();
  page.on('pageerror', (err) => console.log('PAGE ERROR', String(err)));
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
}
const tap = async (words, wait = 1200) => {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 60000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
};
const screen = () => page.evaluate(() => document.querySelector('#menu')?.innerText
  .replace(/\s+/g, ' ') ?? '');
/** The car box of the card (the one with the stepping row): the car shown, no rival's car. */
const carBox = () => page.evaluate(() => [...document.querySelectorAll('#menu .picker')].find(
  (box) => [...box.querySelectorAll('button')].some((each) => each.innerText.trim() === '\u25b6'))
  ?.innerText.replace(/\s+/g, ' ') ?? '');
const homeCarId = () => page.evaluate(async () => {
  const { carToDrive } = await import('/src/menu/storyhwrun.ts');
  return carToDrive()?.carId;
});
const nameOf = (carId) => ROSTER.find((row) => row.id === carId).name.toUpperCase();

/** Opens one kind of card, on the Story home. */
async function openCard(kind) {
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap(/^EVENTS/);
  if (kind === 'event' || kind === 'challenge') {
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: 'STOCK CARS' }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(kind === 'event' ? /BUMPER TO BUMPER/ : /CHALLENGE/);
  } else if (kind === 'street') {
    await tap(/STREET RACES/);
    // (a race row, not the challenge that stands among them)
    await page.locator('#menu button.cat:visible').filter({ hasNotText: /CHALLENGE/ }).first()
      .evaluate((each) => each.click());
    await page.waitForTimeout(1200);
  } else if (kind === 'hw') {
    await tap(/HIGHWAY RUN/);
    if (await page.locator('#menu button:visible', { hasText: /^START RUN/ }).count() === 0) {
      await page.locator('#menu .pick:visible').first().evaluate((each) => each.click());
      await page.waitForTimeout(1000);
    }
  } else {
    await tap(/TRACK DAY/);
    for (let step = 0; step < 3; step++) {
      await page.locator('#menu .cat:visible').first().evaluate((each) => each.click());
      await page.waitForTimeout(900);
    }
  }
}
const GO = { event: /START ROUND/, street: /START RACE/, hw: /START RUN/, trackday: /^START/,
  challenge: /SHOW THEM/ };

for (const kind of (process.env.ONLY || 'event,street,hw,trackday,challenge').split(',')) {
  try {
    await walk(kind);
  } catch (error) {
    check(kind.padEnd(9) + 'the walk went through', false, String(error).slice(0, 200));
  }
}

/** One kind of card, pressed through. */
async function walk(kind) {
  const label = kind.padEnd(9);
  // 1: step away from home, then MORE INFO, TYRES, UPGRADES each and back
  await fresh();
  await openCard(kind);
  const home = await homeCarId();
  await tap(/^▶$/, 900);
  const shown = await carBox();
  const other = cars.find((id) => id !== home && shown.includes(nameOf(id)));
  check(label + 'stepping shows another car than home', !!other && other !== home,
    'home ' + home + ' shown ' + other);
  if (!other) return;
  for (const [press, wait] of [[/MORE INFO/, 1200], [/^TYRES/, 2500], [/^UPGRADES/, 2500]]) {
    await tap(press, wait);
    // (the card's own page: its car box; the tyre and upgrade screens: the whole screen)
    const text = /MORE INFO/.test(String(press)) ? await carBox() : await screen();
    const rivals = cars.filter((id) => id !== other && nameOf(id) !== nameOf(other))
      .filter((id) => text.includes(nameOf(id)));
    check(label + String(press) + ' is for the car shown (no other of my cars named)',
      rivals.length === 0, rivals.join());
    if (!/MORE INFO/.test(String(press))) {
      await tap(/BACK/, 2500);
    } else await tap(/LESS INFO/, 900);
    const back = await carBox();
    check(label + String(press) + ': the card comes back with the car shown',
      back.includes(nameOf(other)) && !cars.filter((id) => nameOf(id) !== nameOf(other))
        .some((id) => back.includes(nameOf(id))), back.slice(0, 120));
  }
  // 2: START races the car shown, and it is the car at home then
  await tap(GO[kind], 4000);
  const launched = await page.evaluate(async () => {
    const run = (await import('/src/story/storyrun.ts')).storyRunNow();
    const { storyStore } = await import('/src/story/store.ts');
    const car = storyStore().save.owned.find((each) => each.id === run?.carUid);
    return run ? { carId: car?.carId, uid: run.carUid } : null;
  });
  check(label + 'START races the car shown', launched?.carId === other, JSON.stringify(launched));
  check(label + 'after START the car at home is the car shown', (await homeCarId()) === other);
  // 3: BACK leaves with the car shown at home
  await fresh();
  await openCard(kind);
  await tap(/^▶$/, 900);
  const shown2 = cars.find((id) => id !== home && true);
  const before = await carBox();
  const wanted = cars.find((id) => before.includes(nameOf(id)));
  await tap(/BACK/, 1500);
  check(label + 'BACK: the car at home is the car shown', (await homeCarId()) === wanted,
    'shown ' + wanted + ' home ' + (await homeCarId()) + ' ' + shown2);
}
console.log(failed ? failed + ' FAILED' : 'all ok');
await browser.close();
server.stop();
process.exit(failed ? 1 : 0);
