// _clearwords.mjs - pictures of the advert's engine and class lines, the FITS line, SELL, and the
// tyre rack and shop that say which set is on the car; 0 page errors. Three sizes in one run.
// PICS_DIR=dir TAG=before|after node tools/scratch/_clearwords.mjs [adverts|tyres|both]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const part = process.argv[2] || 'both';
const OUT = (process.env.PICS_DIR || 'tools/scratch/playtest') + '/';
const TAG = process.env.TAG || 'run';
mkdirSync(OUT, { recursive: true });
const ALL_SIZES = [[390, 660], [390, 844], [844, 390]];
const SIZES = process.env.SIZES ? ALL_SIZES.filter((size) => process.env.SIZES.split(',')
  .includes(size.join('x'))) : ALL_SIZES;
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const market = { seed: 4242, bought: [], saved: [] };
const owned = ['hatch-rwd', 'wrz-awd'].map((carId, index) => ({ id: 'c' + index, carId,
  condition: 'good', levels, ...(index === 0 ? { set: { tyre: 'all-season',
    wear: [0.12, 0.12, 0.12, 0.12] } } : {}) }));
const rack = [{ tyre: 'road-sport', wear: [0.35, 0.35, 0.35, 0.35] },
  { tyre: 'kum-wet', wear: [0.5, 0.5, 0.5, 0.5] }, { tyre: 'gravel', wear: [0.05, 0.05, 0.05, 0.05] }];
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 300000, rep: 24,
  licences: ['driving'], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5', 'hw-first'], tried: true,
  started: true, owned, rack, market } };
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&streetraces=1&flogger=1'
  + '&menu=1&loadscreen=0&night=0&noaudio=1&storyevents=1&homecars=1&homeclock=1&realtyres=1'
  + '&tyrebrand=1&fluidcool=1&buycars=1&tyrescreens=1&tyrewarehouse=1' + (process.env.EXTRA || '');
const errors = [];
let bad = 0;
const say = (...parts) => console.log(...parts);
const check = (name, ok, extra = '') => { say((ok ? 'ok   ' : 'FAIL ') + name, extra); if (!ok) bad++; };
setTimeout(() => { say('TIMEOUT'); process.exit(2); }, 1500000);

const press = async (page, text, scope = '#menu button:visible') => {
  await page.locator(scope, { hasText: text }).first().evaluate((el) => el.click(), null,
    { timeout: 20000 });
  await page.waitForTimeout(900);
};
// a place with its sponsor board has its name in the label, not in its text
const visit = async (page, text) => {
  await page.locator('#menu button', { hasText: text }).or(page.getByRole('button',
    { name: text })).first().click({ timeout: 20000, noWaitAfter: true });
  await page.waitForTimeout(900);
};
const pressLast = async (page) => {
  await page.locator('#menu .tpn.bot button').last().evaluate((el) => el.click());
  await page.waitForTimeout(1500);
};
const words = (page, sel) => page.evaluate((query) => document.querySelector(query)?.innerText
  ?.replace(/\s+/g, ' ') ?? '', sel);

/** Opens the game at this size and gets to the Story home. */
async function openHome(browser, server, size) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
  }, STORE);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); say('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
  say('menu buttons', await page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .filter((el) => el.offsetParent).map((el) => el.innerText.trim()).join(' | ')));
  await page.screenshot({ path: `${OUT}${TAG}-menu-${size.join('x')}.png` });
  await press(page, /^STORY$/);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  return page;
}

/** Looks at this many adverts of the place (PASS steps on) and says where the button row is. */
async function sweep(page, wanted, tag, name) {
  const count = Math.min(wanted, Number(process.env.SWEEP || wanted));
  let worst = { room: 1e9 };
  for (let index = 0; index < count; index++) {
    const look = await page.evaluate(() => {
      const card = document.querySelector('#menu .fcard'), btns = document.querySelector('#menu .fbtns');
      if (!card || !btns) return null;
      const box = btns.getBoundingClientRect();
      return { name: card.querySelector('.fname')?.innerText ?? '', chars: card.innerText.length,
        room: innerHeight - box.bottom, top: box.top, bottom: box.bottom, height: innerHeight,
        top0: card.querySelector('.ftop')?.getBoundingClientRect().height };
    });
    if (!look) break;
    if (look.room < worst.room) {
      worst = { ...look, index };
      await page.screenshot({ path: `${OUT}${TAG}-worst-${name}-${tag}.png` });
    }
    await page.locator('#menu .fbtns button', { hasText: /^PASS/ }).first().evaluate((el) => el.click());
    await page.waitForTimeout(700);
  }
  say('sweep', name, tag, 'worst button row:', JSON.stringify(worst));
  check('buttons on screen without scrolling: ' + name + ' ' + tag, worst.room >= 0
    && worst.top >= 0, 'room ' + worst.room);
}

