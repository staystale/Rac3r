// eu-pause.mjs - PAUSE SILENCES THE GAME: mid-race (real clock, real audio), the page taps the
// final node before the speakers (an analyser on everything that connects to the destination),
// pauses with the P key, checks the level is ~0 and the race bus gain 0, plays a menu sound (the
// pause menu's SOUND button) and checks it is heard, then RESUME and checks the game is back.
// node tools/scratch/eu-pause.mjs [level]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const level = process.argv[2] || 'thruston';
const srv = await startServer();
let browser;
try {
  browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.addInitScript(() => {
    // the tap: whatever connects to a destination also feeds an analyser
    const orig = AudioNode.prototype.connect;
    window.__taps = [];
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (typeof AudioDestinationNode !== 'undefined' && dest instanceof AudioDestinationNode && !this.__tapped) {
        this.__tapped = true;
        const an = this.context.createAnalyser(); an.fftSize = 2048;
        orig.call(this, an); window.__taps.push(an);
      }
      return orig.call(this, dest, ...rest);
    };
    window.__level = () => {
      let peak = 0; const buf = new Float32Array(2048);
      for (const an of window.__taps) { an.getFloatTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v)); }
      return peak;
    };
  });
  await gotoGame(page, `${srv.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&level=${level}`, 'window.__game');
  await page.mouse.click(400, 200);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); });
  await page.evaluate((id) => window.__game.launch(id, 'hatch-rwd', { ai: 4, diff: 3 }), level);
  await page.waitForTimeout(500); await page.mouse.click(400, 200);
  await page.waitForTimeout(6000);
  const snap = async (label) => {
    // peak over ~0.4 s of polls
    const out = await page.evaluate(async () => {
      const api = (await import('/src/audiogroups.ts')).getSoundApi();
      let peak = 0; for (let i = 0; i < 20; i++) { peak = Math.max(peak, window.__level()); await new Promise((r) => setTimeout(r, 20)); }
      return { peak: +peak.toFixed(5), ctx: api.state, paused: api.isPaused, bus: +(api.groupGains.raceBus ?? -1).toFixed(4), master: +api.masterGainNow.toFixed(3), shared: window.__game.paused };
    });
    console.log(label.padEnd(26), JSON.stringify(out));
    return out;
  };
  const before = await snap('racing (before pause)');
  await page.keyboard.press('p');
  await page.waitForTimeout(400);
  const paused = await snap('PAUSED');
  // a menu sound in the pause menu: the SOUND button's tap
  const menuHeard = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll('button, div')].find((el) => /^SOUND/.test((el.textContent || '').trim()) && el.children.length === 0);
    let peak = 0;
    const poll = (async () => { for (let i = 0; i < 25; i++) { peak = Math.max(peak, window.__level()); await new Promise((r) => setTimeout(r, 20)); } })();
    if (btn) btn.click(); else peak = -1;
    await poll; return +peak.toFixed(5);
  });
  console.log('menu tap while paused: peak', menuHeard);
  await page.waitForTimeout(500);
  const stillPaused = await snap('PAUSED (after menu tap)');
  // RESUME (the sound pane has its own RESUME button, as the pause menu's)
  await page.evaluate(() => { const b = [...document.querySelectorAll('#menu button')].find((el) => /^RESUME/.test((el.textContent || '').trim())); if (b) b.click(); });
  await page.waitForTimeout(800);
  const after = await snap('RESUMED');
  const ok = before.peak > 0.002 && paused.peak < 0.0005 && paused.bus === 0 && menuHeard > 0.002 && stillPaused.peak < 0.0005
    && after.peak > 0.002 && after.bus > 0.9 && !after.shared && errors.length === 0;
  console.log('page errors', errors.length, errors[0] || '');
  console.log(ok ? 'PAUSE PROOF: OK' : 'PAUSE PROOF: FAIL');
  await ctx.close();
} finally { await browser?.close(); srv.stop(); }
process.exit(0);
