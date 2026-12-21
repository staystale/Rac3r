// fx-licshots.mjs - the Story mission list with missions 1-2 passed (a seeded save) and with the
// licence held, at both sizes. node tools/scratch/fx-licshots.mjs <outdir>
import { startServer, launchBrowser } from '../lib/browser.mjs';
const outDir = process.argv[2];
const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let bad = 0;
const seed = (done, licences) => ({ v: 1, backedOut: false, save: { v: 1, diff: 'game', money: 2200,
  rep: 0, licences, owned: [], done, tried: true, started: true } });
for (const [W, H] of [[844, 390], [390, 844]]) {
  for (const [tag, store] of [['pass12', seed(['tc1', 'tc2'], [])],
    ['licence', seed(['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], ['driving'])]]) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(String(err)));
    await page.goto(srv.url + '/?touch=1&menu=1&guide=0&story=1&tcmissions2=1&tcexaminer=1&tclayout4=1');
    await page.evaluate((value) => localStorage.setItem('carsim.story.v1', JSON.stringify(value)), store);
    await page.reload();
    await page.waitForSelector('#menu button', { timeout: 30000 });
    const tap = async (text) => { await page.waitForTimeout(700);
      await page.locator('#menu button', { hasText: text }).first().click(); await page.waitForTimeout(500); };
    await tap('STORY');
    await tap('DRIVING TEST');
    await page.waitForTimeout(500);
    console.log(W + 'x' + H, tag, (await page.locator('#menu').innerText()).replace(/\s+/g, ' '));
    console.log('  colours', JSON.stringify(await page.locator('#menu button.cat').evaluateAll(
      (els) => els.map((el) => [el.className, getComputedStyle(el.querySelector('.nm')).color]))));
    await page.screenshot({ path: `${outDir}/fx-list-${tag}-${W}x${H}.png` });
    if (errs.length) { console.log('ERRORS', errs.join(' | ')); bad++; }
    await ctx.close();
  }
}
await browser.close();
await srv.stop?.();
process.exit(bad ? 1 : 0);
