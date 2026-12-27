// soundwake.mjs - THE SOUND COMES BACK AFTER LEAVING THE PAGE: the context is suspended (what a
// browser or iOS does when another app is used), the page is hidden and shown again, and one tap
// follows; then the context must be 'running' and the master gain, the race bus and every group
// gain must be at the levels they had before. Run on the menu (race behind it) and in a race.
// THE SILENT SWITCH: navigator.audioSession is a stand-in for iOS (a type that is already set is not
// sent on; the phone forgets it when its sound process restarts: __forget). After the first tap, a
// return and a rebuild the phone must hold 'playback'. It does not prove a real iPhone.
//   CHECK_PORT=8095 node tools/soundwake.mjs      exit 1 on a failure
import { startServer, launchBrowser, gotoGame } from './lib/browser.mjs';

const GAIN_TOL = 0.01;
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=document-user-activation-required'] });
let failed = 0;
const say = (ok, text) => { if (!ok) failed++; console.log((ok ? 'OK   ' : 'FAIL ') + text); };
try {
  for (const mode of ['menu', 'race']) {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
    const errs = [];
    page.on('pageerror', (err) => errs.push(err.message));
    await gotoGame(page, `${srv.url}/?moresounds=1&limiter=1&touch=1&guide=0&menu=${mode === 'race' ? '0' : '1'}`);
    // every sound the page starts is counted
    await page.addInitScript(() => {
      let asked = 'auto';
      window.__phone = 'none';
      window.__calls = [];
      window.__forget = () => { window.__phone = 'none'; window.__calls = []; };
      Object.defineProperty(navigator, 'audioSession', { configurable: true, value: {
        get type() { return asked; },
        set type(type) {
          window.__calls.push(type);
          if (type !== asked) window.__phone = type;
          asked = type;
        },
      } });
      window.AudioContext = class extends AudioContext {
        constructor(...args) { super(...args); window.__calls.push('new'); }
        close() { window.__calls.push('close'); return super.close(); }
        resume() { window.__calls.push('resume'); return super.resume(); }
      };
      window.__starts = 0;
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) { window.__starts++; return start.apply(this, args); };
    });
    await page.reload();
    await page.waitForFunction('window.__game', null, { timeout: 240000 }).catch((err) => {
      throw new Error(mode + ': the game did not load; page errors: ' + (errs.join(' | ') || 'none'), { cause: err });
    });
    // (order: calls that must come in this order, others between them allowed)
    const silentSwitch = async (when, order) => {
      const { type, calls } = await page.evaluate(() => ({ type: window.__phone, calls: window.__calls }));
      let at = 0;
      for (const call of calls) if (call === order[at]) at++;
      say(type === 'playback' && at === order.length,
        `${mode}: ${when}, the phone holds '${type}' (calls: ${calls.join(' ')})`);
    };
    // (a busy PC runs the page many times slower than a phone: wait for the state, not for a time)
    const settled = async () => {
      await page.waitForFunction(() => window.__game.audio.state === 'running'
        && window.__phone === 'playback', null, { timeout: 60000 }).catch(() => { /* said below */ });
      await page.waitForTimeout(1500);
    };
    await page.evaluate(() => window.__forget());
    await page.mouse.click(420, 200);
    await page.waitForFunction(() => window.__game.audio.state === 'running', null, { timeout: 60000 });
    await settled();
    await silentSwitch('first tap', ['playback']);
    const read = () => page.evaluate(() => {
      const audio = window.__game.audio;
      return { state: audio.state, gains: audio.groupGains, master: audio.masterGain ?? null };
    });
    const before = await read();
    before.rebuilds = await page.evaluate(() => window.__game.audio.rebuilds);
    if (mode === 'menu') {
      // a menu button, once the menu clicks are in (they load first): it must sound
      await page.waitForTimeout(4000);
      const starts = await page.evaluate(() => window.__starts);
      const button = page.locator('button:visible').first();
      await button.click({ force: true });
      await page.waitForTimeout(700);
      const heard = await page.evaluate(() => window.__starts) - starts;
      say(heard > 0, `menu: a button tap started ${heard} sounds`);
    }
    // away: the page is hidden; the game itself must silence (suspend) the context, and the frames
    // that keep running must not wake it
    await page.evaluate(async () => {
      const ctx = window.__game.audio.ctx;
      window.__hiddenCtx = ctx;
      // like iOS: resume() does nothing until a tap (a stub that lifts itself on the first gesture)
      const realResume = ctx.resume.bind(ctx);
      ctx.resume = () => (window.__tapped ? realResume() : Promise.resolve());
      window.__tapped = false;
      for (const name of ['pointerdown', 'touchend', 'click']) {
        addEventListener(name, () => { window.__tapped = true; }, { capture: true, once: true });
      }
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(800);
    const away = await read();
    say(away.state === 'suspended', `${mode}: hidden, the context is ${away.state} (suspended expected)`);
    // back: shown again, no tap yet (the frame loop and the visibility event may wake it)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(500);
    // (a context that we suspended, or iOS interrupted, is replaced on coming back: a fresh one
    // waits suspended for the tap)
    const shown = await page.evaluate(() => ({ same: window.__game.audio.ctx === window.__hiddenCtx,
      state: window.__game.audio.state, rebuilds: window.__game.audio.rebuilds }));
    say(!shown.same && shown.state !== 'closed' && shown.rebuilds === before.rebuilds + 1,
      `${mode}: rebuilt on show (rebuilds ${shown.rebuilds}), the fresh context is ${shown.state} (suspended on iOS, running where autoplay is allowed)`);
    // the tap (Chromium may run the fresh context by itself: it is put to sleep, as on iOS)
    await page.evaluate(async () => { await window.__game.audio.ctx.suspend(); window.__forget(); });
    await page.mouse.click(420, 200);
    await settled();
    await silentSwitch('hide, show and a tap', ['resume', 'playback']);
    // (a click is a pointerdown, mouseup and click: the real resume runs inside the gesture)
    const after = await read();
    say(after.state === 'running', `${mode}: after hide, show and a tap the context is ${after.state}`);
    for (const key of Object.keys(before.gains)) {
      const delta = Math.abs(after.gains[key] - before.gains[key]);
      say(delta < GAIN_TOL, `${mode}: gain ${key} ${before.gains[key].toFixed(3)} -> ${after.gains[key].toFixed(3)}`);
    }
    // a context that refuses to resume (iOS 'interrupted'): it must be replaced in the next tap
    const rebuildsBefore = await page.evaluate(() => window.__game.audio.rebuilds);
    await page.evaluate(() => {
      const ctx = window.__game.audio.ctx;
      window.__oldCtx = ctx;
      ctx.suspend().then(() => { ctx.resume = () => Promise.resolve(); });
    });
    await page.waitForTimeout(600);
    await page.mouse.click(420, 200);   // a tap: resume() does nothing, so it is marked to be replaced
    await page.waitForTimeout(3000);
    await page.evaluate(() => window.__forget());
    await page.mouse.click(420, 200);   // the next tap: the fresh context is built inside it
    await settled();
    await silentSwitch('rebuilt in a tap', ['close', 'new', 'playback']);
    const rebuilt = await page.evaluate(() => ({ same: window.__game.audio.ctx === window.__oldCtx,
      state: window.__game.audio.state, rebuilds: window.__game.audio.rebuilds }));
    say(!rebuilt.same && rebuilt.state === 'running' && rebuilt.rebuilds === rebuildsBefore + 1,
      `${mode}: a context that will not resume was replaced (rebuilds ${rebuilt.rebuilds}) and is ${rebuilt.state}`);
    await page.evaluate(() => { window.__calls = []; });
    await page.mouse.click(420, 200);
    await page.waitForTimeout(300);
    const extra = await page.evaluate(() => window.__calls.length);
    say(extra === 0, `${mode}: a tap while all is well asks for nothing (${extra} calls)`);
    const facts = await page.evaluate(() => window.__game.audio.phoneFacts);
    say(facts.state === 'running' && facts.clockS > 0 && facts.sessionType === 'playback'
      && facts.rebuilds === rebuilt.rebuilds, `${mode}: the phone report's facts ${JSON.stringify(facts)}`);
    say(errs.length === 0, `${mode}: page errors ${errs.length} ${errs[0] || ''}`);
    await page.context().close();
  }
} finally {
  await browser.close();
  srv.stop();
}
process.exit(failed ? 1 : 0);
