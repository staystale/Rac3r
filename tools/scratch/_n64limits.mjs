// _n64limits.mjs - PROPOSAL PICTURES, not game code: the real event card with the ENGINE and BODY
// limits worked out for the car picked, and the car of yours that fits named when it does not.
// CHECK_PORT=8191 LINKQ=a=1,b=1 PICS=dir node tools/scratch/_n64limits.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'n64/';
mkdirSync(OUT, { recursive: true });
const LINK = '&' + process.env.LINKQ.replaceAll(',', '&')
  + '&bundle=0&menu=1&loadscreen=0&noaudio=1';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const carOf = (id, carId, up) => ({ id, carId, condition: 'good', levels: { ...LV, ...up } });
const YAWRIS = carOf('c2', 'yawris-xp90', { engine: 5, body: 5 });
const CASES = {
  room: { owned: [carOf('c1', 'coarsa-c', { engine: 4, body: 4 })], more: true },
  over: { owned: [carOf('c1', 'coarsa-c', { engine: 7, body: 4 }), YAWRIS], more: false },
  overmore: { owned: [carOf('c1', 'coarsa-c', { engine: 7, body: 4 }), YAWRIS], more: true },
  alone: { owned: [carOf('c1', 'coarsa-c', { engine: 7, body: 4 })], more: false },
  garage: { owned: [carOf('c1', 'coarsa-c', { engine: 5, body: 4 }), YAWRIS], ask: true },
};
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

/** Taps the first button in view whose words hold these; false when there is none. */
const tap = async (page, words) => {
  await page.waitForFunction((text) => [...document.querySelectorAll('#menu button')].some((each) =>
    each.offsetParent && each.innerText.toUpperCase().includes(text)), words, { timeout: 20000 })
    .catch(() => {});
  const isHit = await page.evaluate((text) => {
    const hit = [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent
      && each.innerText.toUpperCase().includes(text));
    hit?.click();
    return !!hit;
  }, words);
  await page.waitForTimeout(900);
  return isHit;
};

/** Opens the event's card as a player does: EVENTS, its type, its row. */
async function openCard(page, isMore) {
  await tap(page, 'EVENTS');
  const isIn = await tap(page, process.env.GROUP || 'STOCK CARS') && await tap(page, 'BUMPER TO');
  if (!isIn) {
    throw new Error('no card: ' + await page.evaluate(() => [...document.querySelectorAll(
      '#menu button')].map((each) => each.innerText.split('\n')[0]).join(' | ')));
  }
  if (isMore && !await tap(page, 'MORE INFO')) throw new Error('no MORE INFO');
  await page.waitForTimeout(600);
}

