// _g2snow2.mjs: snow screenshots for ?snowedge=1: 844x390 and 390x844.
// node tools/scratch/_g2snow2.mjs <out-prefix> <level|stage:ikea> [snow level] [night] [&query]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const [prefix, levelArg, snowArg = '1.15', night = '0', query = ''] = process.argv.slice(2);
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  for (const [W, H] of [[844, 390], [390, 844]]) {
    const page = await (await browser.newContext({ viewport: { width: W, height: H },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await gotoGame(page, srv.url + '/?touch=1&menu=0&guide=0' + query);
    await page.touchscreen.tap(W / 2, H / 2);
    await page.waitForTimeout(1500);
    const id = await page.evaluate(async (arg) => {
      if (!arg.startsWith('stage:')) return arg;
      const lab = await import('/src/lab.ts');
      const want = arg.slice(6);
      const hit = lab.LEVELS.find((lv) => new RegExp(want, 'i').test(lv.id + ' ' + (lv.name || '')));
      return hit ? hit.id : arg;
    }, levelArg);
    console.log('level', id);
    await page.evaluate(([lv, dark]) => window.__game.launch(lv, 'hatch-fwd',
      { weather: { mode: 'snow', season: 0 }, time: dark === '1' ? 23 : 12 }), [id, night]);
    await page.waitForFunction(() => window.__game.mode === 'session' && !window.__game.raceHeld,
      null, { timeout: 40000 });
    await page.evaluate(async ([level, dark]) => {
      const cover = await import('/src/world/coverfield.ts');
      setInterval(() => { cover.FIELD.snow = Number(level); }, 100);
      if (dark === '1') window.__game.car.lightsOn = true;
    }, [snowArg, night]);
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${prefix}-${W}x${H}.png` });
    console.log(`${W}x${H}`, errs.length ? errs.join('|') : 'no page errors');
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
