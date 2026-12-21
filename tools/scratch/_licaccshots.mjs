// _licaccshots.mjs - ?story&licacc on the real game: ACCOLADES locked, the pass that earns the
// licence (store.recordPass), the handover pane after the sheet (colour picks), ACCOLADES with the
// card, and the save after. Test data: name PLAYER, number 42. Pictures: tools/scratch/licacc/.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
mkdirSync('tools/scratch/licacc', { recursive: true });
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const say = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + ' ' + extra); if (!ok) bad++; };
for (const [W, H] of [[390, 844], [844, 390]]) {
  const tag = W + 'x' + H;
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (err) => errs.push(String(err)));
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'PLAYER', raceNum: 42 }));
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: false, save: { v: 1,
      diff: 'game', money: 2200, rep: 0, licences: [], owned: [], done: [], tried: true, started: true } }));
  });
  await page.goto(srv.url + '/?touch=1&menu=1&guide=0&story=1&licacc=1');
  await page.waitForSelector('#menu button', { timeout: 60000 });
  await page.waitForTimeout(1500);
  const shot = (name) => page.screenshot({ path: `tools/scratch/licacc/${name}-${tag}.png` });
  const show = (what) => page.evaluate(async (which) => {
    const root = document.getElementById('menu');
    const menu = { root, openedAt: -1e9 };
    if (which === 'accolades') {
      (await import('/src/menu/accolades.ts')).showAccolades(menu, () => {});
    } else {
      const sheet = { id: 'tc5', title: 'THE TEST', pass: true, why: 'done', headline: 'PASSED',
        lines: [{ label: 'DRIVING LICENCE', value: 'EARNED', ok: true }], timeS: 100, next: null, licence: true };
      (await import('/src/menu/missionsheet.ts')).showMissionSheet(menu, sheet,
        { retry() {}, next() {}, missions() {}, menu() {}, launch() {}, levelId: 'testcentre' });
    }
  }, what);
  const tap = async (text) => { await page.waitForTimeout(300);
    await page.locator('#menu button', { hasText: text }).first().click(); await page.waitForTimeout(300); };
  await show('accolades'); await page.waitForTimeout(400);
  say(tag + ' locked line before the licence', (await page.locator('#menu').innerText()).includes('PASS THE DRIVING TEST'));
  await shot('1-accolades-locked');
  const earned = await page.evaluate(async () => (await import('/src/story/store.ts')).recordPass('tc5'));
  say(tag + ' pass earns the licence', earned === true);
  await show('sheet'); await page.waitForTimeout(400); await shot('2-sheet');
  await tap('COLLECT YOUR LICENCE'); await page.waitForTimeout(600); await shot('3-issue');
  const swatches = page.locator('#menu button[aria-label]');
  say(tag + ' 16 swatches', (await swatches.count()) === 16);
  await swatches.nth(2).click(); await swatches.nth(8 + 1).click(); await page.waitForTimeout(300);
  await shot('4-issue-picked');
  await tap('DONE'); await page.waitForTimeout(400);
  say(tag + ' DONE back to the sheet', (await page.locator('#menu').innerText()).includes('PASSED'));
  const store = await page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
  say(tag + ' picks saved', store.card?.helmet === 2 && store.card?.visor === 1, JSON.stringify(store.card));
  await show('accolades'); await page.waitForTimeout(600); await shot('5-accolades-card');
  say(tag + ' card canvas in accolades', (await page.locator('#menu canvas').count()) === 1);
  await tap('CHANGE HELMET'); await page.waitForTimeout(500); await shot('6-change');
  await tap('DONE'); await page.waitForTimeout(400);
  say(tag + ' no page errors', errs.length === 0, errs.join(' | '));
  await ctx.close();
}
await browser.close(); await srv.close?.();
process.exit(bad ? 1 : 0);
