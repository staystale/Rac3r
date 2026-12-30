// _n53pics.mjs - pictures of the own cards (?owncards): a home alone, two homes, one offer, three
// offers, the events card without the home line; each card of the chain is shot as it opens, then
// put away with LATER. CHECK_PORT=n PICS=dir node tools/scratch/_n53pics.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n53pics/';
mkdirSync(OUT, { recursive: true });
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'ards storypaint hwbonus homeclock worldweather morecircuits moreevents repladder firstrun '
  + 'earlyevents eventlimit frontrunners rivalmix2 repgrid trophyset milestones ardstest advlicence '
  + 'repfloor newevents homebuy stickers deals owncards').split(' ').map((name) => '&' + name
  + '=1').join('') + '&menu=1&loadscreen=0&noaudio=1&flyfields=0';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const saveOf = (rep, told, cards) => ({ v: 1, diff: 'game', money: 3000, rep,
  licences: ['driving', 'ards', 'advanced'], pick: 'yawris-xp90',
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: LV }],
  done: ['tc5', 'hw-first'], tried: true, started: true, opened: [], told, cards,
  market: { seed: 4242, bought: [], saved: [] } });
const TOLD = { rep: 125, licences: ['driving', 'ards', 'advanced'] };
// (offers: how many sponsor offers wait, all untold)
const CASES = {
  home: { save: saveOf(520, { ...TOLD, rep: 520 }, { homes: [], offers: [] }), offers: 0 },
  homes: { save: saveOf(720, { ...TOLD, rep: 720 }, { homes: [], offers: [] }), offers: 0 },
  offer: { save: saveOf(520, { ...TOLD, rep: 520 }, { homes: ['flat'], offers: [] }), offers: 1 },
  offers: { save: saveOf(520, { ...TOLD, rep: 520 }, { homes: ['flat'], offers: [] }), offers: 3 },
  events: { save: saveOf(520, { ...TOLD, rep: 250 }, { homes: [], offers: [] }), offers: 0 },
};
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

/** Clicks the first visible button whose text contains the words. */
async function tap(page, words, wait = 900) {
  const found = await page.evaluate((text) => {
    const button = [...document.querySelectorAll('#menu button')].find((each) => each.offsetParent
      && each.innerText.includes(text));
    if (button) button.click();
    return !!button;
  }, words);
  if (!found) throw new Error('no button ' + words);
  await page.waitForTimeout(wait);
}

/** Puts the wanted number of untold offers in the save (today's roll already made). */
async function putOffers(page, count) {
  await page.evaluate(async (many) => {
    const { storyStore, autoSave } = await import('/src/story/store.ts');
    const { newDeals, rollOffer } = await import('/src/story/dealoffers.ts');
    const { storyDay, seededRandom } = await import('/src/story/storyday.ts');
    const save = storyStore().save, state = save.deals ?? (save.deals = newDeals());
    const today = storyDay(), random = seededRandom(today.seed);
    state.day = today.day;
    state.offers = [];
    for (let tries = 0; state.offers.length < many && tries < 40; tries += 1) {
      const offer = rollOffer(random, save.rep, state, today.day);
      if (offer && !state.offers.some((each) => each.brand === offer.brand)) {
        state.offers.push(offer);
      }
    }
    autoSave();
  }, count);
}

for (const size of [{ width: 440, height: 746 }, { width: 844, height: 390 }]) {
  for (const [name, spec] of Object.entries(CASES)) {
    const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
      deviceScaleFactor: 2 });
    await context.addInitScript((arg) => {
      localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
      localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
    }, spec.save);
    const page = await context.newPage();
    page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.log('CONSOLE', msg.text().slice(0, 300));
    });
    page.on('requestfailed', (req) => console.log('REQFAIL', req.url().slice(0, 120)));
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 240000 });
    await page.waitForTimeout(3000);
    await tap(page, 'STORY', 800);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(3500);
    await putOffers(page, spec.offers);
    await tap(page, 'EVENTS');
    await tap(page, 'BACK TO THE GARAGE', 600);
    for (let index = 1; index <= 4; index += 1) {
      await page.waitForTimeout(1200);
      const text = await page.evaluate(() => (document.querySelector('.mstone')?.innerText || '')
        .replace(/\s+/g, ' '));
      if (!text) break;
      const file = OUT + 'n53-' + name + '-' + index + '-' + size.width + 'x' + size.height;
      await page.screenshot({ path: file + '.png' });
      console.log(name, size.width + 'x' + size.height, index, '|', text, '| buttons', await page
        .evaluate(() => [...document.querySelectorAll('.mstone button')].map((each) => {
          const box = each.getBoundingClientRect();
          return each.innerText + ' h' + Math.round(box.height) + ' bottom' + Math.round(box.bottom);
        }).join(' ')));
      await tap(page, 'LATER', 700);
    }
    await context.close();
  }
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
