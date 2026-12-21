// fj-shots.mjs - GATE-BLIND PICTURES (?gateblind, worker FJ; from es-shots.mjs): a Dakar stage with ?tracks=1 and the
// player at the back of a big field, so the cars already through have laid their tracks along the
// road ahead; shot off and on at 844x390 and 390x844, at the start and a few hundred m on.
//   LEVEL=dakar-1 AI=19 OUT=dir node tools/scratch/es-shots.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import fs from 'node:fs';
import { openPage } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'dakar-1', AI = +(process.env.AI || 19), OUT = process.env.OUT || 'tools/scratch/out';
fs.mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
let code = 0;
try {
  const EXTRA = process.env.EXTRA || '';
  const TAGS = (process.env.TAGS || 'off,on').split(',').map((tag) => [tag, tag === 'on' ? `&linevary=1&gateblind=1${EXTRA}` : `&linevary=1${EXTRA}`]);
const SIZES = (process.env.SIZES || '844x390,390x844').split(',').map((text) => text.split('x').map(Number));
const NAME = process.env.NAME || '';
for (const [tag, query] of TAGS) {
    for (const [width, height] of SIZES) {
      const errors = [];
      let page = null;
      for (let tryN = 0; tryN < 4 && !page; tryN++) {
        // (the PC is shared: a page that did not load in time is opened again)
        try { page = await openPage(browser, server.url, LEVEL, errors, `&dakar=1&tracks=1&noaudio=1${query}`); } catch { await new Promise((done) => setTimeout(done, 15000)); }
      }
      if (!page) throw new Error('page did not load');
      await page.setViewportSize({ width, height });
      await page.evaluate((value) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.seed(value); window.__rt.step(10); }, 3);
      // (you in the LAST grid slot - drawGridSlot's own Math.random returns ~1 - so every AI car started before you and has laid its pass)
      await page.evaluate(() => {
        const draw = Math.random;
        Math.random = () => ((new Error().stack || '').includes('drawGridSlot') ? 0.9999 : draw());
      });
      await page.evaluate(([id, ai]) => window.__game.launch(id, 'rally-4x4', { ai, diff: 2 }), [LEVEL, AI]);
      await page.waitForTimeout(300);
      await page.evaluate(() => window.__rt.step(30));
      const behind = await page.evaluate(() => window.__game.aiDone.length + window.__game.ai.filter((entry) => (entry.car._slot ?? 0) < 0).length);
      if (process.env.GLOBALS && process.env.GLOBALS !== '-') await page.evaluate((json) => Object.assign(window, Object.fromEntries(json.split(',').filter(Boolean).map((pair) => ['__' + pair.split('=')[0], +pair.split('=')[1]]))), process.env.GLOBALS);
      await page.evaluate(() => window.__rt.step(240));
      await page.screenshot({ path: `${OUT}/fj-${LEVEL}${NAME}-${tag}-${width}x${height}-start.png`, timeout: 900000 });
      // drive the player on a little: the demo driver
      await page.evaluate(async () => {
        const game = window.__game, auto = await import('/src/ai/autodrive.ts');
        const driver = auto.createAutoDriver(game.level.subtrack);
        game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
      });
      // (LEGS="900,900": frames of the demo driver before each shot; the owner's salt-lake spot is ~3 min in)
      const legs = (process.env.LEGS || '900,900').split(',').map(Number);
      for (let leg = 1; leg <= legs.length; leg++) {
        // (nothing drawn while the frames are stepped - the layers skipped - then one real frame for the shot)
        await page.evaluate(async (count) => {
          const { shared } = await import('/src/game/state.ts');
          const layers = ['world', 'ground', 'car', 'props', 'fx', 'hud', 'barriers'];
          for (const layer of layers) shared.settings.skipLayers.add(layer);
          window.__rt.step(count);
          for (const layer of layers) shared.settings.skipLayers.delete(layer);
        }, legs[leg - 1]);
        await page.evaluate(() => window.__rt.step(3));
        await page.screenshot({ path: `${OUT}/fj-${LEVEL}${NAME}-${tag}-${width}x${height}-leg${leg}.png`, timeout: 900000 });
      }
      console.log(tag, width, height, 'behind', behind, 'errors', errors.length, errors.slice(0, 2).join('|'));
      if (errors.length) code = 1;
      await page.context().close();
    }
  }
} finally { await browser.close(); server.stop(); }
process.exit(code);
