// _warmerrun.mjs - ONE REAL RUN of the tyre warmer in the page at 440x746 (?tyrewarmer=1):
// A. a Story save buys it through the rack (BUY on the TYRE RACK), then starts a circuit event that
//    opens at 100 rep or more: every car's tyre temperatures at the green against their ranks;
// B. an event that opens at 900 or more (the grid is provided warmers), the same read;
// C. a hill climb and a rally stage with a warmer owned: your tyres at YOUR green.
// Then a pit stop's fresh set is read (world/pitlane.ts fitFreshTyreTemps).
// node tools/scratch/_warmerrun.mjs [A|B|C]   Raw numbers on the console.
import { startServer, launchBrowser } from '../lib/browser.mjs';

const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&storyevents=1&menu=1&loadscreen=0&noaudio=1&tyrewarmer=1&rivallooks=1&ranklooks=1&careerramp=1&allblend=1&eventmix=1&morecircuits=1&moreevents=1&earlyevents=1&mixrounds=1';
const levels = { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 };
const WHICH = (process.argv[2] || 'ABC').split('');
const SCENES = {
  A: { rep: 700, warmer: undefined, pick: 'mid', buy: true },
  B: { rep: 1000, warmer: undefined, pick: 'high', buy: false },
  C: { rep: 300, warmer: 90, pick: 'hill', buy: false },
  D: { rep: 300, warmer: 90, pick: 'rally', buy: false },
};
const storeOf = (scene) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: scene.rep, licences: ['driving', 'ards'], done: ['tc5', 'hw-first'], tried: true,
  started: true, ...(scene.warmer ? { warmer: scene.warmer } : {}),
  owned: [{ id: 'c0', carId: 'hatch-rwd', condition: 'good', levels,
    set: { tyre: 'semi-slick', wear: [0, 0, 0, 0] } }], rack: [] } });
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 840000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const press = async (page, text) => {
  const button = page.locator('#menu button:visible', { hasText: text }).first();
  await button.evaluate((el) => el.click(), null, { timeout: 60000 });
  await page.waitForTimeout(1800);
};

/** Picks the event of a scene and starts its first round through the game's own startRound. */
async function startEvent(page, pick) {
  return page.evaluate(async (kindOf) => {
    const { EVENTS } = await import('/src/story/events.ts');
    const { LEVELS } = await import('/src/world/levels/index.ts');
    const { startRound } = await import('/src/menu/eventcard.ts');
    const { storyStore } = await import('/src/story/store.ts');
    const has = (event) => !event.coming && event.venues.length && event.rivals > 0
      && LEVELS.some((level) => level.id === event.venues[0]);
    window.__list = EVENTS.filter((event) => event.rep >= 900).map((event) => event.id + ':' + event.kind
      + ':' + event.rep + ':' + event.venues[0] + ':' + has(event) + ':' + !!event.coming).join(' ');
    const by = {
      mid: EVENTS.filter((event) => has(event) && event.kind === 'circuit' && event.rep >= 100
        && event.rep < 900).sort((one, two) => two.rep - one.rep)[0],
      high: EVENTS.filter((event) => has(event) && event.rep >= 900)
        .sort((one, two) => one.rep - two.rep)[0],
      hill: EVENTS.find((event) => has(event) && event.kind === 'hill'),
      rally: EVENTS.find((event) => has(event) && event.kind === 'rally'),
    };
    const event = by[kindOf];
    if (!event) return { none: kindOf, list: window.__list };
    const save = storyStore().save;
    window.__snap = [];
    const state = await import('/src/game/state.ts');
    const grid = await import('/src/game/grid.ts');
    const read = () => {
      const { game, shared } = state;
      const cars = game.ai.map((entry) => ({ place: entry.car._dealIx,
        rank: grid.rivalTypeOf(entry.car._dealIx ?? 0, shared.aiCount, shared.dealSeed ?? 1),
        tyre: entry.car.spec.tyre ? entry.car.spec.tyre.id : 'stock',
        temps: entry.car.tyreT.map((temp) => Math.round(temp * 10) / 10) }));
      return { t: Math.round(game.start.t * 100) / 100, tGreen: game.start.tGreen,
        green: game.start.green, you: game.car.tyreT.map((temp) => Math.round(temp * 10) / 10),
        yourTyre: game.car.spec.tyre ? game.car.spec.tyre.id : 'stock', cars };
    };
    window.__watch = setInterval(() => {
      const { game } = state;
      if (!game.ai || !game.start || !game.start.on) return;
      if (!window.__snap.length) window.__snap.push({ at: 'placed', ...read() });
      if (game.start.t >= game.start.tGreen - 0.02 && window.__snap.length < 2) {
        window.__snap.push({ at: 'green', ...read() });
      }
    }, 20);
    const car = save.owned[0];
    const menu = { root: document.createElement('div'), api: { launch: window.__game.launch },
      profile: { livery: {}, levels: {}, tyres: {}, active: 'hatch-rwd' } };
    const started = startRound(menu, event, car);
    return { event: event.id, kind: event.kind, rep: event.rep, rivals: event.rivals,
      venue: event.venues[0], started };
  }, pick);
}

try {
  for (const name of WHICH.flatMap((each) => (each === 'C' ? ['C', 'D'] : [each]))) {
    const scene = SCENES[name];
    const context = await browser.newContext({ viewport: { width: 440, height: 746 },
      isMobile: true, hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16.75 * 3600));
    }, storeOf(scene));
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    if (scene.buy) {
      await press(page, /^GARAGE/);
      await press(page, /TYRE RACK/);
      const before = await page.evaluate(async () => (await import('/src/story/store.ts'))
        .storyStore().save.money);
      await press(page, /BUY £1,200/);
      const after = await page.evaluate(async () => {
        const save = (await import('/src/story/store.ts')).storyStore().save;
        return { money: save.money, warmer: save.warmer, payment: save.payments?.[0] };
      });
      console.log(name, 'BOUGHT through the rack: money', before, '->', after.money, 'heat',
        after.warmer, JSON.stringify(after.payment));
    }
    const info = await startEvent(page, scene.pick);
    console.log(name, 'EVENT', JSON.stringify(info));
    if (info.started) {
      await page.waitForFunction(() => window.__snap && window.__snap.length >= 2, null,
        { timeout: 300000, polling: 200 });
      const snaps = await page.evaluate(() => window.__snap);
      for (const snap of snaps) {
        console.log(name, snap.at, 't', snap.t, 'tGreen', snap.tGreen, 'YOU', snap.yourTyre,
          snap.you.join('/'));
        for (const car of snap.cars) {
          console.log('   rival', car.place, car.rank, car.tyre, car.temps.join('/'));
        }
      }
      const pit = await page.evaluate(async () => {
        const { fitFreshTyreTemps } = await import('/src/world/pitlane.ts');
        const { game } = await import('/src/game/state.ts');
        const before = game.car.tyreT.slice();
        fitFreshTyreTemps(game.car);
        return { before: before.map((temp) => Math.round(temp)), after: game.car.tyreT };
      });
      console.log(name, 'PIT fresh set (fitFreshTyreTemps on your car):', JSON.stringify(pit));
    }
    await context.close();
  }
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} catch (err) {
  console.log('SCRIPT ERROR', err);
} finally {
  await browser.close();
  process.exit(0);
}