/** The adverts: places, SAVED, SELL, and the Story garage. */
async function adverts(page, tag) {
  const shot = (name) => page.screenshot({ path: `${OUT}${TAG}-${name}-${tag}.png` });
  await press(page, /^GARAGE/);
  await page.waitForTimeout(1500);
  await shot('garage');
  await press(page, /BACK/);
  await press(page, /BUY CARS/);
  for (const [place, name] of [[/DAVE KNOWS/, 'dave'], [/USED FJORDS/, 'fjord'],
    [/PISSTONHEADS/, 'pistons'], [/FLOGGER/, 'flogger']]) {
    await visit(page, place);
    await shot('advert-' + name);
    say(name, await words(page, '#menu .fcard'));
    await sweep(page, name === 'pistons' || name === 'flogger' ? 8 : name === 'dave' ? 4 : 2, tag, name);
    await press(page, /◀ PLACES/);
  }
  await press(page, /SELL YOUR CAR/);
  await shot('sell-list');
  await press(page, /OFFER/, '#menu .fl button');
  await shot('sell-offer');
}

/** The tyre rack and the shop, with the set on the car told. */
async function tyres(page, tag) {
  const shot = (name) => page.screenshot({ path: `${OUT}${TAG}-${name}-${tag}.png` });
  await press(page, /^GARAGE/);
  await press(page, /TYRE RACK/);
  await page.waitForTimeout(2500);
  await shot('rack');
  say('rack top', await words(page, '.tpn.top'));
  await press(page, /^SHOP/, '#menu .tpn.bot button');
  await page.waitForTimeout(2500);
  await shot('shop');
  say('shop top', await words(page, '.tpn.top'));
  await page.evaluate(() => document.querySelector('.whoncar')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(600);
  await shot('shop-oncar');
  say('on-car stacks', await page.evaluate(() => document.querySelectorAll('.whoncar').length));
  await pressLast(page);
  say('back at', await words(page, '.tpn.top'));
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save.owned.map((car) => car.carId + '=' + (car.set?.tyre ?? '-')).join(','));
  await press(page, /^FIT/, '#menu .tpn.bot button');
  await page.waitForTimeout(1200);
  await shot('rack-after-fit');
  say('cars before FIT', before);
  say('rack top after FIT', await words(page, '.tpn.top'));
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save.owned.map((car) => car.carId + '=' + (car.set?.tyre ?? '-')).join(','));
  say('cars after FIT', after);
  check('FIT changed the set on the car', before !== after);
  check('the line follows FIT', !/ALL-SEASON/.test(await words(page, '.tpn.top')
    .then((text) => text.split('ON YOUR CAR')[1]?.slice(0, 40) ?? 'ALL-SEASON')));
  await press(page, /^SHOP/, '#menu .tpn.bot button');
  await page.waitForTimeout(2500);
  await shot('shop-after-fit');
  say('shop top after FIT', await words(page, '.tpn.top'));
  say('on-car stacks after FIT', await page.evaluate(() => document.querySelectorAll('.whoncar')
    .length));
  // BUY: a new set of all-season goes on the car, the line follows at 0% worn
  const spot = await page.evaluate(async () => {
    const cars = await import('/src/cars.ts');
    const name = cars.tyreOf('all-season').name;
    const button = [...document.querySelectorAll('.whstk')].find((el) =>
      el.getAttribute('aria-label') === name);
    button.scrollIntoView({ block: 'center' });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const rect = button.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(900);
  await page.locator('.tpn.bot button.go').first().evaluate((el) => el.click());
  await page.waitForTimeout(1200);
  await shot('shop-after-buy');
  const bought = await words(page, '.tpn.top');
  say('shop top after BUY', bought);
  check('the line follows BUY (ALL-SEASON, 0% WORN)', /ON YOUR CAR \S* ?ALL-SEASON · 0% WORN/.test(
    bought.replace(/SPUM /, '')) || /ALL-SEASON · 0% WORN/.test(bought));
  // changing car: the other car wears its own set
  const carWordsBefore = await words(page, '.tpn.top');
  await page.locator('.tpn button.car, .tpn button.carbtn').first().evaluate((el) => el.click());
  await page.waitForTimeout(1500);
  await shot('shop-after-car');
  const carWordsAfter = await words(page, '.tpn.top');
  say('shop top after car change', carWordsAfter);
  check('the line follows the car change', carWordsAfter !== carWordsBefore
    && /ON YOUR CAR/.test(carWordsAfter));
  await pressLast(page);
  await shot('rack-after-car');
  say('rack top after car change', await words(page, '.tpn.top'));
}

/** Shop car change then BACK then FIT (or the plain way): which car got the set. */
async function shopcar(page, tag, isChange) {
  const sets = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
    .save.owned.map((car) => car.carId + '=' + (car.set?.tyre ?? '-')).join(','));
  const shot = (name) => page.screenshot({ path: `${OUT}${TAG}-${name}-${tag}.png` });
  await press(page, /^GARAGE/);
  await press(page, /TYRE RACK/);
  await page.waitForTimeout(2500);
  const first = await words(page, '.tpn.top .hd');
  if (isChange) {
    await press(page, /^SHOP/, '#menu .tpn.bot button');
    await page.waitForTimeout(2500);
    await page.locator('.tpn button.car, .tpn button.carbtn').first().evaluate((el) => el.click());
    await page.waitForTimeout(1500);
    await pressLast(page);
    await page.waitForTimeout(2000);
  }
  const head = await words(page, '.tpn.top .hd');
  await shot(isChange ? 'shopcar-rack' : 'plain-rack');
  const before = await sets();
  say(isChange ? 'CHANGE' : 'PLAIN', 'head first', first, '| head now', head, '| sets before', before);
  // (a set that does not fit the car says NO FIT: step to one that does)
  for (let step = 0; step < 3; step++) {
    const canFit = await page.locator('#menu .tpn.bot button', { hasText: /^FIT/ }).count();
    if (canFit) break;
    await page.evaluate(() => document.querySelectorAll('.tpn.bot .st')[1]
      .querySelectorAll('button')[1].click());
    await page.waitForTimeout(800);
  }
  await press(page, /^FIT/, '#menu .tpn.bot button');
  await page.waitForTimeout(1200);
  const after = await sets();
  say('sets after FIT', after, '| head', await words(page, '.tpn.top .hd'));
  const changed = after.split(',').filter((each, index) => each !== before.split(',')[index]);
  const carName = (id) => id.split('=')[0];
  check((isChange ? 'CHANGE' : 'PLAIN') + ': exactly one car got the set', changed.length === 1,
    changed.join(' '));
  check((isChange ? 'CHANGE' : 'PLAIN') + ': it is the car the rack head names', changed.length === 1
    && head.toLowerCase().includes('bmv') === (carName(changed[0]) === 'hatch-rwd')
    && head !== '' && (isChange ? head !== first : head === first));
  await shot(isChange ? 'shopcar-after-fit' : 'plain-after-fit');
}

try {
  const server = await startServer(), browser = await launchBrowser(process.env.GPU ? undefined : { args: ['--disable-gpu'] });
  for (const size of SIZES) {
    const tag = size.join('x');
    for (const what of ['adverts', 'tyres', 'shopcar', 'plain']) {
      const isFix = what === 'shopcar' || what === 'plain';
      if (part === 'fix' ? !isFix : (part !== 'both' && part !== what || isFix)) continue;
      const page = await openHome(browser, server, size);
      try {
        if (what === 'adverts') await adverts(page, tag);
        else if (what === 'tyres') await tyres(page, tag);
        else await shopcar(page, tag, what === 'shopcar');
      } catch (err) {
        say('STEP FAILED', what, tag, String(err).slice(0, 300));
        await page.screenshot({ path: `${OUT}${TAG}-failed-${what}-${tag}.png` });
        bad++;
      }
      await page.context().close();
    }
  }
  check('0 page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await browser.close();
  server.stop();
} catch (err) {
  say('FATAL', String(err));
  bad++;
}
process.exit(bad ? 1 : 0);
