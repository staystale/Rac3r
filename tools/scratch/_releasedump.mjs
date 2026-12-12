// _releasedump.mjs - A CAR LEAVING A ROLLING OR TIPPING TRANSPORTER, STEP BY STEP (scratch; ?cargo
// ?cargomore ?cargoloose ?cargoroll): the highway, the loaded transporter at SPEED m/s, thrown into a
// roll (or a tip). Each physics step the player trailer's zF is written once (game/rigstep.ts), so a
// setter on it samples the load after the release and before the roll step. For every car that
// comes off: the last deck frame (its drawn spot, heading, roll, velocity) against the first free
// frame (the traffic car) and their difference.
// node tools/scratch/_releasedump.mjs [roll|tip] [sign]   SPEED=32  OUT=<json>
import { writeFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const MODE = process.argv[2] || 'roll', SIGN = Number(process.argv[3] || 1);
const SPEED = Number(process.env.SPEED || 34);
const OUT = process.env.OUT || 'shots/releasedump/dump.json';
mkdirSync(OUT.replace(/[^/]*$/, '') || '.', { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: Number(process.env.W || 844), height: Number(process.env.H || 390) } });
  const errors = [];
  page.on('console', (msg) => { if (msg.text().startsWith('{')) console.log(msg.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?touch=1&pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + '&cargo=1&cargomore=1&cargospill=1&cargoloose=1&cargoroll=1&longcam=1');
  await page.addScriptTag({ content: 'window.__brake = ' + !!process.env.BRAKE + '; window.__hack = ' + !!process.env.HACK });
  await page.waitForTimeout(1500);
  await page.mouse.click(Number(process.env.W || 844) / 2, Number(process.env.H || 390) / 2);
  await page.evaluate(async ([mode, sign, startSpeed, vlat]) => {
    const game = window.__game;
    game.launch('highway', 'scanyah-r450', { ai: 0, trailer: 'transporter-loaded', traffic: 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
    const deckMod = await import('/src/physics/cargodeck.ts');
    const rollMod = await import('/src/roll.ts');
    const tipMod = await import('/src/physics/tip.ts');
    const car = game.car, trailer = car.trailer, load = trailer.load;
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    const speed = mode === 'rear' ? 0 : startSpeed;
    car.vx = speed * cos; car.vy = speed * sin; trailer.vx = car.vx; trailer.vy = car.vy;
    let stopping = false;
    game.input.update = () => ({ steer: 0, throttle: stopping ? 0 : 1, brake: stopping ? 1 : 0, handbrake: false, reverse: 0,
      shiftUp: false, shiftDown: false });
    const drawn = (piece) => {
      const lean = deckMod.leanOf(trailer), ch = Math.cos(trailer.heading);
      const sh = Math.sin(trailer.heading);
      const lead = piece.along + piece.slide, row = deckMod.rowOf(piece, lean);
      const rx = ch * lead - sh * row, ry = sh * lead + ch * row;
      const slideAcross = (piece.vc || 0) * (piece.side || 1), slideAlong = piece.vs || 0;
      return { x: trailer.x + rx, y: trailer.y + ry, heading: trailer.heading,
        phi: lean, w: trailer.roll ? trailer.roll.w : 0,
        vx: trailer.vx - trailer.yawRate * ry + ch * slideAlong - sh * slideAcross,
        vy: trailer.vy + trailer.yawRate * rx + sh * slideAlong + ch * slideAcross,
        yawRate: trailer.yawRate };
    };
    const state = (obj) => ({ x: obj.x, y: obj.y, heading: obj.heading,
      phi: obj.roll ? obj.roll.phi : 0, w: obj.roll ? obj.roll.w : 0, vx: obj.vx, vy: obj.vy,
      yawRate: obj.yawRate });
    const last = load.pieces.map(() => null), was = load.pieces.map((p) => p.aboard);
    const seen = new WeakSet(game.traffic.cars);
    const events = [], tracked = [];
    let step = 0, started = false;
    let zValue = trailer.zF;
    Object.defineProperty(trailer, 'zF', { get: () => zValue, set: (value) => {
      zValue = value;
      step++;
      window.__maxPhi = Math.max(window.__maxPhi || 0, Math.abs(trailer.roll?.phi || 0));
      for (const track of tracked) {
        const phi = track.car.roll ? track.car.roll.phi : track.last;
        const delta = Math.atan2(Math.sin(phi - track.last), Math.cos(phi - track.last));
        track.travel += Math.abs(delta);
        track.last = phi;
        const phase = track.car.roll ? track.car.roll.phase : 'upright';
        if (phase !== track.phase) { track.phase = phase; if (phase !== 'rolling') track.restStep = step; }
      }
      load.pieces.forEach((piece, index) => {
        if (was[index] && !piece.aboard && piece.carId) {
          const fresh = game.traffic.cars.find((c) => c.fromLoad && !seen.has(c));
          if (fresh) {
            seen.add(fresh);
            tracked.push({ car: fresh, piece: index, step, phi0: fresh.roll ? fresh.roll.phi : 0, last: fresh.roll ? fresh.roll.phi : 0, travel: 0, restStep: null, phase: null });
            events.push({ step, piece: index, exit: piece.exit, before: last[index],
              after: state(fresh), phase: trailer.roll && trailer.roll.phase });
          }
        }
        was[index] = piece.aboard;
        last[index] = piece.aboard ? drawn(piece) : null;
      });
      // (the rig's hitch check reads a rolling pin-free trailer left behind as a reset; keep it
      // seen as towed, as the real flow does for a trailer that went over with its cab)
      if (started && window.__brake) {
        // (strips: the tractor stays 10 m behind the trailer, so the camera shows the roll)
        car.x = trailer.x - Math.cos(car.heading) * 10; car.y = trailer.y - Math.sin(car.heading) * 10;
        car.vx = 0; car.vy = 0;
      }
      // (the old workaround for the re-hitch, only with HACK=1: the fix in trailroll.ts needs none)
      if (started && window.__hack) trailer.towedBy = { x: car.x, y: car.y, heading: car.heading };
      if (!started && step > 60) {
        started = true;
        stopping = !!window.__brake;
        if (mode === 'rear') {
          // (no roll: the straps gone, the rig pulling away, the cars roll off the rear)
          for (const piece of load.pieces) piece.strap = 0;
          stopping = false;
        } else trailer.pinFree = true;
        if (mode === 'rear') { /* nothing more */ } else if (mode === 'tip') {
          for (const piece of load.pieces) piece.strap = 0;
          tipMod.startTip(trailer, sign, () => 1);
        } else {
          trailer.vx += -Math.sin(trailer.heading) * vlat * sign;
          trailer.vy += Math.cos(trailer.heading) * vlat * sign;
          rollMod.startRoll(trailer, sign, vlat);
        }
      }
    }, configurable: true });
    window.__out = () => ({ events, after: tracked.map((track) => ({ piece: track.piece,
      release: track.step, phi0: +track.phi0.toFixed(2), halfTurns: +(track.travel / Math.PI).toFixed(2),
      phiEnd: +track.last.toFixed(2), phase: track.phase, restStep: track.restStep })) });
  }, [MODE, SIGN, SPEED, Number(process.env.VLAT || 7)]);
  // (the strip: 8 frames from the first release on, SHOTS=<dir>)
  const shotDir = process.env.SHOTS;
  if (shotDir) {
    mkdirSync(shotDir, { recursive: true });
    while (!(await page.evaluate(() => window.__out().events.length))) await page.waitForTimeout(30);
    for (let frame = 0; frame < 8; frame++) {
      await page.screenshot({ path: shotDir + '/f' + frame + '.png' });
      await page.waitForTimeout(220);
    }
  }
  await page.waitForTimeout(shotDir ? 4000 : 9000);
  const { events, after } = await page.evaluate(() => window.__out());
  writeFileSync(OUT, JSON.stringify(events));
  const keys = ['x', 'y', 'heading', 'phi', 'w', 'vx', 'vy', 'yawRate'];
  for (const ev of events) {
    console.log(`step ${ev.step} piece ${ev.piece} exit ${ev.exit} phase ${ev.phase}`);
    console.log('  deck  ', keys.map((key) => `${key} ${ev.before[key].toFixed(3)}`).join('  '));
    console.log('  free  ', keys.map((key) => `${key} ${ev.after[key].toFixed(3)}`).join('  '));
    console.log('  diff  ', keys.map((key) => `${key} ${(ev.after[key] - ev.before[key]).toFixed(4)}`)
      .join('  '));
  }
  for (const row of after) console.log('  tumble', JSON.stringify(row));
  console.log(events.length, 'releases;', errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
