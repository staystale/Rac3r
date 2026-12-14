// _putbackpose.mjs - WHERE A PUT-BACK RIG'S NEW TRAILER MOVES (scratch): the pin gap (m) of each new
// trailer through the stages of its first steps in game/rigstep.ts stepRigTrailer (entry, after
// clampWorld, after applyGround, after the joint). Needs the temporary globalThis.__poseLog hooks in
// stepRigTrailer (not in the repo). LEVEL=oldwobbly SECONDS=60 EXTRA= CHECK_PORT=8192
//   node tools/scratch/_putbackpose.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const LEVEL = process.env.LEVEL || 'oldwobbly', SECONDS = Number(process.env.DURATION_S || 60);
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, LEVEL, errors,
    `&skip=world,ground,car&autopilot=1&cargomore=1&cargoloose=1&aitrailers=1${process.env.EXTRA || ''}`);
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), Number(process.env.SEED || 1));
  await page.evaluate(launchLevel, [LEVEL, { car: 'scanyah-r450', ai: 5, diff: 2, aiCars: 'same', traffic: 0, trailer: 'curtain' }]);
  await page.waitForTimeout(SETTLE_MS);
  const out = await page.evaluate((seconds) => {
    const game = window.__game, rigs = [game.car, ...game.ai.map((entry) => entry.car)];
    const ages = new Map(), lines = [];
    globalThis.__poseLog = (label, car, trl) => {
      const age = ages.get(trl) ?? { steps: 0, label: '' };
      if (label === 'entry') age.steps++;
      ages.set(trl, age);
      if (rigs.indexOf(car) < 0 || age.steps > 2 || ages.size <= 6) return;
      const along = -(car.spec.lr - 0.5);
      const gap = Math.hypot(car.x + Math.cos(car.heading) * along - trl.x - Math.cos(trl.heading) * trl.spec.lf,
        car.y + Math.sin(car.heading) * along - trl.y - Math.sin(trl.heading) * trl.spec.lf);
      lines.push(`rig${rigs.indexOf(car)} trailer#${ages.size} step${age.steps} ${label}: gap ${gap.toFixed(2)} m, trailer (${trl.x.toFixed(1)},${trl.y.toFixed(1)}) h ${trl.heading.toFixed(2)}, cab (${car.x.toFixed(1)},${car.y.toFixed(1)}) h ${car.heading.toFixed(2)} ${Math.hypot(car.vx, car.vy).toFixed(1)} m/s`);
    };
    globalThis.__putLog = (car, spot, behind, dist, trl) => { const along = -(car.spec.lr - 0.5); lines.push(`PUTBACK rig${rigs.indexOf(car)} behind=${behind} from ${dist.toFixed(1)} -> dist ${spot.dist.toFixed(1)} across ${spot.across.toFixed(2)} trailerPose ${spot.trailer ? 'yes' : 'NULL'} gapNow ${Math.hypot(car.x + Math.cos(car.heading) * along - trl.x - Math.cos(trl.heading) * trl.spec.lf, car.y + Math.sin(car.heading) * along - trl.y - Math.sin(trl.heading) * trl.spec.lf).toFixed(2)} cab (${car.x.toFixed(1)},${car.y.toFixed(1)}) h ${car.heading.toFixed(2)}`); };
    globalThis.__contactLog = (first, second) => {
      for (const body of [first, second]) {
        const rig = rigs.findIndex((car) => car === body || car.trailer === body);
        if (rig < 0 || !ages.has(body.trailer || body)) continue;
        const own = ages.get(body.trailer || body);
        if (own.steps > 0 && own.steps <= 2) lines.push('   contact ' + (rigs[rig] === body ? 'cab' : 'trailer') + rig + ' with ' + (rigs.findIndex((car) => car === (body === first ? second : first) || car.trailer === (body === first ? second : first))));
      }
    };
    window.__rt.step(60 * seconds);
    return lines;
  }, SECONDS);
  console.log(out.join('\n'));
  console.log(errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
