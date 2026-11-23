// _pitmouthshots.mjs - ?pitmouth: photos of every pit lane's two mouths at game zoom (844x390),
// your car stopped on the road beside each (the camera over it), for the levels given (default
// every level with a pit lane): does each mouth join the track, read as road, stand clear?
// Writes tools/scratch/_pitmouth-<level>-<entry|exit>.png. node tools/scratch/_pitmouthshots.mjs
// [level,...] (with RAC3R_QUERY=pitmouth=1 for the fix; ?pitstops is set here)
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const DEFAULT = 'knobhill-circuit,brands-snatch,castle-cum,snotterton,dongington,sillystone,'
  + 'sillystone-national,cadwallop,malarkey,anglesleazy,anglesleazy-national,goodwoody,croughed,'
  + 'pembreezy,spa,monza,lemans,suzuka,yasmarina,bathurst,moanaco,oultonpork,thruston,dieatona';
const levels = (process.argv[2] || DEFAULT).split(',');
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const level of levels) {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    await page.goto(`${server.url}/?touch=1&guide=0&rules=0&menu=1&pitstops=1${extraQuery()}`);
    await page.waitForFunction(() => window.__game && window.__game.launch, null, { timeout: 60000 });
    await page.waitForTimeout(1200);
    await page.evaluate((lv) => {
      window.__game.menu.hide();
      window.__game.launch(lv, 'track-rwd', { ai: 0, laps: 5, pits: true });
    }, level);
    await page.waitForFunction(() => window.__game.car && !window.__game.raceHeld, null,
      { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const ends = await page.evaluate(async () => {
      const game = window.__game, pits = game.level.pits;
      if (!pits) return null;
      const lab = await import('/src/lab.ts'), sub = game.level.subtrack;
      const pick = (end, next) => {
        const near = lab.findNearestSubtrackPoint(sub, end[0], end[1]);
        return { x: (near.x + end[0]) / 2, y: (near.y + end[1]) / 2,
          heading: Math.atan2(end[1] - next[1], end[0] - next[0]) };
      };
      const pts = pits.pts;
      return { entry: pick(pts[0], pts[1]), exit: pick(pts[pts.length - 1], pts[pts.length - 2]) };
    });
    if (!ends) { console.log(`${level}: no pit lane (none raced on this layout)`); await ctx.close(); continue; }
    for (const [name, pose] of Object.entries(ends)) {
      await page.evaluate((one) => {
        const car = window.__game.car;
        Object.assign(car, { x: one.x, y: one.y, heading: one.heading, vx: 0, vy: 0, yawRate: 0 });
        car._p = null;
        window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1,
          reverse: 0, shiftUp: false, shiftDown: false });
      }, pose);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `tools/scratch/_pitmouth-${level}-${name}.png` });
    }
    console.log(`${level}: shot${errors.length ? ' | ERR ' + errors[0] : ''}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
