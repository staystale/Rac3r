// _damagelookshots.mjs - ?damagelook: pictures of a car that owes repairs at home, in the garage,
// its side view and between rounds, REPAIR when you are short, and the way from EVENTS to a START
// with the whole car. node tools/scratch/_damagelookshots.mjs <out dir> [home,garage,paint,button,rounds,events]
// (RAC3R_QUERY=story=1,... another list of switches)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'damagelook') + '/';
const PARTS = (process.argv[3] || 'home,garage,paint,button,rounds,events').split(',');
mkdirSync(OUT, { recursive: true });
const LINK = 'story storyhub storybank storymoney storycosts streetraces careerramp storyevents ards '
  + 'moreevents onerun homecars storypaint storystickers trophyset damagelook';
const CARS = ['yawris-xp90', 'fiester-mk7', 'hatch-rwd'];
// (records as story/hurtlook.ts packs them: light, middle, heavy)
const LOOKS = {
  light: { owed: 95, hurt: [0, 0.06, 0, 0], dents: '6200520053000' + '00' + '0000' + '0000' + '9999' },
  middle: { owed: 340, hurt: [0.2, 0.35, 0, 0.25],
    dents: 'l906k60090051' + '01' + '0000' + '0000' + '9999' + 'b0w0' },
  heavy: { owed: 1240, hurt: [1, 0.9, 0.25, 0.75],
    dents: 'zudauq97mhc9c' + '13' + 'f000' + 'k000' + '09r9' + 'b0w0w1p0b2m0' },
};
const carOf = (carId, index, look) => ({ id: 'c' + (index + 1), carId, condition: 'fair',
  levels: { ...stockLevels(carId), body: 4 }, uses: index * 2, ...(look ? LOOKS[look] : {}) });
const saveOf = (looks, more = {}) => ({ v: 1, diff: 'game', money: 60, rep: 150,
  licences: ['driving', 'ards'], owned: looks.map((look, i) => carOf(CARS[i], i, look)),
  done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5', 'hw-first'], tried: true, started: true, ...more });

const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const errors = [], SCALE = Number(process.env.SCALE || 2);
const SIZES = (process.env.SIZES || '390x660,844x390').split(',').map((size) => {
  const [width, height] = size.split('x').map(Number);
  return { width, height };
});
const began = Date.now();
const log = (...words) => console.log(((Date.now() - began) / 1000).toFixed(0) + ' s', ...words);
/** Waits for a page expression by a timer (a busy PC starves the frame poll), and names itself. */
async function until(page, what, expression) {
  log('wait:', what);
  try {
    await page.waitForFunction(expression, null, { timeout: 300000, polling: 500 });
  } catch {
    const state = await page.evaluate(() => ({ mode: window.__game?.mode, level:
      window.__game?.level?.id, body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 300) }));
    await page.screenshot({ path: OUT + 'stuck.png' });
    throw new Error('never: ' + what + ' ' + JSON.stringify(state));
  }
}
async function openHome(size, save) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: SCALE, isMobile: true,
    hasTouch: true });
  await context.addInitScript((kept) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: kept }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(String(err)));
  const link = (extraQuery() || LINK.split(' ').map((name) => '&' + name + '=1').join(''))
    + '&damagelook=1';
  await page.goto(`${server.url}/?touch=1&menu=1&loadscreen=0&bundle=0${link}`);
  await until(page, 'main menu', 'window.__game && window.__game.menu');
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await until(page, 'home', "window.__game.level && window.__game.level.id === 'storyhub'");
  // (a series under way opens on its between-rounds card, not on the home)
  await until(page, 'landed', '!window.__game.renderer.flyView?.stats.phase'
    + " && (!!document.querySelector('.hmenu') || /BAIL OUT/.test(document.body.innerText))");
  await page.waitForTimeout(3500);
  // (the milestone card of this rep)
  for (let turn = 0; turn < 3 && await page.locator('#menu .mstone button').count(); turn++) {
    await page.locator('#menu .mstone button').first().click();
    await page.waitForTimeout(700);
  }
  return { context, page };
}
const tap = async (page, words, wait = 1500) => {
  log('tap', String(words));
  try {
    await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 90000,
      noWaitAfter: true });
  } catch {
    const text = await page.evaluate(() => document.querySelector('#menu')?.innerText
      .replace(/\s+/g, ' ').slice(0, 700));
    throw new Error('no button ' + words + ' in: ' + text);
  }
  await page.waitForTimeout(wait);
};
const savedCar = (page, index) => page.evaluate((at) => {
  const { save } = JSON.parse(localStorage.getItem('carsim.story.v1'));
  return { money: save.money, owed: save.owned[at].owed ?? 0, dents: save.owned[at].dents ?? '' };
}, index);
const flat = (page) => page.evaluate(() => document.querySelector('#menu').innerText
  .replace(/\s+/g, ' ').slice(0, 900));
