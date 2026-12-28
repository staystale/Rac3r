// rankpage.mjs - ?rankslider on the REAL page: TEST MODE, a track, the setup with AI off and on, the
// RIVALS slider at both ends (pictures 440x746 and 844x390), the choice kept over a reload,
// then a race launched at EXPERT: what the drivers were dealt. Page errors are listed.
//   CHECK_PORT=8191 node tools/rankpage.mjs <picture folder> [track text]
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const shotDir = process.argv[2] || join(tmpdir(), 'rank-shots'), TRACK = process.argv[3] || 'THRUSTON';
mkdirSync(shotDir, { recursive: true });
const errors = [];
const srv = await startServer();
const browser = await launchBrowser();
const QUERY = '?touch=1&menu=1&guide=0&rules=0&careerramp=1&cornerpace=1&rankslider=1';

async function open(width, height, storage) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true, ...(storage ? { storageState: storage } : {}) });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await gotoGame(page, srv.url + '/' + QUERY);
  await page.waitForFunction(() => window.__game.mode === 'menu', null, { polling: 250 });
  return { ctx, page };
}
async function tap(page, text) {
  await page.waitForTimeout(700);
  await page.locator('#menu button:visible', { hasText: text }).first().tap({ timeout: 20000 });
}
async function toSetup(page) {
  await page.waitForTimeout(1200);
  await tap(page, 'TEST MODE');
  await tap(page, 'CIRCUITS');
  await page.waitForTimeout(1200);
  const names = await page.locator('#menu button:visible').allInnerTexts();
  console.log('buttons:', names.join(' | ').slice(0, 700));
  await tap(page, TRACK);
  await page.waitForTimeout(1000);
  const next = await page.locator('#menu button:visible').allInnerTexts();
  console.log('after the track:', next.join(' | ').slice(0, 500));
  if (!next.some((text) => text.includes('VS AI'))) await tap(page, next.find((text) => /\w/.test(text) && !/BACK|‹|◀/.test(text)) || TRACK);
  await page.waitForTimeout(900);
}
const sliderState = (page) => page.evaluate(() => {
  const inputs = [...document.querySelectorAll('#menu input[type=range]')];
  const rival = inputs.find((el) => (el.parentElement?.textContent || '').includes('RIVALS'));
  return { sliders: inputs.length, rivals: rival ? +rival.value : null,
    visible: rival ? !!(rival.offsetParent) : false,
    text: rival ? rival.parentElement.parentElement.textContent : null };
});
async function setRank(page, value) {
  await page.evaluate((target) => {
    const rival = [...document.querySelectorAll('#menu input[type=range]')]
      .find((el) => (el.parentElement?.textContent || '').includes('RIVALS'));
    rival.value = String(target);
    rival.dispatchEvent(new Event('input', { bubbles: true }));
    rival.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  await page.waitForTimeout(400);
}
const results = {};
for (const [width, height, label] of [[440, 746, '440x746'], [844, 390, '844x390']]) {
  const { ctx, page } = await open(width, height);
  await toSetup(page);
  results[label + ' solo'] = await sliderState(page);
  await page.screenshot({ path: join(shotDir, `setup-${label}-ai-off.png`) });
  await tap(page, 'VS AI');
  await page.waitForTimeout(500);
  results[label + ' vsai default'] = await sliderState(page);
  await page.screenshot({ path: join(shotDir, `setup-${label}-ai-on-default.png`) });
  await setRank(page, 0);
  await page.screenshot({ path: join(shotDir, `setup-${label}-rookie.png`) });
  await setRank(page, 10);
  results[label + ' expert'] = await sliderState(page);
  await page.screenshot({ path: join(shotDir, `setup-${label}-expert.png`) });
  if (label === '440x746') {
    const state = await ctx.storageState();
    const reopened = await open(width, height, state);
    await toSetup(reopened.page);
    await tap(reopened.page, 'VS AI');
    await reopened.page.waitForTimeout(1500);
    results.afterReload = await sliderState(reopened.page);
    await reopened.page.screenshot({ path: join(shotDir, 'setup-after-reload.png') });
    // launch the race at EXPERT, see what the game says it dealt
    await tap(reopened.page, 'LAUNCH');
    await reopened.page.waitForFunction(() => window.__game.mode === 'session', null,
      { polling: 500, timeout: 120000 });
    await reopened.page.waitForTimeout(3000);
    results.launched = await reopened.page.evaluate(async () => {
      // (the rivals' own settings, found wherever the game holds its cars)
      const seen = new Set(), found = new Set(), walk = (value, depth) => {
        if (!value || typeof value !== 'object' || seen.has(value) || depth > 4) return;
        seen.add(value);
        if (value.drv?.traits) found.add(value.drv.traits);
        for (const key of Object.keys(value).slice(0, 200)) {
          try { walk(value[key], depth + 1); } catch { /* a getter not ready */ }
        }
      };
      walk((await import('/src/game/state.ts')).shared, 0);
      const out = [...found].map(({ skill, pace, cornerGain }) => ({ skill, pace, cornerGain }));
      return out;
    });
    await reopened.ctx.close();
  }
  await ctx.close();
}
console.log(JSON.stringify(results, null, 1));
console.log('page errors:', errors.length, errors.slice(0, 5));
await browser.close();
srv.stop();
