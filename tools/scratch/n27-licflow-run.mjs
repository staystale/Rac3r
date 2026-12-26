// n27-licflow-run.mjs - PC browser proof of ?licflow=1 (the licences' flow). MODE picks one job:
//   menus  the EVENTS row and LICENCES with 0, 1 and 3 licences held, each submenu, the synthetic
//          earned sheets, the licence card with and without the ADVANCED stamp (3 viewports)
//   flow   RESET and RESTART in a lesson (adv1) and a driving mission (tc1): loads counted, the
//          level kept, the car on the start, the prompt up again (OLD=1: the same without licflow)
//   loops  the live looping audio sources while a lesson runs and after its end sheet is up
//          (SKIP_FIX=1: the end sheet's silencing is switched off, as the code was before)
//   pass   a lesson passed (1 OF 4), the last lesson passed (licence earned), ACCEPT and RETRY
// RAC3R_QUERY carries the link's switches (commas for &). CHECK_PORT=n node tools/scratch/n27-licflow-run.mjs
// Pictures: tools/scratch/n27lic/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n27lic/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const MODE = process.env.MODE || 'menus', OLD = !!process.env.OLD;
const SIZES = { up: { width: 390, height: 660 }, tall: { width: 390, height: 844 },
  wide: { width: 844, height: 390 } };
const BASE = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'advlicence ardstest licacc instructor storypaint hwbonus homeclock tcmissions2 tcexaminer')
  .split(' ').map((name) => '&' + name + '=1').join('') + '&menu=1&rules=1';
const LINK = BASE + extraQuery() + (OLD ? '' : (extraQuery().includes('licflow') ? '' : '&licflow=1'));
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 900000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const car = { id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
  suspension: 3, drivetrain: 3, quality: 8 } };
const mk = (licences, done, rep = 40) => ({ v: 1, diff: 'game', money: 5000, rep, licences,
  owned: [car], done, tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } });
const SAVES = {
  none: mk([], ['hw-first'], 0),
  one: mk(['driving'], ['tc5', 'hw-first']),
  all: mk(['driving', 'advanced', 'ards'], ['tc5', 'hw-first', 'adv1', 'adv2', 'adv3', 'adv4',
    'ards1', 'ards2', 'ards3', 'ards-fee'], 350),
  lessons: mk(['driving'], ['tc5', 'hw-first']),
  three: mk(['driving'], ['tc5', 'hw-first', 'adv1', 'adv3', 'adv4']),
};

/** One page on a save, past the main menu into the Story home. */
async function open(saveName, size = 'up') {
  const context = await browser.newContext({ viewport: SIZES[size], isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, SAVES[saveName]);
  await context.addInitScript(() => {
    // every looping source alive: started, not ended (the audio proof)
    const live = new Set();
    window.__loops = live;
    for (const Kind of [AudioBufferSourceNode, OscillatorNode, ConstantSourceNode]) {
      const origStart = Kind.prototype.start, origStop = Kind.prototype.stop;
      Kind.prototype.start = function (...args) {
        const site = (new Error().stack || '').split('\n').slice(2, 5).map((line) => line.trim()
          .replace(/^at /, '').replace(/https?:\/\/[^/]+\/src\//, '')).join(' < ');
        this.__site = site;
        live.add(this);
        this.addEventListener('ended', () => live.delete(this));
        return origStart.apply(this, args);
      };
      Kind.prototype.stop = function (...args) {
        this.__stopped = true;
        return origStop.apply(this, args);
      };
    }
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  return { page, context };
}
const textOf = (page) => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 1500));
async function tap(page, words, wait = 1500) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 300000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await textOf(page));
    await page.screenshot({ path: OUT + 'stuck.png', timeout: 200000 });
    throw err;
  }
  await page.waitForTimeout(wait);
}
/** A picture at each size, and whether every button is on screen with no scrolling. */
async function shot(page, name, sizes = ['up', 'tall', 'wide']) {
  for (const tag of sizes) {
    await page.setViewportSize(SIZES[tag]);
    await page.waitForTimeout(900);
    const report = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('#menu button')].filter((el) => el.offsetParent);
      const off = buttons.filter((el) => {
        const box = el.getBoundingClientRect();
        return box.bottom > innerHeight + 1 || box.top < -1 || box.right > innerWidth + 1;
      }).map((el) => el.innerText.replace(/\s+/g, ' ').slice(0, 20));
      const root = document.querySelector('#menu');
      const scrolls = [...root.querySelectorAll('*')].filter((el) => el.scrollHeight
        > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY))
        .map((el) => el.className || el.tagName);
      return { buttons: buttons.length, off, scrolls, docScroll: document.documentElement
        .scrollHeight > innerHeight + 2 };
    });
    console.log('SHOT', name, tag, JSON.stringify(report));
    await page.screenshot({ path: OUT + name + '-' + tag + '.png', timeout: 200000 });
  }
  await page.setViewportSize(SIZES.up);
  await page.waitForTimeout(400);
}
async function intoStory(page) {
  await tap(page, /^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3500);
}
const inSession = async (page) => {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 400000 }).catch(() => {});
  await page.waitForTimeout(3000);
};

