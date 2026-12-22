// _pitmenushots.mjs - THE PIT STOP MENU at phone sizes: opened over the game as a stop opens it
// (a car with fuel to take, so every row shows), one picture a size, and a fit report - every
// button and line inside the panel, no text cut short (scrollWidth over clientWidth).
//   CHECK_PORT=<port> node tools/scratch/_pitmenushots.mjs <outdir> <tag>
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [OUT = 'shots/pitmenu', TAG = 'after'] = process.argv.slice(2);
const SIZES = [[390, 844], [360, 780], [412, 915], [844, 390]];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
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
    await page.evaluate(async () => {
      const { shared } = await import('/src/game/state.ts');
      const view = { wear: 0.6, damage: 0.4, current: 'road', fuel: 0.3, tyres: [
        { id: 'road', name: 'Road' }, { id: 'wet', name: 'Wets' }, { id: 'slick', name: 'Slicks' }] };
      shared.menu.pitStop(view, () => {});
    });
    await page.waitForTimeout(800);
    const report = await page.evaluate(() => {
      const pane = document.querySelector('#menu .pane'), box = pane.getBoundingClientRect();
      const out = [];
      for (const node of pane.querySelectorAll('button, .val, .sub, h2, .picker')) {
        const rect = node.getBoundingClientRect();
        const outside = rect.left < box.left - 0.5 || rect.right > box.right + 0.5
          || rect.top < box.top - 0.5 || rect.bottom > box.bottom + 0.5;
        const cut = node.scrollWidth > node.clientWidth + 1 && !node.classList.contains('picker');
        if (outside || cut) out.push(`${node.tagName}.${node.className} "${node.textContent}"`
          + `${outside ? ' OUTSIDE' : ''}${cut ? ' CUT' : ''}`);
      }
      return { pane: [box.left, box.top, box.right, box.bottom].map(Math.round), out,
        scroll: pane.scrollHeight > pane.clientHeight + 1 };
    });
    await page.screenshot({ path: `${OUT}/pitmenu-${TAG}-${width}x${height}.png` });
    console.log(`${width}x${height} pane ${report.pane} scrolls ${report.scroll} problems `
      + `${report.out.length ? report.out.join(' | ') : 'none'} errors ${errors.length || 'none'}`);
    bad += report.out.length + errors.length;
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}
writeFileSync(`${OUT}/pitmenu-${TAG}.txt`, `problems ${bad}\n`);
process.exit(0);
