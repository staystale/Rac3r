// _storyeventsshot.mjs - pictures of the Story EVENTS pane with ?storyevents (rep 4, driving
// licence, a cheap hatch): the EVENTS list, a type's events, and one event's conditions, at
// 390x844 and 844x390. node tools/scratch/_storyeventsshot.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&streetraces=1'
  + '&careerramp=1&storyevents=1&menu=1&loadscreen=0&noaudio=1';
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true } };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 420000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
async function shoot(size, tag) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^EVENTS/ }).first().click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: OUT + `se-events-${tag}.png` });
  const rows = await page.locator('#menu button.cat').allInnerTexts();
  console.log(tag + ' rows: ' + rows.map((row) => row.replace(/\s+/g, ' ')).join(' || '));
  await page.locator('#menu button.cat', { hasText: 'GRASS TRACK' }).first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: OUT + `se-group-${tag}.png` });
  await page.locator('#menu button.cat', { hasText: 'MUD MONDAY' }).first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: OUT + `se-detail-${tag}.png` });
  await context.close();
}
try {
  await shoot({ width: 390, height: 844 }, '390x844');
  await shoot({ width: 844, height: 390 }, '844x390');
  console.log('page errors: ' + errors.length + ' ' + errors.join(' ; '));
} finally {
  await browser.close();
  await server.close?.();
  process.exit(0);
}
