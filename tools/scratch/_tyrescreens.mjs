// _tyrescreens.mjs - drives the real game through the ?tyrescreens screens and prints what happened.
// node tools/scratch/_tyrescreens.mjs <tall|wide> <flows|steps|flicker|shots|off> [cars] [sets]
//   flows   rack, shop, used today, Test: fit, sell, buy, too dear, try, car switch, compare, every
//           condition and brand step; money and rack before and after each; page errors
//   steps   steps through EVERY tyre of the smallest and largest fitting lists: clipping, overlap,
//           buttons under 30 px, cars and stacks under a panel
//   flicker lit / dark run lengths of the flicker, then what is left on the screen
//   shots   screenshots of each state (device scale 2)  -> tools/scratch/playtest/tys-*.png
//   off     the old rack and shop pictures with the switch off
import { mkdirSync } from 'node:fs';
import { ROSTER, TYRES, tyreFits } from '../../src/cars.ts';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const [orient = 'tall', part = 'flows', carCount = '4', setCount = '8'] = process.argv.slice(2);
const OUT = process.env.PICS_DIR ? process.env.PICS_DIR + '/' : new URL('./playtest/',
  import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const SWITCH = part === 'off' ? '' : '&tyrescreens=1';
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&realtyres=1&tyrebrand=1&fluidcool=1' + SWITCH;
const [width, height] = orient === 'tall' ? [390, 844] : [844, 390];
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const roadFits = (row) => TYRES.filter((tyre) => tyreFits(tyre, row)).length;
const sorted = [...ROSTER].sort((one, two) => roadFits(one) - roadFits(two));
const SMALL = sorted[0].id, LARGE = sorted[sorted.length - 1].id;
const FOUR = ['wrz-awd', 'hatch-rwd', 'fjord-fiestah', 'saloon-rwd'];
const RACK = [['road-sport', 0.35], ['kum-wet', 0.12], ['gravel', 0.48], ['studded', 0.05],
  ['all-season', 0.62], ['ms-sporty', 0.2], ['mud-plugger', 0.3], ['pre-spun', 0.1]];
const pickModels = (n) => (n <= 4 ? FOUR.slice(0, n) : [...FOUR,
  ...ROSTER.map((row) => row.id).filter((id) => !FOUR.includes(id))].slice(0, n));
const rackOf = (n) => Array.from({ length: n }, (unused, i) => {
  const [tyre, worn] = RACK[i % RACK.length];
  return { tyre: i < RACK.length ? tyre : TYRES[(i * 7) % TYRES.length].id,
    wear: [worn, worn, worn, worn] };
});
const storeOf = (models, sets, money = 4200) => ({ v: 1, backedOut: true, save: { v: 1,
  diff: 'game', money, rep: 24, licences: ['driving'], done: ['tc5', 'hw-first'], tried: true,
  started: true, owned: models.map((carId, index) => ({ id: 'c' + index, carId,
    condition: 'good', levels })), rack: rackOf(sets) } });

const errors = [];
const say = (...parts) => console.log(...parts);
setTimeout(() => { say('TIMEOUT'); process.exit(2); }, 840000);

const press = async (page, text, scope = '#menu button:visible') => {
  const found = page.locator(scope, { hasText: text }).first();
  await found.evaluate((el) => el.click(), null, { timeout: 60000 });
  await page.waitForTimeout(700);
};
const read = (page) => page.evaluate(() => {
  const store = JSON.parse(localStorage.getItem('carsim.story.v1') || '{}').save || {};
  const text = (sel) => document.querySelector(sel)?.innerText?.replace(/\s+/g, ' ') ?? '';
  return { money: store.money, rack: (store.rack || []).map((set) => set.tyre + ':'
    + Math.round(set.wear[0] * 100)).join(','), sets: (store.owned || []).map((car) =>
    car.carId + '=' + (car.set?.tyre ?? '-')).join(','), name: text('.tpn.top .nm'),
  action: [...document.querySelectorAll('.tpn.bot button.go, .tpn.bot button.go + button')]
    .map((b) => b.innerText).join(' | '), head: text('.tpn.top .hd') };
});
const buttons = (page) => page.evaluate(() => [...document.querySelectorAll(
  '#menu .tpn.bot button')].map((b) => b.innerText.trim()));
const step = async (page, label, action) => {
  const before = await read(page);
  await action();
  const after = await read(page);
  say(`${label.padEnd(26)} money ${before.money} -> ${after.money} | rack ${before.rack} -> `
    + `${after.rack} | cars ${after.sets} | ${after.name} | ${after.action}`);
};

/** Opens the game with a save and walks to the garage; the page is returned. */
async function open(browser, server, store, scale = 2) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: scale });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
  }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); say('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  return page;
}
const toGarage = async (page) => {
  await press(page, /^STORY$/);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await press(page, /^GARAGE/);
};
const shot = (page, name) => page.screenshot({ path: `${OUT}tys-${name}-${orient}.png` });
const waitScreen = (page) => page.waitForSelector('.tpn.bot button', { timeout: 60000 });

