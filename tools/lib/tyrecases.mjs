// tools/lib/tyrecases.mjs - the saves and the walks to the tyre screen that tools/tysimplecheck.mjs
// and tools/scratch/_n48shots.mjs share: seeded Story saves (a car, its set, a rack, money, rep,
// a warmer, a home), the link's switches, and the way from the start to the rack, the event
// card's TYRES, a home's floor and Test's TYRES. Browser jobs: run them on the PC.
import { readFileSync } from 'node:fs';
import { ROSTER, TYRES, tyreFits } from '../../src/cars.ts';
import { stockLevels } from '../../src/carlevels.ts';
import { EVENTS } from '../../src/story/events.ts';

const LEVELS = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const RACK = [['road-sport', 0.35], ['kum-wet', 0.12], ['gravel', 0.48], ['studded', 0.05],
  ['all-season', 0.62], ['ms-sporty', 0.2], ['mud-plugger', 0.3], ['semi-slick', 0.1]];
const GROUP = { circuit: 'CIRCUIT RACING', stock: 'STOCK CARS', rx: 'RALLYCROSS' };
const WORN = (worn) => [worn, worn, worn, worn];
const hatch = ROSTER.find((row) => row.id === 'hatch-rwd');
const misfit = TYRES.find((tyre) => !tyreFits(tyre, hatch));
const longTyre = [...TYRES].sort((one, two) => two.name.length - one.name.length)
  .find((tyre) => tyreFits(tyre, hatch)) ?? TYRES[0];
const longCar = [...ROSTER].sort((one, two) => two.name.length - one.name.length)[0];
const rackOf = (sets) => Array.from({ length: sets }, (unused, i) => {
  const [tyre, worn] = RACK[i % RACK.length];
  return { tyre: i < RACK.length ? tyre : TYRES[(i * 7) % TYRES.length].id, wear: WORN(worn) };
});

/** The states: the save's fields, what to pick on the screen and what to press. */
export const STATES = {
  better: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, pick: 'ROAD SPORT' },
  worse: { set: { tyre: 'road-sport', wear: WORN(0.1) }, pick: 'ALL-SEASON' },
  more: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, pick: 'ROAD SPORT', press: 'MORE INFO' },
  filter: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, press: 'FILTER' },
  empty: { rack: [] },
  twenty: { sets: 20, set: { tyre: 'pre-spun', wear: WORN(0.45) } },
  long: { car: longCar.id, rack: [{ tyre: longTyre.id, wear: WORN(0.3) }] },
  nofit: { rack: [{ tyre: misfit.id, wear: WORN(0.2) }, ...rackOf(3)],
    pick: misfit.name.toUpperCase() },
  'warm-locked': { rep: 120 },
  'warm-sale': { rep: 250, money: 5000 },
  'warm-owned': { rep: 250, money: 5000, warmer: 60 },
  'warm-hot': { rep: 250, money: 5000, warmer: 90, set: { tyre: 'semi-slick', wear: WORN(0.1) } },
  detached: { show: 'detached', rep: 400, money: 9000, set: { tyre: 'pre-spun', wear: WORN(0.45) },
    pick: 'ROAD SPORT' },
  mansion: { show: 'mansion', rep: 2000, money: 90000, sets: 30, pick: 'GRAVEL' },
  card: { car: 'coarsa-c', rep: 1300, money: 90000, card: 'cheap-hatch-cup' },
  test: { test: true },
};

/**
 * The Story save a state seeds.
 * @param own the state
 * @returns what goes in local storage
 */
export const storeOf = (own) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game',
  money: own.money ?? 4200, rep: own.rep ?? 24, licences: ['driving', 'ards'],
  done: ['tc5', 'hw-first'], tried: true, started: true,
  ...(own.warmer ? { warmer: own.warmer } : {}), ...(own.home ? { home: own.home } : {}),
  owned: [{ id: 'c0', carId: own.car ?? 'hatch-rwd', condition: 'good',
    levels: own.car === 'coarsa-c' ? stockLevels('coarsa-c') : LEVELS,
    ...(own.set ? { set: own.set } : {}) },
  { id: 'c1', carId: 'wrz-awd', condition: 'good', levels: LEVELS }],
  rack: own.rack ?? rackOf(own.sets ?? 8) } });

