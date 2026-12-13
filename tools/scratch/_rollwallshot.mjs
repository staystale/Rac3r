// _rollwallshot.mjs - ?rollwall IN THE REAL GAME (scratch): the Scanyah on a circuit with a trailer
// (TRAILER=box|flatbed-container|...) thrown into a roll and lying on its side, held still; a rival hatch
// (a rival's body, turned into a hatch) placed nose first against its side, SIDE=1 or -1, its nose
// where this build's collision puts the wall: the upright half width with the switch off, the drawn footprint
// (physics/rollfoot.ts) with ?rollwall=1. 844x390 shots: before the contact is run and after a second.
// Prints the trailer's phase, the footprint's edge and the hatch's nose gap to it.
// TRAILER=box SIDE=1 node tools/scratch/_rollwallshot.mjs "&rollwall=1" <tag>
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const query = process.argv[2] || '', tag = process.argv[3] || 'off', OUT = process.env.OUT || 'tools/scratch/out/rollwall';
const TRAILER = process.env.TRAILER || 'box', SIDE = Number(process.env.SIDE || 1);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1${query}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  const info = await page.evaluate(async ([choice, side, level, phiDeg, zoom]) => {
    const game = window.__game, rollfoot = await import('/src/physics/rollfoot.ts'), fixes = await import('/src/core/fixes.ts');
    const cars = await import('/src/cars.ts'), roll = await import('/src/roll.ts');
    game.launch(level, 'scanyah-r450', { ai: 1, aiCars: 'class', trailer: choice, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 4000));
    const car = game.car, trailer = car.trailer;
    trailer.pinFree = true; trailer.vy = 6; roll.startRoll(trailer, 1, 8);
    for (let n = 0; n < 40 && (!trailer.roll || trailer.roll.phase === 'rolling'); n++) await new Promise((done) => setTimeout(done, 250));
    await new Promise((done) => setTimeout(done, 1000));
    // (it came to rest on its roof or wheels by chance: laid on its side, as a roll that stops there does)
    if (!trailer.roll || trailer.roll.phase !== 'side') trailer.roll = { phase: 'side', phi: phiDeg * Math.PI / 180, w: 0, still: 0 };
    await new Promise((done) => setTimeout(done, 1000));
    trailer.roll.phi = phiDeg * Math.PI / 180;
    const phase = trailer.roll ? trailer.roll.phase + ' phi ' + trailer.roll.phi.toFixed(2) : 'none';
    // (laid beside the tractor, 5 m to the trailer's +y, so the camera looks at it and the cab stays on the road)
    const th = trailer.heading;
    if (zoom) game.renderer.debugZoom(zoom);
    const held = { x: car.x - Math.sin(th) * 5, y: car.y + Math.cos(th) * 5, heading: th };
    const rival = game.ai[0].car;
    rival.spec = cars.spec('hatch-rwd');
    const was = fixes.FIX.rollwall; fixes.FIX.rollwall = true;
    const foot = rollfoot.rolledFoot(trailer); fixes.FIX.rollwall = was;
    const ch = Math.cos(held.heading), sh = Math.sin(held.heading), halfLen = rival.spec.len * 0.48;
    const drawnEdge = foot ? (side > 0 ? foot.high : -foot.low) : null;
    const wall = was ? drawnEdge : trailer.spec.wid * 0.5;   // where this build's wall is
    const distance = wall + halfLen + 0.02;
    window.__pose = () => {
      trailer.x = held.x; trailer.y = held.y; trailer.heading = held.heading; trailer.vx = trailer.vy = 0; trailer.yawRate = 0;
      car.vx = car.vy = 0;
      rival.x = held.x - sh * distance * side; rival.y = held.y + ch * distance * side;
      rival.heading = held.heading - side * Math.PI / 2; rival.vx = rival.vy = 0; rival.yawRate = 0;
    };
    const hold = () => { window.__pose(); requestAnimationFrame(hold); };
    requestAnimationFrame(hold);
    window.__measure = () => {
      const rx = rival.x - trailer.x, ry = rival.y - trailer.y, across = (-rx * sh + ry * ch) * side;
      return +(across - halfLen).toFixed(3);
    };
    return { phase, switchOn: was, upright: trailer.spec.wid / 2, drawnFoot: foot, side, wall: +wall.toFixed(2) };
  }, [TRAILER, SIDE, process.env.LEVEL || 'thruston', Number(process.env.PHI || 270), Number(process.env.ZOOM || 0)]);
  console.log(tag, JSON.stringify(info));
  await page.waitForTimeout(4500);
  await page.screenshot({ path: `${OUT}/${TRAILER}-${tag}-s${SIDE}.png` });
  const edge = await page.evaluate(() => window.__measure());
  console.log(tag, 'hatch nose distance from the trailer centre line (m):', edge, errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
