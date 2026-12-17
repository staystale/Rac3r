// es-shots.mjs - LINE VARIETY PICTURES (?linevary, worker ES): a Dakar stage with ?tracks=1 and the
// player at the back of a big field, so the cars already through have laid their tracks along the
// road ahead; shot off and on at 844x390 and 390x844, at the start and a few hundred m on.
//   LEVEL=dakar-1 AI=19 OUT=dir node tools/scratch/es-shots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 19), OUT = process.env.OUT || 'tools/scratch/out';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let code = 0;
try {
  for (const [tag, query] of [['off', ''], ['on', '&linevary=1']]) {
    for (const [width, height] of [[844, 390], [390, 844]]) {
      const errors = [];
      const page = await openPage(browser, server.url, LEVEL, errors, `&dakar=1&tracks=1&noaudio=1${query}`);
      await page.setViewportSize({ width, height });
      await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, 3);
      let behind = 0;
      for (let seed = 3; seed < 40; seed++) {
        await page.evaluate((value) => window.__rt.seed(value), seed);
        await page.evaluate(([id, ai]) => window.__game.launch(id, 'rally-4x4', { ai, diff: 2 }), [LEVEL, AI]);
        await page.waitForTimeout(300);
        await page.evaluate(() => window.__rt.step(30));
        behind = await page.evaluate(() => window.__game.aiDone.length + window.__game.ai.filter((entry) => (entry.car._slot ?? 0) < 0).length);
        if (behind >= AI - 1) break;
      }
      await page.evaluate(() => window.__rt.step(240));
      await page.screenshot({ path: `${OUT}/es-${LEVEL}-${tag}-${width}x${height}-start.png`, timeout: 180000 });
      // drive the player on a little: the demo driver
      await page.evaluate(async () => {
        const game = window.__game, auto = await import('/src/ai/autodrive.ts');
        const driver = auto.createAutoDriver(game.level.subtrack);
        game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
      });
      for (let leg = 1; leg <= 2; leg++) {
        await page.evaluate(() => window.__rt.step(900));
        await page.screenshot({ path: `${OUT}/es-${LEVEL}-${tag}-${width}x${height}-leg${leg}.png`, timeout: 180000 });
      }
      console.log(tag, width, height, 'behind', behind, 'errors', errors.length, errors.slice(0, 2).join('|'));
      if (errors.length) code = 1;
      await page.context().close();
    }
  }
} finally { await browser.close(); server.stop(); }
process.exit(code);
