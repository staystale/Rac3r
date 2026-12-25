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
const SWITCH = part === 'off' || part === 'whitebox' ? '' : '&tyrescreens=1';
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&realtyres=1&tyrebrand=1&fluidcool=1' + SWITCH;
// (TALL_PX: the page's height upright; a phone browser with its bars leaves about 660)
const [width, height] = orient === 'tall' ? [390, +(process.env.TALL_PX || 660)] : [844, 390];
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
const storeOf = (models, sets, money = Number(process.env.MONEY || 4200)) => ({ v: 1, backedOut: true, save: { v: 1,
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
    .filter((b) => !/BACK|◀/.test(b.innerText)).map((b) => b.innerText).join(' | '),
  head: text('.tpn.top .hd') };
});
const buttons2 = (page) => page.evaluate(() => [...document.querySelectorAll(
  '#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.trim()));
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
const shot = (page, name) => page.screenshot({ path: `${OUT}tys-${name}${process.env.TAG ? "-" + process.env.TAG : ""}-${orient}.png` });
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
    const hit = [...leaves[i].getClientRects()].some((one) => [...leaves[j].getClientRects()].some(
      (two) => Math.min(one.right, two.right) - Math.max(one.left, two.left) > 2
        && Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top) > 2));
    if (hit) bad.push(`overlap: ${leaves[i].textContent} / ${leaves[j].textContent}`);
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


const menuHash = (page) => page.evaluate(async () => {
  const bytes = new TextEncoder().encode(document.querySelector('#menu .pane').outerHTML);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
    + ' len ' + bytes.length;
});

/** Goes from the main menu to Test's TYRES screen (a track's setup has the GARAGE). */
async function toTestTyres(page) {
  await press(page, /^TEST MODE/);
  for (let n = 0; n < 4; n++) {
    const names = await buttons2(page);
    say('test route buttons', names.slice(0, 6).join(' / '));
    if (names.some((name) => /^GARAGE/.test(name))) break;
    await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) =>
      b.offsetParent && !/BACK|SETTINGS/.test(b.innerText))[0].click());
    await page.waitForTimeout(1500);
  }
  await press(page, /^GARAGE/);
  await press(page, /^TYRES/);
  await waitScreen(page);
  await page.waitForTimeout(1500);
}

