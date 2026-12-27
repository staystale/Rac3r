// _ranks.mjs - pictures of the rank beside the REP on the home strip (?ranks), both ways up, and
// whether anything in the cell is cut off. LINKQ: the link's switches, a=1,b=1. PICS: the folder.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n79-ranks/';
mkdirSync(OUT, { recursive: true });
const LINK = '&' + (process.env.LINKQ || '').replaceAll(',', '&')
  + '&flyfields=0&flylive=0&flysharp=0&menu=1&loadscreen=0&noaudio=1';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const saveOf = (rep) => ({ v: 1, diff: 'game', money: 3845, rep, licences: ['driving'],
  pick: 'coarsa-c', owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first'], tried: true, started: true, opened: [], told: { rep: 2000,
    licences: ['driving'] }, market: { seed: 4242, bought: [], saved: [] } });
let failed = 0;
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 800000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
for (const [rep, width, height] of [[259, 390, 760], [714, 390, 760],
  [1100, 844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, saveOf(rep));
  const page = await context.newPage();
  page.on('pageerror', (err) => { failed++; console.log('FAIL page error', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  const began = Date.now();
  const tap = (words) => page.evaluate((text) => [...document.querySelectorAll('#menu button')]
    .filter((each) => each.offsetParent && each.innerText.includes(text)).at(-1)?.click(), words);
  await tap('STORY');
  const isUp = () => page.evaluate(() => {
    const cell = document.querySelector('.hrank'), menu = document.getElementById('menu');
    window.__said = menu.className + ' ' + getComputedStyle(menu).visibility + ' ' + (window.__game.mode || '');
    return !!cell && cell.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  });
  for (let i = 0; i < 200 && !await isUp(); i++) {
    await page.waitForTimeout(2000);
    if (i % 5 === 4) await tap('STORY');
  }
  console.log('after s', Math.round((Date.now() - began) / 1000));
  console.log('menu:', await page.evaluate(() => window.__said));
  console.log(await page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
    .replace(/\s+/g, ' ').slice(0, 120)));
  await page.waitForTimeout(6000);
  const seen = await page.evaluate(() => {
    const row = document.querySelector('.hrankrow') ?? document.body, rank = document.querySelector('.hrank') ?? row;
    return { words: row.parentElement.innerText.replace(/\s+/g, ' '), room: row.clientWidth,
      need: Math.max(row.scrollWidth, rank.scrollWidth),
      heights: [...document.querySelectorAll('.hcell')].map((each) => each.offsetHeight) };
  });
  const isOk = seen.words !== '' && seen.need <= seen.room;
  if (!isOk) failed++;
  console.log((isOk ? 'ok   ' : 'FAIL ') + width + 'x' + height, JSON.stringify(seen));
  await page.screenshot({ path: `${OUT}rank-${rep}-${width}.png` });
  await context.close();
}
await browser.close();
server.stop();
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
