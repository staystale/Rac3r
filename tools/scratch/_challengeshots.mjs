// _challengeshots.mjs - pictures of the CHALLENGE row (in EVENTS) and card (?challenges): a 259 rep
// ROOKIE in a Coarsa and a 1100 rep VETERAN, at 390x844 and 844x390, 2x.
// PICS_DIR=dir node tools/scratch/_challengeshots.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.env.PICS_DIR || 'tools/scratch/playtest') + '/';
mkdirSync(OUT, { recursive: true });
const SIZES = [[390, 844], [844, 390]];
const stock = { engine: 1, body: 1, suspension: 1, drivetrain: 1, quality: 3 };
const built = { engine: 6, body: 4, suspension: 5, drivetrain: 5, quality: 8 };
const CASES = [
  { tag: 'rookie-259', rep: 259, car: 'coarsa-c', levels: stock },
  { tag: 'veteran-1100', rep: 1100, car: 'wrz-awd', levels: built },
];
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&streetraces=1&flogger=1'
  + '&menu=1&loadscreen=0&night=0&noaudio=1&storyevents=1&homecars=1&homeclock=1&realtyres=1'
  + '&tyrebrand=1&fluidcool=1&buycars=1&tyrescreens=1&tyrewarehouse=1&clearcards=1&ranks=1'
  + '&challenges=1&worldweather=1&eventforecast=1' + (process.env.EXTRA || '');
const errors = [];
const server = await startServer();
process.on('exit', server.stop);
const browser = await launchBrowser();
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);

for (const one of CASES.filter((each) => !process.env.CASE || each.tag.startsWith(process.env.CASE))) {
  const owned = [{ id: 'c0', carId: one.car, condition: 'good', levels: one.levels }];
  const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 30000, rep: one.rep,
    licences: ['driving'], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc5', 'hw-first'], tried: true,
    started: true, owned, pick: one.car } };
  for (const size of SIZES) {
    const context = await browser.newContext({ viewport: { width: size[0], height: size[1] },
      isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
    }, store);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1${QUERY}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await page.evaluate(() => { window.__game.menu.profile.name = 'G'; });
    await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first()
      .evaluate((el) => el.click());
    await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
      + "&& document.querySelector('.hmenu')", null, { timeout: 400000 });
    await page.waitForTimeout(3000);
    await page.locator('#menu button', { hasText: 'EVENTS' }).first().evaluate((el) => el.click());
    await page.waitForTimeout(900);
    const row = page.locator('#menu button', { hasText: 'CHALLENGE' }).first();
    await row.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(500);
    const name = `${OUT}${one.tag}-${size.join('x')}`;
    await page.screenshot({ path: name + '-list.png' });
    await row.evaluate((el) => el.click());
    await page.waitForTimeout(900);
    await page.screenshot({ path: name + '-card.png' });
    await page.locator('#menu button', { hasText: 'MORE INFO' }).first()
      .evaluate((el) => el.click());
    await page.waitForTimeout(700);
    await page.screenshot({ path: name + '-more.png', fullPage: false });
    await page.evaluate(() => document.querySelector('#menu .tpn, #menu')?.scrollTo?.(0, 9999));
    await page.waitForTimeout(300);
    await page.screenshot({ path: name + '-more2.png' });
    console.log('card words', await page.evaluate(() => document.querySelector('#menu')
      .innerText.replace(/\s+/g, ' ')));
    await context.close();
  }
}
await browser.close();
console.log(errors.length ? 'PAGE ERRORS ' + errors.length : 'ok 0 page errors');