for (const size of SIZES) {
  const tag = `-${size.width}x${size.height}.png`;
  const part = async (name, run) => {
    if (!PARTS.includes(name)) return;
    log('PART', name, tag);
    try { await run(); } catch (err) { console.log('STUCK', name, tag, String(err).slice(0, 900)); }
    // (a stuck part leaves no page running behind it)
    for (const context of browser.contexts()) await context.close();
  };
  await part('home', async () => {
    for (const [name, looks] of [['two', ['heavy', null]], ['three', ['light', 'middle', 'heavy']]]) {
      const { context, page } = await openHome(size, saveOf(looks));
      await page.screenshot({ path: OUT + 'home-' + name + tag });
      await context.close();
    }
  });
  await part('garage', async () => {
    for (const look of ['light', 'middle', 'heavy']) {
      const { context, page } = await openHome(size, saveOf([look, null]));
      await tap(page, /GARAGE/, 2500);
      await page.screenshot({ path: OUT + 'garage-' + look + tag });
      await context.close();
    }
  });
  await part('paint', async () => {
    const { context, page } = await openHome(size, saveOf(['heavy', null]));
    await tap(page, /GARAGE/, 2500);
    await tap(page, /PAINT/, 1500);
    await page.screenshot({ path: OUT + 'paint-top' + tag });
    for (const side of ['LEFT', 'RIGHT']) {
      await tap(page, new RegExp('^' + side), 800);
      await page.screenshot({ path: OUT + 'paint-' + side.toLowerCase() + tag });
    }
    await context.close();
  });
  await part('button', async () => {
    const { context, page } = await openHome(size, saveOf(['middle', null], { money: 100 }));
    await tap(page, /GARAGE/, 2500);
    const repair = page.locator('#menu button:visible', { hasText: /REPAIR/ }).first();
    await repair.scrollIntoViewIfNeeded();
    await page.screenshot({ path: OUT + 'button-1-before' + tag });
    const trail = await repair.evaluate((button) => new Promise((resolve) => {
      const seen = [], began = performance.now();
      const look = () => {
        const now = Math.round(performance.now() - began);
        const state = (button.classList.contains('is-dark') ? 'dark ' : 'lit ') + button.innerText;
        if (seen.at(-1)?.[1] !== state) seen.push([now, state]);
        if (now < 2200) requestAnimationFrame(look); else resolve(seen);
      };
      look();
      button.click();
    }));
    console.log('press', tag, JSON.stringify(trail), JSON.stringify(await savedCar(page, 0)));
    await repair.click({ noWaitAfter: true }).catch(() => undefined);
    await page.waitForTimeout(350);
    await page.screenshot({ path: OUT + 'button-3-short' + tag });
    await page.waitForTimeout(1800);
    // (the dark of the flicker, held still for its picture)
    await repair.evaluate((button) => {
      button.classList.add('is-dark');
      button.dataset.was = button.innerHTML;
      button.textContent = '£240 SHORT';
    });
    await page.screenshot({ path: OUT + 'button-2-flicker-dark' + tag });
    await context.close();
    const rich = await openHome(size, saveOf(['heavy', null], { money: 5000 }));
    await tap(rich.page, /GARAGE/, 2500);
    await tap(rich.page, /REPAIR/, 1500);
    console.log('repaired', tag, JSON.stringify(await savedCar(rich.page, 0)));
    await rich.page.screenshot({ path: OUT + 'repaired-garage' + tag });
    await tap(rich.page, /BACK/, 3000);
    await rich.page.screenshot({ path: OUT + 'repaired-home' + tag });
    await rich.context.close();
  });
  await part('rounds', async () => {
    const events = { 'cheap-hatch-cup': { season: 1, paid: true, dealt: 30, places: [6, 4],
      pts: [10, 12], best: [6, 4], bonus: false,
      rv: [22, 27, 20, 14, 21, 17, 24, 7, 19, 14, 24, 15, 11, 18] } };
    const { context, page } = await openHome(size, saveOf(['middle', null], { events, money: 200 }));
    console.log('rounds', await flat(page));
    await page.screenshot({ path: OUT + 'rounds-1' + tag });
    await page.locator('#menu button:visible', { hasText: /REPAIR/ }).first().click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: OUT + 'rounds-2-short' + tag });
    await context.close();
  });
  await part('events', async () => {
    for (const [name, looks] of [['one', ['middle', null]], ['both', ['middle', 'heavy']],
      ['only', ['middle']]]) {
      const { context, page } = await openHome(size, saveOf(looks, { money: 3000 }));
      await tap(page, /EVENTS/);
      console.log('events', name, await flat(page));
      const row = page.locator('#menu button:visible', { hasText: /GRASS TRACK/ }).first();
      await row.scrollIntoViewIfNeeded();
      await page.screenshot({ path: OUT + 'events-' + name + '-1-list' + tag });
      if (name !== 'one') { await context.close(); continue; }
      await tap(page, /GRASS TRACK/);
      await page.screenshot({ path: OUT + 'events-one-2-group' + tag });
      await tap(page, /MUD MONDAY/);
      console.log('card', await flat(page));
      await page.screenshot({ path: OUT + 'events-one-3-card' + tag });
      await tap(page, /START ROUND/);
      await page.screenshot({ path: OUT + 'events-one-4-ask' + tag });
      await tap(page, /TAKE IT/);
      console.log('after', await flat(page));
      await page.screenshot({ path: OUT + 'events-one-5-ready' + tag });
      await tap(page, /START ROUND/, 3000);
      await until(page, 'the race', "window.__game.level.id !== 'storyhub'");
      await page.waitForTimeout(5000);
      const now = await page.evaluate(() => ({ level: window.__game.level.id,
        car: window.__game.car.spec.id, dmg: window.__game.car.dmg }));
      console.log('racing', JSON.stringify(now), JSON.stringify(await savedCar(page, 0)));
      await page.screenshot({ path: OUT + 'events-one-6-start' + tag });
      await context.close();
    }
  });
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
