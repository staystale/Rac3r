// n31-visible.mjs - which sticker spots SHOW on each car, from the real renderer: each roster car
// drawn bare and with one sticker on each spot in turn; the spot is visible where the picture
// differs. Prints "VISIBLE {car: {spot: pixels}}"; src/stickervisible.ts is made from it.
// node tools/scratch/n31-visible.mjs
import { gotoGame, launchBrowser, startServer } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await gotoGame(page, server.url + '/?touch=1&guide=0&story=1&storyhub=1&stickers=1&cars26=1&cars27=1');
await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
await page.waitForTimeout(4000);
const table = await page.evaluate(async () => {
  const C = await import('/src/cars.ts');
  const g = window.__game, out = {};
  const pixels = (spec) => {
    const pic = g.renderer.pixelCarWithWheels(spec).c;
    return pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data;
  };
  for (const row of C.ROSTER) {
    const bare = pixels(C.applyLivery(C.spec(row.id), { stickers: {} }));
    out[row.id] = {};
    for (const { id } of (await import('/src/stickers.ts')).STICKER_SPOTS) {
      const dressed = pixels(C.applyLivery(C.spec(row.id), { stickers: { [id]: 'castrait' } }));
      let different = 0;
      for (let at = 0; at < bare.length; at += 4) {
        if (bare[at] !== dressed[at] || bare[at + 1] !== dressed[at + 1]
          || bare[at + 2] !== dressed[at + 2]) different++;
      }
      out[row.id][id] = different;
    }
  }
  return out;
});
console.log('VISIBLE ' + JSON.stringify(table));
console.log('page errors ' + errors.length + ' ' + errors.slice(0, 3).join(' | '));
await browser.close();
server.stop();
