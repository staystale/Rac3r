// ge-wrcgarage.mjs - the Test garage on the WRC class (CLASS RALLY, TYPE WRC) at 844x390 and
// 390x844: every one of its twelve cars in turn (the CAR arrow), the screen text of each, and one
// contact sheet per size as base64 between markers (for a run on the second PC).
// [ACTIVE=wrz-awd BUILD=wrz-awd:wrc LEVEL=8 COUNT=12] CHECK_PORT=8191 node tools/scratch/ge-wrcgarage.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';

const STATS = ['engine', 'body', 'suspension', 'drivetrain', 'quality'];
const ACTIVE = process.env.ACTIVE || 'wrz-awd', BUILD = process.env.BUILD || 'wrz-awd:wrc';
const COUNT = +(process.env.COUNT || 12);
const RACE = Object.fromEntries(STATS.map((stat) => [stat, +(process.env.LEVEL || 8)]));
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const [width, height] of [[844, 390], [390, 844]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true });
  // (BUILD=none: a pure race car, no build to pick)
  const profile = { active: ACTIVE, build: BUILD === 'none' ? {} : { [ACTIVE]: BUILD },
    levels: { [ACTIVE]: RACE } };
  await context.addInitScript((saved) => localStorage.setItem('carsim.profile.v1',
    JSON.stringify(saved)), profile);
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0`);
  await page.waitForSelector('#menu button', { timeout: 240000 });
  await page.waitForTimeout(1200);
  const tap = async (text) => {
    await page.locator('#menu button', { hasText: text }).first().click();
    await page.waitForTimeout(900);
  };
  await tap('TEST MODE'); await tap('CIRCUITS');
  await page.locator('#menu button.card').first().click(); await page.waitForTimeout(900);
  await tap('GARAGE');
  await page.waitForTimeout(1500);
  // (TYPE=SUPERCAR: step the TYPE arrow to that type first)
  for (let at = 0; process.env.TYPE && at < 12; at++) {
    const text = await page.evaluate(() => document.querySelector('#menu').innerText);
    if (text.replace(/\s+/g, ' ').includes('TYPE ◀ ' + process.env.TYPE)) break;
    await page.locator('#menu button', { hasText: '▶' }).nth(1).click();
    await page.waitForTimeout(700);
  }
  const shots = [];
  for (let i = 0; i < COUNT; i++) {
    const text = (await page.evaluate(() => document.querySelector('#menu').innerText))
      .replace(/\s+/g, ' ');
    console.log(`${width}x${height} #${i + 1}:`, text.slice(0, 200));
    shots.push((await page.screenshot()).toString('base64'));
    await page.locator('#menu button', { hasText: '▶' }).nth(2).click();
    await page.waitForTimeout(900);
  }
  await context.close();
  const sheet = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
  const cols = width > height ? 3 : 6, shown = width > height ? 420 : 195;
  await sheet.setContent('<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;'
    + `width:${cols * (shown + 4)}px">` + shots.map((data) => `<img style="width:${shown}px;`
    + `margin:2px" src="data:image/png;base64,${data}">`).join('') + '</body>');
  await sheet.waitForTimeout(500);
  const picture = await sheet.screenshot({ fullPage: true });
  console.log(`PNG64:garage-${width}x${height}<<` + picture.toString('base64') + '>>');
  await sheet.close();
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close();
process.exit(errors.length ? 1 : 0);
