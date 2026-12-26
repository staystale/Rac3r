// _freshcareer.mjs - a career restarted from the save code with the link's switches (RAC3R_QUERY):
// STORY, paste the code, home, BUY CARS (how long it takes to open), a first car at FLOGGER,
// EVENTS, the first highway run started, and home again. Pictures and every page error.
//   node tools/scratch/_freshcareer.mjs CODE [OUT]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const CODE = process.argv[2], OUT = process.argv[3] || 'tools/scratch/freshcareer';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
let bad = 0;
for (const [name, width, height] of [['up', 390, 660], ['wide', 844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    bad++;
    console.log('PAGE ERROR', name, error.stack);
  });
  const shot = (tag) => page.screenshot({ path: `${OUT}/${tag}-${name}.png` });
  const words = async (tag) => {
    const text = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
      .map((each) => each.innerText.replace(/\s+/g, ' ') + (each.classList.contains('is-locked')
        ? ' [GREY]' : '')).join(' | '));
    console.log(name, tag, text.slice(0, 900));
    await shot(tag);
  };
  const tap = async (label) => {
    const button = page.locator('#menu button', { hasText: label }).first();
    await button.waitFor({ state: 'attached', timeout: 60000 });
    const began = Date.now();
    // (a tap by script: a loaded PC never lets the drawn button settle)
    await button.evaluate((each) => { each.scrollIntoView({ block: 'center' }); each.click(); });
    await page.evaluate(() => new Promise((done) => setTimeout(done, 200)));
    console.log(name, String(label), 'answered in', Date.now() - began - 200, 'ms');
    await page.waitForTimeout(800);
  };
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(4000);
  await tap(/^STORY/);
  await words('1-story');
  await tap(/PASTE A SAVE CODE/);
  await page.locator('#menu textarea').last().fill(CODE);
  await tap(/^LOAD/);
  await words('2-loaded');
  const resume = page.locator('#menu button', { hasText: /CONTINUE|^PLAY|^GO/ }).first();
  if (!await page.$('.hmenu') && await resume.count()) await resume.evaluate((each) => each.click());
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 600000 });
  await page.waitForTimeout(5000);
  await words('3-home');
  await tap(/^EVENTS/);
  await words('3b-events');
  await tap(/^LICENCES/);
  await words('3c-licences');
  await tap(/BACK/);
  await tap(/BACK/);
  await tap(/BUY CARS/);
  await words('4-buycars');
  await tap(/SWIPE THROUGH/);
  await words('5-flogger');
  await page.locator('#menu .fcard, #menu .pane button', { hasText: /£/ }).first()
    .evaluate((each) => each.click());
  await page.waitForTimeout(1200);
  await words('6-advert');
  const buy = page.locator('#menu button', { hasText: /^BUY/ }).first();
  if (await buy.count()) {
    await buy.evaluate((each) => each.click());
    await page.waitForTimeout(1500);
    const sure = page.locator('#menu button', { hasText: /^(YES|BUY)/ }).first();
    if (await sure.count()) await sure.evaluate((each) => each.click());
    await page.waitForTimeout(3000);
  }
  await words('7-bought');
  console.log(name, 'SAVE', await page.evaluate(() => {
    const { save } = JSON.parse(localStorage.getItem('carsim.story.v1'));
    return JSON.stringify({ money: save.money, rep: save.rep, diff: save.diff,
      owned: save.owned.map((each) => each.carId) });
  }));
  await page.evaluate(() => { document.querySelector('.bcard button.go')?.click(); });
  await context.close();
}
console.log('page errors: ' + bad);
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
