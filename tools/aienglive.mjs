// aienglive.mjs - OTHER CARS' ENGINES AND SQUEALS IN A REAL RACE: a launched race with 7 AI, your
// car on autopilot; every 0.5 s the voices sounding (distance, gain, Doppler) and, with
// ?aisqueal=1, the squeal voices. Needs a user tap first (the context). Prints a table.
//   CHECK_PORT=8095 node tools/aienglive.mjs [level=thruston] [seconds=20] [extra query]
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';
const level = process.argv[2] || 'thruston', SECONDS = Number(process.argv[3] || 20);
const extra = process.argv[4] || '';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = [];
  page.on('pageerror', (err) => errs.push(err.message));
  await gotoGame(page, `${srv.url}/?pc=1&guide=0&menu=0&autopilot=1${extra}`);
  await page.mouse.click(400, 200);
  await page.evaluate(([id]) => window.__game.launch(id, 'hatch-rwd', { ai: 7, laps: 3, aiCars: 'class' }), [level]);
  await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
  console.log(' t   state   engines (dist m / gain) ... | squeals');
  for (let at = 0; at < SECONDS * 2; at++) {
    await page.waitForTimeout(500);
    console.log(await page.evaluate(() => {
      const audio = window.__game.audio, eng = audio.aiEngineLevels, sq = audio.aiSquealLevels;
      const list = (arr) => arr.map((v) => `${v.distM.toFixed(0)}/${v.gain.toFixed(2)}`).join(' ');
      return `${audio.state} v${eng.voices.length} ${list(eng.voices.filter((v) => !v.leaving))}`
        + (sq ? ` | sq${sq.voices.length} ${list(sq.voices)}` : '');
    }));
  }
  console.log('errors', errs.length, errs[0] || '');
} finally { await browser.close(); srv.stop(); }
