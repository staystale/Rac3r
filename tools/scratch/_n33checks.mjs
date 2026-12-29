// _n33checks.mjs - the deals in the real page: the sponsored event's card with its pay line (both
// sizes), then one real race to RESULTS with a live sticker deal, the app closed on RESULTS (no
// pay, nothing counted), RETRY, ACCEPT once, a reload that keeps it. The game's own AI drives.
// CHECK_PORT=8191 OUT=C:/path node tools/scratch/_n33checks.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n33checks';
mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIME LIMIT'); process.exit(2); }, 13 * 60 * 1000);
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'deals', 'stickers', 'storypaint', 'repladder', 'storyevents',
'storycosts', 'storymoney', 'careerramp', 'earlyevents'].filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const E = await import('../../src/story/events.ts');
const O = await import('../../src/story/dealoffers.ts');
const D = await import('../../src/story/dealdata.ts');
const { storyDay } = await import('../../src/story/storyday.ts');
const event = E.EVENTS.find((each) => each.id === (process.env.EVENT || 'club-cross-cup'));
const GROUP = process.env.GROUP || 'RALLYCROSS';
const carId = E.poolOf(event)[0];
const state = O.newDeals(), day = storyDay(Date.now()).day;
state.day = day;
state.live = [{ id: 'o1', brand: 'spum', kind: 'tyre', code: 'S3', param: '', grade: 2, variant: '', value: 2, second: 0, left: 8, length: 8, signedDay: day - 1, spot: 'bonnet', car: 'c1', km: 0, strikes: 0, bonusDue: 0, earned: 0, taken: 0 }];
state.counter = 1;
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const first = { v: 1, diff: 'game', money: 3000, rep: Math.max(40, event.rep + 5), licences: ['driving', 'ards'], pick: 'c1', stickers: ['spum'], owned: [{ id: 'c1', carId, condition: 'good', levels: LV, paint: { stickers: { bonnet: 'spum' } } }], done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] }, deals: state };
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0&guide=0&noaudio=1';
const errors = [], notes = [];
const say = (words) => { notes.push(words); console.log(words); };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let context, page;
async function open(width, height, keep) {
  if (!keep) {
    if (context) await context.close();
    context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
    await context.addInitScript((arg) => {
      if (localStorage.getItem('carsim.story.v1')) return;
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
    }, first);
    page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  }
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 200000 });
  await page.waitForTimeout(2500);
}
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 1200));
const saved = () => page.evaluate(() => { const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save; return { money: save.money, rep: save.rep, done: (save.deals?.done ?? []).map((d) => d.brand + ':' + d.count), live: (save.deals?.live ?? []).map((d) => d.brand + ':' + d.left + ':' + d.earned), loyalty: save.deals?.loyalty, pay: (save.payments ?? []).slice(0, 4).map((p) => p.what + ' ' + p.amount) }; });
async function tap(words, wait = 1000) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 60000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
const shot = (name) => page.screenshot({ path: OUT + '/' + name + '.png' });
async function openCard() {
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(5000);
  await tap(/^EVENTS/);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 1500);
}
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99)); let still = 0; let sim = 0;
  game.input.update = (dt) => {
    const rivals = (game.ai ?? []).map((rival) => rival.car);
    sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0;
    if (still > 5) { still = 0; game.reset(); }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false, shiftDown: false };
  };
});
async function raceToResults(label) {
  await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await drive();
  const t0 = Date.now();
  while (Date.now() - t0 < 200000) {
    await page.waitForTimeout(4000);
    if (/ACCEPT/.test(await text())) break;
  }
  await page.waitForTimeout(800);
  await shot(label);
  say(label + ' RESULTS: ' + (await text()));
}
try {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await open(width, height);
    await openCard();
    const card = await text();
    say(label + ' card ' + (/STICKER PAYS X3 WIN · X2 PODIUM/.test(card) ? 'HAS the pay line' : 'no pay line (the event has no sponsor, or no deal)') + ': ' + card.slice(0, 160));
    await shot('card-' + label);
    if (label === '844x390' || process.env.CARDS_ONLY) continue;
    if (process.env.BOARDS) {
      await tap(/START ROUND 1/, 500);
      await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
      await page.waitForTimeout(4000);
      const info = await page.evaluate(async () => {
        const m = await import('/src/sponsorboards.ts'), level = window.__game.level;
        const boards = (level.props || []).filter((p) => p.kind === 'board' && (p.signW ?? 0) >= 10);
        const swapped = boards.filter((p) => m.eventBoardBrand(p, level.id));
        window.__n33swapped = swapped;
        return { level: level.id, boards: boards.length, swapped: swapped.length, first: swapped.slice(0, 4).map((p) => [Math.round(p.x), Math.round(p.y), p.sponsor ?? p.label ?? '']) };
      });
      say('boards on the track ' + JSON.stringify(info));
      for (let index = 0; index < Math.min(4, info.swapped); index += 1) {
        await page.evaluate((pick) => {
          const board = window.__n33swapped[pick], car = window.__game.car;
          car.x = board.x; car.y = board.y + 9; car.vx = 0; car.vy = 0;
        }, index);
        await page.waitForTimeout(2500);
        await shot('board-near-' + index);
      }
      await drive();
      for (let frame = 0; frame < 3; frame += 1) {
        await page.waitForTimeout(5000);
        await shot('boards-' + String(frame).padStart(2, '0'));
      }
      say('boards pictures taken, sponsor of the event on the page: ' + await page.evaluate(async () => { const m = await import('/src/sponsorboards.ts'); return String(m.eventBoardBrand({ x: 1, y: 1 }, 'a')) + '/' + [...Array(40).keys()].filter((i) => m.eventBoardBrand({ x: i * 7, y: i * 3 }, 'knobhill')).length + ' of 40'; }));
      break;
    }
    if (process.env.FAST) {
      // (a real race runs at a quarter of its speed on the proof machine, so the results are
      // made the way the game makes them: the settlement of a finished run, then ACCEPT)
      say('before ' + JSON.stringify(await saved()));
      const shown = await page.evaluate(async () => {
        const R = await import('/src/story/runcosts.ts');
        const S = await import('/src/story/storyrun.ts');
        const { storyStore } = await import('/src/story/store.ts');
        const { addCostLines } = await import('/src/menu/storyresults.ts');
        const { addElement } = await import('/src/menu/widgets.ts');
        const save = storyStore().save, car = save.owned[0];
        const version = { isFirst: false, key: 7, expires: 0, name: 'NIGHT RUN', mood: '', finishCode: 'km6', km: 6, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5, isNight: true, hour: 22, style: '', pay: 400, rep: 4 };
        S.beginStoryRun({ carUid: car.id, version });
        const run = S.storyRunNow();
        const settled = R.settlementOf(save, version, run.ledger, 'finish', car);
        const panel = document.querySelector('#menu .pane');
        panel.innerHTML = '';
        addElement(panel, 'h2', 'RESULTS');
        addCostLines(panel, settled);
        window.__n33 = { version, carId: car.id };
        return { moneyNow: save.money, predictedAfter: settled.after, sponsors: settled.sponsors };
      });
      say('RESULTS shown (not accepted) ' + JSON.stringify(shown));
      await shot('results-' + label);
      // the app closed on RESULTS: a reload, the same money and counts
      await open(width, height, true);
      say('after closing on RESULTS ' + JSON.stringify(await saved()));
      // RETRY clears what the run had, ACCEPT pays once, a second ACCEPT of the same run pays nothing
      const paid = await page.evaluate(async () => {
        const S = await import('/src/story/storyrun.ts');
        const { storyStore, autoSave } = await import('/src/story/store.ts');
        const save = storyStore().save, car = save.owned[0], { version } = window.__n33 ?? {
          version: { isFirst: false, key: 7, expires: 0, name: 'NIGHT RUN', mood: '', finishCode: 'km6', km: 6, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5, isNight: true, hour: 22, style: '', pay: 400, rep: 4 } };
        S.beginStoryRun({ carUid: car.id, version });
        S.noteStoryRestart();
        const before = save.money;
        S.storyRunNow().ended = 'finish';
        const first = S.acceptStoryRun(), second = S.acceptStoryRun();
        autoSave();
        return { paidOnce: save.money - before, firstAccepted: !!first, secondAcceptedNothing: second === null };
      });
      say('ACCEPT after RETRY ' + JSON.stringify(paid) + ' ' + JSON.stringify(await saved()));
      await open(width, height, true);
      say('after reload ' + JSON.stringify(await saved()));
      continue;
    }
    say('before ' + JSON.stringify(await saved()));
    await tap(/START ROUND 1/, 500);
    await raceToResults('race1-results-' + label);
    say('race1 saved (not accepted) ' + JSON.stringify(await saved()));
    // the app closed on RESULTS: a reload, the same money and counts
    await open(width, height, true);
    say('after closing on RESULTS ' + JSON.stringify(await saved()));
    await openCard();
    await tap(/START ROUND 1/, 500);
    await raceToResults('race2-results-' + label);
    await tap(/RETRY/, 500);
    say('after RETRY ' + JSON.stringify(await saved()));
    await raceToResults('race3-results-' + label);
    await tap(/ACCEPT/, 3000);
    const accepted = await saved();
    say('after ACCEPT ' + JSON.stringify(accepted));
    await open(width, height, true);
    say('after reload ' + JSON.stringify(await saved()));
  }
} finally {
  console.log('PAGE ERRORS', errors.length);
  await context?.close().catch(() => undefined);
  await browser.close().catch(() => undefined);
  server.stop();
}
process.exit(errors.length ? 1 : 0);