/** What is wrong with the layout now: clipped text, overlaps, small buttons, things under a panel. */
const layoutProblems = (page) => page.evaluate(async () => {
  const bad = [], panels = [...document.querySelectorAll('.tpn')];
  const rects = panels.map((panel) => panel.getBoundingClientRect());
  const box = (el) => el.getBoundingClientRect();
  const leaves = [...document.querySelectorAll('.tpn *')].filter((el) => !el.children.length
    && el.textContent.trim() && getComputedStyle(el).visibility !== 'hidden');
  for (const el of leaves) {
    const r = box(el), panel = el.closest('.tpn').getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0
      && getComputedStyle(el).overflow !== 'visible') bad.push('clipped: ' + el.textContent);
    if (r.right > panel.right + 1 || r.left < panel.left - 1 || r.bottom > panel.bottom + 1
      || r.top < panel.top - 1) bad.push('outside panel: ' + el.textContent);
  }
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    const one = box(leaves[i]), two = box(leaves[j]);
    const w = Math.min(one.right, two.right) - Math.max(one.left, two.left);
    const h = Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top);
    if (w > 2 && h > 2) bad.push(`overlap: ${leaves[i].textContent} / ${leaves[j].textContent}`);
  }
  for (const b of document.querySelectorAll('.tpn button')) {
    if (box(b).height < 30) bad.push('button under 30px: ' + b.innerText);
    if (b.scrollWidth > b.clientWidth + 1) bad.push('button text clipped: ' + b.innerText);
  }
  if (rects.length === 2 && rects[1].top < rects[0].bottom) bad.push('panels overlap');
  const hub = window.__game.menu?.api?.hub;
  const under = (x, y) => rects.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom);
  if (hub && document.querySelector('.htap')) {
    hub.carsOnScreen().forEach((c, i) => c && under(c.x, c.y) && bad.push('car ' + i + ' under a panel'));
  }
  return bad;
});


/** Goes from the main menu to Test's TYRES screen. */
async function toTestTyres(page) {
  await press(page, /^(TEST GARAGE|GARAGE|CARS)/);
  if (await page.locator('#menu button:visible', { hasText: /^TYRES/ }).count() === 0) {
    await press(page, /GARAGE/);
  }
  await press(page, /^TYRES/);
  await waitScreen(page);
  await page.waitForTimeout(1500);
}

/** Steps through every tyre of the list on the stepper, collecting the layout problems. */
async function stepAll(page, label) {
  const found = new Map();
  const count = Number((await page.evaluate(() => document.querySelector(
    '.tpn.bot .st:last-of-type .s')?.innerText ?? '')).split(' OF ')[1] || 0);
  for (let n = 0; n < Math.max(1, count); n++) {
    for (const problem of await layoutProblems(page)) found.set(problem, (found.get(problem) || 0) + 1);
    await press(page, /^▶$/, '#menu .tpn.bot .st:last-of-type button:last-child');
  }
  say(label, 'tyres stepped', count, 'problems', found.size, JSON.stringify([...found.keys()]));
}

