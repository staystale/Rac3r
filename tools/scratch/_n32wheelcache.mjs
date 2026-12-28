// _n32wheelcache.mjs - ?wheelcache proved: the zone lookup with the switch on against the same
// lookup with it off, at the wheels of every car and at scattered points round the player, over a
// drive on several levels. Differences must be 0. Also times the lookup both ways.
// env: LEVELS (comma list) SECONDS (20) AI (5)
//   WEATHER=<mode> HOUR=<h>  relaunch the level in that weather and hour (the highway is then
//                            driven by the highway weaver)
//   MUTATE=1                 the level's zones taken out, put in and changed in play, the index
//                            told as the writers tell it (zonesChanged), points compared each time
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const env = process.env;
const LEVELS = (env.LEVELS || 'highway,ouninpohja,thruston,castle-cum,grass-track,dakar-1').split(',');
const SEC = +(env.SECONDS || 20), AI = +(env.AI ?? 5);
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const level of LEVELS) {
    const ctx = await browser.newContext({ viewport: { width: 440, height: 746 }, deviceScaleFactor: 3,
      isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&level=${level}&ai=${AI}`
      + `&autopilot=1&traffic=1&wheelcache=1&noaudio=1${extraQuery()}`);
    await page.waitForTimeout(1500);
    await page.touchscreen.tap(220, 373);
    await page.waitForTimeout(2500);
    if (env.WEATHER) {
      await page.evaluate(([lv, ai, mode, hour]) => window.__game.launch(lv, 'pugoat-406est',
        { ai, diff: 2, traffic: 1, weather: { mode, season: 0 }, time: hour }),
      [level, AI, env.WEATHER, +(env.HOUR ?? 23)]);
      await page.waitForTimeout(3500);
    }
    const out = await page.evaluate(([seconds, mutate, isHw, drive]) => new Promise(async (done) => {
      const { FIX } = await import('/src/core/fixes.ts');
      const zones = await import('/src/world/zones.ts');
      const wear = await import('/src/world/wear.ts');
      const game = window.__game;
      if (drive && isHw) {
        const H = await import('/src/highwayrace.ts');
        const A = { ...await import('/src/ai/circuit.ts'), ...await import('/src/ai/traits.ts') };
        const drv = A.createAIDriver(game.level, A.aiTraits(4, 0, 1));
        game.input.update = () => {
          const others = [...game.ai.map((one) => one.car), ...(game.traffic ? game.traffic.cars : [])];
          H.hwFrames(game.level, [game.car, ...others]);
          return { ...drv.drive(game.car, 1 / 60, { cars: others }), reverse: 0, shiftUp: false, shiftDown: false };
        };
      }
      const stat = { points: 0, zoneDiff: 0, groundDiff: 0, wheelDiff: 0, onMs: 0, offMs: 0,
        level: game.level.id, zones: game.level.zones.length, moved: 0, startX: game.car.x,
        startY: game.car.y, first: '', mutations: 0, wet: game.weather ? game.weather.wetness : -1 };
      const ask = (x, y) => {
        FIX.wheelcache = true;
        let t0 = performance.now();
        const a = zones.zoneAt(x, y), b = wear.groundSurfaceAt(x, y), c = wear.wheelSurfaceAt(x, y);
        stat.onMs += performance.now() - t0;
        FIX.wheelcache = false;
        t0 = performance.now();
        const a2 = zones.zoneAt(x, y), b2 = wear.groundSurfaceAt(x, y), c2 = wear.wheelSurfaceAt(x, y);
        stat.offMs += performance.now() - t0;
        FIX.wheelcache = true;
        stat.points++;
        if (a !== a2) { stat.zoneDiff++; if (!stat.first) stat.first = `zone ${x} ${y}`; }
        if (b !== b2) stat.groundDiff++;
        if (c !== c2) stat.wheelDiff++;
      };
      const end = performance.now() + seconds * 1000;
      let seed = 12345, tickNo = 0;
      const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      /** takes a zone out of the middle, puts a moved copy in, resizes another: lengths kept */
      const mutate1 = () => {
        const list = game.level.zones;
        if (list.length < 3) return;
        const at = 1 + Math.floor(random() * (list.length - 2)), other = Math.floor(random() * list.length);
        const copy = { ...list[other], x: list[other].x + (random() - 0.5) * 30, y: list[other].y + (random() - 0.5) * 30 };
        delete copy._r; delete copy._co; delete copy._si;
        list.splice(at, 1);
        list.push(copy);                     // same length, other contents
        const target = list[Math.floor(random() * list.length)];
        target.w *= 0.5 + random(); target.h *= 0.5 + random();  // a zone resized in place
        delete target._r;
        zones.zonesChanged();
        stat.mutations++;
      };
      const tick = () => {
        tickNo++;
        if (mutate && tickNo % 10 === 0) mutate1();
        const cars = [game.car, ...game.ai.map((one) => one.car), ...(game.traffic ? game.traffic.cars : [])];
        for (const car of cars) {
          const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
          for (const [along, across] of [[1.4, 0.8], [1.4, -0.8], [-1.4, 0.8], [-1.4, -0.8], [0, 0]]) {
            ask(car.x + cos * along - sin * across, car.y + sin * along + cos * across);
          }
        }
        for (let n = 0; n < 40; n++) ask(game.car.x + (random() - 0.5) * 120, game.car.y + (random() - 0.5) * 120);
        const near = game.level.zones.filter((z) => Math.abs(z.x - game.car.x) < 200 && Math.abs(z.y - game.car.y) < 200).slice(0, 6);
        for (const z of near) for (const [dx, dy] of [[z.w / 2, 0], [-z.w / 2, 0], [0, z.h / 2], [0, -z.h / 2]]) ask(z.x + dx, z.y + dy);
        stat.moved = Math.hypot(game.car.x - stat.startX, game.car.y - stat.startY);
        if (performance.now() < end) setTimeout(tick, 30); else { stat.zonesEnd = game.level.zones.length; done(stat); }
      };
      tick();
    }), [SEC, env.MUTATE === '1', level === 'highway', !!env.WEATHER]);
    console.log(`${out.level}${env.WEATHER ? ' ' + env.WEATHER : ''}${env.MUTATE === '1' ? ' MUTATED' : ''}: ${out.zones} -> ${out.zonesEnd} zones, car moved ${out.moved.toFixed(0)} m, `
      + `${out.mutations} zone changes, ${out.points} points: zoneAt differences ${out.zoneDiff}, groundSurfaceAt ${out.groundDiff}, `
      + `wheelSurfaceAt ${out.wheelDiff} | time on ${out.onMs.toFixed(0)} ms, off ${out.offMs.toFixed(0)} ms ${out.first} | errors ${errors.length ? errors[0] : 'none'}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
