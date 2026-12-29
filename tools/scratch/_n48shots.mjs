// _n48shots.mjs - pictures of the tyre screen, today (SIMPLE=0) and ?tyresimple (SIMPLE=1), at
// 440x746 and 844x390 (device scale 2). ONLY=state,state OUT=dir SIZES=440x746,844x390
// LINKQ_FILE=<file with a full link> (its switches are used, ?tyresimple added)
// node tools/scratch/_n48shots.mjs     states: see STATES below
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ROSTER, TYRES, tyreFits } from '../../src/cars.ts';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n48out';
mkdirSync(OUT, { recursive: true });
const IS_NEW = process.env.SIMPLE === '1';
const LINK = process.env.LINKQ_FILE ? readFileSync(process.env.LINKQ_FILE, 'utf8').trim()
  .split('?')[1].replace(/&?(tyresimple|tyrescreens)=\d/g, '') : '';
const BASE = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&realtyres=1&tyrebrand=1&fluidcool=1&tyrewarmer=1&storyevents=1&homebuy=1'
  + '&onecard=1&clearcards=1&tyrewarehouse=1';
const QUERY = (LINK ? '&' + LINK : BASE) + '&tyrescreens=1' + (IS_NEW ? '&tyresimple=1' : '')
  + '&menu=1&tapgate=0&loadscreen=0&guide=0&noaudio=1';
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const SIZES = (process.env.SIZES || '440x746,844x390').split(',').map((each) => each.split('x')
  .map(Number));
const RACK = [['road-sport', 0.35], ['kum-wet', 0.12], ['gravel', 0.48], ['studded', 0.05],
  ['all-season', 0.62], ['ms-sporty', 0.2], ['mud-plugger', 0.3], ['semi-slick', 0.1]];
const hatch = ROSTER.find((row) => row.id === 'hatch-rwd');
const misfit = TYRES.find((tyre) => !tyreFits(tyre, hatch));
const longTyre = [...TYRES].sort((one, two) => two.name.length - one.name.length)
  .find((tyre) => tyreFits(tyre, hatch)) ?? TYRES[0];
const longCar = [...ROSTER].sort((one, two) => two.name.length - one.name.length)[0];
const rackOf = (sets) => Array.from({ length: sets }, (unused, i) => {
  const [tyre, worn] = RACK[i % RACK.length];
  return { tyre: i < RACK.length ? tyre : TYRES[(i * 7) % TYRES.length].id,
    wear: [worn, worn, worn, worn] };
});
const WORN = (worn) => [worn, worn, worn, worn];
const STATES = {
  better: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, pick: 'ROAD SPORT' },
  worse: { set: { tyre: 'road-sport', wear: WORN(0.1) }, pick: 'ALL-SEASON' },
  more: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, pick: 'ROAD SPORT', press: 'MORE INFO' },
  filter: { set: { tyre: 'pre-spun', wear: WORN(0.45) }, press: 'FILTER' },
  empty: { rack: [] },
  twenty: { sets: 20, set: { tyre: 'pre-spun', wear: WORN(0.45) } },
  long: { car: longCar.id, rack: [{ tyre: longTyre.id, wear: WORN(0.3) }], rackOnly: true },
  nofit: { rack: [{ tyre: misfit.id, wear: WORN(0.2) }, ...rackOf(3)], pick: misfit.name
    .toUpperCase() },
  'warm-locked': { rep: 120 },
  'warm-sale': { rep: 250, money: 5000 },
  'warm-owned': { rep: 250, money: 5000, warmer: 60 },
  'warm-hot': { rep: 250, money: 5000, warmer: 90, set: { tyre: 'semi-slick',
    wear: WORN(0.1) } },
  detached: { home: 'detached', rep: 400, money: 9000, set: { tyre: 'pre-spun',
    wear: WORN(0.45) }, pick: 'ROAD SPORT' },
  mansion: { home: 'mansion', rep: 2000, money: 90000, sets: 30, pick: 'GRAVEL' },
  card: { car: 'coarsa-c', rep: 1300, money: 90000, card: 'cheap-hatch-cup' },
  test: { test: true },
};
const state = (name) => STATES[name];
const GROUP = { circuit: 'CIRCUIT RACING', stock: 'STOCK CARS', rx: 'RALLYCROSS' };
const { stockLevels } = await import('../../src/carlevels.ts');
const { EVENTS } = await import('../../src/story/events.ts');
const storeOf = (own) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game',
  money: own.money ?? 4200, rep: own.rep ?? 24, licences: ['driving', 'ards'],
  done: ['tc5', 'hw-first'], tried: true, started: true,
  ...(own.warmer ? { warmer: own.warmer } : {}), ...(own.home ? { home: own.home } : {}),
  owned: [{ id: 'c0', carId: own.car ?? 'hatch-rwd', condition: 'good',
    levels: own.car === 'coarsa-c' ? stockLevels('coarsa-c') : levels,
    ...(own.set ? { set: own.set } : {}) },
  { id: 'c1', carId: 'wrz-awd', condition: 'good', levels }],
  rack: own.rack ?? rackOf(own.sets ?? 8) } });

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const tap = async (page, words, wait = 900) => {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
};
const pickTyre = async (page, words) => {
  for (let n = 0; n < 30; n++) {
    const name = await page.evaluate(() => (document.querySelector('.cmp .sn')
      || document.querySelector('.tpn.top .nm'))?.innerText ?? '');
    if (name.toUpperCase().includes(words)) return;
    await page.locator('#menu button[aria-label="Next tyre"]').first().evaluate((el) => el.click());
    await page.waitForTimeout(250);
  }
};
const openPage = async (width, height, own) => {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, storeOf(own));
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  if (own.test) return page;
  await tap(page, /^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return page;
};
const shot = (page, name, width, height) => page.screenshot({
  path: `${OUT}/${name}-${IS_NEW ? 'new' : 'old'}-${width}x${height}.png` });

