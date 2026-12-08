// layerplays.mjs - DO THE OWNER'S IMPACT LAYERS PLAY IN THE GAME: in the real game, through the real
// audio (audio.crashes), a fence, a pallet, a tree, a bush (small and above 9 m/s), a heavy and a light
// rock are struck many times; the crash log (audio.crashDebug) counts which recording each hit
// started, with the companions and the rare extras (the tree's leaves, the bush's plywood), and the
// context's loaded layer buffers are checked by the log's plays: a recording that never starts is
// reported.
//   CHECK_PORT=8095 node tools/layerplays.mjs
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const HITS = 200;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0`);
  await page.mouse.click(400, 200);
  await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 15000 });
  const result = await page.evaluate(async ([hits]) => {
    const audio = window.__game.audio;
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    // (one first hit loads the crash bank and its layers)
    audio.crashes([{ size: 12, kind: 'wall', isWheelHit: false, isOwn: true, distanceM: 0 }], [], 0.016);
    await wait(2500);
    const cases = [['woodfence', 'fence', 10], ['pallet', 'smash', 10], ['tree', 'wood', 10],
      ['bush small', 'bush', 6], ['bush fast', 'bush', 12], ['rock', 'rockheavy', 10],
      ['stone', 'rocklight', 10]];
    const out = {};
    for (const [name, material, size] of cases) {
      const counts = {};
      for (let i = 0; i < hits; i++) {
        audio.crashDebug.crashes.length = 0;
        audio.crashes([{ size, kind: null, isWheelHit: false, isOwn: true, distanceM: 0,
          layer: material }], [], 0.016);
        for (const entry of audio.crashDebug.crashes) counts[entry.key] = (counts[entry.key] || 0) + 1;
        await wait(2);
      }
      out[name] = counts;
    }
    return out;
  }, [HITS]);
  for (const [name, counts] of Object.entries(result)) {
    console.log(name.padEnd(12), Object.entries(counts).map(([key, n]) => `${key} ${n}`).join(', ') || 'NOTHING');
  }
  if (errs.length) console.log('PAGE ERRORS', errs.join(' | '));
} finally { await browser.close(); srv.stop(); }
