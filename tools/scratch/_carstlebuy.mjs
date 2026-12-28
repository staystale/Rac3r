// _carstlebuy.mjs (from _homepages.mjs) - buying the Carstle: VIEW, BUY, PICK YOUR TRACK, the lock-in,
// backing out and closing the game before it (nothing bought), then the purchase, the reload, and
// EVENTS, THE CARSTLE TRACK launching the track. env: PICK=2 (the card), MORTGAGE=1, REP, MONEY.
// (the HOMES page, a home's VIEW card and the BUY sheet (?homebuy), as the phone
// shows them: STORY, MORE, HOMES, the flat's row, BUY. Pictures at 440x746 and 844x390.
// node tools/scratch/_homepages.mjs <out dir> [home id flat] [rep 534] [money 15000]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'carstlebuy') + '/', HOME = 'carstle';
const REP = Number(process.argv[4] || 534), MONEY = Number(process.argv[5] || 15000);
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: MONEY, rep: REP,
  licences: ['driving'], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true, started: true,
  owned: Array.from({ length: 5 }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 5) % POOL.length],
    condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i })),
  rack: Array.from({ length: 8 }, () => ({ tyre: 'all-season', wear: [0.2, 0.2, 0.3, 0.3] })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of (process.env.SIZES || '440x746,844x390').split(',')
  .map((size) => size.split('x').map(Number))) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: Number(process.env.DSF || 2),
    isMobile: true, hasTouch: true });
  // (the start save goes in once: a reload must find the save the game wrote)
  await context.addInitScript((number) => {
    if (number && !localStorage.getItem('carsim.profile.v1')) {
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ raceNum: number, name: 'RACER' }));
    }
  }, Number(process.env.RACENUM || 0));
  await context.addInitScript((data) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    }
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${width}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
    + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&repladder=1&trophyhome=1'
    + '&trophyset=1&homebuy=1' + (process.env.EXTRA || ''));
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 }).catch(async (err) => {
    console.log('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#menu button')].map((b) => b.textContent.slice(0, 30)))), String(errors));
    throw err;
  });
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  const shot = async (name) => {
    await page.waitForTimeout(Number(process.env.SHOTWAIT || 2500));
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    console.log('shot', name, width);
  };
  const saved = () => page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('carsim.story.v1')).save;
    return JSON.stringify({ home: save.home, track: save.carstleTrack, money: save.money,
      mortgage: save.mortgage?.owed });
  });
  await page.locator('#menu button', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#menu button', { hasText: /^HOMES/ }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^(THE )?CARSTLE/i }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub-carstle' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await shot('1-view');
  await page.locator('#menu button', { hasText: /^BUY/ }).first().click();
  await shot('2-pick');
  const pickIndex = Number(process.env.PICK || 2) - 1;
  await page.locator('#menu .hmenu button').nth(pickIndex).click();
  await shot('3-lock');
  console.log('before the lock-in', await saved());
  // BACK from the lock screen, then from the pick screen: nothing bought
  await page.locator('#menu button', { hasText: /BACK/ }).first().click();
  await page.locator('#menu button', { hasText: /BACK/ }).first().click();
  console.log('after BACK, BACK', await saved());
  // closing the game on the lock screen (a reload): nothing bought either
  await page.locator('#menu button', { hasText: /^BUY/ }).first().click();
  await page.locator('#menu .hmenu button').nth(pickIndex).click();
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  console.log('after a reload on the lock screen', await saved());
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 });
  await page.waitForFunction("window.__game.level.id === 'storyhub' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#menu button', { hasText: /^HOMES/ }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^(THE )?CARSTLE/i }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub-carstle' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.locator('#menu button', { hasText: /^BUY/ }).first().click();
  await page.locator('#menu .hmenu button').nth(pickIndex).click();
  await page.locator('#menu button', { hasText: process.env.MORTGAGE === '1' ? /MORTGAGE/ : /PAY/ })
    .first().click();
  await page.waitForTimeout(2500);
  console.log('bought', await saved());
  await shot('4-moved-in');
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 });
  await page.waitForFunction("window.__game.level && /^storyhub-carstle-[abc]$/.test(window.__game.level.id) && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  console.log('after a reload', await page.evaluate(() => window.__game.level.id), await saved());
  // (the fly-in lands first: the picture is taken when it is over and home is up)
  await shot('5a-while-flying');
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(6000);
  await shot('5-after-reload');
  await page.locator('#menu button', { hasText: /^EVENTS/ }).first().click();
  await page.waitForTimeout(1200);
  await shot('6-events');
  await page.locator('#menu button', { hasText: /CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)",
    null, { timeout: 120000 });
  await page.waitForTimeout(4000);
  console.log('driving', await page.evaluate(() => window.__game.level.id));
  await shot('7-driving');
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