async function menus() {
  for (const name of ['none', 'one', 'all']) {
    const { page, context } = await open(name);
    await intoStory(page);
    await tap(page, /^EVENTS/);
    console.log(name, 'EVENTS:', (await textOf(page)).slice(0, 200));
    await shot(page, 'events-' + name);
    await tap(page, /^LICENCES/);
    console.log(name, 'LICENCES:', await textOf(page));
    await shot(page, 'licences-' + name);
    if (name === 'all') {
      for (const [label, tag] of [[/^DRIVING LICENCE/, 'driving'], [/^ADVANCED DRIVING/, 'advanced'],
        [/^ARDS RACE/, 'ards']]) {
        await tap(page, label);
        console.log('SUB', tag, await textOf(page));
        await shot(page, 'sub-' + tag);
        await tap(page, /BACK/);
        console.log('BACK from', tag, 'lands on:', (await textOf(page)).slice(0, 60));
      }
    }
    await context.close();
  }
  await sheetsAndCards();
}

/** The earned sheets (made by hand: the screen only), and the licence card with and without the stamp. */
async function sheetsAndCards() {
  for (const [saveName, tag] of [['one', 'nostamp'], ['all', 'stamp']]) {
    const { page, context } = await open(saveName);
    await tap(page, /SETTINGS/);
    await tap(page, /ACCOLADES/);
    await page.waitForTimeout(1500);
    await shot(page, 'card-' + tag, ['up']);
    await context.close();
  }
  const { page, context } = await open('all');
  await intoStory(page);
  const kinds = [['driving', { licence: true, id: 'tc5', title: 'THE TEST' }],
    ['ards', { ardsLicence: true, id: 'ards3', title: 'THRUSTON' }],
    ['advanced', { advancedLicence: true, id: 'adv4', title: 'A NIGHT AND WET DRIVE' }],
    ['pass', { id: 'adv2', title: 'HANDBRAKE TURNS' }],
    ['fail', { pass: false, why: 'lesson', id: 'adv3', title: 'DRIFT CONTROL',
      headline: 'NOT YET: THE SLIDE WAS NOT HELD LONG ENOUGH', reason: 'THE SLIDE WAS NOT HELD LONG ENOUGH',
      tip: 'HOLD IT LONGER. LOOK WHERE YOU WANT TO GO.' }]];
  // (each size builds the sheet itself: a sheet is laid out for the screen it is made on)
  for (const size of ['up', 'tall', 'wide']) {
    await page.setViewportSize(SIZES[size]);
    await page.waitForTimeout(800);
    for (const [tag, extra] of kinds) {
      await page.setViewportSize(SIZES[size]);
      await page.waitForTimeout(500);
      await page.evaluate(async ([fields]) => {
        const sheet = { pass: true, why: 'done', headline: 'PASSED', lines: [], timeS: 1, next: null,
          ...fields };
        window.__game.menu.mission(sheet, { retry() {}, next() {}, missions() {}, menu() {},
          launch() {}, levelId: 'testcentre' });
      }, [extra]);
      await page.waitForTimeout(500);
      await shot(page, 'synthetic-' + tag + '-' + size, [size]);
    }
  }
  await context.close();
  for (const size of ['up', 'tall', 'wide']) {
    const hub = await open('all', size);
    await intoStory(hub.page);
    await tap(hub.page, /^EVENTS/);
    await shot(hub.page, 'built-events-' + size, [size]);
    await tap(hub.page, /^LICENCES/);
    await shot(hub.page, 'built-licences-' + size, [size]);
    await tap(hub.page, /^DRIVING LICENCE/);
    await shot(hub.page, 'built-sub-driving-' + size, [size]);
    await hub.context.close();
  }
}