/** Steps through every tyre of the list on the stepper, collecting the layout problems. */
async function stepAll(page, label) {
  const found = new Map();
  const count = Number((await page.evaluate(() => document.querySelectorAll(
    '.tpn.bot .st')[1]?.querySelector('.s')?.innerText ?? '')).split(' OF ')[1] || 0);
  for (let n = 0; n < Math.max(1, count); n++) {
    for (const problem of await layoutProblems(page)) found.set(problem, (found.get(problem) || 0) + 1);
    await arrow(page, 1, 1);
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
  await arrow(page, 1, 1);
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

/** Presses one arrow of the brand stepper (which 0) or the tyre stepper (which 1). */
const arrow = async (page, which, way) => {
  await page.evaluate(({ which: pos, way: dir }) => {
    const box = document.querySelectorAll('.tpn.bot .st')[pos];
    box.querySelectorAll('button')[dir > 0 ? 1 : 0].click();
  }, { which, way });
  await page.waitForTimeout(500);
};
const tab = (page, re) => press(page, re, '#menu .tpn.bot button');
const logNow = async (page, label) => {
  const now = await read(page);
  const count = await page.evaluate(() => document.querySelectorAll('.tpn.bot .st')[1]
    ?.querySelector('.s')?.innerText ?? '');
  const bad = await layoutProblems(page);
  say(`${label.padEnd(24)} money ${now.money} | rack ${now.rack.split(',').length} sets | ${count} | `
    + `${now.head.replace(/£.*/, "")}| ${now.name} | ${now.action} | layout problems ${bad.length} ${bad.slice(0, 3).join('; ')}`);
};
/** Steps the tyre stepper until the action reads like the pattern; true if found. */
const until = async (page, pattern, limit = 60) => {
  for (let n = 0; n < limit; n++) {
    if (pattern.test((await read(page)).action)) return true;
    await arrow(page, 1, 1);
  }
  return false;
};
/** A parked car's (or stack's) tap zone, by place among the zones. */
const tapZone = (page, index) => page.evaluate((place) => {
  const zones = [...document.querySelectorAll('#menu .htap.tytap')].filter((z) => !z.hidden);
  zones[place]?.click();
  return zones.length;
}, index);

/** Runs the flows: rack, shop, used today (Story), then Test. */
async function flows(page) {
  await waitScreen(page);
  say('bottom buttons', (await buttons(page)).join(' / '));
  await logNow(page, 'rack: open');
  say('rack: a set that fits found', await until(page, /^FIT ✓/));
  await step(page, 'rack: compare this', () => press(page, /COMPARE|VS THIS/, '#menu .tpn.bot button'));
  await step(page, 'rack: vs (cycle)', () => press(page, /^VS /, '#menu .tpn.bot button'));
  await step(page, 'rack: fit', () => press(page, /^FIT ✓/, '#menu .tpn.bot button.go'));
  await step(page, 'rack: sell', () => press(page, /^SELL/, '#menu .tpn.bot button'));
  const zones = await tapZone(page, 5);
  say('tap on a stack/car zone (zones shown:', zones + ')');
  await step(page, 'car switch (tap car 2)', () => tapZone(page, 1));
  for (const cond of ['DRY', 'WET', 'GRAVEL', 'MUD', 'SAND', 'SNOW', 'MIXED', 'ALL']) {
    await step(page, 'rack: cond ' + cond, () => press(page, new RegExp('^' + cond + '$'),
      '#menu .tpn.bot .cond button'));
  }
  await tab(page, /^SHOP/);
  await logNow(page, 'shop: open');
  for (const cond of ['DRY', 'WET', 'GRAVEL', 'MUD', 'SAND', 'SNOW', 'MIXED', 'ALL']) {
    await press(page, new RegExp('^' + cond + '$'), '#menu .tpn.bot .cond button');
    await logNow(page, 'shop: cond ' + cond);
    for (let n = 0; n < 9; n++) {
      await arrow(page, 0, 1);
      await logNow(page, '  brand step');
    }
  }
  await step(page, 'shop: pick pricey tyre', () => until(page, /TOO DEAR/, 80));
  await step(page, 'shop: press too dear', () => press(page, /TOO DEAR/, '#menu .tpn.bot button.go'));
  await arrow(page, 1, -1);
  await step(page, 'shop: buy (next tyre)', async () => {
    const found = await until(page, /^(BUY|NEW SET)/, 80);
    if (!found) say('   no BUY found; buttons', (await buttons(page)).join(' / '));
    else await press(page, /^(BUY|NEW SET)/, '#menu .tpn.bot button.go');
  });
  await tab(page, /^USED/);
  await logNow(page, 'used: open');
  await step(page, 'used: buy', () => until(page, /^BUY/, 4).then(() => press(page, /^BUY/,
    '#menu .tpn.bot button.go')));
  await logNow(page, 'used: after buy (SOLD?)');
}

/** Test: TRY, compare, a condition. */
async function testFlows(page) {
  await logNow(page, 'test: open');
  await step(page, 'test: compare this', () => press(page, /COMPARE|VS THIS/, '#menu .tpn.bot button'));
  await step(page, 'test: step', () => arrow(page, 1, 1));
  await step(page, 'test: try', () => press(page, /TRY|NEW SET/, '#menu .tpn.bot button.go'));
  const profile = await page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem(
    Object.keys(localStorage).find((k) => /profile/i.test(k)) ?? '') || '{}').tyres ?? null));
  say('test profile tyres after TRY', profile, '| buy button present:',
    (await buttons(page)).some((t) => /BUY/.test(t)));
  await step(page, 'test: cond WET', () => press(page, /^WET$/, '#menu .tpn.bot .cond button'));
  await step(page, 'test: brand step', () => arrow(page, 0, 1));
}

