// _n28early.mjs - pictures and one real race of ?earlyevents. lists: the EVENTS pane, the GRASS
// TRACK and STOCK CARS lists at the start (rep 5) and the STREET RACES list (rep 50), at 390x660
// and 844x390; race: one round of one new event, the game's own AI driver at the wheel.
// CHECK_PORT=8191 node tools/scratch/_n28early.mjs lists
// CHECK_PORT=8191 node tools/scratch/_n28early.mjs race "GRASS TRACK" "DOG GUARD DERBY" civvic-tourer
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n44-pics/';
mkdirSync(OUT, { recursive: true });
const mode = process.argv[2] || 'lists';
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents ards '
  + 'storypaint hwbonus homeclock worldweather morecircuits moreevents repladder firstrun '
  + 'earlyevents eventlimit frontrunners rivalmix2 repgrid elusive trophyset')
  .split(' ').map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0&noaudio=1';
const TUNED = { engine: 8, body: 8, suspension: 4, drivetrain: 4, quality: 8 };
const STOCK = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

/**
 * A save with a few cars.
 * @param rep the rep
 * @param pick the car to drive
 * @param levels its levels
 * @returns the save
 */
const saveOf = (rep, pick, levels) => ({ v: 1, diff: 'game', money: 3000, rep,
  licences: ['driving'], pick,
  owned: [{ id: 'c1', carId: pick, condition: 'good', levels },
    { id: 'c2', carId: 'seat-ibiza', condition: 'good', levels: STOCK },
    { id: 'c3', carId: 'civvic-tourer', condition: 'good', levels: STOCK }],
  done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] } });

/**
 * Opens a page on the Story hub.
 * @param size the viewport
 * @param save the save
 * @returns the page
 */
async function hubPage(size, save) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await tap(page, /^STORY$/, 800);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(3500);
  return page;
}

/**
 * Taps a button by its words.
 * @param page the page
 * @param words the words
 * @param wait ms after
 */
async function tap(page, words, wait = 1000) {
  // (the menu is redrawn every second: the click is made on the element itself)
  const found = await page.evaluate((arg) => {
    const re = new RegExp(arg.source, arg.flags);
    const button = [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent
      && re.test(each.innerText));
    if (button) button.click();
    return !!button;
  }, { source: words instanceof RegExp ? words.source : words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    flags: words instanceof RegExp ? words.flags : '' });
  if (!found) {
    console.log('STUCK on', String(words), 'BUTTONS:', await page.evaluate(() => [...document
      .querySelectorAll('#menu button')].filter((each) => each.offsetParent).map((each) =>
      each.innerText.replace(/\n+/g, ' / ')).join(' | ')));
    await page.screenshot({ path: OUT + 'stuck.png' });
    throw new Error('no button ' + words);
  }
  await page.waitForTimeout(wait);
}

/**
 * Prints the rows, flags what runs off the screen, takes the picture.
 * @param page the page
 * @param name the picture's name
 * @param size the viewport
 */
async function look(page, name, size) {
  const rows = await page.locator('#menu button:visible').evaluateAll((list) => list.map((el) => ({
    text: el.innerText.replace(/\n+/g, ' / '), bottom: Math.round(el.getBoundingClientRect().bottom),
    right: Math.round(el.getBoundingClientRect().right),
    wide: el.scrollWidth > el.clientWidth + 1 })));
  const file = name + '-' + size.width + 'x' + size.height;
  console.log(file);
  for (const row of rows) {
    console.log('  ' + row.text + (row.wide ? ' [TOO WIDE]' : '')
      + (row.bottom > size.height ? ' [BELOW ' + row.bottom + ']' : ''));
  }
  const back = await page.locator('#menu button:visible', { hasText: 'BACK' }).first()
    .boundingBox().catch(() => null);
  console.log('  BACK box ' + JSON.stringify(back));
  await page.screenshot({ path: OUT + file + '.png' });
}

if (mode === 'lists') {
  for (const size of [{ width: 390, height: 660 }, { width: 844, height: 390 }]) {
    let page = await hubPage(size, saveOf(5, 'yawris-xp90', STOCK));
    await tap(page, /^EVENTS/);
    await look(page, 'early-events', size);
    for (const group of ['GRASS TRACK', 'STOCK CARS']) {
      await tap(page, group);
      await look(page, 'early-' + group.split(' ')[0].toLowerCase(), size);
      await tap(page, 'BACK');
    }
    await page.context().close();
    page = await hubPage(size, saveOf(50, 'yawris-xp90', TUNED));
    await tap(page, /^EVENTS/);
    for (const group of ['GRASS TRACK', 'STOCK CARS']) {
      await tap(page, group);
      await look(page, 'early50-' + group.split(' ')[0].toLowerCase(), size);
      await tap(page, 'BACK');
    }
    await tap(page, 'STREET RACES');
    await look(page, 'early-street', size);
    await page.evaluate(() => document.querySelector('#menu button.cat').click());
    await page.waitForTimeout(900);
    await look(page, 'early-streetpanel', size);
    await page.context().close();
  }
} else {
  const [, , , group, name, carId, tuned] = process.argv;
  const size = { width: 390, height: 660 };
  const page = await hubPage(size, saveOf(50, carId, tuned ? TUNED : STOCK));
  await tap(page, /^EVENTS/);
  await tap(page, group);
  await tap(page, name);
  await look(page, 'race-card-' + name.split(' ')[0].toLowerCase(), size);
  await tap(page, /START ROUND 1|START SERIES|START/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText,
    null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await page.screenshot({ path: OUT + 'race-grid-' + name.split(' ')[0].toLowerCase() + '.png' });
  console.log('FIELD', await page.evaluate(() => (window.__game.ai ?? []).length + ' rivals; levels ' +
    (window.__game.ai ?? []).map((rival) => rival.car?.spec?.id + ':' + JSON.stringify(rival.car?.levels ?? rival.levels ?? '')).join(' ')));
  await page.evaluate(async () => {
    const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
    const { aiTraits } = await import('/src/ai/traits.ts');
    const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99));
    game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
      ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: (game.ai ?? []).map((each) => each.car),
        hold: false }), reverse: 0, shiftUp: false, shiftDown: false });
  });
  if (process.env.START_ONLY) {
    await page.waitForTimeout(25000);
    await page.screenshot({ path: OUT + 'race-run-' + name.split(' ')[0].toLowerCase() + '.png' });
    console.log('STARTED AND DRIVING; page errors:', errors.length, errors.join(' | '));
    await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
  }
  const t0 = Date.now();
  while (Date.now() - t0 < 600000) {
    await page.waitForTimeout(5000);
    const text = await page.evaluate(() => (document.querySelector('#menu')?.innerText || ''));
    if (/ACCEPT/.test(text)) break;
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + 'race-results-' + name.split(' ')[0].toLowerCase() + '.png' });
  console.log('RESULTS', (await page.evaluate(() => document.querySelector('#menu')?.innerText || ''))
    .replace(/\s+/g, ' ').slice(0, 700));
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
