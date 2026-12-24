// _gm5bonus.mjs - ?hwbonus: pictures of the pre-run panel's TARGET row and the results' TIME /
// TIME BONUS lines at 844x390 and 390x844. The finish is forced: the flow's clock is set to 0.85
// of the target and its finish line moved to the car, so the next step ends it as a finish.
// node tools/scratch/_gm5bonus.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = new URL('./gm5-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&hwtraffic=1&storycosts=1&hwbonus=1'
  + '&menu=1&loadscreen=0&noaudio=1';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 4,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } }],
  done: ['tc5', 'hw-first'], tried: true, started: true } };
const DAY_S = 86400;

for (const [width, height] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
    localStorage.setItem('carsim.clock.v1', String(arg.seconds));
  }, { store, seconds: 9 * DAY_S + 12 * 3600 });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${width}x${height}: ${err}`));
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /^EVENTS/ }).first().click();
  await page.waitForTimeout(900);
  await page.locator('#menu button', { hasText: 'HIGHWAY RUN' }).first().click();
  await page.waitForTimeout(900);
  await page.locator('#menu button.cat').first().click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}panel-${width}x${height}.png` });
  const text = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  console.log(`${width}x${height} panel: ${/TARGET [0-9:]+/.exec(text) || 'NO TARGET ROW'}`);
  await page.locator('#menu button', { hasText: /START RUN/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'highway'",
    null, { timeout: 300000 });
  await page.waitForTimeout(12000);
  const forced = await page.evaluate(async () => {
    const run = (await import('/src/story/storyrun.ts')).storyRunNow();
    const flow = (await import('/src/game/state.ts')).hwFlow();
    if (!run || !flow) return 'no run or flow';
    flow.t = run.version.target * 0.85;
    flow.finish.s = 0;
    return 'target ' + run.version.target;
  });
  console.log(`${width}x${height} forced: ${forced}`);
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}results-${width}x${height}.png` });
  const results = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  console.log(`${width}x${height} results: ${results.slice(0, 400)}`);
  await context.close();
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
await browser.close();
await server.close?.();
process.exit(errors.length ? 1 : 0);
