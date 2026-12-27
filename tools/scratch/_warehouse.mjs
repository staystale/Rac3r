// _warehouse.mjs - drives the REAL game through the tyre warehouse (?tyrewarehouse) and prints what
// happened: open, flick, every class button, pick, buy one that fits, buy one for another car (the
// question, CANCEL and BUY), one that fits none, USED TODAY, BACK, turning the phone; money, rack
// and the cars' sets before and after each; page errors; pictures with PICS=1.
// node tools/scratch/_warehouse.mjs <tall|wide>      (TALL_PX=660 sets the portrait height)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const orient = process.argv[2] || 'tall';
console.log('start', orient);
const OUT = new URL('./playtest/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.PICS) mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&realtyres=1&tyrebrand=1&fluidcool=1'
  + '&tyrescreens=1&tyrewarehouse=1' + (process.env.EXTRA || '');
const [width, height] = orient === 'tall' ? [390, +(process.env.TALL_PX || 660)] : [844, 390];
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 6000, rep: 24,
  licences: ['driving'], done: ['tc5', 'hw-first'], tried: true, started: true,
  owned: ['hatch-rwd', 'wrz-awd'].map((carId, index) => ({ id: 'c' + index, carId,
    condition: 'good', levels })),
  rack: [{ tyre: 'road-sport', wear: [0.35, 0.35, 0.35, 0.35] }] } };
const errors = [];
let bad = 0;
const say = (...parts) => console.log(...parts);
const check = (name, ok, extra = '') => { say((ok ? 'ok   ' : 'FAIL ') + name, extra); if (!ok) bad++; };
setTimeout(() => { say('TIMEOUT'); process.exit(2); }, 1500000);

const press = async (page, text, scope = '#menu button:visible') => {
  await page.locator(scope, { hasText: text }).first().evaluate((el) => el.click(), null,
    { timeout: 60000 });
  await page.waitForTimeout(700);
};
const shot = (page, name) => (process.env.PICS ? page.screenshot({
  path: `${OUT}wh-${name}-${orient}.png` }) : null);
