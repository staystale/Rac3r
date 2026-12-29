// _n33deals.mjs - the sponsor deals' screens (?deals): the list with an offer waiting, one offer
// with its warning and the sticker on the player's own car, two live deals (events left, km to the
// next payment) and the results with the sponsors' lines, at 390x844 and 844x390 (2x), each checked
// for cut, off-screen, overlapping words and small buttons.
// CHECK_PORT=8191 OUT=C:/path TAG=dl node tools/scratch/_n33deals.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

// a time limit of its own: the run ends itself after 10 minutes, whatever it is waiting for
const limit = setTimeout(() => { console.log('TIME LIMIT: ended after 10 minutes'); process.exit(2); },
  10 * 60 * 1000);
const OUT = process.env.OUT || 'n33out', TAG = process.env.TAG || 'dl';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'deals', 'stickers', 'storypaint', 'repladder']
  .filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const CAR = 'coarsa-c', REP = Number(process.env.REP || 430);
const { stockLevels } = await import('../../src/carlevels.ts');
const O = await import('../../src/story/dealoffers.ts');
const D = await import('../../src/story/dealdata.ts');
const V = await import('../../src/story/dealvalue.ts');
const { storyDay, seededRandom } = await import('../../src/story/storyday.ts');

// the state a player at this rep would have, built by the game's own offer code: offers of the
// kinds the owner should see (a tyre deal with a sticker, a car maker's with none, a clean-finish
// one) and two live deals, their sample figures from the same functions
const state = O.newDeals();
const day = storyDay(Date.now()).day, random = seededRandom(7);
state.day = day;
const make = (brand, entry) => O.buildOffer(random, D.rowOf(brand), entry, state, day);
const live = (offer, extra) => ({ ...offer, kind: D.rowOf(offer.brand).kind, left: offer.length,
  length: offer.length, signedDay: day - 4, spot: '', km: 0, bonusDue: 0, earned: 0, ...extra });
const street = make('dodgydave', 'D1'), wanlee = make('wanlee', 'K1:10');
wanlee.variant = 'low';
wanlee.value = Math.round(D.numberAtGrade(D.DEAL_TYPES.K1, wanlee.grade) / D.rowOf('wanlee').kmEvent * 100) / 100;
const bonus = (offer) => V.signingBonus(REP, offer.grade, offer.brand);
const payment = V.winBaseAt(REP) * wanlee.value / 100 * 10;
state.live = [live(street, { left: street.length - 3, earned: bonus(street) + Math.round(V.eventValue(street, REP).pounds) }),
  live(wanlee, { left: wanlee.length - 1, km: 14, earned: bonus(wanlee) + Math.round(payment) })];
state.offers = [make('spum', 'T1'), make('vaxhaul', 'M1'), make('autograss', 'P4')];
state.offers[1].expires = day + 1;
state.offers[2].expires = day;
console.log('OFFERS', state.offers.map((offer) => offer.brand + ' ' + offer.code + ' g' + offer.grade).join(', '));
const spum = state.offers[0];
const first = { v: 1, diff: 'game', money: 20000, rep: REP, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId: CAR, condition: 'good', levels: stockLevels(CAR),
    paint: { stickers: { doorL: 'dodgydave' } } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, stickers: ['dodgydave', 'wanlee'],
  market: { seed: 4242, bought: [], saved: [] }, deals: state };
