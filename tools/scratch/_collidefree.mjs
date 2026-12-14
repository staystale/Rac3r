// _collidefree.mjs - ?freetrailer (the real game, level lab): a broken-free trailer against its cab and
// the moment its pin breaks. The Scanyah on the lab's open ground, its trailer off the pin and lying
// across the way, the cab driven at its side at 4 m/s from 10 m and braked after 2.0 s.
// CASE=lone (no AI) | ai (LEVEL=highway: AI and traffic present) | break | breakai (the pin broken at 8 m the same)
// PIC=file.png screenshot at 844x390 after 4 s.
// CHECK_PORT=8192 CASE=lone PIC=a.png node tools/scratch/_collidefree.mjs "&freetrailer=1" tag
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const query = process.argv[2] || '', tag = process.argv[3] || 'off', CASE = process.env.CASE || 'lone';
const LEVEL = process.env.LEVEL || 'lab';
const withAi = CASE.endsWith('ai') && CASE !== 'break' ? 1 : 0;
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&menu=0&guide=0&rules=0&noaudio=1&trailer=1&cargo=1${query}`);
  await page.mouse.click(422, 195);
  await page.waitForTimeout(800);
  await page.evaluate(async ([ai, level, traffic]) => {
    const st = await import('/src/game/state.ts'), tr = await import('/src/physics/trailer.ts');
    st.shared.started = true;
    window.__game.launch(level, 'scanyah-r450', { ai, aiCars: 'class', trailer: 'curtain', traffic: ai ? traffic : 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    tr.chooseTrailer(st.game.car, 'curtain');
    window.__want = { speed: 0, brake: 0 };
    st.shared.input.update = () => {
      const car = st.game.car, speed = Math.hypot(car.vx, car.vy);
      return { steer: 0, throttle: window.__want.brake ? 0 : Math.max(0, Math.min(1,
        (window.__want.speed - speed) * 0.5 + 0.15)), brake: window.__want.brake, handbrake: 0, reverse: 0 };
    };
  }, [withAi, LEVEL, Number(process.env.TRAFFIC ?? 0.5)]);
  await page.waitForTimeout(withAi ? 12000 : 3500);
  const out = await page.evaluate(async ([kind]) => {
    const game = (await import('/src/game/state.ts')).game, car = game.car, trailer = car.trailer;
    const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
    const frames = (ms, each) => new Promise((done) => { const t0 = performance.now();
      const tick = () => { each(); if (performance.now() - t0 > ms) done(); else requestAnimationFrame(tick); }; tick(); });
    if (kind.startsWith('break')) {
      window.__want.speed = 8; await sleep(3000);
      let last = { cx: car.x, cy: car.y, tx: trailer.x, ty: trailer.y }, worst = { cab: 0, trl: 0 };
      trailer.pinFree = true;
      await frames(1500, () => {
        worst.cab = Math.max(worst.cab, Math.hypot(car.x - last.cx, car.y - last.cy));
        worst.trl = Math.max(worst.trl, Math.hypot(trailer.x - last.tx, trailer.y - last.ty));
        last = { cx: car.x, cy: car.y, tx: trailer.x, ty: trailer.y };
      });
      return { aiCars: game.ai.length, worstFrameJumpM: { cab: +worst.cab.toFixed(2), trailer: +worst.trl.toFixed(2) },
        expectedFrameM: '8 m/s x 16 ms = 0.13 m' };
    }
    // the trailer free and lying across the way (heading 90 deg), the cab 10 m west of its side
    trailer.pinFree = true; trailer.vx = trailer.vy = trailer.yawRate = 0;
    const h0 = car.heading, fx = Math.cos(h0), fy = Math.sin(h0), cx = car.x, cy = car.y;
    trailer.x = cx + 40 * fx; trailer.y = cy + 40 * fy; trailer.heading = h0 + Math.PI / 2;
    car.x = cx + 30 * fx; car.y = cy + 30 * fy; car.vx = 4 * fx; car.vy = 4 * fy; car.yawRate = 0;
    window.__want.speed = 4;
    const along = (body) => (body.x - cx) * fx + (body.y - cy) * fy, startTrailer = along(trailer);
    let crossed = false, minAcross = 99;
    const t0 = performance.now(), side0 = Math.sign(along(car) - along(trailer));
    await frames(4000, () => {
      if (performance.now() - t0 > 2000) { window.__want.speed = 0; window.__want.brake = 1; }
      if (Math.sign(along(car) - along(trailer)) !== side0) crossed = true;
      minAcross = Math.min(minAcross, Math.abs(along(car) - along(trailer)));
    });
    return { aiCars: game.ai.length, trafficCars: game.traffic.cars ? game.traffic.cars.length : -1,
      cabCrossedTrailerCentreLine: crossed, closestCabCentreToTrailerCentreLineM: +minAcross.toFixed(2),
      trailerPushedM: +(along(trailer) - startTrailer).toFixed(2),
      cabEndMinusTrailerM: +(along(car) - along(trailer)).toFixed(2), cabSpeed: +Math.hypot(car.vx, car.vy).toFixed(2) };
  }, [CASE]);
  console.log(tag, CASE, JSON.stringify(out), errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
  if (process.env.PIC) await page.screenshot({ path: process.env.PIC });
} finally {
  await browser.close();
  server.stop();
}
