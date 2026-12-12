// _deckgame.mjs - THE DECK IN THE REAL GAME (scratch; ?cargo ?cargomore ?cargoloose): one trailer, a list of scenes,
// the real physics step driven by scripted inputs (game.input.update), the load read every frame, an 8-frame strip
// per scene at SIZE. Per scene: pieces aboard / sliding / gone over time, each exit (slide speed vs the object's
// speed relative to the trailer, where it was first seen), anything first seen off the deck (a bug), page errors.
// node tools/scratch/_deckgame.mjs <trailer id> [scenes]   SIZE=844x390|390x844  OUT=<dir>
// scenes: a rear hit, b brake, bf brake with free straps, c climb, cf climb free, d roll, e rough ground,
// f roll then RESET, g roll then RESTART
import { mkdirSync, appendFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const TRAILER = process.argv[2] || 'flatbed-pallets';
const SCENES = (process.argv[3] || 'a,b,bf,c,cf,d,e,f,g').split(',');
const [W, H] = (process.env.SIZE || '844x390').split('x').map(Number);
const OUT = process.env.OUT || 'shots/deckgame';
const EXTRA = process.env.EXTRA || '';
const SIGN = Number(process.env.STEERSIGN || 1);
const RV = Number(process.env.RV || 8);
mkdirSync(OUT, { recursive: true });
const every = (from, step, count) => Array.from({ length: count }, (_, i) => from + step * i);
const CONFIG = {
  a: { level: 'highway', speed: 20, dur: 6, frames: every(0.4, 0.45, 8), closing: Number(process.env.CLOSING || 16), gap: Number(process.env.GAP || 5), striker: process.env.STRIKER || undefined },
  b: { level: 'highway', speed: 25, dur: 8, frames: every(0.3, 0.8, 8) },
  bf: { level: 'highway', speed: 25, dur: 8, frames: every(0.3, 0.8, 8), free: true },
  c: { level: process.env.HILL || 'spikes-peak', dist: Number(process.env.HILLD || 1880), speed: 7, dur: 12, frames: every(0.8, 1.4, 8), brakeAt: 4 },
  cf: { level: process.env.HILL || 'spikes-peak', dist: Number(process.env.HILLD || 1880), speed: 7, dur: 12, frames: every(0.8, 1.4, 8), brakeAt: 4, free: true },
  d: { level: 'highway', speed: Number(process.env.RSPEED || 26), dur: 8, frames: every(0.6, 0.8, 8) },
  // the Test Track's straight: a 0.8 m table jump 24 m long at x 45 (world/levels/test-track.ts)
  // pull away from rest (straps freed: SET free:true), the cars roll back off the rear
  p: { level: 'highway', speed: 0, dur: 9, frames: every(0.6, 1.0, 8), free: true },
  e: { level: 'test-track', pose: { x: -30, y: -96.48, heading: 0.0109 }, speed: Number(process.env.JSPEED || 28), dur: 8, frames: every(1.2, 0.7, 8) },
  er: { level: process.env.ROUGH || 'sweaty-lamb', dist: Number(process.env.ROUGHD || 1000), speed: 18, dur: 9, frames: every(0.6, 1.1, 8) },
  f: { level: 'highway', speed: Number(process.env.RSPEED || 26), dur: 10, frames: every(0.8, 1.1, 8), key: 'r', keyAt: 5.5 },
  // the trailer thrown over by roll.js (the pin freed), the rig at speed: the roll is the trailer's own
  r: { level: 'highway', speed: 0, dur: 9, frames: every(0.7, 1.0, 8) },
  g: { level: 'highway', speed: Number(process.env.RSPEED || 26), dur: 10, frames: every(0.8, 1.1, 8), key: 'Shift+R', keyAt: 5.5 },
};
const server = await startServer();
const browser = await launchBrowser(process.env.SOFT ? { args: ['--disable-gpu'] } : {});
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const q = `${server.url}/?touch=1&pc=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1&cargo=1&cargomore=1&cargospill=1`
  + `&cargoloose=1${process.env.NOROLL ? "" : "&cargoroll=1"}&longcam=1${EXTRA}`;
try {
  await gotoGame(page, q);
  await page.waitForTimeout(1500);
  await page.mouse.click(W / 2, H / 2);
  await page.addScriptTag({ content: `window.__RV = ${RV}; window.__DBG = ${process.env.DBG || 0}; window.__INTACT = ${!!process.env.INTACT}; window.__JSRC = ${JSON.stringify(SCENE_SOURCE())};` });
  for (const scene of SCENES) await runScene(scene);
} finally {
  await browser.close();
  server.stop();
}

/** The in-page helper's source (kept as a string so the page runs it as written). */
function SCENE_SOURCE() {
  return `(${inPage.toString()})()`;
}

async function runScene(scene) {
  const cfg = { ...CONFIG[scene], scene, trailer: TRAILER, sign: SIGN };
  const before = errors.length;
  await page.evaluate(async ([level, trailer]) => {
    window.__game.launch(level, 'scanyah-r450', { ai: 0, trailer, traffic: 0,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 6000));
  }, [cfg.level, cfg.trailer]);
  await page.mouse.click(W / 2, H / 2);
  await page.evaluate((source) => { if (!window.__J) (0, eval)(source); }, await page.evaluate(() => window.__JSRC));
  const ok = await page.evaluate((config) => window.__J.begin(config), cfg);
  if (!ok) { console.log(scene, TRAILER, 'no trailer'); return; }
  const shots = [], stamps = [];
  const simNow = () => page.evaluate(() => window.__J.now());
  const until = async (target) => { while ((await simNow()) < target) await page.waitForTimeout(40); };
  let pressed = false;
  for (const at of cfg.frames) {
    if (cfg.key && !pressed && at >= cfg.keyAt) {
      await until(cfg.keyAt);
      await page.keyboard.press(cfg.key);
      pressed = true;
    }
    await until(at);
    shots.push((await page.screenshot()).toString('base64'));
    stamps.push(await page.evaluate(() => +window.__J.now().toFixed(2)));
  }
  await until(cfg.dur);
  const result = await page.evaluate(() => window.__J.result());
  await page.evaluate(() => window.__J.end());
  result.errors = errors.slice(before);
  result.stamps = stamps;
  const name = `${scene}-${TRAILER}-${W}x${H}`;
  appendFileSync(`${OUT}/${name}.json`, JSON.stringify(result) + '\n');
  console.log(`== ${scene} ${TRAILER} ${W}x${H} frames at ${stamps.join(' ')}`);
  console.log(JSON.stringify({ summary: result.summary, series: result.series, events: result.events,
    flags: result.flags, left: result.left, errors: result.errors }));
  await sheet(shots, `${OUT}/${name}.png`);
}

async function sheet(shots, file) {
  const wide = W > H, cols = wide ? 2 : 4, rows = 8 / cols;
  const page2 = await context.newPage();
  await page2.setViewportSize({ width: W * cols, height: H * rows });
  await page2.setContent(`<body style="margin:0;background:#000"><canvas id="c" width="${W * cols}" height="${H * rows}"></canvas></body>`);
  await page2.evaluate(async ([list, width, height, columns]) => {
    const g = document.getElementById('c').getContext('2d');
    for (const [i, data] of list.entries()) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      g.drawImage(img, (i % columns) * width, Math.floor(i / columns) * height);
    }
  }, [shots, W, H, cols]);
  await page2.screenshot({ path: file });
  await page2.close();
}

