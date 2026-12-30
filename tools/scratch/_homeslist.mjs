// _homeslist.mjs - the HOMES list's end and the Carstle's page at 440x746, for the eye.
// OUT=<folder> node tools/scratch/_homeslist.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { stockLevels } from '../../src/carlevels.ts';

const out = process.env.OUT || '.', server = await startServer(), browser = await launchBrowser();
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 450000, rep: 1510,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true, owned: [{ id: 'c1',
    carId: 'lanced-evo6', condition: 'fair', levels: stockLevels('lanced-evo6'), uses: 0 }] } };
const end = async (code) => { await browser.close(); server.stop?.(); process.exit(code); };
setTimeout(() => { console.log('HARD END'); end(3); }, 240000);
const page = await browser.newPage({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true });
page.setDefaultTimeout(90000);
page.on('pageerror', (err) => console.log('PAGE ERROR', String(err).slice(0, 200)));
await page.addInitScript((data) => {
  localStorage.setItem('carsim.story.v1', JSON.stringify(data));
}, store);
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&menu=1`);
await page.waitForFunction('window.__game && window.__game.menu');
const tap = async (words) => {
  const hit = await page.evaluate((text) => {
    const found = [...document.querySelectorAll('button')].find((each) => each.offsetParent
      && each.textContent.toUpperCase().includes(text));
    found?.scrollIntoView({ block: 'center' });
    found?.click();
    return !!found;
  }, words);
  console.log(words, hit);
  await page.waitForTimeout(2500);
};
await page.mouse.click(220, 373);
await page.waitForTimeout(1500);
await tap('STORY');
await page.waitForFunction("document.querySelector('.hmenu')");
await page.waitForTimeout(8000);
await tap('LATER');
await tap('HOMES · SAVE');
await tap('HOMES');
await page.evaluate(() => [...document.querySelectorAll('button')].at(-1).scrollIntoView());
await page.screenshot({ path: out + '/homes-end.png' });
await tap('THE CARSTLE');
await page.waitForTimeout(4000);
await page.screenshot({ path: out + '/homes-carstle.png' });
await end(0);