/** In the page, on the real card: redraws the parts the proposal changes. */
async function draw(info) {
  const load = (path) => import('/src/' + path);
  const { EVENTS, fitsEvent, specOf } = await load('story/events.ts');
  const { popQuestion } = await load('menu/milestonecard.ts');
  const { swapFor } = await load('story/eventcar.ts');
  const { MENU_COL } = await load('menu/palette.ts');
  const { PIP_COLOURS } = await load('menu/statsections.ts');
  const menu = Object.assign({}, window.__game.menu, { root: document.querySelector('#menu') });
  const event = EVENTS.find((each) => each.id === 'bumper-to-bumper'), car = info.owned[0];
  if (info.ask) {
    popQuestion(menu, 'HANG ON', ['ENGINE 6 IS TOO FAST FOR BUMPER TO BUMPER. ITS MAX IS 5.',
      'YOUR YAWRIS STILL FITS.'], { safe: 'DON\'T DO IT', risky: 'DO IT ANYWAY', onRisky() {} });
    return 'asked';
  }
  const add = (parent, words, css) => {
    const each = document.createElement('div');
    each.textContent = words;
    each.style.cssText = css;
    parent.appendChild(each);
    return each;
  };
  const fits = (engine, body) => fitsEvent(event, car.carId, { ...car.levels, engine, body });
  // the nearest build that fits, taking levels off only: what each bar is measured against
  let goal = null;
  for (let engine = car.levels.engine; engine >= 1; engine--) {
    for (let body = car.levels.body; body >= 1; body--) {
      const off = car.levels.engine - engine + car.levels.body - body;
      if (fits(engine, body) && (!goal || off < goal.off)) goal = { engine, body, off };
    }
  }
  const isOver = goal.off > 0, other = swapFor(event, car, info.owned);
  const okAt = (stat, level) => stat === 'engine' ? fits(level, goal.body) : fits(goal.engine, level);
  const cross = (isOwned) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 7;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = isOwned ? '#1a0508' : '#b3202a';
    for (let at = 1; at < 6; at++) { ctx.fillRect(at, at, 1, 1); ctx.fillRect(6 - at, at, 1, 1); }
    canvas.style.cssText = 'width:14px;height:14px;image-rendering:pixelated';
    return canvas;
  };
  const addBar = (box, stat) => {
    const level = car.levels[stat], ok = [];
    for (let each = 1; each <= 10; each++) if (okAt(stat, each)) ok.push(each);
    const most = Math.max(...ok), left = most - level;
    const block = add(box, '', 'display:flex;flex-direction:column;gap:5px');
    const head = add(block, '', 'display:flex;justify-content:space-between;align-items:baseline');
    add(head, stat.toUpperCase() + ' ' + level, 'font-size:15px');
    add(head, left > 0 ? left + ' MORE ALLOWED' : left === 0 ? 'AT THE LIMIT'
      : 'TAKE IT DOWN TO ' + goal[stat], 'font-size:14px;color:' + (left < 0 ? MENU_COL.bad
      : MENU_COL.gold));
    const bar = add(block, '', 'display:flex;gap:2px;padding:3px;background:#000');
    for (let each = 1; each <= 10; each++) {
      const isOk = okAt(stat, each), isOwned = each <= level;
      const cell = add(bar, '', 'flex:1;height:18px;display:flex;align-items:center;'
        + 'justify-content:center;background:' + (isOwned ? (isOk ? PIP_COLOURS[each - 1]
        : MENU_COL.bad) : isOk ? '#0a0810' : '#1b141f')
        + (!isOwned && isOk ? ';box-shadow:inset 0 0 0 2px ' + MENU_COL.gold : ''));
      if (!isOk) cell.appendChild(cross(isOwned));
    }
  };
  const boxes = [...document.querySelectorAll('#menu .picker')];
  if (info.more) {
    const bars = boxes.find((each) => /ENGINE/.test(each.innerText) && /RIVALS/.test(each.innerText));
    [...bars.children].forEach((each) => {
      if (/LIMIT|ENGINE|PACE/.test(each.innerText)) each.remove();
    });
    bars.style.gap = '12px';
    addBar(bars, 'engine');
    addBar(bars, 'body');
    const rule = specOf(event);
    const row = add(bars, '', 'display:flex;justify-content:space-between');
    add(row, 'RIVALS UP TO', '').className = 'sub';
    add(row, 'ENGINE ' + rule.engine.aiTop + ' · BODY ' + rule.body.aiTop, 'font-size:14px');
    bars.scrollIntoView({ block: 'start' });
  }
  if (isOver) {
    const line = [...document.querySelectorAll('#menu .picker div')].find((each) =>
      !each.children.length && /NOT FOR THIS EVENT|TOO FAST|NO SUITABLE/.test(each.innerText));
    if (line) {
      line.textContent = 'ENGINE TOO HIGH: ' + car.levels.engine + ', MAX ' + goal.engine;
      const tip = document.createElement('div');
      tip.textContent = other ? 'YOUR YAWRIS FITS' : 'TAKE ENGINE DOWN TO ' + goal.engine;
      tip.style.cssText = 'font-size:14px;color:' + (other ? MENU_COL.good : MENU_COL.gold);
      line.after(tip);
    }
  }
  return JSON.stringify({ goal, other: other?.carId, line: isOver });
}

for (const size of [{ width: 390, height: 760 }, { width: 844, height: 390 }]) {
  for (const [name, info] of Object.entries(CASES)) {
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2 });
    await context.addInitScript((owned) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
        diff: 'game', money: 3000, rep: 250, licences: ['driving', 'ards'], pick: owned[0].carId,
        owned, done: ['tc5', 'hw-first'], tried: true, started: true, opened: [],
        told: { rep: 250, licences: ['driving', 'ards'] },
        market: { seed: 4242, bought: [], saved: [] } } }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    }, info.owned);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1&flyfields=0&flylive=0&flysharp=0${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
    await page.waitForTimeout(3000);
    await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
      each.innerText.includes('STORY')).click());
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 180000 });
    await page.waitForTimeout(3000);
    try {
      if (!info.ask) await openCard(page, info.more);
      console.log(name, size.width, await page.evaluate(draw, info));
    } catch (error) {
      errors.push(name);
      console.log('BAD', name, size.width, error.message.slice(0, 300), '| SHOWN',
        (await page.evaluate(() => document.querySelector('#menu').innerText)).slice(0, 700)
          .replace(/\s+/g, ' '));
    }
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + name + '-' + size.width + '.png' });
    await context.close();
  }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
