// _roompics.mjs - ?trophyhome: the trophy room of every home (&room=<id> picks the look, for
// pictures only), MORE with its two new rows, and a sheet of all seven side by side. Pictures in
// tools/scratch/roompics/.   CHECK_PORT=8194 node tools/scratch/_roompics.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./roompics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const ROOMS = ['caravan', 'flat', 'terrace', 'semi', 'detached', 'mansion', 'carstle'];
const SWITCHES = ('story storyhub storybank storymoney storycosts streetraces careerramp '
  + 'storyevents storypaint hwbonus homeclock worldweather trophyset trophyhome').split(' ');
const LINK = SWITCHES.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0'
  + extraQuery();
const done = (places, top, extra = {}) => ({ season: 1, paid: true, dealt: 30, places,
  pts: places.map(() => 5), best: places, bonus: true, rv: [], top, last: top, ...extra });
const events = {
  'mud-monday': done([1, 1, 1], 1), 'banger-bash': done([3, 3], 3),
  'squalls-sprint': done([2, 2], 2, { times: [52000, 51000] }),
  'sheep-stages': done([1, 1, 1], 1, { times: [50000, 50000, 50000] }),
  'folk-friday': done([2, 2, 2], 2), 'club-cross-cup': done([2, 2, 2], 2),
  'cheap-hatch-cup': done([1, 1, 1, 1], 1), 'van-cup': done([3, 3, 3, 3], 3) };
const save = { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
  { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2,
    drivetrain: 2, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
market: { seed: 4242, bought: [], saved: [] }, events, diamonds: ['sheep-stages', 'mud-monday'] };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 900000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

async function open(size, store) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(page, /^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3500);
  return { page, context };
}
async function tap(page, words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first()
    .click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(wait);
}
// shows a room (the look and the ticket count are for pictures: ?room= and ?tickets=)
const showRoom = (page, room, tickets) => page.evaluate(async ([id, count]) => {
  history.replaceState(null, '', location.pathname + location.search.replace(/&(room|tickets)=[^&]*/g, '')
    + '&room=' + id + '&tickets=' + count);
  const mod = await import('/src/menu/trophyroom.ts');
  mod.showTrophyRoom(window.__game.menu, () => {});
}, [room, tickets]);
const showGrid = (page) => page.evaluate(async () => {
  const mod = await import('/src/menu/accoladegrid.ts');
  mod.showAccoladeGrid(window.__game.menu, () => {});
});
const FEW = { ...save, events: Object.fromEntries(Object.entries(events).slice(0, 3)), diamonds: [] };
// the rooms, each at 390x660 with a stack of tickets; the first also at 844x390
const sheet = [], strips = [];
{
  const { page, context } = await open(UP, save);
  await tap(page, /^MORE/);
  await page.screenshot({ path: OUT + 'more-up.png' });
  await page.setViewportSize(WIDE);
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + 'more-wide.png' });
  await page.setViewportSize(UP);
  await page.waitForTimeout(600);
  for (const room of ROOMS) {
    await showRoom(page, room, 5);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + 'room-' + room + '-up.png' });
    sheet.push(OUT + 'room-' + room + '-up.png');
    for (const count of [0, 1, 5]) {
      await showRoom(page, room, count);
      await page.waitForTimeout(400);
      const path = OUT + 'tickets-' + room + '-' + count + '.png';
      await page.screenshot({ path, clip: { x: 0, y: 0, width: 390, height: 200 } });
      strips.push(path);
    }
  }
  await showRoom(page, 'caravan', 1);
  await page.setViewportSize(WIDE);
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + 'room-caravan-wide.png' });
  await context.close();
}
// ACCOLADES, the full screen grid: few won, many won, upright and wide
for (const [name, store] of [['few', FEW], ['many', save]]) {
  const { page, context } = await open(UP, store);
  await showGrid(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + 'accolades-' + name + '-up.png' });
  await page.setViewportSize(WIDE);
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + 'accolades-' + name + '-wide.png' });
  await context.close();
}
// the sheets: the seven rooms side by side, and the tickets 0 / 1 / 5 in each home
const page = await (await browser.newContext({ viewport: { width: 2800, height: 700 } })).newPage();
const img = (file, width) => '<img style="width:' + width + 'px;margin:2px" src="data:image/png;base64,'
  + readFileSync(file).toString('base64') + '">';
await page.setContent('<body style="margin:0;background:#222;display:flex">'
  + sheet.map((file) => img(file, 390)).join(''));
await page.waitForTimeout(500);
await page.screenshot({ path: OUT + 'sheet-all-rooms.png' });
await page.setViewportSize({ width: 1700, height: 1450 });
await page.setContent('<body style="margin:0;background:#222;display:grid;grid-template-columns:'
  + 'repeat(3,1fr)">' + strips.map((file) => img(file, 560)).join(''));
await page.waitForTimeout(500);
await page.screenshot({ path: OUT + 'sheet-tickets.png', fullPage: true });
console.log('DONE errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
