// _gm2money.mjs - ?storymoney proof: the Story garage buys two parts, they survive a reload, the
// money and the BARCLUNKS list match, a sell-back, a part too dear greyed; pictures and the text
// overlap check at both phone sizes. node tools/scratch/_gm2money.mjs  (pictures: gm2-shots/)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { upgradePrice } from '../../src/upgradeprice.ts';

const OUT = new URL('./gm2-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const query = '&story=1&storyhub=1&storybank=1&storymoney=1&menu=1&loadscreen=0&night=0';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };

const storeWith = (money) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }], done: ['tc1'],
  tried: true, started: true } });
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
const pressButton = (page, text) => page.locator('#menu button', { hasText: text }).first().click();
const overlapFound = (page) => page.evaluate(() => {
  const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu b, #menu button, '
    + '#menu .hrow span')].map((el) => ({ el, r: el.getBoundingClientRect(),
    t: (el.textContent || '').trim().slice(0, 24) })).filter((e) => e.r.width > 0 && e.t);
  const out = [];
  for (const e of rects) if (e.r.left < -1 || e.r.right > innerWidth + 1) out.push('off: ' + e.t);
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const wide = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const high = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (wide > 2 && high > 2) out.push(`${a.t} / ${b.t}`);
  }
  return out;
});

/** A fresh context at a size; the store is seeded once (a reload keeps what the game wrote). */
async function open(width, height, money) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((arg) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    }
  }, storeWith(money));
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  return { page, context };
}