/** The mission's start, the lent car's launch and what the run's counters are. */
const probe = (page) => page.evaluate(async () => {
  const engine = await import('/src/missions/engine.ts');
  const state = await import('/src/game/state.ts');
  const car = window.__game.car;
  const mission = engine.chosenMission();
  return { id: mission?.id, start: mission?.start, x: +car.x.toFixed(1), y: +car.y.toFixed(1),
    speed: +Math.hypot(car.vx, car.vy).toFixed(1), t: +engine.missionSeconds().toFixed(2),
    running: engine.missionRunning(), guide: state.shared.guide.active,
    line: engine.examinerLine(), menuText: (document.querySelector('#menu')?.innerText || '')
      .replace(/\s+/g, ' ').slice(0, 80), level: window.__game.level.id,
    levelIsSame: window.__game.level === window.__lv0, loads: window.__loadCount };
});
const holdThrottle = (page, amount) => page.evaluate((value) => {
  window.__game.input.update = () => ({ steer: 0, throttle: value, brake: 0, handbrake: 0,
    reverse: 0, shiftUp: false, shiftDown: false });
}, amount);

/** Puts any first-time card away, as a player does, until none comes up. */
async function clearCards(page) {
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(1200);
    const open = await page.evaluate(() => {
      const was = window.__game.guide.active;
      if (was) window.__game.guide.close();
      return was;
    });
    if (!open && i > 1) return;
  }
}

async function flow() {
  for (const lesson of ['adv1', 'tc1']) {
    const { page, context } = await open('lessons');
    await intoStory(page);
    await tap(page, /^EVENTS/);
    await tap(page, /^LICENCES/);
    if (lesson === 'adv1') {
      await tap(page, OLD ? /ADVANCED LICENCE/ : /^ADVANCED DRIVING/);
      await tap(page, /SKID CONTROL/, 500);
    } else {
      if (!OLD) await tap(page, /^DRIVING LICENCE/);
      await tap(page, /PULL AWAY/, 500);
    }
    await inSession(page);
    await clearCards(page);
    await page.evaluate(() => {
      window.__lv0 = window.__game.level;
      window.__loadCount = 0;
      let was = false;
      import('/src/game/loading.ts').then((mod) => setInterval(() => {
        const now = mod.loadingNow();
        if (now && !was) window.__loadCount++;
        was = now;
      }, 15));
    });
    console.log(lesson, 'AT START', JSON.stringify(await probe(page)));
    for (const [label, key] of [['RESET', 'r'], ['RESTART', 'Shift+R']]) {
      // (drive off gently for two seconds, then let go of the pedal: the car stands where it is)
      await holdThrottle(page, 0.3);
      await page.waitForTimeout(2500);
      await holdThrottle(page, 0);
      await page.waitForTimeout(500);
      const before = await probe(page);
      console.log(lesson, label, 'BEFORE', JSON.stringify(before));
      await page.keyboard.press(key);
      await page.waitForTimeout(1500);
      const after = await probe(page);
      console.log(lesson, label, 'AFTER 1.5s', JSON.stringify(after), 'LOADS +' + (after.loads - before.loads));
      await page.screenshot({ path: OUT + 'flow-' + (OLD ? 'old-' : '') + lesson + '-'
        + label.toLowerCase() + '.png', timeout: 200000 });
      if (!after.running || after.menuText) {
        console.log(lesson, label, 'ENDED THE ATTEMPT: ', after.menuText);
        break;
      }
      await clearCards(page);
    }
    await context.close();
  }
}

