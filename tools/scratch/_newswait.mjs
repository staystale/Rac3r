// _newswait.mjs - THE UNLOCK NEWS WAITS FOR THE CHAMPIONSHIP: back from an accepted round with news
// due, (mid) between rounds has no card and BAIL OUT brings it at home; (over) the final card comes
// first and DONE brings it. EVENT: another event's id; WIDE=1: sideways. LINKQ: the link's switches, a=1,b=1. PICS: where the pictures go.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n68-news/';
mkdirSync(OUT, { recursive: true });
const LINK = '&flyfields=0&' + (process.env.LINKQ || '').replaceAll(',', '&') + '&menu=1&loadscreen=0&noaudio=1';
const EVENT = process.env.EVENT || 'bumper-to-bumper', WIDE = !!process.env.WIDE;
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const saveOf = (places) => ({ v: 1, diff: 'game', money: 3000, rep: 50, licences: ['driving'],
  pick: 'yawris-xp90', owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first'], tried: true, started: true, opened: [], told: { rep: 5,
    licences: ['driving'] }, events: { [EVENT]: { season: 1, paid: true, dealt: 5,
    places, pts: places.map(() => 10), best: [3, 3, 3], bonus: false, rv: Array(11).fill(5) } },
  market: { seed: 4242, bought: [], saved: [] } });
let failed = 0;
const check = (name, isOk, more = '') => {
  console.log((isOk ? 'ok   ' : 'FAIL ') + name, more);
  if (!isOk) failed++;
};
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 800000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
for (const [name, places, last] of [['mid', [3], 'BAIL OUT'], ['over', [3, 3, 3], 'DONE']]) {
  const context = await browser.newContext({ viewport: WIDE ? { width: 844, height: 390 } : { width: 390, height: 760 }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    // (the game's own menu object, caught as the home hangs its way back on it)
    Object.defineProperty(Object.prototype, 'storyOut', { configurable: true, set(value) {
      window.__menu = this;
      Object.defineProperty(this, 'storyOut', { value, writable: true, configurable: true,
        enumerable: true });
    } });
  }, saveOf(places));
  const page = await context.newPage();
  page.on('pageerror', (err) => check('page error ' + err, false));
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 200000 });
  await page.waitForTimeout(3000);
  const press = (words) => page.evaluate((text) => {
    const list = [...document.querySelectorAll('#menu button, .mstone button')].filter((each) =>
      each.offsetParent && each.innerText.includes(text));
    list[list.length - 1]?.click();
    return list.length;
  }, words);
  const card = () => page.evaluate(() => (document.querySelector('.mstone')?.innerText || '')
    .replace(/\s+/g, ' '));
  await press('STORY');
  await page.waitForFunction('window.__menu && window.__menu.homeBack', null, { timeout: 200000 });
  await page.waitForTimeout(6000);
  await page.evaluate((id) => {
    window.__menu.eventCard = id;
    window.__menu.homeBack('event');
  }, EVENT);
  await page.waitForTimeout(4000);
  await page.screenshot({ path: OUT + name + '-1.png' });
  check(name + ': no news over the series card', await card() === '', await card());
  check(name + ': its button is there', await press(last) > 0, last);
  await page.waitForTimeout(1500);
  if (name === 'mid') await press('BAIL OUT');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: OUT + name + '-2.png' });
  const told = await card();
  check(name + ': the news is told at home', /SHOW ME/.test(told), told);
  await press('LATER');
  await context.close();
}
console.log(failed ? failed + ' FAILED' : 'ALL OK');
await browser.close(); server.stop(); process.exit(failed ? 1 : 0);