/** Goes from the main menu to Test's TYRES screen. */
async function toTestTyres(page) {
  await tap(page, /^TEST MODE/);
  for (let n = 0; n < 4; n++) {
    const names = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
      .filter((b) => b.offsetParent).map((b) => b.innerText.trim()));
    if (names.some((word) => /^GARAGE/.test(word))) break;
    await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) =>
      b.offsetParent && !/BACK|SETTINGS/.test(b.innerText))[0].click());
    await page.waitForTimeout(1500);
  }
  await tap(page, /^GARAGE/);
  await tap(page, /^TYRES/, 1800);
}

/** The event card, its TYRES, and BACK to the card. */
async function openCard(page, cardId, name, [width, height]) {
  const event = EVENTS.find((each) => each.id === cardId);
  await tap(page, /^EVENTS/);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
    { hasText: GROUP[event.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  await tap(page, new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\const wanted =')));
  await page.waitForTimeout(800);
  await shot(page, name + '-1card', width, height);
  await tap(page, /^TYRES/, 2500);
  await page.waitForTimeout(1500);
  await shot(page, name + '-2tyres', width, height);
  await tap(page, /BACK/, 2000);
  await shot(page, name + '-3back', width, height);
  console.log(name, width + 'x' + height, 'back at card:', await page.evaluate(() =>
    document.querySelector('#menu')?.innerText.includes('START') ?? false));
  await page.context().close();
}

const wanted = (process.env.ONLY || Object.keys(STATES).join(',')).split(',');
for (const name of wanted) {
  const own = state(name);
  if (!own) continue;
  for (const [width, height] of SIZES) {
    const page = await openPage(width, height, own);
    if (own.card) {
      await openCard(page, own.card, name, [width, height]);
      continue;
    }
    if (own.test) await toTestTyres(page);
    else {
      await tap(page, /^GARAGE/);
      await tap(page, /TYRE RACK/, 1800);
    }
    if (own.pick) await pickTyre(page, own.pick);
    if (own.press) await tap(page, own.press, 900);
    await page.waitForTimeout(2200);
    await shot(page, name, width, height);
    const info = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel)?.getBoundingClientRect();
      const top = box('.tpn.top'), bottom = box('.tpn.bot');
      return { top: top && [Math.round(top.width), Math.round(top.height)],
        bottom: bottom && [Math.round(bottom.left), Math.round(bottom.height)],
        buttons: [...document.querySelectorAll('.tpn button')].filter((el) => el.offsetParent)
          .map((el) => Math.round(el.getBoundingClientRect().height)).sort((a, b) => a - b)[0] };
    });
    const free = height - (info.bottom?.[1] ?? 0) - (width < height ? info.top?.[1] ?? 0 : 0);
    console.log(name, width + 'x' + height, IS_NEW ? 'new' : 'old', JSON.stringify(info),
      'scene band height', free);
    await page.context().close();
  }
}
writeFileSync(`${OUT}/errors.txt`, errors.join('\n'));
console.log('page errors', errors.length);
await browser.close();
server.stop();
