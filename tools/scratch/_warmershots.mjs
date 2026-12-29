// _warmershots.mjs - the TYRE WARMER item on the TYRE RACK page, each state at 440x746 and
// 844x390: locked, for sale, too dear, owned (WARM, on road tyres), owned (HOT, on semi-slicks).
// LINKQ_FILE=<file with a link>: the garage's TYRE WARMER page as that link shows it
// node tools/scratch/_warmershots.mjs   Pictures: tools/scratch/out/warmer-*.png
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LINK = process.env.LINKQ_FILE ? readFileSync(process.env.LINKQ_FILE, 'utf8').trim()
  .split('?')[1] : '';
const QUERY = LINK ? '&' + LINK + '&menu=1&tapgate=0&loadscreen=0&noaudio=1' : '&story=1&storyhub=1&storymoney=1&storycosts=1&streetraces=1&homecars=1&homeclock=1'
  + '&storybank=1&menu=1&loadscreen=0&noaudio=1&tyrewarmer=1&storyevents=1&rivallooks=1&ranklooks=1&careerramp=1&allblend=1&eventmix=1';
const levels = { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 };
const rack = ['road-sport', 'semi-slick', 'kum-wet'].map((tyre) => ({ tyre,
  wear: [0.2, 0.3, 0.4, 0.2] }));
const STATES = [
  ['locked', { rep: 120, money: 5000, repBy: { circuit: 12 } }],
  ['sale', { rep: 250, money: 5000 }],
  ['dear', { rep: 250, money: 300 }],
  ['owned-warm', { rep: 250, money: 5000, warmer: 60 }],
  ['owned-hot', { rep: 250, money: 5000, warmer: 90,
    set: { tyre: 'semi-slick', wear: [0.1, 0.1, 0.1, 0.1] } }],
];
const storeOf = ([unused, own]) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game',
  money: own.money, rep: own.rep, licences: ['driving', 'ards'], done: ['tc5', 'hw-first'], tried: true,
  started: true, ...(own.warmer ? { warmer: own.warmer } : {}),
  ...(own.repBy ? { repBy: own.repBy } : {}),
  owned: [{ id: 'c0', carId: 'hatch-rwd', condition: 'good', levels,
    ...(own.set ? { set: own.set } : {}) }], rack } });
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 780000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const press = async (page, text) => {
  const button = page.locator('#menu button:visible', { hasText: text }).first();
  try {
    await button.evaluate((el) => el.click(), null, { timeout: 30000 });
  } catch (err) {
    console.log('PRESS FAILED', String(text), JSON.stringify(await page.evaluate(() => [
      ...document.querySelectorAll('#menu button')].map((el) => el.innerText))));
    await page.screenshot({ path: OUT + 'fail.png' });
    throw err;
  }
  await page.waitForTimeout(1800);
};
try {
  for (const state of STATES.filter((each) => !process.env.ONLY || process.env.ONLY.split(',').includes(each[0]))) for (const [width, height] of [[440, 746], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16.75 * 3600));
    }, storeOf(state));
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await press(page, /^STORY$/);
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    await press(page, /^GARAGE/);
    if (LINK) await page.screenshot({ path: OUT + `garage-${state[0]}-${width}x${height}.png` });
    await press(page, LINK ? /TYRE WARMER/ : /TYRE RACK/);
    if (LINK && state[0] === 'sale') {
      await press(page, /^BUY/);
      console.log('bought', await page.evaluate(() => { const { save } = JSON.parse(localStorage.getItem('carsim.story.v1'));
        return save.money + ' ' + save.warmer; }));
    }
    await page.waitForTimeout(1500);
    const tall = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
      .filter((el) => el.offsetParent).map((el) => ({ text: el.innerText.replace(/\n/g, ' '),
        height: Math.round(el.getBoundingClientRect().height) })));
    console.log(state[0], width + 'x' + height, JSON.stringify(tall.slice(0, 8)));
    await page.screenshot({ path: OUT + `warmer-${state[0]}-${width}x${height}.png` });
    await context.close();
  }
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} catch (err) {
  console.log('SCRIPT ERROR', err);
} finally {
  await browser.close();
  process.exit(0);
}
