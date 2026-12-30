// _setuprows.mjs <out.png> - the Test race setup with VS AI on, the whole panel (upright phone); then
// the TYRE WARMER row on each choice: the tyres of your car and of the rivals as the race is laid out
import { startServer, launchBrowser } from '../lib/browser.mjs';

const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 440, height: 1500 },
  deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
page.setDefaultTimeout(240000);
await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=1&noaudio=1&loadscreen=0&story=0&testlimits=1&rankslider=1&careerramp=1`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 240000 });
await page.waitForTimeout(3000);
if (await page.locator('button.tapbtn').count()) {
  await page.locator('button.tapbtn').first().click({ force: true, noWaitAfter: true });
}
await page.waitForTimeout(3000);
for (const words of ['TEST MODE', 'CIRCUITS', 'CASTLE KUM', 'VS AI']) {
  const isHit = await page.evaluate((text) => {
    const hit = [...document.querySelectorAll('button')].find((button) => button.offsetParent
      && button.textContent.toUpperCase().includes(text));
    hit?.click();
    return !!hit;
  }, words);
  console.log(words, isHit);
  await page.waitForTimeout(1500);
}
await page.screenshot({ path: process.argv[2] || 'setuprows.png' });
for (const words of ['OFF', 'COOL30', 'WARM60', 'HOT90']) {
  await page.evaluate((text) => {
    const hit = [...document.querySelectorAll('button')].filter((button) => button.offsetParent
      && button.textContent.toUpperCase().replace('°', '') === text).at(-1);
    hit?.scrollIntoView({ block: 'center' });
    hit?.click();
  }, words);
  await page.waitForTimeout(500);
  await page.screenshot({ path: (process.argv[2] || 'setuprows.png').replace('.png', `-${words}.png`) });
  const heats = await page.evaluate(async () => {
    const { setTestWarmer, testWarmerHeat, armTestWarmers } = await import('/src/game/warmgrid.ts');
    armTestWarmers();
    const chosen = testWarmerHeat();
    window.__game.menu.api.launch('castle-cum', 'civvic-fk8', { ai: 5, laps: 1 });
    await new Promise((done) => setTimeout(done, 1500));
    const state = window.__game.state ?? window.__game;
    const read = (car) => Math.round(car?.tyreT?.[0] ?? -99);
    setTestWarmer(chosen);
    return { chosen: chosen ?? null, you: read(state.car), rivals: (state.ai ?? []).map((each) => read(each.car)) };
  }).catch((err) => String(err).slice(0, 200));
  console.log('HEATS', words, JSON.stringify(heats));
  if (words !== 'HOT90') {
    await page.goto(page.url());
    await page.waitForFunction('window.__game && window.__game.level');
    await page.waitForTimeout(3000);
    await page.locator('button.tapbtn').first().click({ force: true, noWaitAfter: true })
      .catch(() => {});
    await page.waitForTimeout(3000);
    for (const next of ['TEST MODE', 'CIRCUITS', 'CASTLE KUM', 'VS AI']) {
      await page.evaluate((text) => [...document.querySelectorAll('button')].find((button) =>
        button.offsetParent && button.textContent.toUpperCase().includes(text))?.click(), next);
      await page.waitForTimeout(1500);
    }
  }
}
await browser.close();
server.stop?.();
process.exit(0);
