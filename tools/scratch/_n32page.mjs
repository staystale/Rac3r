// _n32page.mjs - one page run with the owner's switches plus ?evenpace=1 and ?wheelcache=1 (and
// ?warmcars=1) on the highway at night in heavy rain, ?report=1: page errors, and the report's
// rows carrying the paceMode column. The posts are caught, not sent.
// env: RAC3R_QUERY (the owner's switches, commas for &) SECONDS (45) CPU (1)
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const env = process.env, SEC = +(env.SECONDS || 45);
const server = await startServer();
const browser = await launchBrowser();
try {
  const ctx = await browser.newContext({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 3,
    isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [], posts = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push('console: ' + msg.text()); });
  await page.route('**/__report', async (route) => {
    try { posts.push(JSON.parse(route.request().postData() || '{}')); } catch { posts.push({ bad: true }); }
    await route.fulfill({ status: 200, body: 'ok' });
  });
  await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&level=highway&traffic=1&report=1`
    + `&evenpace=1&wheelcache=1&halflight=1&noaudio=1${extraQuery()}`);
  await page.waitForTimeout(1500);
  await page.touchscreen.tap(220, 373);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__game.launch('highway', 'pugoat-406est',
    { ai: 7, diff: 2, traffic: 1, weather: { mode: 'heavy', season: 0 }, time: 23 }));
  await page.waitForTimeout(4000);
  await page.evaluate(async () => {
    const game = window.__game, H = await import('/src/highwayrace.ts');
    const A = { ...await import('/src/ai/circuit.ts'), ...await import('/src/ai/traits.ts') };
    const drv = A.createAIDriver(game.level, A.aiTraits(4, 0, 1));
    game.input.update = () => {
      const others = [...game.ai.map((one) => one.car), ...(game.traffic ? game.traffic.cars : [])];
      H.hwFrames(game.level, [game.car, ...others]);
      return { ...drv.drive(game.car, 1 / 60, { cars: others }), reverse: 0, shiftUp: false, shiftDown: false };
    };
  });
  await page.waitForTimeout(SEC * 1000);
  // (the last batch goes when the page is left)
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  await page.waitForTimeout(1500);
  console.log('frames drawn:', await page.evaluate(() => window.__game.renderer.groundRenders), 'level', await page.evaluate(() => window.__game.level.id));
  const withFrames = posts.filter((one) => Array.isArray(one.frames) && one.frames.length);
  const first = withFrames[0];
  const fields = first && first.stat && first.stat.fields;
  const width = first && first.frames[0].length;
  const pace = fields ? fields.indexOf('paceMode') : -1;
  const inRows = withFrames.flatMap((one) => one.frames).filter((row) => row[13 + pace] === 1).length;
  const rows = withFrames.reduce((sum, one) => sum + one.frames.length, 0);
  console.log(`posts ${posts.length}, with frames ${withFrames.length}, rows ${rows}`);
  console.log(`stat.fields ends with: ${fields ? fields.slice(-3).join(', ') : 'none'}; paceMode is field ${pace} (row column ${13 + pace}); row width ${width} (13 + ${fields ? fields.length : '?'} fields)`);
  console.log(`rows with paceMode 1: ${inRows} of ${rows}; sample row tail: ${first ? JSON.stringify(first.frames[40].slice(-4)) : 'none'}`);
  console.log(`level ${first ? first.level : '?'} weather ${first ? JSON.stringify(first.weather).slice(0, 80) : ''}`);
  console.log('page errors:', errors.length ? errors.slice(0, 5).join(' || ') : 'none');
  await ctx.close();
} finally {
  await browser.close();
  server.stop();
}
