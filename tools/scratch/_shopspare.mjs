// _shopspare.mjs - the tyre shop: buy a set, buy the same again (it goes on the rack) until the rack is
// full, and the results' GRADE and REPAIRS lines; prints what the screen says, pictures with PICS=1.
// node tools/scratch/_shopspare.mjs <tall|wide>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const orient = process.argv[2] || 'tall';
console.log('start', orient);
const OUT = new URL('./playtest/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.PICS) mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&guide=0&hwbonus=1&loadscreen=0&noaudio=1&realtyres=1&tyrebrand=1&fluidcool=1'
  + '&tyrescreens=1&tyrewarehouse=1' + (process.env.EXTRA || '');
const [width, height] = orient === 'tall' ? [390, +(process.env.TALL_PX || 660)] : [844, 390];
const levels = { engine: 2, body: 1, suspension: 2, drivetrain: 1, quality: 4 };
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 6000, rep: 24,
  licences: ['driving'], done: ['tc5', 'hw-first'], tried: true, started: true,
  owned: ['hatch-rwd', 'wrz-awd'].map((carId, index) => ({ id: 'c' + index, carId,
    condition: 'good', levels })),
  rack: [{ tyre: 'road-sport', wear: [0.35, 0.35, 0.35, 0.35] }] } };
const errors = [];
let bad = 0;
const say = (...parts) => console.log(...parts);
const check = (name, ok, extra = '') => { say((ok ? 'ok   ' : 'FAIL ') + name, extra); if (!ok) bad++; };
setTimeout(() => { say('TIMEOUT'); process.exit(2); }, 1500000);

const press = async (page, text, scope = '#menu button:visible') => {
  await page.locator(scope, { hasText: text }).first().evaluate((el) => el.click(), null,
    { timeout: 60000 });
  await page.waitForTimeout(700);
};
const shot = (page, name) => (process.env.PICS ? page.screenshot({
  path: `${OUT}wh-${name}-${orient}.png` }) : null);
const read = (page) => page.evaluate(() => {
  const save = JSON.parse(localStorage.getItem('carsim.story.v1') || '{}').save || {};
  const text = (sel) => document.querySelector(sel)?.innerText?.replace(/\s+/g, ' ') ?? '';
  return { money: save.money, rackCount: (save.rack || []).length,
    rack: (save.rack || []).map((set) => set.tyre).join(','),
    sets: (save.owned || []).map((car) => car.carId + '=' + (car.set?.tyre ?? '-')).join(','),
    spum: JSON.stringify(save.spum || null), top: text('.tpn.top'),
    lit: [...document.querySelectorAll('.tpn.bot [data-cond].on')].map((b) => b.innerText).join('+'),
    buy: [...document.querySelectorAll('.tpn.bot button.go')].map((b) => b.innerText + (
      b.classList.contains('is-locked') ? ' (locked)' : '')).join('|') };
});
// a REAL tap (touch) on the stack, so a stack that does not get touches fails here
const pickTyre = async (page, tyreId) => {
  const spot = await page.evaluate(async (id) => {
    const cars = await import('/src/cars.ts');
    const name = cars.tyreOf(id).name;
    const button = [...document.querySelectorAll('.whstk')].find((el) =>
      el.getAttribute('aria-label') === name);
    button.scrollIntoView({ block: 'center' });
    await new Promise((resolve) => setTimeout(resolve, 400));
    const rect = button.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, tyreId);
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(900);
};
const problems = (page) => page.evaluate(() => {
  const out = [], box = document.querySelector('.whbox');
  const top = document.querySelector('.tpn.top').getBoundingClientRect();
  const bot = document.querySelector('.tpn.bot').getBoundingClientRect();
  const mid = box.getBoundingClientRect();
  if (Math.abs(mid.top - top.bottom) > 1 || Math.abs(mid.bottom - bot.top) > 1) out.push('box gap');
  if (mid.height < 150) out.push('middle ' + Math.round(mid.height));
  for (const button of document.querySelectorAll('.tpn button, .whstk')) {
    const rect = button.getBoundingClientRect();
    if (rect.width && (rect.height < 30 || rect.width < 30)) out.push('small ' + (button.innerText
      || button.getAttribute('aria-label')) + ' ' + Math.round(rect.width) + 'x' + Math.round(rect.height));
  }
  for (const panel of document.querySelectorAll('.tpn')) {
    if (panel.scrollWidth > panel.clientWidth + 1) out.push('panel wider than screen');
  }
  return out;
});

try {
  const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
  say('browser up');
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
  }, STORE);
  say('context ready');
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); say('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  say('menu up');
  await page.waitForTimeout(2500);
  await press(page, /^STORY$/);
  say('story pressed');
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 400000 });
  say('hub up');
  await page.waitForTimeout(3000);
  await press(page, /^GARAGE/);
  say('garage');
  await press(page, /BUY TYRES/);
  await page.waitForSelector('.whbox', { timeout: 20000, state: 'attached' }).catch(async () => say('NO BOX', await page.evaluate(() => document.querySelector('#menu').innerHTML.slice(0, 600))));
  say('box', await page.evaluate(() => JSON.stringify(document.querySelector('.whbox')?.getBoundingClientRect())));
  await page.waitForTimeout(1500);
  await pickTyre(page, 'all-season');
  say('looked at', JSON.stringify(await read(page)));
  for (let buy = 1; buy <= 12; buy++) {
    const before = await read(page);
    if (/locked/.test(before.buy)) { say('stops at', before.buy, '|', before.top); break; }
    await page.locator('.tpn.bot button.go').first().evaluate((el) => el.click());
    await page.waitForTimeout(700);
    const after = await read(page);
    check('buy ' + buy + ' [' + before.buy + ']', after.money < before.money
      && after.rackCount === before.rackCount + 1 && /BOUGHT/.test(after.top),
    `money ${before.money}>${after.money} rack ${after.rackCount} | ${after.top}`);
    if (buy < 3) await shot(page, 'spare' + buy);
  }
  await shot(page, 'spare-full');
  check('layout', (await problems(page)).length === 0, (await problems(page)).join('; '));
  // the results' lines, as the results screen adds them
  for (const [name, timeS] of [['b', 104], ['slow', 140]]) {
    const words = await page.evaluate(async (time) => {
      const { addCostLines } = await import('/src/menu/storyresults.ts');
      const { bonusOf } = await import('/src/story/hwbonus.ts');
      const root = document.querySelector('#menu');
      root.innerHTML = '<div class="pane"></div>';
      const bonus = bonusOf(270, time, 118);
      addCostLines(root.firstChild, { end: 'finish', pay: 270 + bonus, loanShare: 0, rep: 4, bonus,
        timeS: time, targetS: 118, repairs: 480, mends: [355, 120, 5], fines: [], fineTotal: 0,
        owed: 0, after: 900 });
      return root.innerText.replace(/\s+/g, ' ');
    }, timeS);
    say('results', name, words);
    await shot(page, 'results-' + name);
  }
  check('0 page errors', errors.length === 0, errors.join(' | ').slice(0, 300));
  await browser.close();
  server.stop();
} catch (err) {
  say('SCRIPT ERROR', err);
  bad++;
} finally {
  say(bad ? `FAIL ${bad}` : 'ALL OK');
  process.exit(bad ? 1 : 0);
}
