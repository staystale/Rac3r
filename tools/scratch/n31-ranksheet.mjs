// n31-ranksheet.mjs - ?ranklooks pictures with the real renderer: the same car models as each of
// the six ranks (sheet), a circuit grid and a street race start (grids), 390x844 at 2x.
// node tools/scratch/n31-ranksheet.mjs sheet|grids   (prints "PIC name base64" lines)
import { extraQuery, gotoGame, launchBrowser, startServer } from '../lib/browser.mjs';
const mode = process.argv[2] ?? 'sheet';
const NAMES = ('story storyhub storyevents careerramp frontrunners rivalmix2 moreevents repladder '
  + 'tyreladder morecircuits stickers trackdressing repgrid cars26 cars27 streetraces stationfix '
  + 'fieldblend allblend rivallooks ranklooks').split(' ');
const query = '/?touch=1&guide=0&' + NAMES.map((name) => name + '=1').join('&') + extraQuery();
const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const MODELS = (process.env.MODELS ?? 'hatch-fwd,porch-gt3r,saloon-rwd').split(',');
const WHO = (process.env.WHO ?? 'Dale Pike,Tess Moor,Rob Hale,Ines Vega,Karl Dunn,Mia Frost')
  .split(',');
const SCENE = process.env.SCENE ?? 'club';
const server = await startServer(), browser = await launchBrowser();
const errors = [];
const context = await browser.newContext({ viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(error.message));
await gotoGame(page, server.url + query);
await page.evaluate(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })));
await page.waitForTimeout(4000);

/** The sheet: rows = ranks, columns = models, drawn by the game's own car renderer. */
async function sheet() {
  const data = await page.evaluate(async ([ranks, models, who, scene]) => {
    const R = await import('/src/rivallooks.ts'), C = await import('/src/cars.ts');
    const S = await import('/src/stickers.ts');
    const g = window.__game, rows = [];
    ranks.forEach((rank, row) => {
      const name = who[row], body = R.favouritesOf(name, rank, scene)[0];
      const cells = models.map((carId) => {
        const livery = R.liveryOf({ name, type: rank, scene, carId }, body);
        const spec = C.applyLivery(C.spec(carId), { ...livery, num: 10 + row });
        return { spec, livery };
      });
      rows.push({ rank, name, cells });
    });
    const pics = rows.map((row) => row.cells.map((cell) => g.renderer.pixelCarWithWheels(
      cell.spec).c));
    // (nose up, as on the phone: ranks across, models down)
    const shortest = Math.max(...pics.flat().map((pic) => pic.height));
    const colW = Math.floor(780 / ranks.length), zoom = Math.floor((colW - 8) / shortest);
    const rowH = models.map((unused, ci) => Math.max(...pics.map((row) => row[ci].width)) * zoom
      + 14);
    const out = document.createElement('canvas');
    out.width = 780; out.height = 70 + rowH.reduce((sum, each) => sum + each, 0);
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#4a4e56'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.imageSmoothingEnabled = false; ctx.textAlign = 'center';
    rows.forEach((row, ri) => {
      const mid = ri * colW + colW / 2;
      ctx.fillStyle = '#fff'; ctx.font = 'bold ' + (row.rank.length > 6 ? 15 : 17) + 'px sans-serif';
      ctx.fillText(row.rank, mid, 26);
      ctx.fillStyle = '#c8ccd4'; ctx.font = '13px sans-serif';
      const worn = new Set(Object.values(S.stickersInLooks(row.cells[0].spec.stickers))).size;
      ctx.fillText(worn === 1 ? '1 sponsor' : worn ? worn + ' sponsors' : 'no sponsors', mid, 46);
      let top = 64;
      row.cells.forEach((cell, ci) => {
        const pic = pics[ri][ci], tall = pic.width * zoom, wide = pic.height * zoom;
        ctx.save();
        ctx.translate(mid - wide / 2, top + tall);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(pic, 0, 0, pic.width * zoom, pic.height * zoom);
        ctx.restore();
        top += rowH[ci];
      });
    });
    return { url: out.toDataURL('image/png').split(',')[1], rows: rows.map((row) => ({
      rank: row.rank, name: row.name, livery: row.cells[0].livery })) };
  }, [RANKS, MODELS, WHO, SCENE]);
  console.log('PIC ranks-sheet-' + SCENE + ' ' + data.url);
  for (const row of data.rows) console.log(JSON.stringify(row));
}

/** Waits for the grid to be on the road and takes the phone-sized picture. */
async function shoot(name) {
  await page.waitForFunction(() => !document.body.innerText.includes('LOADING'), null,
    { polling: 200, timeout: 60000 });
  await page.waitForTimeout(1500);
  const shot = await page.screenshot({ type: 'png' });
  console.log('PIC ' + name + ' ' + shot.toString('base64'));
}

/** A real circuit round as eventcard.ts startRound launches it, then a street race start. */
async function grids() {
  const ids = (process.env.EVENT ?? 'hot-hatch-trophy').split(';').filter(Boolean);
  for (const id of ids) await circuitShot(id);
  await streetShot();
}

