// _listorder.mjs - pictures of every TEST MODE track list, whole, at a phone's width.
// RAC3R_QUERY=<the link's query, commas for &> node tools/scratch/_listorder.mjs
import fs from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = 'tools/scratch/playtest';
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
const press = (page, selector, text) => page.evaluate(([sel, want]) => {
  const found = [...document.querySelectorAll(sel)]
    .find((el) => el.offsetParent && el.textContent.includes(want));
  if (found) found.click();
  return !!found;
}, [selector, text]);
try {
  for (const [width, height] of [[390, 2600], [844, 1500]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    page.on('pageerror', (err) => console.log('PAGE ERROR', err.message));
    await page.goto(`${server.url}/?touch=1&guide=0&rules=0&noaudio=1&menu=1`
      + extraQuery().replace(/&story=1/, ''));
    await page.waitForFunction('window.__game && window.__game.launch', null, { timeout: 120000 });
    await page.waitForTimeout(9000);
    await press(page, 'button', 'TEST MODE');
    for (const name of ['CIRCUITS', 'F1 CIRCUITS', 'WORLD', 'RALLY STAGES', 'HILL CLIMBS',
      'RALLYCROSS', 'SUPER TRUCKS', 'DRIFT', 'OVALS', 'TEST GROUNDS']) {
      await page.waitForTimeout(1200);
      console.log(name, await press(page, 'button.cat', name));
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `${OUT}/order-${name.replace(/ /g, '')}-${width}.png` });
      await press(page, 'button', 'TYPES');
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
