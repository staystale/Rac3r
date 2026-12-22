// _pitmenushots.mjs - THE PIT STOP MENU at phone sizes: opened over the game as a stop opens it
// (every row shown, the tyre list of a car that fits them all), stepped through EVERY tyre choice
// and refuel choice, with a fit report each step - every button and line inside the panel, no
// text cut short (scrollWidth over clientWidth) - and two pictures a size: the first choices and
// the one that reads widest.
// FONT_SCALE=1.5 draws every text of the menu that much bigger (a phone set to large text).
//   CHECK_PORT=<port> node tools/scratch/_pitmenushots.mjs <outdir> <tag>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/pitmenu', TAG = 'after'] = process.argv.slice(2);
const SCALE = +(process.env.FONT_SCALE || 1);
const SIZES = [[390, 844], [360, 780], [412, 915], [844, 390]];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

/** The fit report of the open menu: its pane, what sits outside it or is cut, the widest label. */
const fitReport = () => {
  const pane = document.querySelector('#menu .pane'), box = pane.getBoundingClientRect();
  const out = [];
  for (const node of pane.querySelectorAll('button, .val, .sub, h2')) {
    const rect = node.getBoundingClientRect();
    const outside = rect.left < box.left - 0.5 || rect.right > box.right + 0.5
      || rect.top < box.top - 0.5 || rect.bottom > box.bottom + 0.5;
    const cut = node.scrollWidth > node.clientWidth + 1;
    if (outside || cut) out.push(`${node.tagName}.${node.className} "${node.textContent}"`
      + `${outside ? ' OUTSIDE' : ''}${cut ? ' CUT' : ''}`);
  }
  const sideways = pane.scrollWidth > pane.clientWidth + 1;
  return { pane: [box.left, box.top, box.right, box.bottom].map(Math.round), out, sideways,
    scrolls: pane.scrollHeight > pane.clientHeight + 1,
    label: pane.querySelector('.val')?.textContent || '' };
};

let bad = 0;
try {
  for (const [width, height] of SIZES) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=1&rules=0&loadscreen=0&noaudio=1`
      + (process.env.RAC3R_QUERY || ''));
    await page.waitForTimeout(1500);
    const choices = await page.evaluate(async () => {
      const { shared } = await import('/src/game/state.ts');
      const { TYRES } = await import('/src/cars.ts');
      const view = { wear: 0.6, damage: 0.4, current: 'semi-slick', fuel: 0.3,
        tyres: TYRES.map((tyre) => ({ id: tyre.id, name: tyre.name })) };
      shared.menu.pitStop(view, () => {});
      return TYRES.length + 2;
    });
    await page.waitForTimeout(800);
    await page.evaluate((scale) => {
      if (scale === 1) return;
      for (const node of document.querySelectorAll('#menu .pane *')) {
        node.style.fontSize = parseFloat(getComputedStyle(node).fontSize) * scale + 'px';
      }
    }, SCALE);
    // (buttons in order: tyre back, tyre next, fuel back, fuel next, repair, confirm, cancel)
    const press = (index) => page.locator('#menu .pane button').nth(index).click();
    await page.screenshot({ path: `${OUT}/pitmenu-${TAG}-${width}x${height}.png` });
    const problems = new Set();
    let widest = { label: '', size: 0 }, report = await page.evaluate(fitReport);
    await press(4); await press(3);
    const first = (await page.evaluate(fitReport)).label;
    for (let step = 0; step < choices + 2; step++) {
      report = await page.evaluate(fitReport);
      if (step > 0 && report.label === first) break;
      report.out.forEach((line) => problems.add(line));
      if (report.sideways) problems.add('PANE SCROLLS SIDEWAYS');
      if (report.label.length > widest.size) widest = { label: report.label, size: report.label.length, step };
      await press(1);
    }
    for (let step = 0; step < widest.step; step++) await press(1);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/pitmenu-${TAG}-${width}x${height}-widest.png` });
    report = await page.evaluate(fitReport);
    console.log(`${width}x${height} pane ${report.pane} scrolls ${report.scrolls} widest "${widest.label}" `
      + `problems ${problems.size ? [...problems].join(' | ') : 'none'} errors ${errors.length || 'none'}`);
    bad += problems.size + errors.length;
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
console.log(`problems ${bad}`);
process.exit(0);
