// _n33page.mjs - the deals in the real page: the ribbon on MORE and SPONSORS, SIGN, a run paid by
// the game's own acceptRun, a reload that keeps it, a deal that ends, the parts shop with a cut,
// and the car wearing the sticker; pictures at 440x746 and 844x390, problems read from the page.
// CHECK_PORT=8191 OUT=C:/path node tools/scratch/_n33page.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const limit = setTimeout(() => { console.log('TIME LIMIT'); process.exit(2); }, 12 * 60 * 1000);
const OUT = process.env.OUT || 'n33pg';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'deals', 'stickers', 'storypaint', 'repladder']
  .filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const REP = 430, CAR = 'coarsa-c';
const { stockLevels } = await import('../../src/carlevels.ts');
const O = await import('../../src/story/dealoffers.ts');
const D = await import('../../src/story/dealdata.ts');
const { storyDay, seededRandom } = await import('../../src/story/storyday.ts');

const state = O.newDeals(), day = storyDay(Date.now()).day, random = seededRandom(11);
state.day = day;
const make = (brand, entry) => O.buildOffer(random, D.rowOf(brand), entry, state, day);
const live = (offer, extra) => ({ ...offer, kind: D.rowOf(offer.brand).kind, left: offer.length, signedDay: day - 3, spot: '', car: '', km: 0, strikes: 0, bonusDue: 0, earned: 0, ...extra });
const street = make('dodgydave', 'D1');
state.live = [live(street, { earned: 40 })];
state.offers = [make('ron', 'S3'), make('vaxhaul', 'M1'), make('slippypistons', 'P1:drivetrain')];
const first = { v: 1, diff: 'game', money: 30000, rep: REP, licences: ['driving', 'ards'], owned: [{ id: 'c1', carId: CAR, condition: 'good', levels: stockLevels(CAR), paint: { stickers: {} } }], done: ['tc5', 'hw-first'], tried: true, started: true, stickers: ['dodgydave'], market: { seed: 4242, bought: [], saved: [] }, deals: state };
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const errors = [], notes = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
let page, context;
async function open(width, height, keep) {
  if (!keep) {
    if (context) await context.close();
    context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      if (localStorage.getItem('carsim.story.v1')) return;
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
    }, first);
    page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  }
  await page.setViewportSize({ width, height });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(6500);
}
async function tap(words, wait = 900) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 60000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
const ribbons = () => page.evaluate(() => [...document.querySelectorAll('#menu .nribbon')].map((el) => el.parentElement.innerText.split('\n')[0].slice(0, 14) + ':' + el.innerText));
const saved = () => page.evaluate(async () => { const { storyStore } = await import('/src/story/store.ts'); const save = storyStore().save; return { money: save.money, live: save.deals.live.map((d) => d.brand + ':' + d.left + ':' + d.earned + ':' + d.bonusDue), offers: save.deals.offers.length, seen: save.deals.seen.length, news: save.deals.news.length, payments: (save.payments ?? []).slice(0, 4).map((p) => p.what + ' ' + p.amount) }; });
async function shot(name) { await page.screenshot({ path: OUT + '/' + name + '.png' }); console.log('shot', name); }

