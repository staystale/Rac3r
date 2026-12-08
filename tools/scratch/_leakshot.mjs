// _leakshot.mjs - A SPLIT TANKER'S LEAK IN THE REAL GAME (scratch; ?cargo ?cargomore ?cargospill):
// the Scanyah with a tanker, the trailer set on its side (or hit hard), the game's own stepWorld run;
// every second: litres, leakLps, the cells written (count of oil-kind cover cells within 6 m of the
// trailer) and whether the cover draws; a shot at 390x844 and 844x390. node
// tools/scratch/_leakshot.mjs <level> <choice> <how: side|wall> <out-prefix> [extra query]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [LEVEL = 'lab', CHOICE = 'tanker-fuel', HOW = 'side', PREFIX = 'shots/leak/x', EXTRA = ''] =
  process.argv.slice(2);
const dir = PREFIX.replace(/[^/]*$/, '');
mkdirSync(dir || '.', { recursive: true });
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => { if (/^LEAK/.test(msg.text())) console.log(msg.text()); });
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&trailer=1`
    + `&cargo=1&cargomore=1&cargospill=1&watersplash=1${EXTRA}`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  await page.evaluate(async ([level, choice, how]) => {
    const game = window.__game;
    game.launch(level, 'scanyah-r450', { ai: 0, trailer: choice,
      weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 7000));
    const car = game.car, trailer = car.trailer;
    if (level === 'lab') { car.x += 80; car.y += 20; }
    await new Promise((done) => setTimeout(done, 2500));
    const lab = await import('/src/lab.ts');
    const wear = await import('/src/world/wear.ts');
    const tank = await import('/src/world/tankspill.ts');
    window.__leak = { lab, wear, tank };
    if (how === 'side') {
      Object.assign(trailer, { vx: 0, vy: 0, yawRate: 0, pinFree: true,
        roll: { phase: 'side', phi: Math.PI / 2, w: 0, still: 0 } });
    }
    if (how === 'wall') {
      const dmg = await import('/src/damage.ts');
      trailer.vx = 0; trailer.vy = 0;
      dmg.hit(trailer, 22, 6);
    }
    if (how === 'roll') {
      const roll = await import('/src/roll.ts'), dmg = await import('/src/damage.ts');
      trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9;
      window.__rollHit = (kind, side, weight) => dmg.hitRoll(trailer, kind, side, weight);
      roll.startRoll(trailer, 1, 8);
    }
    window.__t0 = trailer.litres;
  }, [LEVEL, CHOICE, HOW]);
  const SHOTS = [1, 2, 3, 5, 8];
  for (let sec = 0; sec <= 8; sec++) {
    const row = await page.evaluate(async (how) => {
      const game = window.__game, loop = await import('/src/game/loop.ts');
      const car = game.car, trailer = car.trailer, { wear } = window.__leak;
      for (let n = 0; n < 120; n++) {
        Object.assign(car, { vx: 0, vy: 0, yawRate: 0 });
        loop.stepWorld({ steer: 0, throttle: 0, brake: 1, handbrake: 1 });
      }
      let cells = 0, nearest = 99;
      const hw = window.__leak.tank.holeWorld(trailer);
      const hx = trailer.x - Math.cos(trailer.heading) * trailer.spec.lr,
        hy = trailer.y - Math.sin(trailer.heading) * trailer.spec.lr;
      for (let dx = -6; dx <= 6; dx += 1) for (let dy = -6; dy <= 6; dy += 1) {
        const cell = wear.getCell(Math.floor((hx + dx) / wear.WEAR_CELL),
          Math.floor((hy + dy) / wear.WEAR_CELL), false);
        if (cell && /fuel|milk|oil/.test(String(cell.cover))) {
          cells++;
          if (hw) nearest = Math.min(nearest, Math.hypot((cell.cx + 0.5) * wear.WEAR_CELL - hw[0],
            (cell.cy + 0.5) * wear.WEAR_CELL - hw[1]));
        }
      }
      return { litres: Math.round(trailer.litres), lps: Math.round(trailer.leakLps || 0), cells,
        nearestCellM: +nearest.toFixed(2), hole: trailer.hole && { along: +trailer.hole.along.toFixed(2),
          across: +trailer.hole.across.toFixed(2) }, sprayS: +(trailer.sprayS || 0).toFixed(2),
        phase: trailer.roll?.phase || null, z: trailer.z, x: Math.round(trailer.x),
        y: Math.round(trailer.y), lr: trailer.spec.lr };
    }, HOW);
    console.log('LEAK t=' + sec, JSON.stringify(row));
    if (SHOTS.includes(sec)) await page.screenshot({ path: `${PREFIX}-t${sec}.png` });
  }
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
