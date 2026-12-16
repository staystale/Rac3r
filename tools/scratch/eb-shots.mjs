// eb-shots.mjs - THE SITE MINIMAP AND THE BUSY SITE IN THE REAL GAME (?tcminimap, ?tcbusy): pictures at 844x390
// and 390x844 with the car at a junction (a roundabout), the car parks and the lap road: the whole page and the
// minimap's window cut out. node tools/scratch/eb-shots.mjs <outdir> <query> [print=1]  (CHECK_PORT; one browser)
// e.g. query "&tcminimap=1" or "&tcminimap=1&tcbusy=1&tcgrid=..." ; the setup slider is at the level's default unless &tcshare=1
process.env.TCMAP = '1';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const L = await import('../../src/lab.ts');
const out = process.argv[2], extra = process.argv[3] || '', print = process.argv[4] === '1', waitMs = +(process.env.WAIT_MS || 4000);
mkdirSync(out, { recursive: true });
L.setLevel('testcentre');
const level = L.LEVEL;
const round = level.lanes.find((lane) => lane.pts.length > 8 && lane.pts[0][0] === lane.pts[lane.pts.length - 1][0] && lane.pts[0][1] === lane.pts[lane.pts.length - 1][1] && Math.hypot(lane.pts[0][0] - lane.pts[4][0], lane.pts[0][1] - lane.pts[4][1]) < 25);
const mean = (list) => [list.reduce((sum, p) => sum + p[0], 0) / list.length, list.reduce((sum, p) => sum + p[1], 0) / list.length];
const bays = level.bays.filter((bay) => bay.lot === 'S');
const lot = mean(bays.map((bay) => [bay.x, bay.y]));
const ringIdx = Math.floor(level.subtrack.pts.length * 0.3), rp = level.subtrack.pts[ringIdx], rn = level.subtrack.pts[ringIdx + 3];
const SPOTS = { junction: { x: mean(round.pts)[0] - 12, y: mean(round.pts)[1], h: 0 }, carparks: { x: lot[0], y: lot[1], h: -Math.PI / 2 },
  lap: { x: rp.x, y: rp.y, h: Math.atan2(rn.y - rp.y, rn.x - rp.x) } };
console.log('spots', JSON.stringify(SPOTS));
const srv = await startServer();
process.on('exit', srv.stop);
const browser = await launchBrowser();
const BASE = '/?pc=1&guide=0&menu=0&tcmap=1&tcpark=1&parkedsys=1&tclicence=1&level=testcentre';
for (const size of [[844, 390], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (err) => { errors.push(err.message); console.log('PAGEERROR', err.message); });
  await page.goto(srv.url + BASE + extra);
  await page.waitForFunction('window.__game', null, { timeout: 60000 });
  await page.mouse.click(size[0] / 2, size[1] / 2);
  await page.waitForTimeout(2500);
  // (the setup's TRAFFIC slider is not on a direct link: SHARE=1 starts the roaming traffic at 100 % now)
  if (process.env.SHARE) await page.evaluate((share) => window.__game.traffic.startRoam(window.__game.level, share), +process.env.SHARE);
  for (const [name, spot] of Object.entries(SPOTS)) {
    await page.evaluate((s) => { const c = window.__game.car; c.x = s.x; c.y = s.y; c.vx = c.vy = 0; c.heading = s.h; window.__game.renderer.snap(c); }, spot);
    await page.waitForTimeout(waitMs);
    const tag = `${size[0]}x${size[1]}-${name}`;
    for (const [suffix, opts] of [['', {}], ['-map', { clip: { x: 0, y: 0, width: 190, height: 260 } }]]) {
      const path = `${out}/${tag}${suffix}.png`;
      await page.screenshot({ path, ...opts });
      if (print) console.log('PNG', tag + suffix, readFileSync(path).toString('base64'));
    }
  }
  console.log('page errors', size.join('x'), errors.length);
  await ctx.close();
}
await browser.close();
srv.stop();
process.exit(0);
