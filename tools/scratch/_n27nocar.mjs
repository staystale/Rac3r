// _n27nocar.mjs - EVENTS with NO CAR owned (the owner's own save: realish, three licences, 45 rep)
// and with one cheap hatch: every row says its reason the same way. Prints each row's words and
// takes EVENTS top and bottom at 390x844, sharpness 3. CHECK_PORT=8196 node tools/scratch/_n27nocar.mjs
// pictures: tools/scratch/n27-nocar/ (copied to _n33-pics)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n27-nocar/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const LINK = ('story storyhub storybank storymoney storycosts streetraces storyevents advlicence '
  + 'ardstest onerun trophyset morecircuits').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0&noaudio=1' + extraQuery();
const base = { v: 1, diff: 'realish', money: 1600, rep: 45, licences: ['driving', 'advanced', 'ards'],
  done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true, started: true };
const hatch = { id: 'c1', carId: 'hatch-fwd', condition: 'good',
  levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
async function visit(tag, owned) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 3 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  }, { ...base, owned });
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^EVENTS/ }).first().click();
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()));
  console.log(tag + ' ROWS:\n  ' + rows.join('\n  '));
  await page.screenshot({ path: OUT + tag + '-events-top.png' });
  await page.evaluate(() => {
    const pane = [...document.querySelectorAll('#menu *')].find((el) => el.scrollHeight
      > el.clientHeight + 20 && getComputedStyle(el).overflowY !== 'visible');
    if (pane) pane.scrollTop = pane.scrollHeight;
  });
  await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + tag + '-events-bottom.png' });
  return { page, rows };
}
const none = await visit('nocar', []);
const needs = none.rows.filter((text) => /NEEDS A CAR/.test(text));
check('no car: no row says NO SUITABLE CAR or NEED A CAR', !none.rows.some((text) =>
  /NO SUITABLE CAR|NEED A CAR\b/.test(text)));
check('no car: HIGHWAY RUN, STREET RACES, TRACK DAY, GRASS TRACK, HILL CLIMBS all say NEEDS A CAR',
  ['HIGHWAY RUN', 'STREET RACES', 'TRACK DAY', 'GRASS TRACK', 'HILL CLIMBS'].every((name) =>
    needs.some((text) => text.startsWith(name))), needs.length + ' rows');
check('no car: LICENCES is not greyed by it', !/NEEDS A CAR/.test(none.rows.find((text) =>
  /^LICENCES/.test(text)) ?? ''));
await none.page.context().close();
const one = await visit('hatch', [hatch]);
check('one hatch: no row says NEEDS A CAR', !one.rows.some((text) => /NEEDS A CAR/.test(text)));
console.log('rows with NO SUITABLE CAR with one hatch:', one.rows.filter((text) =>
  /NO SUITABLE CAR/.test(text)).length);
await one.page.context().close();
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(failed || errors.length ? 1 : 0);
