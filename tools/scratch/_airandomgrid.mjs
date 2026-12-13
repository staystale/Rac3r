// _airandomgrid.mjs - MIXED TRAILER GRIDS, MEASURED (scratch, ?aitrailers). 24 grids (several levels,
// seeds, AI car modes, your trailer): per grid the trailer mix, the longest and shortest rig
// (tractor + trailer, m), each column's spacing (same-column slots, m), the least gap between
// bodies (SAT, m; negative = overlapping) and the pairs of bodies overlapping.
// CHECK_PORT=8176 node tools/scratch/_airandomgrid.mjs [off]   (off: no &aitrailers=1)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { installDeterminism, SETTLE_MS } from '../lib/determinism.mjs';

const ON = process.argv[2] !== 'off';
const LEVELS = ['thruston', 'castle-cum', 'brands-snatch', 'naffcar', 'knobhill', 'malarkey-oval'];
const TRAILERS = ['curtain', 'box', 'tanker-fuel', 'flatbed-container', 'haulage-logs', 'transporter-loaded'];
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
const gaps = [];
try {
  let n = 0;
  for (const [li, level] of LEVELS.entries()) for (const aiCars of ['same', 'class']) for (const seed of [11, 4242]) {
    const trailer = TRAILERS[(n++) % TRAILERS.length], car = n % 5 === 0 ? 'volvoh-fh460' : 'scanyah-r450';
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1,
      isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.addInitScript(installDeterminism);
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&loadscreen=0&level=${level}`
      + `&noaudio=1&cargomore=1&cargoloose=1${ON ? '&aitrailers=1' : ''}`, 'window.__rt');
    await page.waitForTimeout(SETTLE_MS);
    const out = await page.evaluate(async ([id, carId, aiMode, choice, rseed]) => {
      window.__rt.seed(rseed);
      const game = window.__game;
      game.launch(id, carId, { ai: 5, diff: 2, laps: 3, aiCars: aiMode, trailer: choice, traffic: 0 });
      await new Promise((done) => setTimeout(done, 300));
      window.__rt.step(6);
      const { querySubtrack } = await import('/src/world/tyrewall.ts');
      const { slotBackM } = await import('/src/game/gridlen.ts');
      const exact = []; for (let slot = 2; slot <= game.ai.length; slot++) exact.push(slotBackM(slot, 7) - slotBackM(slot - 2, 7));
      const sub = game.level.subtrack;
      const cars = [{ car: game.car, you: true }, ...game.ai.map((entry) => ({ car: entry.car }))];
      const boxes = [], rows = [];
      for (const { car, you } of cars) {
        const back = sub ? querySubtrack(sub, car.x, car.y).trackDist : 0;
        const own = boxes.length;
        boxes.push({ x: car.x, y: car.y, h: car.heading, len: car.spec.len, wid: car.spec.wid });
        let rig = car.spec.len;
        if (car.trailer) {
          boxes.push({ x: car.trailer.x, y: car.trailer.y, h: car.trailer.heading,
            len: car.trailer.spec.len, wid: car.trailer.spec.wid, own });
          rig = Math.hypot(car.x - car.trailer.x, car.y - car.trailer.y) + car.spec.len / 2 + car.trailer.spec.len / 2;
        }
        rows.push({ you: !!you, id: String(car.spec.id).split('#')[0], back, rig,
          trl: car.trailer ? car.trailer.spec.cargo || 'curtain' : null });
      }
      const top = Math.max(...rows.map((row) => row.back));
      rows.forEach((row) => { row.back = top - row.back; });
      rows.sort((one, two) => one.back - two.back);
      const axes = (box) => [[Math.cos(box.h), Math.sin(box.h)], [-Math.sin(box.h), Math.cos(box.h)]];
      const reach = (box, [ax, ay]) => (box.len / 2) * Math.abs(Math.cos(box.h) * ax + Math.sin(box.h) * ay)
        + (box.wid / 2) * Math.abs(-Math.sin(box.h) * ax + Math.cos(box.h) * ay);
      let least = Infinity, overlap = 0;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        if (boxes[j].own === i) continue;
        const one = boxes[i], two = boxes[j], dx = two.x - one.x, dy = two.y - one.y;
        let sep = -Infinity;
        for (const [ax, ay] of [...axes(one), ...axes(two)])
          sep = Math.max(sep, Math.abs(dx * ax + dy * ay) - reach(one, [ax, ay]) - reach(two, [ax, ay]));
        least = Math.min(least, sep);
        if (sep < 0) overlap++;
      }
      return { rows, least, overlap, players: game.ai.length, exact };
    }, [level, car, aiCars, trailer, seed + li]);
    const backs = out.rows.map((row) => row.back);
    const cols = [0, 1].map((par) => backs.filter((_, i) => i % 2 === par))
      .flatMap((col) => col.slice(1).map((value, i) => value - col[i]));
    const rigs = out.rows.map((row) => row.rig);
    const tow = out.rows.filter((row) => !row.you && row.trl).map((row) => row.trl);
    const line = `${level} ${aiCars} seed ${seed} you ${car}/${trailer} | AI trailers [${tow.join(', ')}] `
      + `| AI ${out.rows.filter((row) => !row.you).map((row) => row.id).join(',')} `
      + `| laid column spacing ${Math.min(...out.exact).toFixed(2)}..${Math.max(...out.exact).toFixed(2)} m | along-track (curves read wider/narrower) ${cols.length ? Math.min(...cols).toFixed(2) + '..' + Math.max(...cols).toFixed(2) : '-'} m `
      + `| rig ${Math.min(...rigs).toFixed(1)}..${Math.max(...rigs).toFixed(1)} m | least gap ${out.least.toFixed(2)} m `
      + `| overlaps ${out.overlap}`;
    console.log(line);
    gaps.push(out.least);
    await context.close();
  }
  console.log('errors ' + (errors.slice(0, 3).join(' | ') || 'none') + ' | grids ' + gaps.length
    + ' | min gap overall ' + Math.min(...gaps).toFixed(2));
} finally {
  await browser.close();
  server.stop?.();
}
