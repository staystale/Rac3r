// n67-contact.mjs - DOES A HIT RAISE 'CONTACT'? A car driven at a sign board, a tree, a street lamp, a parked car, a
// barrier and a building block at 8 and 13 m/s in the real game: the hits counted (the engine's 'contact' reads dmgHits).
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const TAG = process.env.TAG || 'before', OUT = process.env.PICDIR || 'C:/Users/Admin/Desktop/G/_n56-pics/raw/';
mkdirSync(OUT, { recursive: true });

const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 870000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: [], owned: [{ id: 'c1', carId: 'yawris-xp90',
  condition: 'good', levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 } }],
  done: ['tc1', 'tc2', 'tc6', 'tc3'], tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
  localStorage.setItem('carsim.guideSeen', '1');
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err).slice(0, 200)); });
await page.goto(`${server.url}/?touch=1&${(process.env.RAC3R_QUERY || '').replace(/,/g, '&')}&menu=1&loadscreen=0${extraQuery()}&bundle=0&flyfields=0&flylive=0&flysharp=0`);
await page.waitForFunction(() => document.querySelector('#bootbar button') || document.getElementById('bootbar')?.className === 'gone', null, { timeout: 500000 });
if (await page.locator('#bootbar button').count()) await page.locator('#bootbar button').dispatchEvent('click');
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const guideNow = () => page.evaluate(async () => {
  const guide = (await import('/src/game/state.ts')).shared.guide, next = guide.last && guide.last.nextB;
  return { active: guide.active, next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
});
async function closeCards() {
  for (let n = 0; n < 12; n++) {
    await page.waitForTimeout(600);
    const now = await guideNow();
    if (!now.active) { if (n > 3) break; continue; }
    if (now.next) await page.touchscreen.tap(now.next.x, now.next.y);
  }
}
await page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), flow = await import('/src/game/menuflow.ts');
  const root = document.getElementById('menu'); root.className = 'gone'; root.innerHTML = '';
  flow.launch('testcentre', eng.missionById('tc1').car, {});
});
await page.waitForFunction(async () => (await import('/src/game/state.ts')).shared.mode === 'session', null, { timeout: 300000 });
await closeCards();
const targets = await page.evaluate(async () => {
  const { LEVEL } = await import('/src/world/state.ts');
  const pick = (list, test) => list.find(test);
  const out = [];
  const board = pick(LEVEL.props, (o) => o.kind === 'board'), tree = pick(LEVEL.props, (o) => o.kind === 'tree' && Math.abs(o.x) < 150);
  if (board) out.push(['board', board.x, board.y]);
  if (tree) out.push(['tree', tree.x, tree.y]);
  const lamp = (LEVEL.lamps || [])[3]; if (lamp) out.push(['lamp', lamp.x, lamp.y]);
  const bay = (LEVEL.bays || []).find((b) => b.carId && Math.abs(b.y - 66.4) < 1); if (bay) out.push(['parked car', bay.x, bay.y]);
  const barrier = (LEVEL.barriers || [])[2]; if (barrier) { const pt = barrier.pts ? barrier.pts[0] : [barrier.x, barrier.y]; out.push(['barrier ' + (barrier.kind || ''), pt[0], pt[1]]); }
  const block = pick(LEVEL.props, (o) => o.kind === 'block'); if (block) out.push(['building', block.x, block.y]);
  return out;
});
for (const [label, tx, ty] of targets) for (const v of (process.env.SPEEDS || '8,13').split(',').map(Number)) {
  const hits = await page.evaluate(async ([name, x, y, speed]) => {
    const { reset } = await import('/src/vehicle.ts'), st = await import('/src/game/state.ts'), game = window.__game;
    // 14 m west of it, heading east at it (a wall on the far side reads the same)
    const gap = ({ board: 2.5, tree: 3, lamp: 2.6, 'parked car': 4.5, 'barrier line': 2.6, building: 4 })[name] ?? 3;
    reset(game.car, x - (speed < 5 ? gap : 14), y, 0); game.car.vx = speed; game.car.vy = 0; game.car.gear = 3;
    const before = game.car.dmgHits || 0;
    game.input.update = () => ({ steer: 0, throttle: speed < 5 ? 0.25 : 0.3, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false });
    await new Promise((resolve) => setTimeout(resolve, 2500));
    return { hits: (game.car.dmgHits || 0) - before, stoppedAt: +(game.car.x - x).toFixed(1), speedAfter: +Math.hypot(game.car.vx, game.car.vy).toFixed(1) };
  }, [label, tx, ty, v]);
  console.log(label.padEnd(18), '(' + Math.round(tx) + ',' + Math.round(ty) + ')', v + ' m/s', JSON.stringify(hits));
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