/** Samples the flicker canvas on every frame and prints the lit / dark runs. */
async function flickerRuns(page) {
  await page.evaluate(() => {
    window.__fl = [];
    const canvas = document.querySelector('.tflash'), ctx = canvas.getContext('2d');
    const loop = (frameAt) => {
      setTimeout(() => {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let lit = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i]) lit++;
        window.__fl.push([frameAt, canvas.hidden ? 0 : lit]);
      }, 0);
      if (window.__fl.length < 120) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await press(page, /^▶$/, '#menu .tpn.bot .st:last-of-type button:last-child');
  await page.waitForTimeout(1500);
  const frames = await page.evaluate(() => window.__fl);
  const runs = [];
  for (const [at, lit] of frames) {
    const state = lit > 0;
    if (!runs.length || runs[runs.length - 1].state !== state) runs.push({ state, from: at });
  }
  const lastLit = frames[frames.length - 1][1];
  say('flicker runs (ms, from first frame of each state to the first frame of the next):');
  say(runs.map((run, i) => (run.state ? 'LIT ' : 'dark ') + (runs[i + 1] ? (runs[i + 1].from
    - run.from).toFixed(1) : '...')).join(' | '));
  say('frames', frames.length, 'lit pixels in the last frame', lastLit, 'canvas hidden',
    await page.evaluate(() => document.querySelector('.tflash').hidden));
}

/** Runs the flows of one screen. */
async function flows(page, startWith) {
  const tabs = async (re) => { await press(page, re, '#menu .tpn.bot button'); };
  await waitScreen(page);
  const all = await buttons(page);
  say('bottom buttons', all.join(' / '));
  if (startWith === 'rack') {
    await step(page, 'rack: fit', () => press(page, /^FIT/, '#menu .tpn.bot button'));
    await step(page, 'rack: sell', () => press(page, /^SELL/, '#menu .tpn.bot button'));
    await step(page, 'rack: compare this', () => press(page, /COMPARE|VS THIS/, '#menu .tpn.bot button'));
    await step(page, 'rack: vs cycle', () => press(page, /^VS /, '#menu .tpn.bot button'));
    await tabs(/^SHOP/);
  }
  for (const cond of ['DRY', 'WET', 'GRAVEL', 'MUD', 'SAND', 'SNOW', 'MIXED', 'ALL']) {
    await step(page, 'shop: cond ' + cond, () => press(page, new RegExp('^' + cond + '$'),
      '#menu .tpn.bot .cond button'));
    for (let n = 0; n < 6; n++) {
      const before = (await read(page)).name;
      await press(page, /^▶$/, '#menu .tpn.bot .st button:last-child');
      const after = (await read(page)).name;
      if (n === 0 || after === before) say('   brand/tyre', after);
    }
  }
  await step(page, 'shop: brand step', () => press(page, /^▶$/, '#menu .tpn.bot .st:nth-of-type(1) button:last-child'));
  await step(page, 'shop: buy', () => press(page, /^(BUY|NEW SET)/, '#menu .tpn.bot button.go'));
  await step(page, 'shop: too dear (a pricey tyre)', async () => {
    for (let n = 0; n < 60; n++) {
      const text = (await read(page)).action;
      if (/TOO DEAR/.test(text)) break;
      await press(page, /^▶$/, '#menu .tpn.bot .st:last-of-type button:last-child');
    }
  });
  await tabs(/^USED/);
  await step(page, 'used: buy first', () => press(page, /^BUY/, '#menu .tpn.bot button.go'));
  await step(page, 'used: next (SOLD?)', () => press(page, /^▶$/, '#menu .tpn.bot .st:last-of-type button:last-child'));
}

try {
  const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
  const models = part === 'steps' ? [process.env.STEPCAR || SMALL] : pickModels(Number(carCount));
  const store = storeOf(models, Number(setCount));
  if (part === 'flows' || part === 'shots' || part === 'off') {
    const page = await open(browser, server, store);
    await toGarage(page);
    if (part === 'off') {
      await press(page, /TYRE RACK/);
      await page.waitForTimeout(2500);
      await shot(page, 'off-rack');
      await press(page, /GARAGE/);
      await press(page, /BUY TYRES/);
      await shot(page, 'off-shop');
    } else {
      await press(page, /TYRE RACK/);
      await page.waitForTimeout(2500);
      if (part === 'shots') {
        await shot(page, 'rack');
        await press(page, /^SHOP/, '#menu .tpn.bot button');
        await page.waitForTimeout(2500);
        await shot(page, 'shop');
        await press(page, /^USED/, '#menu .tpn.bot button');
        await page.waitForTimeout(2500);
        await shot(page, 'used');
        await press(page, /^MY RACK|^RACK/, '#menu .tpn.bot button');
        await page.waitForTimeout(1500);
        say('problems', JSON.stringify(await layoutProblems(page)));
      } else await flows(page, 'rack');
    }
    await page.context().close();
  }
  if (part === 'steps') {
    const page = await open(browser, server, store);
    await toGarage(page);
    await press(page, /BUY TYRES/);
    await waitScreen(page);
    await page.waitForTimeout(2500);
    await stepAll(page, 'shop ' + models[0]);
    await press(page, /^USED/, '#menu .tpn.bot button');
    await stepAll(page, 'used ' + models[0]);
    await press(page, /^MY RACK|^RACK/, '#menu .tpn.bot button');
    await stepAll(page, 'rack ' + models[0]);
    await page.context().close();
    const test = await open(browser, server, store, 1);
    await toTestTyres(test);
    await stepAll(test, 'test ' + models[0]);
    await test.context().close();
  }
  if (part === 'flicker') {
    const test = await open(browser, server, store, 1);
    await toTestTyres(test);
    await flickerRuns(test);
    await test.context().close();
  }
  say('page errors', errors.length);
  await browser.close();
  server.stop();
} catch (err) {
  say('SCRIPT ERROR', err);
}
process.exit(0);
