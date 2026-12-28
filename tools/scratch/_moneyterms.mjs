// _moneyterms.mjs - the mortgage and loan questions (menu/moneyterms.ts) as the phone shows them:
// BANK, MORTGAGES, the flat, BUY, MORTGAGE, taken; then BANK, LOANS, a loan with a mortgage held.
// node tools/scratch/_moneyterms.mjs <out dir> [home id flat] [rep 564] [money 6270]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'homepages') + '/', HOME = process.argv[3] || 'flat';
const REP = Number(process.argv[4] || 564), MONEY = Number(process.argv[5] || 6270);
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
  const tap = async (words) => {
    await page.locator('#menu button:not(.is-locked)', { hasText: words }).last().click({ timeout: 30000 });
    await page.waitForTimeout(1200);
  };
  const saved = () => page.evaluate(() => {
    const { save } = JSON.parse(localStorage.getItem('carsim.story.v1'));
    return JSON.stringify({ home: save.home, money: save.money, mortgage: save.mortgage, loan: save.loan });
  });
  await tap(/^BANK/);
  await shot('1-bank');
  await tap(/^MORTGAGES/);
  await shot('2-homes');
  await tap(new RegExp('^' + HOME, 'i'));
  await page.waitForFunction(`window.__game.level.id === 'storyhub-${HOME}' && document.querySelector('.hmenu')`,
    null, { timeout: 120000 });
  await shot('3-view');
  await tap(/^BUY/);
  await shot('4-buy');
  await tap(/^MORTGAGE/);
  await shot('5-mortgage');
  await tap(/BACK/);
  console.log('after BACK', await saved());
  await tap(/^MORTGAGE/);
  await tap(/^TAKE THE MORTGAGE/);
  console.log('after TAKE', await saved());
  await page.waitForTimeout(3000);
  await shot('6-moved-in');
  await tap(/^BANK/);
  await shot('7-bank-held');
  await tap(/^LOANS/);
  await tap(/^LONG/);
  await shot('8-loan');
  await tap(/^TAKE THE LOAN/);
  console.log('after LOAN', await saved());
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(errors.length ? 1 : 0);
