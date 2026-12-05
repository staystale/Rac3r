// newsoundlevels.mjs - ?newsound follows the car's ENGINE level: sets the engine level 5..8 on a
// hatch (inline-4, meatier from 6), a muscle car (V8, from 8) and a diesel van (from 8), starts
// the session and reads which family and variant the voice picked; then 20 s of autopilot on a
// stock NON-turbo hatch and on a turbo car, with the whoosh / blow-off / pop / gear counts.
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) bad++; };
/** @returns {Promise<import('playwright').Page>} a started session page */
async function open(extra) {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 },
    isMobile: true, hasTouch: true })).newPage();
  page.errs = [];
  page.on('pageerror', (err) => page.errs.push(err.message));
  await gotoGame(page, srv.url + '/?touch=1&menu=0&guide=0&newsound=1' + extra);
  await page.touchscreen.tap(422, 195);
  await page.waitForTimeout(1500);
  return page;
}
try {
  const want = { 'hatch-fwd': ['i4', 6], 'muscle-rwd': ['v8', 8], 'transfit-van': ['diesel', 8] };
  const page = await open('');
  console.log('car (family) engine level -> picked');
  for (const [car, [family, from]] of Object.entries(want)) {
    for (const level of [5, 6, 7, 8]) {
      await page.evaluate(([id, lvl]) => window.__game.launch('thruston', id,
        { levels: { engine: lvl } }), [car, level]);
      await page.waitForFunction(() => window.__game.audio.newSound, null, { timeout: 15000 });
      await page.waitForTimeout(1200);
      const got = await page.evaluate(() => window.__game.audio.newSound);
      const expectX = level >= from;
      console.log(`${car} (${family}) level ${level} -> ${got.family} ${got.variant} (level read ${got.level})`);
      ok(got.family === family && got.variant === (expectX ? 'X' : 'M'), `${car} level ${level}`);
    }
  }
  ok(page.errs.length === 0, 'no page errors ' + page.errs.join('|'));
  await page.context().close();
  for (const car of ['saxo-vtr', 'hatch-fwd']) {
    const drive = await open('');
    await drive.evaluate((id) => { window.__game.launch('thruston', id, {}); window.__game.setAutopilot(true); }, car);
    await drive.waitForTimeout(21000);
    const got = await drive.evaluate(() => window.__game.audio.newSound);
    console.log(`${car} 20 s autopilot: ${JSON.stringify({ family: got.family, variant: got.variant, level: got.level, whooshes: got.whooshes, shots: got.shots })}`);
    if (car === 'saxo-vtr') ok(got.whooshes === 0 && got.shots.blowoff === 0, 'stock non-turbo: no whoosh, no blow-off');
    else ok(got.whooshes > 0, 'turbo car: the whoosh plays');
    ok(drive.errs.length === 0, car + ': no page errors');
    await drive.context().close();
  }
} finally { await browser.close(); srv.stop(); }
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
