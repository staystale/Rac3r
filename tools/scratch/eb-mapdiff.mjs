// eb-mapdiff.mjs - THE OTHER LEVELS' MINIMAPS ARE UNCHANGED (?tcminimap): a circuit and a stage loaded with and
// without &tcminimap=1&tcmap=1 (the car still, solo): the minimap window's picture, byte for byte.
// node tools/scratch/eb-mapdiff.mjs <outdir>   (CHECK_PORT; one browser)
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
let bad = 0;
for (const size of [[844, 390], [390, 844]]) for (const level of ['thruston', 'sweaty-lamb']) {
  const shots = [];
  for (const [label, query] of [['off', ''], ['on', '&tcmap=1&tcminimap=1']]) {
    const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto(srv.url + `/?pc=1&touch=1&guide=0&menu=0&rules=0&level=${level}&seed=5${query}`);
    await page.waitForFunction('window.__game', null, { timeout: 60000 });
    await page.mouse.click(size[0] / 2, size[1] / 2);
    await page.waitForTimeout(4000);
    const path = `${out}/${level}-${size[0]}x${size[1]}-${label}.png`;
    await page.screenshot({ path, clip: { x: 0, y: 0, width: 190, height: 260 } });
    shots.push(readFileSync(path));
    if (errors.length) console.log('PAGEERROR', level, label, errors[0]);
    await ctx.close();
  }
  // (a picture of nothing proves nothing: the window must show a road, so be more than a flat fill)
  const same = shots[0].equals(shots[1]) && shots[0].length > 5000;
  if (!same) bad++;
  console.log(level, size.join('x'), same ? 'IDENTICAL' : 'DIFFERENT', shots[0].length, shots[1].length);
}
console.log('mapdiff', bad ? 'FAIL' : 'OK');
await browser.close();
srv.stop();
process.exit(bad ? 1 : 0);
