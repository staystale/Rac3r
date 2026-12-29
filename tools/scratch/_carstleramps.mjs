// _carstleramps.mjs - THE WAY OUT OF THE DITCH (?carstle): a rear-drive hatch starts on the floor
// and drives along it at a held speed over each of the three ramps, in the dry and in rain; each
// run reports the ground height under it at the start, the highest it reached, the lowest speed,
// where it ends and whether it is out (ground height ~0 at the end) with its steering held on the
// ring's middle line. node tools/scratch/_carstleramps.mjs [track b]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b', TRACE = !!process.env.TRACE, NOSTEER = !!process.env.NOSTEER;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
const id = `storyhub-carstle-${KEY}-track`;
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(2000);
// the ramps the level has: rebuilt from its decks (carstlemoat.ts rampsFor), each driven from the foot of
// its slope (or 16 m back)
const RAMPS = await page.evaluate(async (runUp) => {
  const moat = await import('/src/world/levels/homes/carstlemoat.ts');
  const crossings = window.__game.level.props.filter((prop) => prop.kind === 'drawbridge').map(
    (prop) => (prop.rot ? { x: prop.x, y: prop.y, halfX: prop.h / 2, halfY: prop.w / 2, travel: 'x' }
      : { x: prop.x, y: prop.y, halfX: prop.w / 2, halfY: prop.h / 2, travel: 'y' }));
  return moat.rampsFor(crossings).map((one) => {
    // (RUNUP m of flat floor first when the stretch has room: a car stuck in the ditch can roll up)
    const back = Math.min(one.ease * 0.95 + runUp, one.dist - one.pocket[0] - 0.5),
      from = moat.ringAt(one.dist - back);
    const ahead = moat.ringAt(one.dist - back + 1);
    return [`ramp at ${one.x.toFixed(0)},${one.y.toFixed(0)} (ease ${one.ease.toFixed(1)})`, from.x,
      from.y, Math.atan2(ahead.y - from.y, ahead.x - from.x), one.isSide ? 'x' : 'y',
      one.isSide ? one.x : one.y];
  });
}, Number(process.env.RUNUP || 0));
console.log('ramps', JSON.stringify(RAMPS));
for (const mode of process.env.WET ? ['rain'] : ['dry', 'rain'].slice(0, process.env.DRYONLY ? 1 : 2)) {
  if (mode !== 'dry') {
    await page.evaluate(([levelId, weather]) => window.__game.launch(levelId, 'hatch-rwd',
      { ai: 0, weather: { mode: weather, season: 2, seed: 3 }, time: 12 }), [id, mode]);
    await page.waitForTimeout(3000);
  }
  for (const kmh of process.env.KMH ? [Number(process.env.KMH)] : [0, 7]) {
    for (const [label, sx, sy, head, axis, line] of RAMPS.slice(0, Number(process.env.ONLY || 99))) {
    const out = await page.evaluate(async ([px, py, heading, speed, along, middle, TRACE, NOSTEER]) => {
      const terrain = await import('/src/world/terrain.ts');
      const game = window.__game, car = game.car;
      let throttle = 0, steer = 0, brake = 0;
      game.input.update = () => ({ steer, throttle, brake, handbrake: 0, reverse: 0,
        shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = heading; car.yawRate = 0;
      car.vx = Math.cos(heading) * speed / 3.6; car.vy = Math.sin(heading) * speed / 3.6;
      game.renderer.snap(car);
      const start = terrain.heightAt(px, py), want = speed / 3.6;
      let top = -9, slow = 99, steps = 0;
      const trace = [];
      return await new Promise((done) => {
        const timer = setInterval(() => {
          const now = Math.hypot(car.vx, car.vy);
          // (across the line, on the heading's left-hand normal n = (-sin, cos); a positive steer
          // turns the car toward +n)
          const refX = along === 'x' ? middle : car.x, refY = along === 'x' ? car.y : middle;
          const lat = (car.x - refX) * -Math.sin(heading) + (car.y - refY) * Math.cos(heading);
          let turn = car.heading - heading;
          while (turn > Math.PI) turn -= 2 * Math.PI;
          while (turn < -Math.PI) turn += 2 * Math.PI;
          steer = NOSTEER ? 0 : Math.max(-1, Math.min(1, -0.3 * lat - 1.5 * turn));
          if (steps % 5 === 0 && steps < 60) trace.push([+car.x.toFixed(1), +car.y.toFixed(1),
            +(now * 3.6).toFixed(1), +terrain.heightAt(car.x, car.y).toFixed(2), +steer.toFixed(2),
            +throttle.toFixed(2)]);
          throttle = speed === 0 ? 1 : now < want ? Math.min(1, 0.3 + (want - now) * 0.6) : 0;
          brake = speed !== 0 && now > want + 2 ? 0.3 : 0;
          top = Math.max(top, terrain.heightAt(car.x, car.y));
          slow = Math.min(slow, now * 3.6);
          if (++steps > 140) {
            clearInterval(timer);
            done({ trace: TRACE ? trace : undefined, start: +start.toFixed(2), top: +top.toFixed(2),
              end: [+car.x.toFixed(1), +car.y.toFixed(1)], endHeight: +terrain.heightAt(car.x, car.y).toFixed(2),
              minKmh: +slow.toFixed(1), endKmh: +(now * 3.6).toFixed(1),
              off: +((car.x - (along === 'x' ? middle : car.x)) * -Math.sin(heading)
                + (car.y - (along === 'x' ? car.y : middle)) * Math.cos(heading)).toFixed(1) });
          }
        }, 100);
      });
    }, [sx, sy, head, kmh, axis, line, TRACE, NOSTEER]);
    console.log(mode, kmh, 'km/h', label, JSON.stringify(out));
    }
  }
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
