// _n28unlock.mjs - pictures of the unlock card (?newevents): several events (+MORE), licences, a
// a career step with a home, the first-run flood, and one event (the card opened directly,
// as no rep step opens a single event); SHOW ME is pressed on the first. Both sizes.
// CHECK_PORT=8191 PICS=dir node tools/scratch/_n28unlock.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n44-pics/';
mkdirSync(OUT, { recursive: true });
// (LINKQ: a link's own switches, a=1,b=1, instead of the list here)
const LINK = process.env.LINKQ ? '&' + process.env.LINKQ.replaceAll(',', '&')
  + '&flyfields=0&menu=1&loadscreen=0&noaudio=1' : ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents ards '
  + 'storypaint hwbonus homeclock worldweather morecircuits moreevents repladder firstrun '
  + 'earlyevents eventlimit frontrunners rivalmix2 repgrid trophyset milestones ardstest advlicence '
  + 'repfloor newevents').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0&noaudio=1';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const saveOf = (rep, licences, told) => ({ v: 1, diff: 'game', money: 3000, rep, licences,
  pick: 'yawris-xp90', owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first', ...(rep > 700 ? ['step-700'] : [])], tried: true, started: true,
  opened: [], told,
  market: { seed: 4242, bought: [], saved: [] } });
const CASES = {
  events6: saveOf(50, ['driving'], { rep: 5, licences: ['driving'] }),
  licence: saveOf(50, ['driving', 'advanced'], { rep: 50, licences: ['driving'] }),
  ards: saveOf(125, ['driving', 'ards'], { rep: 100, licences: ['driving'] }),
  step: saveOf(700, ['driving', 'ards', 'advanced'], { rep: 600, licences: ['driving', 'ards',
    'advanced'] }),
  flood: saveOf(5, ['driving'], { rep: 0, licences: ['driving'] }),
  one: saveOf(50, ['driving'], { rep: 50, licences: ['driving'] }),
};
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

/** Clicks the first visible button whose text contains the words. */
async function tap(page, words, wait = 900) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 8000,
      noWaitAfter: true });
  } catch (error) {
    const found = await page.evaluate((text) => {
      const button = [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent
        && each.innerText.includes(text));
      if (button) button.click();
      return !!button;
    }, words);
    if (!found) throw new Error('no button ' + words);
  }
  await page.waitForTimeout(wait);
}

for (const size of (process.env.ONLY844 ? [{ width: 844, height: 390 }] : [{ width: 390, height: 660 }, { width: 844, height: 390 }])) {
  for (const [name, save] of Object.entries(CASES)) {
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    }, save);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
    await page.waitForTimeout(3000);
    await tap(page, 'STORY', 800);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(3500);
    const file = OUT + 'unlock-' + name + '-' + size.width + 'x' + size.height;
    if (name === 'one') {
      await page.evaluate(async () => {
        const { openUnlockCard } = await import('/src/menu/unlockcard.ts');
        const { wordsOfUnlocks } = await import('/src/story/newevents.ts');
        const menu = Object.assign({}, window.__game.menu, { root: document.querySelector('#menu') });
        openUnlockCard(menu, { home() {}, code() {}, restart() {} },
          wordsOfUnlocks([{ key: 'event:sheepdog-trials', kind: 'event', name: 'SHEEPDOG TRIALS' }],
            null));
      });
    } else {
      await page.screenshot({ path: file + '-home.png' });
      await tap(page, 'EVENTS');
      await tap(page, 'BACK TO THE GARAGE', 600);
    }
    await page.waitForTimeout(700);
    await page.screenshot({ path: file + '.png' });
    const text = await page.evaluate(() => (document.querySelector('.mstone')?.innerText || 'NO CARD')
      .replace(/\s+/g, ' '));
    console.log(name, size.width + 'x' + size.height, '|', text, '| buttons', await page.evaluate(() =>
      [...document.querySelectorAll('.mstone button')].map((each) => {
        const box = each.getBoundingClientRect();
        return each.innerText + '@' + Math.round(box.bottom);
      }).join(' ')));
    if (name === 'events6') {
      await tap(page, 'SHOW ME');
      await page.screenshot({ path: file + '-showme.png' });
      const home = await page.evaluate(() => document.querySelector('#menu h2')?.innerText);
      console.log('SHOW ME leads to', home);
    }
    await context.close();
  }
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
