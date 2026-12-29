// _homerackshots.mjs - the TYRE RACK screen at 440x746 at the caravan, flat and semi, ?racksbycars off
// and on, and what size a car and a stack are there (css px).
// node tools/scratch/_homerackshots.mjs <out dir> [ids] [night]    env: CONFIGS=2:6,4:12 ONLY_ON=1
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'homerack') + '/';
const IDS = (process.argv[3] || 'caravan,flat,semi').split(',');
const NIGHT = process.argv[4] === 'night' ? 1 : 0;
const CONFIGS = (process.env.CONFIGS || '2:6,4:12').split(',').map((one) => one.split(':').map(Number));
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const TYRES = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];
const storeOf = (cars, sets) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000,
  rep: 4, licences: ['driving'], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: cars }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]),
    uses: i * 3 })),
  rack: Array.from({ length: sets }, (unused, i) => ({ tyre: TYRES[i % TYRES.length],
    wear: [0, 0.3, 0.7, 0.95].map((w) => Math.min(0.98, (w + i * 0.13) % 1)) })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of IDS) for (const on of (id === 'caravan' ? [0] : process.env.ONLY_ON ? [1] : [0, 1]))
  for (const [cars, sets] of CONFIGS) {
    const context = await browser.newContext({ viewport: { width: 440, height: 746 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await context.addInitScript((store) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify(store));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 13 * 3600));
    }, storeOf(cars, sets));
    const page = await context.newPage();
    page.setDefaultTimeout(300000);
    page.on('pageerror', (err) => errors.push(`${id}: ${err}`));
    const shown = id === 'caravan' ? '' : `&homeshow=${id}`;
    await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
      + `&storyhub=1&storybank=1&storymoney=1&storycosts=1&homecars=1&homeclock=1&tyrescreens=1`
      + `&realtyres=1&tyrebrand=1&night=${NIGHT}${shown}${on ? '&racksbycars=1' : ''}`);
    await page.waitForFunction('window.__game && window.__game.menu');
    await page.waitForTimeout(2000);
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    const levelId = id === 'caravan' ? 'storyhub' : 'storyhub-' + id;
    await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
      + "&& document.querySelector('.hmenu')");
    await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
    await page.waitForTimeout(3000);
    const press = async (text) => {
      await page.locator('#menu button:visible', { hasText: text }).first()
        .evaluate((el) => el.click());
      await page.waitForTimeout(1500);
    };
    await press(/^GARAGE/);
    await press(/TYRE RACK/);
    await page.waitForTimeout(3000);
    const ppm = await page.evaluate(() => window.__game.renderer.PPM);
    const tag = `${OUT}${id}-${on ? 'on' : 'off'}-${cars}c${sets}s${NIGHT ? '-night' : ''}`;
    console.log(tag, 'PPM css px/m', ppm.toFixed(2), 'car 4.2 m =', (ppm * 4.2).toFixed(0),
      'px, stack 0.96 m =', (ppm * 0.96).toFixed(0), 'px');
    await page.screenshot({ path: tag + '.png' });
    await context.close();
  }
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
