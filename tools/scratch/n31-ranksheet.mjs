// n31-ranksheet.mjs - ?ranklooks pictures with the real renderer: the same car models as each of
// the six ranks (sheet), a circuit grid and a street race start (grids), 390x844 at 2x.
// node tools/scratch/n31-ranksheet.mjs sheet|grids   (prints "PIC name base64" lines)
import { extraQuery, gotoGame, launchBrowser, startServer } from '../lib/browser.mjs';
const mode = process.argv[2] ?? 'sheet';
const NAMES = ('story storyhub storyevents careerramp frontrunners rivalmix2 moreevents repladder '
  + 'tyreladder morecircuits stickers trackdressing repgrid cars26 cars27 streetraces stationfix '
  + 'rivallooks ranklooks').split(' ');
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
    const wide = Math.max(...pics.flat().map((pic) => pic.width));
    const high = Math.max(...pics.flat().map((pic) => pic.height));
    const zoom = Math.floor((780 - 24) / models.length / wide);
    const cell = wide * zoom + 8, tall = high * zoom + 52;
    const out = document.createElement('canvas');
    out.width = Math.max(780, cell * models.length + 24); out.height = tall * ranks.length + 8;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#4a4e56'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.imageSmoothingEnabled = false;
    rows.forEach((row, ri) => {
      const top = ri * tall + 4;
      if (ri) { ctx.fillStyle = '#7a7e86'; ctx.fillRect(8, top - 2, out.width - 16, 2); }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
      const stickers = Object.keys(S.stickersInLooks(row.cells[0].spec.stickers)).length;
      ctx.fillText(row.rank, 14, top + 30);
      ctx.fillStyle = '#c8ccd4'; ctx.font = '16px sans-serif';
      ctx.fillText(stickers + ' stickers', 14 + 190, top + 30);
      row.cells.forEach((each, ci) => {
        const pic = pics[ri][ci];
        ctx.drawImage(pic, 12 + ci * cell, top + 44, pic.width * zoom, pic.height * zoom);
      });
    });
    return { url: out.toDataURL('image/png').split(',')[1], rows: rows.map((row) => ({
      rank: row.rank, name: row.name, livery: row.cells[0].livery })) };
  }, [RANKS, MODELS, WHO, SCENE]);
  console.log('PIC ranks-sheet-' + SCENE + ' ' + data.url);
  for (const row of data.rows) console.log(JSON.stringify(row));
}

if (mode === 'sheet') await sheet();
console.log('page errors ' + errors.length + ' ' + errors.slice(0, 3).join(' | '));
await browser.close();
server.stop();