/** Runs in the page: sets a scene up, scripts the inputs, reads the load every frame. */
function inPage() {
  const J = { rows: [], events: [], flags: [], seen: new WeakSet(), cfg: null, t0: 0, on: false };
  window.__J = J;
  const game = () => window.__game;
  J.now = () => (performance.now() - J.t0) / 1000;
  J.begin = async (cfg) => {
    const car = game().car, trailer = car.trailer;
    if (!trailer) return false;
    J.on = false;
    if (cfg.dist || cfg.pose) {
      J.lab = await import('/src/lab.ts');
      const spot = cfg.pose ? { x: cfg.pose.x, y: cfg.pose.y, rot: cfg.pose.heading }
        : J.lab.onTrack(J.lab.LEVEL.subtrack, cfg.dist, 0, {});
      Object.assign(car, { x: spot.x, y: spot.y, heading: spot.rot, vx: 0, vy: 0, yawRate: 0, groundInit: false });
      (await import('/src/physics/trailer.ts')).lineUpTrailer(car, trailer);
      Object.assign(trailer, { vx: 0, vy: 0, yawRate: 0, groundInit: false });
      J.d = cfg.dist;
    }
    if (cfg.scene === 'r') J.rollMod = await import('/src/roll.ts');
    J.thrown = false;
    J.cfg = cfg; J.rows = []; J.events = []; J.flags = []; J.seen = new WeakSet(); J.striker = null;
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    if (cfg.speed) {
      car.vx = cfg.speed * cos; car.vy = cfg.speed * sin;
      trailer.vx = car.vx; trailer.vy = car.vy;
    }
    if (cfg.free && !window.__INTACT && trailer.load) for (const piece of trailer.load.pieces) piece.strap = 0;
    if (cfg.scene === 'a') {
      const half = trailer.spec.len / 2 + (cfg.gap || 5), speed = cfg.speed + cfg.closing;
      J.striker = game().traffic.dropWreck({ x: trailer.x - cos * half, y: trailer.y - sin * half,
        heading: car.heading, vx: speed * cos, vy: speed * sin }, cfg.striker);
      J.seen.add(J.striker);
    }
    J.was = trailer.load ? trailer.load.pieces.map((piece) => piece.aboard) : [];
    J.pieces0 = J.was.length;
    for (const obj of game().cones.list) J.seen.add(obj);
    for (const car2 of game().traffic.cars) J.seen.add(car2);
    J.t0 = performance.now(); J.on = true;
    game().input.update = () => (J.on ? J.drive(J.now()) : { steer: 0, throttle: 0, brake: 0, handbrake: false, reverse: 0, shiftUp: false, shiftDown: false });
    const tick = () => { if (J.on) { J.sample(); requestAnimationFrame(tick); } };
    requestAnimationFrame(tick);
    return true;
  };
  J.steerFor = () => {
    const car = game().car, sub = J.lab.LEVEL.subtrack;
    let best = J.d, bestGap = 1e9;
    for (let dist = J.d - 8; dist <= J.d + 40; dist += 2) {
      const spot = J.lab.onTrack(sub, dist, 0, {});
      const gap = Math.hypot(spot.x - car.x, spot.y - car.y);
      if (gap < bestGap) { bestGap = gap; best = dist; }
    }
    J.d = best; J.off = bestGap;
    const target = J.lab.onTrack(sub, best + 22, 0, {});
    let error = Math.atan2(target.y - car.y, target.x - car.x) - car.heading;
    error = Math.atan2(Math.sin(error), Math.cos(error));
    return Math.max(-1, Math.min(1, error * 2.5 * J.cfg.sign));
  };
  J.end = () => { J.on = false; };
  J.drive = (t) => {
    const cfg = J.cfg, car = game().car, speed = Math.hypot(car.vx, car.vy);
    const pedals = { steer: 0, throttle: 0, brake: 0, handbrake: false, reverse: 0, shiftUp: false, shiftDown: false };
    const hold = () => { pedals.throttle = speed < (cfg.speed || 0) ? 0.8 : 0.15; };
    const kind = cfg.scene;
    if (kind === 'r') {
      if (t > 0.6 && !J.thrown) {
        J.thrown = true;
        const tr = game().car.trailer;
        tr.pinFree = true;
        tr.vx += -Math.sin(tr.heading) * window.__RV * cfg.sign;
        tr.vy += Math.cos(tr.heading) * window.__RV * cfg.sign;
        J.rollMod.startRoll(game().car.trailer, cfg.sign, window.__RV);
      }
    }
    if (kind === 'a') hold();
    else if (kind === 'p') pedals.throttle = t > 0.4 ? 1 : 0;
    else if (kind === 'b' || kind === 'bf') { if (t < 0.6) hold(); else pedals.brake = 1; }
    else if (kind === 'c' || kind === 'cf') { if (t < cfg.brakeAt) pedals.throttle = 1; else pedals.brake = 1; pedals.steer = J.steerFor(); }
    else if (kind === 'd' || kind === 'f' || kind === 'g') {
      if (t < 0.5) hold(); else { pedals.throttle = 0.5; pedals.steer = 1; }
    } else if (kind === 'e' || kind === 'er') {
      pedals.throttle = speed < cfg.speed ? 1 : 0.4;
      pedals.steer = cfg.dist ? J.steerFor() : 0;
    }
    return pedals;
  };
  J.sample = () => {
    const car = game().car, trailer = car.trailer, load = trailer && trailer.load, t = J.now();
    const cos = Math.cos(trailer.heading), sin = Math.sin(trailer.heading);
    const half = trailer.spec.len / 2, halfWide = trailer.spec.wid / 2;
    const speed = Math.hypot(trailer.vx, trailer.vy);
    const aboard = load ? load.pieces.filter((piece) => piece.aboard).length : null;
    const sliding = load ? load.pieces.filter((piece) => piece.aboard && piece.strap <= 0).length : null;
    const objects = game().cones.list.filter((obj) => obj.fromLoad).length;
    const cars = game().traffic.cars.filter((c) => c.fromLoad && c !== J.striker).length;
    const slope = trailer.groundF !== undefined ? (trailer.groundF - trailer.groundR) / (trailer.spec.L || trailer.spec.len * 0.6) : 0;
    J.rows.push({ slides: load ? load.pieces.map((piece) => (piece.aboard ? +piece.slide.toFixed(2) : null)) : null, t: +t.toFixed(2), v: +speed.toFixed(1), a: load ? +load.deck.accel.toFixed(1) : 0,
      aboard, sliding, gone: load ? load.lost : null, objects, cars, strap: load ? +load.strap.toFixed(2) : null,
      gv: +Math.max(Math.abs(trailer.groundVF || 0), Math.abs(trailer.groundVR || 0)).toFixed(1), slope: +slope.toFixed(3), off: J.off !== undefined ? +J.off.toFixed(1) : null, roll: trailer.roll ? trailer.roll.phase : null, cab: car.roll ? car.roll.phase : null,
      litres: trailer.litres !== undefined ? Math.round(trailer.litres) : null,
      wear: load ? [load.wear.landing, load.wear.lateral, load.wear.rough].map((n) => +n.toFixed(2)) : null,
      striker: J.striker ? +Math.hypot(J.striker.vx, J.striker.vy).toFixed(1) : null,
      gap: J.striker ? +((J.striker.x - trailer.x) * cos + (J.striker.y - trailer.y) * sin).toFixed(1) : null });
    if (!load) return;
    if (window.__DBG && t > window.__DBG - 1.6 && t < window.__DBG + 1.5) { const p0 = load.pieces[3]; J.trace = J.trace || []; J.trace.push([+t.toFixed(2), trailer.roll && trailer.roll.phase, trailer.roll && +trailer.roll.phi.toFixed(2), p0.aboard, p0.strap, +(p0.cross || 0).toFixed(2), +(p0.vc || 0).toFixed(2), p0.side, +p0.slide.toFixed(2)].join(' ')); }
    if (window.__DBG && t > window.__DBG && !J.dbg) { J.dbg = true; J.flags.push({ DBG: J.left(), roll: JSON.stringify(trailer.roll) }); window.__TR = J.trace; }
    load.pieces.forEach((piece, index) => {
      if (J.was[index] && !piece.aboard) {
        J.events.push({ t: +t.toFixed(2), i: index, kind: piece.carId || piece.kind, exit: piece.exit || 'hit', along: +(piece.along + piece.slide).toFixed(2),
          vs: +(piece.vs || 0).toFixed(2), vc: +(piece.vc || 0).toFixed(2), vTrailer: +speed.toFixed(1),
          vPiece: piece.vx !== undefined ? +Math.hypot(piece.vx, piece.vy).toFixed(1) : null, found: null });
      }
      J.was[index] = piece.aboard;
    });
    const fresh = [];
    for (const obj of game().cones.list) if (obj.fromLoad && !J.seen.has(obj)) { J.seen.add(obj); fresh.push(obj); }
    for (const car2 of game().traffic.cars) if (car2.fromLoad && !J.seen.has(car2)) { J.seen.add(car2); fresh.push(car2); }
    for (const obj of fresh) {
      const dx = obj.x - trailer.x, dy = obj.y - trailer.y;
      const along = dx * cos + dy * sin, across = -dx * sin + dy * cos;
      const rvx = obj.vx - trailer.vx, rvy = obj.vy - trailer.vy;
      const relAlong = rvx * cos + rvy * sin, relAcross = -rvx * sin + rvy * cos;
      const slack = 2.5 + Math.hypot(rvx, rvy) * 0.05;
      const off = along > half + slack || along < -half - 7 - slack || Math.abs(across) > halfWide + 1 + slack;
      const row = { t: +t.toFixed(2), kind: obj.kind || (obj.spec && obj.spec.id), along: +along.toFixed(1), across: +across.toFixed(1),
        relAlong: +relAlong.toFixed(2), relAcross: +relAcross.toFixed(2), off };
      const event = J.events.filter((e) => e.found === null).sort((p, q2) => p.t - q2.t)[0];
      if (event) event.found = row; else J.flags.push({ orphan: row });
      if (off) J.flags.push({ OFFDECK: row });
    }
  };
  J.left = () => {
    const trailer = game().car.trailer, load = trailer && trailer.load;
    if (!load) return null;
    const roll = trailer.roll;
    return { roll: roll ? { phase: roll.phase, phi: +(roll.phi || 0).toFixed(2), w: +(roll.w || 0).toFixed(2) } : null,
      pieces: load.pieces.filter((piece) => piece.aboard).map((piece) => ({ i: load.pieces.indexOf(piece), strap: +piece.strap.toFixed(2),
        slide: +piece.slide.toFixed(2), vs: +(piece.vs || 0).toFixed(2), cross: +(piece.cross || 0).toFixed(2), vc: +(piece.vc || 0).toFixed(2),
        side: piece.side, across: +piece.across.toFixed(2), along: +piece.along.toFixed(1) })) };
  };
  J.result = () => {
    const rows = J.rows, last = rows[rows.length - 1] || {};
    const wall = rows.length ? rows[rows.length - 1].t : 0;
    const series = rows.filter((row, index) => index % 15 === 0 || index === rows.length - 1);
    const lost = (key) => Math.max(...rows.map((row) => row[key] || 0));
    return { summary: { pieces: J.pieces0, aboardEnd: last.aboard, goneEnd: last.gone, maxSliding: lost('sliding'), maxObjects: lost('objects'),
      maxCars: lost('cars'), strapEnd: last.strap, wearEnd: last.wear, litresEnd: last.litres, fps: +(rows.length / (last.t || 1)).toFixed(1), maxAccel: Math.max(...rows.map((row) => Math.abs(row.a))) },
    trace: J.trace, series, rows, events: J.events, flags: J.flags, left: J.left() };
  };
}
