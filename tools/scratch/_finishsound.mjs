// The finish jingle in the real page: a race ended at once (game.flow.end), then the results screen
// - which finish-* sound the player asked for (SFX_LOG), and whether its file decoded and played.
// QUERY='finishplace=1' (extra query), LEVEL (naffcar), AI (5)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&${process.env.QUERY ?? 'finishplace=1'}`);
  await page.mouse.click(200, 400);
  await page.waitForTimeout(1500);
  const out = await page.evaluate(async ({ level, ai }) => {
    const game = window.__game, sfx = await import('/src/audiosfx.ts');
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    game.launch(level, 'hatch-rwd', { ai, laps: 1 });
    for (let i = 0; i < 80 && !(game.flow && game.mode === 'session'); i++) await wait(250);
    await wait(3000);
    sfx.SFX_LOG.length = 0;
    const starts = [];
    const proto = AudioBufferSourceNode.prototype, orig = proto.start;
    proto.start = function (...args) { starts.push({ dur: this.buffer ? +this.buffer.duration.toFixed(2) : null, at: Math.round(performance.now()) }); return orig.apply(this, args); };
    const t0 = performance.now();
    const before = { audio: game.audio && game.audio.state, mode: game.mode, flow: game.flow && game.flow.state };
    game.flow.end();
    for (let i = 0; i < 40 && !game.flowShown; i++) await wait(250);
    await wait(1500);
    return { before, myPlace: game.flow.myPlace, shown: !!game.flowShown,
      table: (game.flow.results || []).find((r) => r.player)?.pos,
      log: sfx.SFX_LOG.map((e) => e.event + '@' + Math.round(e.at - t0)), audioNow: game.audio && game.audio.state,
      starts: starts.filter((x) => x.dur > 0.4).map((x) => x.dur + 's@' + (x.at - Math.round(t0))) };
  }, { level: process.env.LEVEL || 'naffcar', ai: +(process.env.AI || 5) });
  console.log(JSON.stringify(out));
  console.log('errors:', errors.slice(0, 8).join(' | ') || 'none');
} finally {
  await browser.close();
  server.stop();
}
