// _homepages.mjs - the HOMES page, a home's VIEW card and the BUY sheet (?homebuy), as the phone
// shows them: STORY, MORE, HOMES, the flat's row, BUY. Pictures at 440x746 and 844x390.
// node tools/scratch/_homepages.mjs <out dir> [home id flat] [rep 534] [money 15000]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'homepages') + '/', HOME = process.argv[3] || 'flat';
const REP = Number(process.argv[4] || 534), MONEY = Number(process.argv[5] || 15000);
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: MONEY, rep: REP,
  licences: ['driving'], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5'], tried: true, started: true,
  owned: Array.from({ length: 5 }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 5) % POOL.length],
    condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i })),
  rack: Array.from({ length: 8 }, () => ({ tyre: 'all-season', wear: [0.2, 0.2, 0.3, 0.3] })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of (process.env.SIZES || '440x746,844x390').split(',')
  .map((size) => size.split('x').map(Number))) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  // (the start save goes in once: a reload must find the save the game wrote)
  await context.addInitScript((number) => {
    if (number && !localStorage.getItem('carsim.profile.v1')) {
      localStorage.setItem('carsim.profile.v1', JSON.stringify({ raceNum: number, name: 'RACER' }));
    }
  }, Number(process.env.RACENUM || 0));
  await context.addInitScript((data) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    }
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${width}: ${err}`));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
    + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&repladder=1&trophyhome=1'
    + '&trophyset=1&homebuy=1' + (process.env.EXTRA || ''));
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(6000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 }).catch(async (err) => {
    console.log('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#menu button')].map((b) => b.textContent.slice(0, 30)))), String(errors));
    throw err;
  });
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  const shot = async (name) => {
    await page.waitForTimeout(Number(process.env.SHOTWAIT || 2500));
    await page.screenshot({ path: `${OUT}${name}-${width}x${height}.png` });
    console.log('shot', name, width);
  };
  await page.locator('#menu button', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#menu button', { hasText: /^HOMES/ }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^FLAT/i }).first().click();
  await page.waitForFunction("window.__game.level.id === 'storyhub-flat' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  await page.locator('#menu button', { hasText: /^BUY/ }).first().click();
  await page.locator('#menu button', { hasText: /MORTGAGE/ }).first().click();
  await page.waitForTimeout(1500);
  // the settlements through the page's own functions (nothing driven), the lines shown, then paid
  const report = await page.evaluate(async () => {
    const [store, bank, high, street, ev, costs, results, evs] = await Promise.all([
      import('/src/story/store.ts'), import('/src/story/bank.ts'),
      import('/src/story/highwayrun.ts'), import('/src/story/streetrace.ts'),
      import('/src/story/eventrun.ts'), import('/src/story/runcosts.ts'),
      import('/src/menu/storyresults.ts'), import('/src/story/events.ts')]);
    const save = store.storyStore().save;
    save.money = 30000;
    bank.takeLoan(save, 'short');
    const now = Date.now(), day = { hour: 12, isNight: false };
    const event = evs.EVENTS.find((each) => each.rep <= save.rep) ?? evs.EVENTS[0];
    const versions = { highway: high.offersNow(now, save)[0],
      street: street.streetOffers(now, save, day)[0],
      event: ev.eventVersionOf(event, 0, ev.nextSeasonOf(save, event)) };
    const out = {}, menu = document.querySelector('#menu');
    for (const [kind, version] of Object.entries(versions)) {
      const ledger = costs.newLedger();
      ledger.place = 1;
      const settled = costs.settlementOf(save, version, ledger, 'finish');
      const before = save.money;
      const holder = document.createElement('div');
      holder.className = 'pane';
      holder.id = 'resultsshot-' + kind;
      holder.style.cssText = 'position:fixed;left:8px;right:8px;top:20%;z-index:99;padding:12px;'
        + 'background:#1b1b22';
      holder.innerHTML = '<div class="sub">' + kind.toUpperCase() + ' RESULTS</div>';
      results.addCostLines(holder, settled);
      menu.appendChild(holder);
      const paid = kind === 'highway' ? high.payRun(save, version)
        : kind === 'street' ? street.payStreet(save, version, 1)
          : ev.payEvent(save, event, 0, 1, [], 0);
      out[kind] = { pay: settled.pay, loan: settled.loanShare, mortgage: settled.mortgageShare,
        previewKept: settled.pay - settled.loanShare - settled.mortgageShare,
        reallyKept: save.money - before, owed: save.mortgage?.owed, paid: JSON.stringify(paid) };
    }
    store.autoSave();
    return JSON.stringify(out);
  });
  console.log('settlements', report);
  for (const kind of ['highway', 'street', 'event']) {
    await page.evaluate((id) => {
      for (const node of document.querySelectorAll('[id^=resultsshot-]')) {
        node.style.display = node.id === id ? '' : 'none';
      }
    }, 'resultsshot-' + kind);
    await shot('results-' + kind);
  }
  await page.evaluate(() => document.querySelectorAll('[id^=resultsshot-]').forEach((n) => n.remove()));
  await page.locator('#menu button', { hasText: /^BANK/ }).first().click().catch(() => undefined);
  await shot('bank');
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY/ }).first().click({ timeout: 30000 });
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub-flat' && document.querySelector('.hmenu')",
    null, { timeout: 120000 });
  console.log('after reload', await page.evaluate(() => JSON.stringify({ level: window.__game.level.id,
    mortgage: JSON.parse(localStorage.getItem('carsim.story.v1')).save.mortgage })));
  await shot('after-reload');
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