const errors = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
let page;
async function freshPage() {
  if (page) await page.context().close();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, first);
  page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
}
async function tap(words, wait = 900) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
async function toMore(width, height) {
  await freshPage();
  await page.setViewportSize({ width, height });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap(/^MORE/);
}
const problems = () => page.evaluate(() => {
  const menu = document.querySelector('#menu'), out = [];
  const leaves = [...menu.querySelectorAll('*')].filter((el) => el.offsetParent !== null
    && [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()));
  const boxes = leaves.map((el) => { const range = document.createRange(); range.selectNodeContents(el);
    return { el, rects: [...range.getClientRects()].filter((rect) => rect.width > 1) }; });
  for (const { el, rects } of boxes) {
    const name = el.textContent.trim().slice(0, 24);
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) out.push('CUT ' + name);
    for (const rect of rects) if (rect.right > innerWidth + 1 || rect.left < -1) out.push('OFF ' + name);
  }
  for (let one = 0; one < boxes.length; one++) for (let two = one + 1; two < boxes.length; two++) {
    const left = boxes[one], right = boxes[two];
    if (left.el.contains(right.el) || right.el.contains(left.el)) continue;
    const hit = left.rects.some((ra) => right.rects.some((rb) => Math.min(ra.right, rb.right)
      - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2));
    if (hit) out.push('OVERLAP ' + left.el.textContent.trim().slice(0, 16) + ' / '
      + right.el.textContent.trim().slice(0, 16));
  }
  for (const button of menu.querySelectorAll('button')) if (button.offsetParent
    && button.getBoundingClientRect().height < 44 && !button.dataset.spot) out.push('SMALL ' + button.innerText.slice(0, 16));
  return out;
});
async function record(name, isScrolled) {
  const found = await problems();
  if (isScrolled) {
    await page.evaluate(() => { document.querySelector('#menu .pane').scrollTop = 99999; });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: OUT + '/' + name + '.png' });
  console.log(name, found.length ? 'PROBLEMS ' + [...new Set(found)].join(' | ') : 'ok');
}
const SIZES = [['390x844', 390, 844], ['844x390', 844, 390]];
try {
for (const [label, width, height] of SIZES) {
  await toMore(width, height);
  await record(TAG + '-0more-' + label);
  await tap(/SPONSORS/, 1200);
  await record(TAG + '-a-list-' + label);
  await record(TAG + '-a-list-end-' + label, true);
  await tap(/VAXHAUL/, 1200);
  await record(TAG + '-e-maker-offer-' + label);
  await tap(/BACK/, 1000);
  await tap(/AUTOGRASS/, 1200);
  await record(TAG + '-f-clean-offer-' + label);
  await tap(/BACK/, 1000);
  await tap(/WANLEE/, 1200);
  await record(TAG + '-c-live-km-' + label);
  await tap(/BACK/, 1000);
  await tap(/DODGY DAVE/, 1200);
  await record(TAG + '-c-live-events-' + label);
  await tap(/BACK/, 1000);
  await tap(new RegExp(spum.brand === 'spum' ? 'SPUM' : spum.brand.toUpperCase()), 1200);
  await record(TAG + '-b-offer-' + label);
  await page.locator('#menu button[data-spot="bonnet"]').evaluate((each) => each.click());
  await page.waitForTimeout(800);
  await record(TAG + '-b-offer-spot-' + label);
  await record(TAG + '-b-offer-spot-end-' + label, true);
  await tap(/SIGN/, 1200);
  await record(TAG + '-c-signed-' + label);
  // the results with the sponsors' lines (the real lines function, a demo settlement)
  await page.evaluate(async (rep) => {
    const { addCostLines } = await import('/src/menu/storyresults.ts');
    const { payoutOf } = await import('/src/story/payout.ts');
    const { eventValue, winBaseAt } = await import('/src/story/dealvalue.ts');
    const { storyStore } = await import('/src/story/store.ts');
    const { addElement } = await import('/src/menu/widgets.ts');
    const deals = storyStore().save.deals;
    const base = payoutOf(rep, 8).ladder[0];
    const lines = deals.live.filter((deal) => deal.code === 'D1').map((deal) => ({
      brand: 'DODGY DAVE', amount: Math.round(eventValue(deal, rep).pounds) }));
    const sum = lines.reduce((total, line) => total + line.amount, 0);
    const panel = document.querySelector('#menu .pane');
    panel.innerHTML = '';
    addElement(panel, 'h2', 'RESULTS · P1');
    addCostLines(panel, { end: 'finished', pay: base + sum, loanShare: 0, rep: 8, bonus: 0, timeS: 0,
      targetS: 0, repairs: 120, fines: [], mends: [120], fineTotal: 0, owed: 0,
      after: storyStore().save.money + base + sum - 120, sponsors: lines });
    const row = addElement(panel, 'div', '', 'row');
    const button = document.createElement('button');
    button.className = 'go'; button.textContent = 'ACCEPT ▶'; row.appendChild(button);
  }, REP);
  await page.waitForTimeout(800);
  await record(TAG + '-d-results-' + label);
}
console.log('PAGE ERRORS', errors.length);
} finally {
  clearTimeout(limit);
  await page?.context().close().catch(() => undefined);
  await browser.close().catch(() => undefined);
  server.stop();
}
process.exit(errors.length ? 1 : 0);