const BASE = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&realtyres=1&tyrebrand=1&fluidcool=1&tyrewarmer=1&storyevents=1&homebuy=1'
  + '&onecard=1&clearcards=1&tyrewarehouse=1';

/**
 * The link's switches.
 * @param isSimple with ?tyresimple
 * @param linkFile a file holding a full link (its switches are used): none, the base set
 * @returns the query, starting with &
 */
export function queryOf(isSimple, linkFile) {
  const link = linkFile ? readFileSync(linkFile, 'utf8').trim().split('?')[1]
    .replace(/&?(tyresimple|tyrescreens)=\d/g, '') : '';
  return (link ? '&' + link : BASE) + '&tyrescreens=1' + (isSimple ? '&tyresimple=1' : '')
    + '&menu=1&tapgate=0&loadscreen=0&guide=0&noaudio=1';
}

/** Taps a button of the menu by its words. */
export async function tap(page, words, wait = 900) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}

/** Steps the tyre arrows until the tyre looked at has these words in its name. */
export async function pickTyre(page, words) {
  for (let n = 0; n < 40; n++) {
    const name = await page.evaluate(() => (document.querySelector('.cmp .sn')
      || document.querySelector('.tpn.top .nm'))?.innerText ?? '');
    if (name.toUpperCase().includes(words)) return;
    await page.locator('#menu button[aria-label="Next tyre"]').first()
      .evaluate((el) => el.click());
    await page.waitForTimeout(250);
  }
}

/**
 * Opens the game on a state's save, at the Story home (Test: the main menu).
 * @param env the browser, the server, the link's query and a list for page errors
 * @param size width, height
 * @param own the state
 * @returns the page
 */
export async function openPage(env, size, own) {
  const [width, height] = size;
  const context = await env.browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, storeOf(own));
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    env.errors.push(String(err));
    console.log('PAGE ERROR', String(err));
  });
  const show = own.show ? '&homeshow=' + own.show : '';
  await page.goto(`${env.server.url}/?touch=1${env.query}${show}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  if (own.test) return page;
  // (a slow start sometimes shows no menu in time: load the page once more)
  const isMenuUp = await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first()
    .waitFor({ state: 'attached', timeout: 60000 }).then(() => true, () => false);
  if (!isMenuUp) {
    await page.reload({ timeout: 180000, waitUntil: 'domcontentloaded' });
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
  }
  await tap(page, /^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return page;
}

/** Goes from the main menu to Test's TYRES screen. */
export async function toTestTyres(page) {
  await tap(page, /^TEST MODE/);
  for (let n = 0; n < 4; n++) {
    const names = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
      .filter((el) => el.offsetParent).map((el) => el.innerText.trim()));
    if (names.some((word) => /^GARAGE/.test(word))) break;
    await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((el) =>
      el.offsetParent && !/BACK|SETTINGS/.test(el.innerText))[0].click());
    await page.waitForTimeout(1500);
  }
  await tap(page, /^GARAGE/);
  await tap(page, /^TYRES/, 1800);
}

/** Goes from the Story home to the tyre rack through the garage. */
export async function toRack(page) {
  await tap(page, /^GARAGE/);
  await tap(page, /TYRE RACK/, 1800);
}

/** Goes from the Story home to an event's card. */
export async function toCard(page, cardId) {
  const event = EVENTS.find((each) => each.id === cardId);
  await tap(page, /^EVENTS/);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
    { hasText: GROUP[event.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  const escaped = event.name.replace(/[.*+?^${}()|[\]\\]/g, (each) => '\\' + each);
  await tap(page, new RegExp(escaped));
  await page.waitForTimeout(800);
}