const read = (page) => page.evaluate(() => {
  const save = JSON.parse(localStorage.getItem('carsim.story.v1') || '{}').save || {};
  const text = (sel) => document.querySelector(sel)?.innerText?.replace(/\s+/g, ' ') ?? '';
  return { money: save.money, rackCount: (save.rack || []).length,
    rack: (save.rack || []).map((set) => set.tyre).join(','),
    sets: (save.owned || []).map((car) => car.carId + '=' + (car.set?.tyre ?? '-')).join(','),
    spum: JSON.stringify(save.spum || null), top: text('.tpn.top'),
    lit: [...document.querySelectorAll('.tpn.bot [data-cond].on')].map((b) => b.innerText).join('+'),
    buy: [...document.querySelectorAll('.tpn.bot button.go')].map((b) => b.innerText + (
      b.classList.contains('is-locked') ? ' (locked)' : '')).join('|') };
});
// a REAL tap (touch) on the stack, so a stack that does not get touches fails here
const pickTyre = async (page, tyreId) => {
  const spot = await page.evaluate(async (id) => {
    const cars = await import('/src/cars.ts');
    const name = cars.tyreOf(id).name;
    const button = [...document.querySelectorAll('.whstk')].find((el) =>
      el.getAttribute('aria-label') === name);
    button.scrollIntoView({ block: 'center' });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const rect = button.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, tyreId);
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(900);
};
const problems = (page) => page.evaluate(() => {
  const out = [], box = document.querySelector('.whbox');
  const top = document.querySelector('.tpn.top').getBoundingClientRect();
  const bot = document.querySelector('.tpn.bot').getBoundingClientRect();
  const mid = box.getBoundingClientRect();
  if (Math.abs(mid.top - top.bottom) > 1 || Math.abs(mid.bottom - bot.top) > 1) out.push('box gap');
  if (mid.height < 150) out.push('middle ' + Math.round(mid.height));
  for (const button of document.querySelectorAll('.tpn button, .whstk')) {
    const rect = button.getBoundingClientRect();
    if (rect.width && (rect.height < 30 || rect.width < 30)) out.push('small ' + (button.innerText
      || button.getAttribute('aria-label')) + ' ' + Math.round(rect.width) + 'x' + Math.round(rect.height));
  }
  for (const panel of document.querySelectorAll('.tpn')) {
    if (panel.scrollWidth > panel.clientWidth + 1) out.push('panel wider than screen');
  }
  return out;
});

try {
  const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
  say('browser up');
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
  }, STORE);
  say('context ready');
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); say('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  say('menu up');
  await page.waitForTimeout(2500);
  await press(page, /^STORY$/);
  say('story pressed');
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 400000 });
  say('hub up');
  await page.waitForTimeout(3000);
  await press(page, /^GARAGE/);
  say('garage');
  await press(page, /BUY TYRES/);
  await page.waitForSelector('.whbox', { timeout: 20000, state: 'attached' }).catch(async () => say('NO BOX', await page.evaluate(() => document.querySelector('#menu').innerHTML.slice(0, 600))));
  say('box', await page.evaluate(() => JSON.stringify(document.querySelector('.whbox')?.getBoundingClientRect())));
  await page.waitForTimeout(1500);
  const counts = await page.evaluate(async () => ({ total: (await import('/src/cars.ts')).TYRES.length, stacks: document.querySelectorAll('.whstk').length,
    tiles: document.querySelectorAll('.whtile').length, content: document.querySelector('.whcontent')
      .getBoundingClientRect().height }));
  check('open: every tyre + 4 used sets are buttons, tiles made', counts.stacks === counts.total + 4
    && counts.tiles > 0, JSON.stringify(counts));
  check('layout', (await problems(page)).length === 0, (await problems(page)).join('; '));
  await shot(page, '1-open');
  const start = await read(page);
  // flick: the wheel scrolls it, nothing is picked
  const cdp = await context.newCDPSession(page);
  // a real finger drag up the floor: touch down, many small moves, touch up
  const from = height * 0.62, step = (height * 0.5) / 12;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart',
    touchPoints: [{ x: width / 2, y: from }] });
  for (let move = 1; move <= 12; move++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove',
      touchPoints: [{ x: width / 2, y: from - step * move }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1200);
  const flicked = await read(page);
  say('scrollTop after flick', await page.evaluate(() => document.querySelector('.whbox').scrollTop));
  check('flick scrolls, picks nothing, money and rack as they were', flicked.top.includes('TAP A STACK') && flicked.money === start.money && flicked.rack === start.rack
    && await page.evaluate(() => document.querySelector('.whbox').scrollTop > 100), flicked.top.slice(0, 60));
  await shot(page, '2-flicked');
  for (const name of ['DRY', 'WET', 'GRAVEL', 'DIRT', 'MUD', 'SAND', 'SNOW', 'MIXED']) {
    await press(page, new RegExp('^' + name + '$'), '#menu .tpn.bot [data-cond]');
    // (the floor scrolls smoothly: wait for it to arrive, longer on a busy PC)
    await page.waitForFunction((word) => [...document.querySelectorAll('.tpn.bot [data-cond].on')]
      .some((b) => b.innerText === word), name, { timeout: 30000 }).catch(() => null);
    await page.waitForTimeout(400);
    const now = await read(page);
    check('jump ' + name + ' lights it', now.lit.split('+').includes(name) || (name === 'GRAVEL' && false), 'lit ' + now.lit + ' | '
      + now.top.slice(0, 70));
    await shot(page, '3-class-' + name.toLowerCase());
  }
  // the cars
  const info = await page.evaluate(async () => {
    const cars = await import('/src/cars.ts');
    const fit = await import('/src/story/tyrefit.ts');
    const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save;
    const table = Object.fromEntries(cars.TYRES.map((tyre) => [tyre.id,
      fit.fitInfo(save, 'hatch-rwd', tyre.id)]));
    return table;
  });
  const afford = (id) => id;
  const fits = Object.keys(info).find((id) => info[id].kind === 'fits' && id !== 'pre-spun'
    && id !== 'road-sport');
  const other = Object.keys(info).find((id) => info[id].kind === 'other');
  const other2 = Object.keys(info).filter((id) => info[id].kind === 'other')[1];
  const none = Object.keys(info).find((id) => info[id].kind === 'none');
  say('sample tyres: fits', fits, '| other', other, other2, '| none', none);
  // pick + buy one that fits
  await pickTyre(page, fits);
  let before = await read(page);
  say('picked fits:', before.top.slice(0, 110), '|', before.buy);
  check('fits: band names it, BUY live', before.top.length > 100 && /BUY £/.test(before.buy));
  check('layout picked', (await problems(page)).length === 0, (await problems(page)).join('; '));
  await shot(page, '4-picked-fits');
  await press(page, /^BUY £/, '#menu .tpn.bot button.go');
  await page.waitForTimeout(800);
  let after = await read(page);
  const price = before.buy.match(/£([\d,]+)/)[1].replace(',', '');
  check('fits: bought for ' + price + ', on the car, old set on the rack', after.money === before.money
    - Number(price) && after.sets.startsWith('hatch-rwd=' + fits) && after.rackCount === before.rackCount + 1,
  `money ${before.money}->${after.money} sets ${after.sets} rack ${before.rackCount}->${after.rackCount}`);
  check('fits: bought, and a spare can be', /BUY|SPARE/.test((await read(page)).buy), (await read(page)).buy);
  // another car: question, CANCEL, then BUY
  await pickTyre(page, other);
  before = await read(page);
  say('picked other:', before.top.slice(0, 200), '|', before.buy);
  check('other: band says DOES NOT FIT ... FITS YOUR', /DOES NOT FIT .* FITS YOUR/.test(before.top));
  check('other: BUY live', /BUY £/.test(before.buy) && !/locked/.test(before.buy));
  await shot(page, '5-picked-other');
  await press(page, /^BUY £/, '#menu .tpn.bot button.go');
  await page.waitForSelector('.whask', { timeout: 60000 });
  const ask = await page.evaluate(() => document.querySelector('.whask .words').innerText);
  say('question:', ask);
  check('other: the question names both cars', /WON'T FIT YOUR .* FIT YOUR .*RACK\?/.test(ask));
  check('layout question', (await page.evaluate(() => {
    const box = document.querySelector('.whask .box').getBoundingClientRect();
    return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
  })));
  await shot(page, '6-question');
  await press(page, /^CANCEL$/, '.whask button');
  after = await read(page);
  check('other: CANCEL changes nothing', after.money === before.money && after.rack === before.rack
    && after.sets === before.sets && (await page.locator('.whask').count()) === 0);
  await press(page, /^BUY £/, '#menu .tpn.bot button.go');
  await page.waitForSelector('.whask', { timeout: 60000 });
  await press(page, /^BUY £/, '.whask button');
  await page.waitForTimeout(800);
  after = await read(page);
  const price2 = Number(before.buy.match(/£([\d,]+)/)[1].replace(',', ''));
  check('other: BUY pays, goes to the rack, no car changes', after.money === before.money - price2
    && after.rackCount === before.rackCount + 1 && after.rack.endsWith(other)
    && after.sets === before.sets, `money ${before.money}->${after.money} rack ${after.rack}`);
  // none
  await pickTyre(page, none);
  before = await read(page);
  say('picked none:', before.top.slice(0, 160), '|', before.buy);
  check('none: FITS NONE OF YOUR CARS, BUY live', /FITS NONE OF YOUR CARS/.test(before.top)
    && /BUY £/.test(before.buy) && !/locked/.test(before.buy));
  await shot(page, '7-picked-none');
  await page.locator('#menu .tpn.bot button.go').first().evaluate((el) => el.click());
  await page.waitForSelector('.whask', { timeout: 60000 });
  await page.waitForTimeout(700);
  const askNone = await page.evaluate(() => document.querySelector('.whask').innerText);
  check('none: the question says it fits none', /FIT NONE OF YOUR CARS.*RACK\?/.test(askNone), askNone);
  await shot(page, '7b-question-none');
  await press(page, /^BUY £/, '.whask button');
  await page.waitForTimeout(800);
  after = await read(page);
  check('none: BUY pays, goes to the rack, no car changes', after.money < before.money
    && after.rackCount === before.rackCount + 1 && after.rack.endsWith(none)
    && after.sets === before.sets, `money ${before.money}->${after.money} rack ${after.rack}`);
  // used today
  await press(page, /^USED TODAY$/, '#menu .tpn.bot button');
  await page.waitForTimeout(1200);
  before = await read(page);
  say('used:', before.top.slice(0, 200), '|', before.buy);
  check('used: a set looked at, WORN shown', /WORN/.test(before.top));
  check('layout used', (await problems(page)).length === 0, (await problems(page)).join('; '));
  await shot(page, '8-used');
  if (/BUY £/.test(before.buy) && !/locked/.test(before.buy)) {
    const isOther = /DOES NOT FIT/.test(before.top);
    await press(page, /^BUY £/, '#menu .tpn.bot button.go');
    if (isOther) {
      await page.waitForSelector('.whask', { timeout: 60000 });
      await press(page, /^BUY £/, '.whask button');
    }
    await page.waitForTimeout(800);
    after = await read(page);
    check('used: bought (' + (isOther ? 'for the rack' : 'on the car') + ') and marked sold',
      after.money < before.money && after.spum !== before.spum && /SOLD/.test(after.buy), `money `
      + `${before.money}->${after.money} ${after.buy}`);
    await shot(page, '9-used-sold');
  } else say('used set not buyable here:', before.buy);
  // turn the phone
  if (orient === 'tall') await page.setViewportSize({ width: 844, height: 390 });
  else await page.setViewportSize({ width: 390, height: 660 });
  await page.waitForTimeout(1500);
  check('turned: layout holds', (await problems(page)).length === 0, (await problems(page)).join('; '));
  await shot(page, 'a-turned');
  // back
  await page.evaluate(() => { const all = document.querySelectorAll('#menu .tpn.bot button'); all[all.length - 1].click(); });
  await page.waitForTimeout(800);
  await page.waitForTimeout(1500);
  const left = await page.evaluate(() => ({ box: document.querySelectorAll('.whbox').length,
    menu: document.querySelector('#menu')?.innerText.replace(/\s+/g, ' ').slice(0, 80) }));
  check('back: the warehouse is gone, the garage is back', left.box === 0 && /BUY TYRES|GARAGE/.test(left.menu),
    left.menu);
  check('0 page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await browser.close();
  server.stop();
} catch (err) {
  say('SCRIPT ERROR', err);
  bad++;
} finally {
  say(bad ? `FAIL ${bad}` : 'ALL OK');
  process.exit(bad ? 1 : 0);
}