/** Loads the game and goes STORY -> home -> GARAGE -> UPGRADES (the engine screen). */
async function toUpgrades(page) {
  await page.goto(`${server.url}/?touch=1${query}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  await pressButton(page, /^STORY$/);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await pressButton(page, /GARAGE/);
  await page.waitForTimeout(1200);
}

const step = (from, to) => upgradePrice('hatch-fwd', 'engine', from, to);
for (const [width, height] of [[390, 844], [844, 390]]) {
  const tag = `${width}x${height}`;
  const { page, context } = await open(width, height, 8000);
  await toUpgrades(page);
  await page.screenshot({ path: `${OUT}garage-${tag}.png` });
  await pressButton(page, /^UPGRADES$/);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}upgrade-buy-${tag}.png` });
  const geometry = await page.evaluate(() => {
    const button = document.querySelector('#menu button.go').getBoundingClientRect();
    const pane = document.querySelector('#menu .pane');
    return { bottom: Math.round(button.bottom), top: Math.round(button.top), height: innerHeight,
      scrollable: pane.scrollHeight - pane.clientHeight };
  });
  check(`${tag} BUY button fully visible on first open (bottom ${geometry.bottom} of ${
    geometry.height}, pane overflow ${geometry.scrollable}px)`,
  geometry.bottom <= geometry.height && geometry.top >= 0 && geometry.scrollable === 0);
  const overlaps = await overlapFound(page);
  check(`text overlap ${tag} upgrade screen`, overlaps.length === 0, ' ' + overlaps.join(' | '));
  const before = (await saved(page)).money;
  await pressButton(page, /BUY LEVEL 6/);
  await page.waitForTimeout(1200);
  const one = await saved(page);
  const price1 = before - one.money;
  check(`${tag} buy 1: engine 6 kept, money -${price1} (table ${step(5, 6)})`,
    one.owned[0].levels.engine === 6 && price1 === step(5, 6) && one.payments[0].amount === -price1, ' ' + one.payments[0].what);
  await pressButton(page, /^UPGRADES$/);
  await page.waitForTimeout(1200);
  await pressButton(page, /BUY LEVEL 7/);
  await page.waitForTimeout(1200);
  const two = await saved(page);
  const price2 = one.money - two.money;
  check(`${tag} buy 2: engine 7 kept, money -${price2} (table ${step(6, 7)})`,
    two.owned[0].levels.engine === 7 && price2 === step(6, 7) && two.payments[1].amount === -price1, ' ' + two.payments[0].what);
  // reopening the screen and going back charges nothing
  await pressButton(page, /^UPGRADES$/);
  await page.waitForTimeout(800);
  await pressButton(page, /GARAGE/);
  await page.waitForTimeout(800);
  check(`${tag} reopen and back: money unchanged ${two.money}`,
    (await saved(page)).money === two.money);
  // reload: still there, the list matches
  await toUpgrades(page);
  const after = await saved(page);
  check(`${tag} after reload: engine 7, money ${after.money}`, after.owned[0].levels.engine === 7
    && after.money === two.money);
  await pressButton(page, /^UPGRADES$/);
  await page.waitForTimeout(1200);
  const nowText = await page.locator('#menu').innerText();
  check(`${tag} upgrade screen reads NOW (7)`, /NOW \(7\)/.test(nowText));
  // sell one back: level 6
  await pressButton(page, /^6$/);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}upgrade-sell-${tag}.png` });
  await pressButton(page, /SELL BACK/);
  await page.waitForTimeout(1200);
  const sold = await saved(page);
  const back = sold.money - two.money;
  const halfOf = Math.round(step(6, 7) / 2 / 5) * 5;
  check(`${tag} sell: engine 6, +${back} (half of step 7 = ${halfOf} of ${step(6, 7)})`,
    sold.owned[0].levels.engine === 6 && back === halfOf && sold.payments[0].amount === back, ' '
    + sold.payments[0].what);
  // the bank list
  await pressButton(page, /BACK/);
  await page.waitForTimeout(1000);
  await pressButton(page, /BANK/);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}bank-${tag}.png` });
  const bankText = await page.locator('#menu').innerText();
  check(`${tag} bank lists both buys and the sale`, /ENGINE LEVEL 6/i.test(bankText)
    && /ENGINE LEVEL 7/i.test(bankText) && /SOLD ENGINE 7/i.test(bankText));
  const listed = [...bankText.matchAll(/([+\-\u2212\u2013])£([\d,]+)/g)].map((m) => Number((m[1] === '+' ? '' : '-') + m[2].replace(/,/g, '')));
  const listedSum = listed.slice(0, 3).reduce((sum, amount) => sum + amount, 0);
  const final = await saved(page);
  check(`${tag} bank list (${listed.slice(0, 3).join(' ')}) sums to ${listedSum}; balance ${
    final.money} = 8000 + sum`, final.money === 8000 + listedSum && final.money === 3475);
  const bankOverlaps = await overlapFound(page);
  check(`text overlap ${tag} bank`, bankOverlaps.length === 0, ' ' + bankOverlaps.join(' | '));
  await context.close();

  // two levels at once (5 -> 7), tapped twice fast: both steps charged once
  const rich = await open(width, height, 20000);
  await toUpgrades(rich.page);
  await pressButton(rich.page, /^UPGRADES$/);
  await rich.page.waitForTimeout(1200);
  await pressButton(rich.page, /^7$/);
  await rich.page.waitForTimeout(400);
  await rich.page.evaluate(() => {
    const button = document.querySelector('#menu button.go');
    button.click();
    button.click();
  });
  await rich.page.waitForTimeout(1500);
  const both = await saved(rich.page);
  check(`${tag} 5->7 in one go, tapped twice: charged ${20000 - both.money} once (table ${
    step(5, 7)} = ${step(5, 6)} + ${step(6, 7)}), ${both.payments.length} bank line`,
  both.money === 20000 - step(5, 7) && both.payments.length === 1
    && both.owned[0].levels.engine === 7);
  await rich.context.close();

  // too dear: £100 in hand
  const poor = await open(width, height, 100);
  await toUpgrades(poor.page);
  await pressButton(poor.page, /^UPGRADES$/);
  await poor.page.waitForTimeout(1500);
  await poor.page.screenshot({ path: `${OUT}upgrade-toodear-${tag}.png` });
  const locked = await poor.page.locator('#menu button.go.is-locked').count();
  const text = await poor.page.locator('#menu button.go').innerText();
  await poor.page.locator('#menu button.go').click({ force: true });
  await poor.page.waitForTimeout(600);
  const stay = await saved(poor.page);
  check(`${tag} too dear: greyed (${text}), no purchase, no debt`, locked === 1
    && /TOO DEAR/.test(text) && text.length < 20 && stay.money === 100 && stay.owned[0].levels.engine === 5);
  await poor.context.close();
}
check('no page errors', errors.length === 0, ' ' + errors.join(' | '));
await browser.close();
await server.close?.();
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
process.exit(bad ? 1 : 0);
