// _hillflatbench.mjs - the climbing highway (?hillgrade) at top speed in Edge at CPU xTHROTTLE, the
// phone report recording (?report=1 to RAC3R_REPORT_LOG), with and without ?hillflat: the autopilot
// in a fast car for MINUTES, then the page left (its last post). Then reads the log: frames, the
// frame times (p50 / p99 / p999 / max), frames over 20 and 33 ms a minute, ground tiles painted
// and GPU uploads a second (the report's frame fields [4] and [7]).
// CHECK_PORT=8096 RAC3R_REPORT_LOG=<file> MINUTES=6 THROTTLE=4 SIZE=440x738
//   node tools/scratch/_hillflatbench.mjs [off|on|both]
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const [W, H] = (process.env.SIZE || '440x738').split('x').map(Number);
const MINUTES = +(process.env.MINUTES || 6), THROTTLE = +(process.env.THROTTLE || 4);
const LOG = process.env.RAC3R_REPORT_LOG;
const which = process.argv[2] || 'both';
const CAR = process.env.CAR || 'lambo-awd';
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();

/**
 * One drive: the highway at top speed for MINUTES with the switch on or off.
 * @param {boolean} flat ?hillflat on
 * @returns {Promise<string>} the report's session
 */
async function drive(flat) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
  await page.goto(`${srv.url}/?report=1&hillgrade=1${flat ? '&hillflat=1' : ''}&seed=7`);
  await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
  await page.mouse.click(W / 2, H / 2);
  await page.waitForTimeout(500);
  await page.evaluate((carId) => {
    window.__game.launch('highway', carId, {});
    window.__game.setAutopilot(true);
  }, CAR);
  await page.waitForTimeout(MINUTES * 60000);
  const km = await page.evaluate(() => ((window.__game.hwDist || 0) / 1000).toFixed(2));
  await page.goto('about:blank');
  await page.waitForTimeout(1500);
  await ctx.close();
  console.log(`${flat ? 'hillflat ON ' : 'hillflat off'}: drove ${km} km`);
  return flat ? 'on' : 'off';
}

/**
 * The frame numbers of the log's runs, per query (?hillflat on / off).
 * @returns {void}
 */
function summarise() {
  const runs = new Map();
  for (const line of readFileSync(LOG, 'utf8').trim().split('\n')) {
    const report = JSON.parse(line);
    const key = report.query.includes('hillflat') ? 'hillflat ON ' : 'hillflat off';
    if (!runs.has(key)) runs.set(key, []);
    runs.get(key).push(...report.frames.filter((frame) => frame[9] !== 1 && frame[3] > 0));
  }
  for (const [key, frames] of runs) {
    const kept = frames.slice(60);
    const seconds = kept.reduce((sum, frame) => sum + frame[0], 0) / 1000;
    const times = kept.map((frame) => frame[0]).sort((one, two) => one - two);
    const at = (share) => times[Math.min(times.length - 1, Math.floor(times.length * share))];
    const perMin = (ms) => (kept.filter((frame) => frame[0] > ms).length / (seconds / 60))
      .toFixed(1);
    const perS = (field) => (kept.reduce((sum, frame) => sum + frame[field], 0) / seconds)
      .toFixed(1);
    console.log(`${key} ${W}x${H} CPU x${THROTTLE}: ${kept.length} frames, ${(seconds / 60)
      .toFixed(1)} min | frame ms p50 ${at(0.5)} p99 ${at(0.99)} p999 ${at(0.999)} max `
      + `${times[times.length - 1]} | over 20 ms ${perMin(20)}/min, over 33 ms ${perMin(33)}/min | `
      + `tiles ${perS(4)}/s, GPU uploads ${perS(7)}/s, sim ms p99 ${kept.map((frame) => frame[1])
        .sort((one, two) => one - two)[Math.floor(kept.length * 0.99)]}`);
  }
}

if (existsSync(LOG)) rmSync(LOG);
if (which !== 'on') await drive(false);
if (which !== 'off') await drive(true);
await browser.close();
summarise();
process.exit(0);