try {
  const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
  const models = part === 'steps' ? [process.env.STEPCAR || SMALL] : process.env.STEPCAR
    ? [process.env.STEPCAR] : pickModels(Number(carCount));
  const store = storeOf(models, Number(setCount));
  if (part === 'flows' || part === 'shots' || part === 'off') {
    const page = await open(browser, server, store);
    await toGarage(page);
    if (part === 'off') {
      await press(page, /TYRE RACK/);
      await page.waitForTimeout(2500);
      await shot(page, 'off-rack');
      say('off-rack menu markup hash', await menuHash(page));
      await press(page, /GARAGE/);
      await press(page, /BUY TYRES/);
      await shot(page, 'off-shop');
      say('off-shop menu markup hash', await menuHash(page));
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
      } else await flows(page);
    }
    await page.context().close();
  }
  if (part === 'whitebox') {
    const page = await open(browser, server, store);
    await toGarage(page);
    const look = () => page.evaluate(() => {
      const describe = (el) => el.tagName + '#' + el.id + '.' + el.className + ' ' + JSON.stringify(
        el.getBoundingClientRect()) + ' ' + (el.innerText || '').slice(0, 40);
      const found = document.elementsFromPoint(100, 40).map(describe);
      const covering = [...document.querySelectorAll('body *')].filter((el) => {
        const r = el.getBoundingClientRect(), c = getComputedStyle(el).backgroundColor;
        return r.width > 300 && r.width < 360 && r.height > 50 && r.height < 80
          && c !== 'rgba(0, 0, 0, 0)';
      }).map(describe);
      return { found, covering };
    });
    say('at the garage', JSON.stringify(await look()));
    await press(page, /BUY TYRES/);
    await page.waitForTimeout(2500);
    say('at the old shop', JSON.stringify(await look()));
    await shot(page, 'wb-normal');
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('#menu .row')) el.style.position = 'static';
    });
    await page.waitForTimeout(800);
    await shot(page, 'wb-static');
    for (const [tag, rule] of [['willchange', 'will-change:transform'],
      ['translate', 'transform:translateZ(0)'], ['isolate', 'isolation:isolate;contain:paint']]) {
      await page.evaluate((css) => {
        const foot = [...document.querySelectorAll('#menu .row')].find((r) => r.querySelector('.go'));
        foot.style.position = 'sticky';
        foot.dataset.was = foot.style.cssText;
        foot.style.cssText += ';' + css;
      }, rule);
      await page.waitForTimeout(800);
      await shot(page, 'wb-' + tag);
      await page.evaluate(() => {
        const foot = [...document.querySelectorAll('#menu .row')].find((r) => r.querySelector('.go'));
        foot.style.cssText = foot.dataset.was;
      });
    }
    await page.context().close();
  }
  if (part === 'hub') {
    const page = await open(browser, server, store, 1);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(4000);
    const zones = () => page.evaluate(() => [...document.querySelectorAll('#menu .htap')].map((z) => {
      const r = z.getBoundingClientRect(), c = getComputedStyle(z);
      return { label: z.getAttribute('aria-label'), hidden: z.hidden, x: r.x + r.width / 2,
        y: r.y + r.height / 2, w: Math.round(r.width), h: Math.round(r.height),
        bg: c.backgroundColor, shadow: c.boxShadow, outline: c.outlineStyle };
    }));
    const list = await zones();
    say('hub zones', JSON.stringify(list.map((z) => [z.label, z.hidden, z.w, z.h, z.bg, z.shadow])));
    await shot(page, 'hub-rest-' + carCount);
    const car = list.find((z) => !z.hidden && !z.label && z.w > 10 && z.w < 400);
    const stack = list.find((z) => z.label === 'Tyre rack' && !z.hidden);
    say('car zone', JSON.stringify(car), 'stack zone', JSON.stringify(stack));
    if (car) {
      await page.mouse.move(car.x, car.y);
      await page.mouse.down();
      await page.waitForTimeout(120);
      const held = await page.evaluate(({ x, y }) => {
        const z = document.elementFromPoint(x, y), c = getComputedStyle(z);
        return { bg: c.backgroundColor, shadow: c.boxShadow, outline: c.outlineStyle,
          pressed: z.matches(':active') };
      }, car);
      say('car zone while pressed:', JSON.stringify(held));
      await shot(page, 'hub-press-' + carCount);
      await page.mouse.move(5, 5);
      await page.mouse.up();
      await page.waitForTimeout(500);
    }
    if (stack) {
      const spot = await page.evaluate(() => {
        const zone = [...document.querySelectorAll('#menu .htap')].find((z) =>
          z.getAttribute('aria-label') === 'Tyre rack');
        const r = zone.getBoundingClientRect();
        for (let y = r.top + 2; y < r.bottom; y += 3) for (let x = r.left + 2; x < r.right; x += 3) {
          if (document.elementFromPoint(x, y) === zone) return { x, y };
        }
        return null;
      });
      say('free point on the stack zone (no car above it)', JSON.stringify(spot));
      await page.touchscreen.tap(spot.x, spot.y);
      const began = Date.now();
      await page.waitForSelector('.tpn.bot button', { timeout: 20000 });
      say('stack tap -> tyre screen after', Date.now() - began, 'ms (from the tap call)');
      await page.waitForTimeout(2500);
      await shot(page, 'hub-rack-' + carCount);
      await page.evaluate(() => [...document.querySelectorAll('.tpn.bot button')].pop().click());
      await page.waitForTimeout(3500);
      say('back from the rack: home hub menu present', await page.evaluate(() =>
        !!document.querySelector('.hmenu')));
    } else say('no stack zone');
    const again = await zones();
    const car2 = again.find((z) => !z.hidden && !z.label && z.w > 10 && z.w < 400);
    if (car2) {
      await page.evaluate(async () => {
        (await import('/src/menu/tyreflicker.ts')).FLICKER_MS[0] = 4000;
      });
      await page.touchscreen.tap(car2.x, car2.y);
      await page.waitForTimeout(700);
      await shot(page, 'hub-flicker-' + carCount);
      await page.waitForTimeout(4500);
      say('car tap -> garage open:', await page.evaluate(() => /GARAGE/.test(
        document.querySelector('#menu')?.innerText ?? '') && !document.querySelector('.hmenu')));
    }
    await page.context().close();
  }
  if (part === 'savesame') {
    const page = await open(browser, server, store);
    await toGarage(page);
    const raw = () => page.evaluate(() => localStorage.getItem('carsim.story.v1'));
    const rackOf2 = () => page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem(
      'carsim.story.v1')).save.rack));
    const stacks = () => page.evaluate(async () => {
      const { game } = await import('/src/game/state.ts');
      return game.cones.list.filter((obj) => obj.rack !== undefined).length;
    });
    const baseline = await raw(), baseRack = await rackOf2();
    say('baseline rack sets', JSON.parse(baseRack).length, 'stacks at home', await stacks());
    const look10 = async () => {
      await press(page, /BUY TYRES/);
      await waitScreen(page);
      await page.waitForTimeout(2000);
      for (let n = 0; n < 10; n++) await arrow(page, 1, 1);
      say('  in the shop: stacks at home', await stacks(), '(the shop shows its list)');
    };
    await look10();
    await press(page, /BACK/, '#menu .tpn.bot button');
    await page.waitForTimeout(1500);
    say('exit BACK: save byte-identical', (await raw()) === baseline, '| stacks', await stacks());
    await press(page, /BUY TYRES/);
    await waitScreen(page);
    await page.waitForTimeout(1500);
    for (let n = 0; n < 10; n++) await arrow(page, 1, 1);
    await tab(page, /^USED/);
    await tab(page, /^MY RACK|^RACK/);
    await tab(page, /^SHOP/);
    say('  after tabs: save raw identical', (await raw()) === baseline);
    await page.evaluate(() => { document.querySelector('#menu').innerHTML = ''; });
    await page.waitForTimeout(1500);
    say('exit menu cleared (a launch or the main menu): save identical', (await raw()) === baseline,
      '| stacks', await stacks());
    await page.context().close();
    const buyer = await open(browser, server, store);
    await toGarage(buyer);
    await press(buyer, /BUY TYRES/);
    await waitScreen(buyer);
    await buyer.waitForTimeout(1500);
    await until(buyer, /^BUY/, 40);
    const before = JSON.parse(await buyer.evaluate(() => localStorage.getItem('carsim.story.v1'))).save;
    await press(buyer, /^BUY/, '#menu .tpn.bot button.go');
    await buyer.waitForTimeout(1000);
    const after = JSON.parse(await buyer.evaluate(() => localStorage.getItem('carsim.story.v1'))).save;
    say('buy: money', before.money, '->', after.money, '| rack', before.rack.length, '->',
      after.rack.length, '(the set replaced goes on the rack)');
    await press(buyer, /BACK/, '#menu .tpn.bot button');
    await buyer.waitForTimeout(1500);
    const real = await buyer.evaluate(async () => {
      const { game } = await import('/src/game/state.ts');
      return game.cones.list.filter((obj) => obj.rack !== undefined).length;
    });
    say('after the buy and BACK: stacks at home', real, 'rack in save', after.rack.length);
    await buyer.context().close();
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
  if (part === 'testflows') {
    const test = await open(browser, server, store, 2);
    await toTestTyres(test);
    await testFlows(test);
    await shot(test, 'test');
    say('problems', JSON.stringify(await layoutProblems(test)));
    await test.context().close();
  }
  if (part === 'flickerlight') {
    // the layer alone on a bare page of the game's origin: nothing else drawing, a true 60 Hz
    const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
    await page.goto(server.url + '/nothing-here.html');
    const frames = await page.evaluate(async () => {
      const flickerModule = await import('/src/menu/tyreflicker.ts');
      const host = document.body, log = [];
      const layer = flickerModule.addFlickerLayer(host, () => true);
      layer.canvas.style.cssText = 'position:fixed;left:0;top:0';
      const ctx = layer.canvas.getContext('2d');
      let isOn = true;
      const sample = (frameAt) => {
        setTimeout(() => {
          const data = ctx.getImageData(0, 0, layer.canvas.width, layer.canvas.height).data;
          let lit = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i]) lit++;
          log.push([frameAt, layer.canvas.hidden ? 0 : lit]);
        }, 0);
        if (isOn) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      await new Promise((resolve) => setTimeout(resolve, 200));
      layer.play(() => ({ ring: { x: 100, y: 100 }, radius: 30 }));
      await new Promise((resolve) => setTimeout(resolve, 700));
      isOn = false;
      return log;
    });
    const runs = [];
    for (const [at, lit] of frames) {
      if (!runs.length || runs[runs.length - 1].state !== (lit > 0)) runs.push({ state: lit > 0, from: at });
    }
    say('frame times (ms apart)', frames.slice(1, 8).map((f, i) => (f[0] - frames[i][0]).toFixed(1)).join(' '));
    say('light page runs:', runs.map((run, i) => (run.state ? 'LIT ' : 'dark ')
      + (runs[i + 1] ? (runs[i + 1].from - run.from).toFixed(1) : '...')).join(' | '));
    say('lit pixels in the last frame', frames[frames.length - 1][1]);
    await page.context().close();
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
