// dr-frame.mjs - one in-game frame (844x390) of the AI sliding on Ebisoo: the scripted driver on your car (the one AI with the drift ask).
// CHECK_PORT=n [OUT=file.png] POSE=<base64 json from dr-pose.mjs> node tools/scratch/dr-frame.mjs
// (a PC browser runs at 10 fps with the input held for a whole frame, so a scripted drive is not the AI's own: the car is SET to the pose the node run had at a
// slide, then the frame is taken; without POSE: the scripted driver, the screenshot at the first step past TMIN s with 20 deg+ of slip)
const { startServer, launchBrowser } = await import('../lib/browser.mjs');
const E = process.env, W = 844, H = 390;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${server.url}/?touch=1&menu=1&guide=0&rules=0&loadscreen=0&drift=1&driftevent=1`);
await page.waitForFunction('window.__game', null, { timeout: 30000 });
await page.waitForTimeout(1500);
await page.evaluate(async (g) => { const { GAINS } = await import('/src/ai/driftControl.ts'); Object.assign(GAINS, JSON.parse(g)); },
  E.GB64 ? Buffer.from(E.GB64, 'base64').toString() : '{}');
await page.evaluate(() => window.__game.launch('ebisoo', 'drift-s13', { ai: 3, diff: 2 }));
await page.evaluate(() => { const m = document.querySelector('#menu'); m.className = 'gone'; m.innerHTML = ''; });
for (let w = 0; w < 60; w++) { if (await page.$('#menu button.go:not(.is-locked)')) break; await page.waitForTimeout(250); }
await page.waitForTimeout(500);
await page.click('#menu button.go');
if (E.POSE) {
  await page.waitForTimeout(1500);
  const pose = JSON.parse(Buffer.from(E.POSE, 'base64').toString());
  await page.evaluate((q) => { const c = window.__game.car; Object.assign(c, { x: q.x, y: q.y, heading: q.heading, vx: q.vx, vy: q.vy, yawRate: q.yawRate }); }, pose);
  await page.waitForTimeout(Number(E.WAIT ?? 150));
  const png0 = await page.screenshot();
  if (E.OUT) (await import('node:fs')).writeFileSync(E.OUT, png0);
  console.log('PNG64 ' + png0.toString('base64'));
  await ctx.close(); await browser.close(); server.stop?.();
  process.exit(0);
}
await page.evaluate(async (seed) => {
  const game = window.__game, circuit = await import('/src/ai/circuit.ts'), traits = await import('/src/ai/traits.ts');
  const drv = circuit.createAIDriver(game.level, traits.aiTraits(4, 0, 1, seed));
  window.__t0 = performance.now();
  game.input.update = () => ({ ...drv.drive(game.car, 1 / 60, { cars: [], lap: 1, laps: 1, drift: game.level.drift }), reverse: 0, shiftUp: false, shiftDown: false });
}, Number(E.PSEED ?? 12));
const tmin = Number(E.TMIN ?? 14);
let got = null;
for (let w = 0; w < 600; w++) {
  got = await page.evaluate(async () => { const { querySubtrackInto } = await import('/src/world/tyrewall.ts'); const g = window.__game, c = g.car, h = c.heading, hit = { dist: Infinity, side: 'left', trackDist: 0, seg: null }; querySubtrackInto(g.level.subtrack, c.x, c.y, hit);
    const off = hit.dist, vl = c.vx * Math.cos(h) + c.vy * Math.sin(h), vt = -c.vx * Math.sin(h) + c.vy * Math.cos(h);
    return { t: (performance.now() - window.__t0) / 1000, off, s: hit.trackDist, beta: Math.atan2(vt, Math.max(1, vl)), v: Math.hypot(c.vx, c.vy) }; });
  if (got.t > tmin && Math.abs(got.beta) > 0.35 && got.v > 9 && got.off < Number(E.OFFMAX ?? 3.5)) break;
  await page.waitForTimeout(60);
}
console.log('frame', JSON.stringify(got));
const png = await page.screenshot();
if (E.OUT) (await import('node:fs')).writeFileSync(E.OUT, png);
console.log('PNG64 ' + png.toString('base64'));   // (a PC run: the picture comes back on stdout)
console.log('page errors:', errors.length ? errors.join(' | ') : 'none');
await ctx.close(); await browser.close(); server.stop?.();
