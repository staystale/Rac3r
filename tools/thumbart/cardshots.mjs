// tools/thumbart/cardshots.mjs - THE TRACK-SELECT CARDS OF SOME LEVELS (the pictures' samples), at
// both phone sizes: TEST MODE, each sample's category, the card scrolled into view; a whole-screen
// picture and one of the card, written to OUT (default ./dp-cards) as <WxH>-<level id>.png, with
// the text-overlap check of the mini line against the card's text.
//   CHECK_PORT=8097 OUT=dir node tools/thumbart/cardshots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = path.resolve(process.env.OUT || 'dp-cards');
const SAMPLES = [
  { id: 'castle-cum', category: 'CIRCUITS', card: 'Castle Kum' },
  { id: 'turini-2', category: 'RALLY STAGES', card: 'Hairpin Hullabaloo' },
  { id: 'dakar-1', category: 'RALLY STAGES', card: 'Sahel Sunrise' },
  // with the mini line: a circuit, a stage, an oval, a test ground
  { id: 'monza', category: 'F1 CIRCUITS', card: 'Monzarella' },
  { id: 'sweaty-lamb', category: 'RALLY STAGES', card: 'Sweaty Lamb' },
  { id: 'stock-car', category: 'OVALS', card: 'Stock Car' },
  { id: 'sandbox', category: 'TEST GROUNDS', card: 'Surface Sandbox' },
  { id: 'nordschlep', category: 'WORLD CIRCUITS', card: 'Nerdburgring' },
  // a generated stage, a WRC stage, a hill climb, the Test Centre, the endless roads' sceneries
  { id: 'stage-llanfairsheepdip', category: 'RALLY STAGES', card: 'Llanfair' },
  { id: 'ouninpohja', category: 'RALLY STAGES', card: 'Ouninpoo' },
  { id: 'spikes-peak', category: 'HILL CLIMBS', card: 'Spikes' },
  { id: 'testcentre', category: 'TEST GROUNDS', card: 'TEST CENTRE', query: '&tcmap=1' },
  { id: 'hw-canyon', category: 'ENDLESS ROADS', card: 'DEAF VALLEY' },
  // a road layout: the scenery's card first, then the road's
  { id: 'hw-countryside-twisty', category: 'ENDLESS ROADS', via: 'COUNTRYSIDE',
    card: 'SINGLE LANE' },
]
  .filter((sample) => !process.env.ONLY || process.env.ONLY.split(',').includes(sample.id));
const SIZES = [[844, 390], [390, 844]];
// ms for the shipped thumbnails to be read and the card to paint
const SETTLE_MS = 6000;

fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let failures = 0;
for (const [width, height] of SIZES) {
  for (const sample of SAMPLES) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1&guide=0&menu=1${sample.query || ''}`);
    await page.waitForFunction('window.__game', null, { timeout: 30000 });
    await page.waitForTimeout(SETTLE_MS);
    await page.locator('button', { hasText: 'TEST MODE' }).first().click({ force: true });
    await page.locator('button.cat', { hasText: sample.category }).first()
      .click({ force: true });
    if (sample.via) {
      await page.locator('button.card', { hasText: sample.via }).first().click({ force: true });
    }
    const card = page.locator('button.card', { hasText: sample.card }).first();
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const file = `${width}x${height}-${sample.id}`;
    await page.screenshot({ path: path.join(OUT, file + '.png') });
    await card.screenshot({ path: path.join(OUT, file + '-card.png') });
    // the text-overlap check: the mini line's box against every line of the card's text
    const overlaps = await card.evaluate((root) => {
      const shape = root.querySelector('.shape svg');
      if (!shape) return 'no mini line';
      const mark = shape.getBoundingClientRect(), cardBox = root.getBoundingClientRect();
      const found = [];
      for (const span of root.querySelectorAll('.ftx span')) {
        const range = document.createRange();
        range.selectNodeContents(span);
        for (const rect of range.getClientRects()) {
          const hits = rect.left < mark.right && mark.left < rect.right
            && rect.top < mark.bottom && mark.top < rect.bottom;
          if (hits) found.push(span.textContent + ' overlaps the line');
          if (rect.right > cardBox.right + 0.5 || rect.left < cardBox.left - 0.5) {
            found.push(span.textContent + ' leaves the card by '
              + Math.round(Math.max(rect.right - cardBox.right, cardBox.left - rect.left)) + ' px');
          }
        }
      }
      return found.length ? found.join('; ') : 'none';
    });
    console.log(file, 'text overlap:', overlaps);
    const box = await card.locator('canvas').first().boundingBox();
    console.log(file, 'card canvas css px', Math.round(box.width), 'x', Math.round(box.height),
      'page errors:', errors.length ? errors.join(' | ') : 'none');
    failures += errors.length;
    await context.close();
  }
}
await browser.close();
server.stop();
console.log('OUT', OUT);
process.exit(failures ? 1 : 0);
