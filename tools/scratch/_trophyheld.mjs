// _trophyheld.mjs - the trophy screens HELD at 844x340 (never shrunk after the page opened): the
// cabinet, a diamond card, the presentation of a 1st and of a diamond, with where BACK and
// CONTINUE end. Pictures in tools/scratch/trophyshots/ (*-held.png).   node tools/scratch/_trophyheld.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./trophyshots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 844, height: 340 }, WIDE = UP;
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather trophyset').split(' ').map((name) => '&' + name + '=1')
  .join('') + '&menu=1&loadscreen=0' + extraQuery();
const done = (places, top, extra = {}) => ({ season: 1, paid: true, dealt: 30, places, pts: places.map(() => 5),
  best: places, bonus: true, rv: [], top, last: top, ...extra });
const events = {
  'mud-monday': done([1, 1, 1], 1), 'banger-bash': done([3, 3], 3), 'squalls-sprint': done([2, 2], 2, { times: [52000, 51000] }),
  'sheep-stages': done([1, 1, 1], 1, { times: [50000, 50000, 50000] }), 'folk-friday': done([2, 2, 2], 2),
  'club-cross-cup': done([2, 2, 2], 2), 'cheap-hatch-cup': done([1, 1, 1, 1], 1), 'van-cup': done([3, 3, 3, 3], 3) };
const save = { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
  { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2, drivetrain: 2, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] },
  events, diamonds: ['sheep-stages', 'mud-monday'] };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
async function shot(name) {
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + name + '-held.png' });
  console.log(name, 'buttons bottom:', await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => b.offsetParent).map((b) => b.innerText.replace(/\s+/g, ' ').slice(0, 14) + ' ' + Math.round(b.getBoundingClientRect().bottom)).join(' | ')), 'of', innerHeight);
}
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(wait);
}
const show = (text) => page.evaluate((words) => {
  const found = [...document.querySelectorAll('#menu div')].find((el) => el.innerText.trim().toUpperCase().startsWith(words));
  if (found) found.scrollIntoView({ block: 'start' });
}, text);
// the cabinet
await tap(/^SETTINGS/);
await tap(/^ACCOLADES/);
await show('TROPHIES');
await page.waitForTimeout(500);
await shot('h1-cabinet');
// a tap on a place: the big diamond, and a big 2nd
await page.locator('#menu div', { hasText: /^SHEEP STAGES$/ }).first().click({ timeout: 30000 });
await page.waitForTimeout(1200);
await shot('h2-card-diamond');
// the presentation
for (const [name, id, place, isDiamond] of [['h4-present-first', 'cheap-hatch-cup', 1, false], ['h5-present-diamond', 'sheep-stages', 1, true]]) {
  await page.evaluate(async ([eventId, rank, dia]) => {
    const present = await import('/src/menu/trophypresent.ts');
    present.presentTrophy({ root: document.getElementById('menu'), openedAt: 0 }, eventId, rank, dia, () => {});
  }, [id, place, isDiamond]);
  await page.waitForTimeout(1500);
  await shot(name);
}
console.log('DONE errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
