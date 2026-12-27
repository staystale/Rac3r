// _linkwalk.mjs - the phone link exactly as sent (RAC3R_QUERY only, nothing added): a first-ever
// visit starts STORY, then every menu button is walked breadth-first to a depth without racing, and
// again from a mid-story save; page errors are counted, every screen's words and picture kept.
// RAC3R_QUERY=... CHECK_PORT=8197 node tools/scratch/_linkwalk.mjs    pictures: tools/scratch/linkwalk/
//   SAVE_FILE=<a save code's file>: that save only (its name and number too), DEPTH deep (2)
import { mkdirSync, readFileSync } from 'node:fs';
import { decodeSave } from '../../src/story/savecode.ts';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./linkwalk/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const MAX_SCREENS = 60;
// buttons that leave the menus, spend money or wipe things
const LEAVE = /^\d+ ·|LICENCES D|START|RACE|DRIVE|BUY |SELL|BORROW|REPAY|RESTART|RESET|DELETE|MAIN MENU|TAKE THE|ENTER|GO ▶|COPY|PASTE|REPAIR|REFUEL|SLEEP|SKIP/;
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 2100000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const STORY = { v: 1, diff: 'realish', money: 50000, rep: 350, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };

/** One visit: a first-ever one (no save) or one with a save. */
async function visit(tag, save) {
  const context = await browser.newContext({ viewport: { width: 390, height: 660 }, isMobile: true,
    hasTouch: true });
  if (save) await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  }, save);
  // (the automation flag hidden: the start button and the menus as a real visitor gets them)
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver',
    { get: () => false }));
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(tag + ' ' + err); console.log('PAGE ERROR', tag, String(err)); });
  await page.goto(`${server.url}/?${extraQuery().replace(/^&/, '')}`);
  // (the loading page asks for its tap, then the menu comes in under it)
  await page.locator('button.tapbtn').first().click({ timeout: 400000, force: true,
    noWaitAfter: true });
  await page.waitForFunction(() => [...document.querySelectorAll('#menu button')]
    .some((el) => el.offsetParent && /STORY/.test(el.innerText)), null, { timeout: 400000 });
  await page.waitForTimeout(4000);
  const words = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
    .replace(/\s+/g, ' ').slice(0, 260));
  const labels = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()));
  const press = (label) => page.evaluate((want) => {
    const hit = [...document.querySelectorAll('#menu button')].find((el) => el.offsetParent
      && el.innerText.replace(/\s+/g, ' ').trim() === want);
    hit?.click(); return !!hit;
  }, label);
  console.log(tag, 'FIRST SCREEN:', await words(), '|', (await labels()).join(' | '));
  await page.screenshot({ path: OUT + tag + '-0.png' });
  const storyButton = (await labels()).find((label) => /STORY/.test(label));
  await press(storyButton);
  // (the fly-in to the home plays before its menu can be read; slow on the PC)
  await page.waitForTimeout(8000);
  await page.waitForFunction(() => (document.querySelector('#menu')?.innerText || '').length > 20,
    null, { timeout: 400000 });
  await page.waitForTimeout(8000);
  const seen = new Set(); let count = 0;
  async function walk(depth, path) {
    const here = await words();
    if (seen.has(here) || count >= MAX_SCREENS) return;
    seen.add(here); count += 1;
    await page.screenshot({ path: `${OUT}${tag}-${count}.png` });
    const all = await labels();
    console.log(`${tag} ${count} [${path.join(' > ')}]`, here, '| BUTTONS', all.length);
    if (depth === 0) return;
    for (const label of all.filter((each) => each && !LEAVE.test(each) && !/^◀/.test(each))) {
      if (count >= MAX_SCREENS) return;
      if (!await press(label)) continue;
      await page.waitForTimeout(900);
      if (await words() === here) continue;
      await walk(depth - 1, [...path, label.slice(0, 24)]);
      const back = (await labels()).find((each) => /^◀|^BACK|^CLOSE|^NO|^OK/.test(each));
      if (back && await words() !== here) { await press(back); await page.waitForTimeout(700); }
      if (await words() !== here) return;
    }
  }
  await walk(Number(process.env.DEPTH) || (save ? 3 : 1), ['STORY']);
  console.log(tag, 'screens', count, 'mode', await page.evaluate(() => window.__game.mode));
  await context.close();
}
if (process.env.SAVE_FILE) {
  const found = decodeSave(readFileSync(process.env.SAVE_FILE, 'utf8').trim());
  console.log('SAVE', JSON.stringify(found.identity), 'rep', found.save.rep, 'money', found.save.money);
  await visit('own', found.save);
} else {
  await visit('fresh', null);
  await visit('mid', STORY);
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
