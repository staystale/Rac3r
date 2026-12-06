// _g2crash.mjs: a scripted crash drive with ?crashsfx=1 - calls the game's own damage.hit() on your
// car and on an AI car with chosen speed changes and things hit, and logs which sound fired at
// what level (audio.crashDebug): a light tap, medium, big hit, a tyre wall, an AI crash near and
// far, a slide along a wall, a rub against an AI car, a lamppost tap, a slide on a tyre wall.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer();
const browser = await launchBrowser({ args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await gotoGame(page, srv.url + '/?menu=0&guide=0&crashsfx=1');
  await page.mouse.click(422, 195);
  await page.waitForFunction(() => window.__game.audio.state === 'running' && !window.__game.raceHeld,
    null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.__game.launch('thruston', 'hatch-fwd', { ai: 3, diff: 0 }));
  await page.waitForFunction(() => window.__game.mode === 'session' && !window.__game.raceHeld
    && window.__game.ai.length > 0, null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  console.log('AI cars:', await page.evaluate(() => window.__game.ai.length));
  const result = await page.evaluate(async () => {
    const { hit } = await import('/src/damage.ts');
    const game = window.__game, you = game.car, out = [];
    const ai = game.ai.map((entry) => entry.car);
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const debug = () => game.audio.crashDebug;
    // one impact: the car's speed changes by dv, it hit `kind`
    const impact = (car, dv, kind) => { car.vx = 0; car.vy = 0; car._hitKind = kind;
      const vx0 = car.vx + dv, vy0 = car.vy;
      hit(car, vx0, vy0); };
    const log = async (name, run, waitMs) => {
      debug().crashes.length = 0; debug().scrapes.length = 0;
      await run();
      await wait(waitMs);
      out.push({ name, crashes: debug().crashes.map((c) => ({ tier: c.tier, key: c.key,
        size: +c.size.toFixed(1), kind: c.kind, own: c.isOwn, rate: +c.rate.toFixed(2), level: +c.level.toFixed(2) })),
      scrapes: debug().scrapes.map((s) => ({ t: +s.atS.toFixed(2), own: s.isOwn, speed: s.speed, level: +s.level.toFixed(2), heard: +s.heard.toFixed(2), rate: +s.rate.toFixed(3) })) });
    };
    // a sliding contact for ms: a touch of 0.3 m/s every 8 ms at `speed`
    const slide = (car, kind, speed, ms) => new Promise((resolve) => {
      const end = performance.now() + ms, x0 = car.x, y0 = car.y;
      const timer = setInterval(() => {
        // (the car stays where it is: only the contact is scripted, not a drive into real walls)
        car.x = x0; car.y = y0;
        car.vx = speed; car.vy = 0; car._hitKind = kind;
        hit(car, speed + 0.3, 0);
        if (performance.now() > end) { clearInterval(timer); resolve(); }
      }, 8);
    });
    const placeAi = (car, dx) => { car.x = you.x + dx; car.y = you.y; };
    await log('light tap (3 m/s, wall)', async () => impact(you, 3, 'wall'), 700);
    await wait(400);
    await log('medium (7, wall)', async () => impact(you, 7, 'wall'), 1700);
    await log('big hit (13, wall)', async () => impact(you, 13, 'wall'), 4200);
    await log('big hit (18, car)', async () => impact(you, 18, 'car'), 4200);
    await log('tyre wall (5, tyrestack)', async () => impact(you, 5, 'tyrestack'), 700);
    await log('tyre touch (1.0, tyre)', async () => impact(you, 1.0, 'tyre'), 600);
    if (ai.length) {
      placeAi(ai[0], 15);
      await log('AI crash near (8, 15 m)', async () => impact(ai[0], 8, 'car'), 1700);
      placeAi(ai[0], 150);
      await log('AI crash far (8, 150 m)', async () => impact(ai[0], 8, 'car'), 1700);
      placeAi(ai[0], 400);
      await log('AI crash very far (8, 400 m)', async () => impact(ai[0], 8, 'car'), 1700);
    }
    await log('slide along a wall (15 m/s, 1.5 s)', () => slide(you, 'wall', 15, 1500), 900);
    await log('slide at 5 m/s along a wall (1 s)', () => slide(you, 'armco', 5, 1000), 900);
    await log('rub against an AI car (own, 20 m/s, 1.2 s)', () => slide(you, 'car', 20, 1200), 900);
    if (ai.length) {
      placeAi(ai[0], 12);
      await log('AI car rubbing (12 m, 18 m/s, 1 s)', () => slide(ai[0], 'car', 18, 1000), 900);
    }
    await log('lamppost tap (6 m/s, 0.4 s)', () => slide(you, 'lamp', 6, 400), 900);
    await log('slide on a tyre wall (15 m/s, 1 s: no scrape)', () => slide(you, 'tyrestack', 15, 1000), 900);
    await log('slide on a hay bale (15 m/s, 1 s: no scrape)', () => slide(you, 'bale', 15, 1000), 900);
    return out;
  });
  for (const item of result) {
    console.log('\n' + item.name);
    for (const c of item.crashes) console.log('  crash', JSON.stringify(c));
    const s = item.scrapes;
    if (!s.length) { console.log('  scrape: none'); continue; }
    const t0 = s[0].t;
    const rows = [];
    for (let i = 0; i < s.length; i += Math.max(1, Math.floor(s.length / 12))) rows.push(`${(s[i].t - t0).toFixed(2)}s ${s[i].own ? 'own' : 'ai '} ${s[i].speed.toFixed(0)}m/s target ${s[i].level} heard ${s[i].heard} rate ${s[i].rate}`);
    console.log(`  scrape: ${s.length} frames, level max ${Math.max(...s.map((x) => x.level))}, over time:`);
    for (const row of rows) console.log('    ' + row);
  }
  console.log('\npage errors:', errs.length ? errs.join(' | ') : 'none');
} finally { await browser.close(); srv.stop(); }
