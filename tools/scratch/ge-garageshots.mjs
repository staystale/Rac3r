// ge-garageshots.mjs - the Test garage for a car with a race version, at 844x390 and 390x844, picked
// as its race version by an OLD-format profile (build: true, levels at the race levels) and as its
// road car: the screen text, and each PNG as base64 between markers (for a run on the second PC).
// CHECK_PORT=8191 node tools/scratch/ge-garageshots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
// [car, its race levels, picked as the race version]
const CASES = [['flabia-r5', [7, 7, 8, 8, 8], true], ['flabia-r5', null, false],
  ['fiester-mk7', [6, 6, 7, 6, 8], true], ['nissun-gtarr', [8, 8, 8, 8, 8], true]];
const STATS = ['engine', 'body', 'suspension', 'drivetrain', 'quality'];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [id, race, isBuild] of CASES) {
  for (const [width, height] of [[844, 390], [390, 844]]) {
    const profile = { active: id, build: { [id]: isBuild },
      ...(race ? { levels: { [id]: Object.fromEntries(STATS.map((stat, i) => [stat, race[i]])) } }
        : {}) };
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    await context.addInitScript((saved) => localStorage.setItem('carsim.profile.v1',
      JSON.stringify(saved)), profile);
    const page = await context.newPage();
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0`);
    await page.waitForSelector('#menu button', { timeout: 180000 });
    await page.waitForTimeout(1200);
    const tap = async (text) => {
      await page.locator('#menu button', { hasText: text }).first().click();
      await page.waitForTimeout(900);
    };
    await tap('TEST MODE'); await tap('CIRCUITS');
    await page.locator('#menu button.card').first().click(); await page.waitForTimeout(900);
    await tap('GARAGE');
    await page.waitForTimeout(1500);
    const name = `${id}-${isBuild ? 'build' : 'road'}-${width}x${height}`;
    console.log(name, 'text:', (await page.evaluate(() => document.querySelector('#menu').innerText))
      .replace(/\s+/g, ' ').slice(0, 300));
    console.log(`PNG64:${name}<<` + (await page.screenshot()).toString('base64') + '>>');
    await context.close();
  }
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close();
process.exit(errors.length ? 1 : 0);