/** One circuit round, the player at the back of the grid. */
async function circuitShot(eventId) {
  const rep = Number(process.env.REP ?? 1000);
  const circuit = await page.evaluate(async ([atRep, eventId]) => {
    const load = (path) => import('/src/' + path);
    const [E, F, D, B] = await Promise.all(['story/events.ts', 'story/frontrunners.ts',
      'story/eventrun.ts', 'story/fieldblend.ts'].map(load));
    const event = E.EVENTS.find((each) => each.id === eventId), seed = D.dealSeedOf(event.id, 0, 0);
    const slot = Math.floor(event.rivals / 2), front = F.frontOf(event, 0, slot, atRep);
    const blend = B.blendOfField(event, atRep, seed, front?.slots ?? []);
    const aiTypes = blend.map((driver) => driver.rank);
    window.__game.launch(event.venues[0], 'cleo-cup', { ai: event.rivals, diff: 2, aiCars: 'class',
      gridSlot: slot, laps: 3, aiPool: E.poolOf(event), dealSeed: seed, aiTypes,
      aiTune: { ...(await load('story/careerramp.ts')).climbDials(2, 1) },
      livery: { paint: '#c8302c', trim: '#16181d', num: 14 }, ...(front ? { aiFront: front } : {}) });
    while (window.__game.ai.length !== event.rivals) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return { venue: event.venues[0], aiTypes };
  }, [rep, eventId]);
  console.log('circuit', JSON.stringify(circuit));
  if (process.env.COMPOSITE) console.log('PIC ranks-field-' + eventId + ' ' + await page.evaluate(
    ([types]) => {
      // every rival of the field enlarged, nose up, in columns by rank
      const ranks = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
      const cars = window.__game.ai.map((each, i) => ({ rank: types[i], pic:
        window.__game.renderer.pixelCarWithWheels(each.car.spec).c }));
      const zoom = 4, colW = 130, cellH = Math.max(...cars.map(({ pic }) => pic.width)) * zoom + 8;
      const deepest = Math.max(...ranks.map((rank) => cars.filter((car) => car.rank === rank)
        .length));
      const out = document.createElement('canvas');
      out.width = 780; out.height = 40 + deepest * cellH;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#4a4e56'; ctx.fillRect(0, 0, out.width, out.height);
      ctx.imageSmoothingEnabled = false; ctx.textAlign = 'center';
      ranks.forEach((rank, col) => {
        ctx.fillStyle = '#fff'; ctx.font = 'bold ' + (rank.length > 6 ? 15 : 17) + 'px sans-serif';
        ctx.fillText(rank, col * colW + colW / 2, 26);
        cars.filter((car) => car.rank === rank).forEach(({ pic }, row) => {
          ctx.save();
          ctx.translate(col * colW + colW / 2 - pic.height * zoom / 2,
            40 + row * cellH + pic.width * zoom);
          ctx.rotate(-Math.PI / 2);
          ctx.drawImage(pic, 0, 0, pic.width * zoom, pic.height * zoom);
          ctx.restore();
        });
      });
      return out.toDataURL('image/png').split(',')[1];
    }, [circuit.aiTypes]));
  await shoot('ranks-circuit-' + eventId);
  console.log('circuit liveries', JSON.stringify(await page.evaluate(() => window.__game.ai.map(
    (each) => [each.car.driverName, each.car.spec.paint, each.car.spec.trim, each.car.spec.third,
      each.car.spec.stickers]))));
}

/** A street race start. */
async function streetShot() {
  const rep = Number(process.env.REP ?? 1000);
  const street = await page.evaluate(async ([atRep, car]) => {
    const load = (path) => import('/src/' + path);
    const [B, R, K, CC] = await Promise.all(['story/fieldblend.ts', 'story/careerramp.ts',
      'carclass.ts', 'story/eventladder.ts'].map(load));
    const raced = K.racingClassOf(car, null), rivals = 8;
    const tune = R.rampTune(2, atRep, 77, 0, true);
    const graded = B.blendStreet({ key: 77, rivals, rampRep: atRep, tune }, 2,
      K.classMates(car, null), CC.bandKeyOf(raced));
    window.__game.launch('highway', car, { ai: rivals, diff: 2, aiCars: 'class', road: 'twisty',
      aiTune: graded.tune, aiFront: graded.front, aiPool: graded.front.pool, traffic: 0,
      livery: { paint: '#c8302c', trim: '#16181d', num: 14 } });
    while (window.__game.ai.length !== rivals) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return 'ok';
  }, [rep, process.env.STREETCAR ?? 'hatch-rwd']);
  console.log('street', street);
  await shoot('ranks-street-start');
  console.log('street liveries', JSON.stringify(await page.evaluate(() => window.__game.ai.map(
    (each) => [each.car.driverName, each.car.spec.id, each.car.spec.paint, each.car.spec.trim,
      each.car.spec.third, each.car.spec.stickers]))));
}

if (mode === 'sheet') await sheet();
else await grids();
console.log('page errors ' + errors.length + ' ' + errors.slice(0, 3).join(' | '));
await browser.close();
server.stop();
