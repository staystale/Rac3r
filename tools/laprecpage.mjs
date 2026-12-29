// laprecpage.mjs - the lap recorder on the REAL page (?laprec=1, 390x844): LAP RECORDER, tap the
// first row (Croughed), let the game's scripted driver (?autopilot=1) finish two laps, pause,
// SEND REPORT, then read the report log of this run's own server with tools/laprecread.mjs.
// Pictures of the list (tall, then 844x390) and the pause menu go to the folder in argv[2].
//   CHECK_PORT=8190 node tools/laprecpage.mjs <picture folder>
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const shotDir = process.argv[2] || join(tmpdir(), 'laprec-shots');
const logFile = join(tmpdir(), `laprec-page-${process.pid}.jsonl`);
const readDir = join(tmpdir(), `laprec-read-${process.pid}`);
const LAPS_WANTED = 2, RUN_MS = 9 * 60 * 1000;
mkdirSync(shotDir, { recursive: true });
rmSync(logFile, { force: true });
process.env.RAC3R_REPORT_LOG = logFile;
const errors = [];
const srv = await startServer();
const browser = await launchBrowser();

/**
 * Opens a phone page on the menu.
 * @param {number} width css px
 * @param {number} height css px
 * @returns {Promise<import('playwright').Page>} the page
 */
async function openMenu(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await gotoGame(page, `${srv.url}/?touch=1&menu=1&guide=0&rules=0&report=1&laprec=1&autopilot=1`);
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  return page;
}

/**
 * Taps a menu button by its text, after the press and ghost-click windows.
 * @param {import('playwright').Page} page the page
 * @param {string} text the label
 */
async function tap(page, text) {
  await page.waitForTimeout(700);
  await page.locator('#menu button:visible', { hasText: text }).first().tap({ timeout: 20000 });
}

/**
 * Opens LAP RECORDER from the main menu.
 * @param {import('playwright').Page} page the page
 */
async function openList(page) {
  await page.waitForTimeout(1500);
  await tap(page, 'TEST MODE');
  await tap(page, 'LAP RECORDER');
  await page.waitForTimeout(900);
}

const wide = await openMenu(844, 390);
await openList(wide);
await wide.screenshot({ path: join(shotDir, 'list-844x390.png') });
await wide.context().close();

const page = await openMenu(390, 844);
await openList(page);
await page.screenshot({ path: join(shotDir, 'list-390x844.png') });
await tap(page, 'CROUGHED');
await page.waitForFunction(() => window.__game.mode === 'session' && !!window.__game.hudLayout().help,
  null, { polling: 500, timeout: 120000 });
console.log('session on', await page.evaluate(() => window.__game.level.id));
const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('rac3r.laprec') || '{}'));
const deadline = Date.now() + RUN_MS;
let seen = 0;
while (Date.now() < deadline) {
  await page.waitForTimeout(5000);
  const state = await page.evaluate(() => ({ lap: window.__game.lap.lap,
    time: window.__game.lap.lapTime, speed: Math.hypot(window.__game.car.vx, window.__game.car.vy) }));
  const index = await kept();
  const count = (index.laps || []).length;
  if (count !== seen) console.log(`lap ${state.lap}: ${count} kept`, JSON.stringify(index.laps));
  seen = count;
  if (count >= LAPS_WANTED) break;
}
// (a lap is done: the best one runs as the ghost)
const isGhost = await page.evaluate(async () =>
  !!(await import('/src/game/state.ts')).game.ghostCar);
console.log(isGhost ? 'ok   the ghost of the best lap runs' : 'FAIL no ghost after a lap');
await page.screenshot({ path: join(shotDir, 'ghost-390x844.png') });
const layout = await page.evaluate(() => window.__game.hudLayout());
await page.touchscreen.tap(layout.help.x + layout.help.w / 2, layout.help.y + layout.help.h / 2);
await page.waitForTimeout(1200);
await page.screenshot({ path: join(shotDir, 'pause-390x844.png') });
await tap(page, 'SEND REPORT');
await page.waitForFunction(() => [...document.querySelectorAll('#menu button')]
  .some((button) => /^(SENT|NOT SENT)/.test(button.textContent)), null, { timeout: 60000 });
const label = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
  .map((button) => button.textContent).find((text) => /^(SENT|NOT SENT)/.test(text)));
await page.screenshot({ path: join(shotDir, 'pause-sent-390x844.png') });
console.log('button reads:', label, '| left on the device:', ((await kept()).laps || []).length);
console.log('page errors:', errors.length ? errors.join(' || ') : 'none');
await browser.close();
srv.stop();
console.log(execFileSync(process.execPath, ['tools/laprecread.mjs', logFile, readDir],
  { encoding: 'utf8' }));
const posts = readFileSync(logFile, 'utf8').split('\n').filter((text) => text.includes('"kind":"lap"'));
console.log('lap posts in the log:', posts.length, '| bytes of one post:',
  posts.length ? Buffer.byteLength(posts[0]) : 0);
process.exitCode = isGhost && label === 'SENT' && posts.length >= LAPS_WANTED && !errors.length ? 0 : 1;
