// _fontmeasure.mjs - widths of the menu's pixel faces on a canvas, in font px at a size of 16
import { startServer, launchBrowser } from '../lib/browser.mjs';
const server = await startServer(), browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext()).newPage();
await page.goto(server.url + '/tools/scratch/warehousemock/index.html?realtyres=1');
await page.waitForFunction('window.__ready', null, { timeout: 120000 });
console.log(JSON.stringify(await page.evaluate(async () => {
  await document.fonts.load('700 16px R3Head');
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '700 16px R3Head';
  const out = {};
  for (const word of ['DRY', 'WET', 'GRAVEL+DIRT', 'GRAVEL', 'MUD', 'SAND', 'SNOW', 'MIXED', 'M', 'W', 'I', 'A', '15', 'USED TODAY', 'PAY HERE']) {
    out[word] = ctx.measureText(word).width;
  }
  out.loaded = document.fonts.check('700 16px R3Head');
  return out;
})));
await browser.close(); server.stop();
