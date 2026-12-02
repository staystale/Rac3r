// _aiupshot.mjs - ?aiupgrades in the real game: TEST MODE > CIRCUITS > a track, the setup SOLO
// (no AI UPGRADES row) then VS AI (the row under AI CARS), LAUNCH with it ON; the grid's AI cars'
// looks and levels printed, and photos: setup solo, setup VS AI, the grid. Starts its own server
// (CHECK_PORT). RAC3R_QUERY adds switches (e.g. upgradelooks=1).
// node tools/scratch/_aiupshot.mjs [card index 4] [W 390] [H 844]
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const [cardArg = '4', widthArg = '390', heightArg = '844'] = process.argv.slice(2);
const OUT = 'tools/scratch/_aiup-';
const server = await startServer();
const browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: +widthArg, height: +heightArg },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(server.url + '/?touch=1&menu=1&guide=0&aiupgrades=1' + extraQuery());
  await page.waitForSelector('#menu button', { timeout: 30000 });
  await page.waitForTimeout(1200);
  const tap = async (text) => {
    await page.waitForTimeout(600);
    await page.locator('#menu button', { hasText: text }).first().click();
  };
  const rowShown = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .some((b) => /AI UPGRADES/.test(b.textContent || '') && b.offsetParent !== null));
  await tap('TEST MODE');
  await tap('CIRCUITS');
  await page.waitForTimeout(600);
  await page.locator('#menu button.card').nth(+cardArg).click();
  await page.waitForTimeout(800);
  // (a venue with layouts: its first layout)
  for (let i = 0; i < 2; i++) {
    const hasSetup = await page.locator('#menu button', { hasText: 'VS AI' }).count();
    if (hasSetup) break;
    await page.locator('#menu button.card').first().click();
    await page.waitForTimeout(800);
  }
  console.log('solo: AI UPGRADES row shown', await rowShown());
  await page.screenshot({ path: `${OUT}setup-solo-${widthArg}x${heightArg}.png` });
  await tap('VS AI');
  await page.waitForTimeout(600);
  console.log('VS AI: AI UPGRADES row shown', await rowShown());
  await tap('AI UPGRADES: ON');
  await page.screenshot({ path: `${OUT}setup-ai-${widthArg}x${heightArg}.png` });
  await tap('LAUNCH');
  await page.waitForTimeout(3500);
  const field = await page.evaluate(() => window.__game.ai.map((entry) => ({
    id: entry.car.spec.id, looks: entry.car.spec.looks || '', power: entry.car.mods.power,
    mass: entry.car.mods.mass })));
  for (const car of field) {
    console.log(`  ${car.id}: power x${car.power.toFixed(2)} mass x${car.mass.toFixed(3)} looks ${car.looks}`);
  }
  await page.mouse.click(+widthArg / 2, +heightArg / 2);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}grid-${widthArg}x${heightArg}.png` });
  console.log(errors.join('; ') || 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