try {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await open(width, height);
    notes.push(label + ' home ribbons ' + JSON.stringify(await ribbons()));
    await shot('pg-1-home-' + label);
    await tap(/^MORE/);
    notes.push(label + ' MORE ribbons ' + JSON.stringify(await ribbons()));
    await shot('pg-2-more-' + label);
    await tap(/SPONSORS/, 1200);
    await shot('pg-3-sponsors-' + label);
    // every offer opened once: the ribbon is gone for good
    for (const name of [/RON|HONEST/, /VAXHAUL/, /SLIPPY/]) { await tap(name, 900); if (name.source.includes('RON')) { await page.locator('#menu button[data-spot="bonnet"]').evaluate((el) => el.click()); await page.waitForTimeout(600); await shot('pg-4-offer-sticker-' + label); } if (name.source.includes('RON')) { await tap(/BACK/, 900); } else await tap(/BACK/, 900); }
    notes.push(label + ' ribbons after opening all ' + JSON.stringify(await ribbons()));
    // sign the works deal (no sticker) and the sticker deal
    await tap(/RON|HONEST/, 900);
    await page.locator('#menu button[data-spot="bonnet"]').evaluate((el) => el.click());
    await page.waitForTimeout(500);
    await tap(/SIGN/, 1200);
    await shot('pg-5-signed-' + label);
    await tap(/BACK/, 900);
    await tap(/VAXHAUL/, 900);
    await tap(/SIGN/, 1000);
    await tap(/BACK/, 900);
    await tap(/SLIPPY/, 900);
    await page.locator('#menu button[data-spot="boot"]').evaluate((el) => el.click());
    await page.waitForTimeout(500);
    await tap(/SIGN/, 1000);
    const before = await saved();
    notes.push(label + ' signed ' + JSON.stringify(before));
    // a real run's settlement and ACCEPT (the game's own acceptRun), then results and reload
    const result = await page.evaluate(async (rep) => {
      const R = await import('/src/story/runcosts.ts');
      const { storyStore, autoSave } = await import('/src/story/store.ts');
      const { addCostLines } = await import('/src/menu/storyresults.ts');
      const { addElement } = await import('/src/menu/widgets.ts');
      const save = storyStore().save, car = save.owned[0];
      const version = { isFirst: false, key: 7, expires: 0, name: 'NIGHT RUN', mood: '', finishCode: 'km6', km: 6, road: 'motorway', scenery: 'countryside', traffic: 0.4, litter: 0.5, isNight: true, hour: 22, style: '', pay: 400, rep: 4 };
      const ledger = R.newLedger();
      const settled = R.settlementOf(save, version, ledger, 'finish', car);
      const panel = document.querySelector('#menu .pane');
      panel.innerHTML = '';
      addElement(panel, 'h2', 'RESULTS');
      addCostLines(panel, settled);
      const moneyBefore = save.money;
      R.acceptRun(save, version, ledger, car, 'finish');
      autoSave();
      return { predictedAfter: settled.after, moneyBefore, moneyAfter: save.money, sponsors: settled.sponsors };
    }, REP);
    notes.push(label + ' run ' + JSON.stringify(result));
    await page.waitForTimeout(600);
    await shot('pg-6-results-' + label);
    // reload: the same money, deals and payments
    await open(width, height, true);
    const after = await saved();
    notes.push(label + ' after reload ' + JSON.stringify(after));
    notes.push(label + ' reload keeps money ' + (after.money === result.moneyAfter) + ', ribbons ' + JSON.stringify(await ribbons()));
    // a deal ends: three events not in the make
    await page.evaluate(async () => {
      const { storyStore, autoSave } = await import('/src/story/store.ts');
      const P = await import('/src/story/dealpay.ts');
      const { storyDay } = await import('/src/story/storyday.ts');
      const save = storyStore().save;
      for (let each = 0; each < 3; each += 1) P.applyRun(save, { kind: 'event', isFinished: true, isBusted: true === false, place: 4, field: 8, km: 5, damage: 0.4, engineHurt: 0, tyreBrand: '', make: 'nobody', isNight: false, rep: save.rep, repairs: 0, hurt: [0, 0, 0, 0] }, storyDay());
      autoSave();
    });
    await tap(/^MORE/);
    notes.push(label + ' ribbons with news ' + JSON.stringify(await ribbons()));
    await tap(/SPONSORS/, 1200);
    await shot('pg-7-ended-' + label);
    notes.push(label + ' after seeing the news ' + JSON.stringify(await saved()));
    // the parts shop with the sponsor's cut, and the car with its stickers on the lift
    try {
      await tap(/BACK/, 900);
      await tap(/BACK/, 900);
      await tap(/^GARAGE/, 2500);
      await shot('pg-8-garage-' + label);
      let opened = -1;
      for (let index = 0; index < 5 && opened < 0; index += 1) {
        await page.evaluate((pick) => { const buttons = [...document.querySelectorAll('#menu button')].filter((el) => el.offsetParent && /UPGRADE/.test(el.innerText)); buttons[pick]?.click(); }, index);
        await page.waitForTimeout(1200);
        if (/DRIVETRAIN/i.test((await page.evaluate(() => document.querySelector('#menu').innerText)).slice(0, 40))) opened = index;
        else await tap(/GARAGE/, 1500);
      }
      notes.push(label + ' drivetrain upgrade button ' + opened);
      await page.waitForTimeout(1500);
      await shot('pg-9-parts-' + label);
      notes.push(label + ' parts shop says: ' + (await page.evaluate(() => document.querySelector('#menu').innerText)).replace(/\s+/g, ' ').slice(0, 300));
    } catch (err) { notes.push(label + ' garage walk failed: ' + String(err).slice(0, 120)); }
  }
} finally {
  console.log(notes.join('\n'));
  console.log('PAGE ERRORS', errors.length);
  clearTimeout(limit);
  await context?.close().catch(() => undefined);
  await browser.close().catch(() => undefined);
  server.stop();
}
process.exit(errors.length ? 1 : 0);