const loopsNow = (page) => page.evaluate(async () => {
  const state = await import('/src/game/state.ts');
  const list = [...window.__loops].filter((node) => (node.loop || node instanceof OscillatorNode
    || node instanceof ConstantSourceNode) && !node.__stopped).map((node) => (node.constructor.name === 'OscillatorNode' ? 'OSC ' : 'LOOP ')
    + node.__site);
  const gains = state.shared.audio.groupGains;
  return { raceBus: gains.raceBus, count: list.length, list };
});

async function loops() {
  const { page, context } = await open('lessons');
  await intoStory(page);
  await tap(page, /^EVENTS/);
  await tap(page, /^LICENCES/);
  await tap(page, /^ADVANCED DRIVING/);
  await tap(page, /NIGHT AND WET/, 500);
  await inSession(page);
  if (process.env.SKIP_FIX) {
    await page.evaluate(async () => {
      (await import('/src/game/state.ts')).shared.audio.setPaused = () => undefined;
    });
  }
  const drivers = '/tools/scratch/advdrivers.mjs';
  await page.evaluate(async (path) => {
    const mod = await import(path), engine = await import('/src/missions/engine.ts');
    const pick = mod.streetDriver(10, false), memo = {};
    window.__game.input.update = () => {
      const out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
        ...pick(window.__game.car, engine.missionSeconds(), memo) };
      return { ...out, shiftUp: false, shiftDown: false };
    };
  }, drivers);
  await page.waitForTimeout(4000);
  console.log('LOOPS RUNNING', JSON.stringify(await loopsNow(page), null, 1));
  const t0 = Date.now();
  while (Date.now() - t0 < 300000) {
    await page.waitForTimeout(500);
    if (/NOT PASSED|PASSED/.test(await textOf(page))) break;
  }
  await page.waitForTimeout(2500);
  console.log('SHEET', await textOf(page));
  console.log('LOOPS AT SHEET', JSON.stringify(await loopsNow(page), null, 1));
  await shot(page, 'sheet-fail' + (process.env.SKIP_FIX ? '-nofix' : ''));
  await context.close();
}

async function pass() {
  for (const [saveName, tag] of [['lessons', 'one'], ['three', 'earned']]) {
    const { page, context } = await open(saveName);
    await intoStory(page);
    await tap(page, /^EVENTS/);
    await tap(page, /^LICENCES/);
    await tap(page, /^ADVANCED DRIVING/);
    await tap(page, /HANDBRAKE TURNS/, 500);
    await inSession(page);
    await page.evaluate(async () => {
      const drivers = await import('/tools/scratch/advdrivers.mjs'), engine = await import('/src/missions/engine.ts');
      const pick = drivers.hbDriver(0.5), memo = {};
      window.__game.input.update = () => {
        const car = window.__game.car, time = engine.missionSeconds();
        let out;
        if (!memo.go && car.x < 105) {
          const want = Math.max(-0.3, Math.min(0.3, 0.08 * (112 - car.y)));
          out = { throttle: Math.max(0, Math.min(1, 0.4 + 0.6 * (14 - Math.hypot(car.vx, car.vy)))),
            steer: Math.max(-1, Math.min(1, (want - car.heading) * 2)) };
        } else {
          memo.go = true;
          out = pick(car, time, memo);
        }
        return { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, ...out, shiftUp: false,
          shiftDown: false };
      };
    });
    const t0 = Date.now();
    while (Date.now() - t0 < 300000) {
      await page.waitForTimeout(500);
      if (/PASSED/.test(await textOf(page))) break;
    }
    await page.waitForTimeout(1200);
    console.log(tag, 'SHEET', await textOf(page));
    await shot(page, 'sheet-pass-' + tag);
    await tap(page, /ACCEPT/, 4000);
    console.log(tag, 'AFTER ACCEPT', (await textOf(page)).slice(0, 200));
    await shot(page, 'after-accept-' + tag, ['up']);
    await context.close();
  }
}

await { menus, flow, loops, pass }[MODE]();
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
