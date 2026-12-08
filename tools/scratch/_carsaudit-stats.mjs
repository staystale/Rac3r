// _carsaudit-stats.mjs - THE VEHICLE AUDIT, browser side (scratch; plan only): every roster car's top-down
// sprite as the garage paints it: size in px, how many distinct colours, and how much it is edge (colour
// changes along its rows and columns, a measure of detail), and whether it has a painter of its own (render/carlooks.ts
// LOOKS) or the generic one. node tools/scratch/_carsaudit-stats.mjs <out.json>   (CHECK_PORT=<port>)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { writeFileSync } from 'node:fs';
const out = process.argv[2] || 'carsaudit-stats.json';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&guide=0&menu=0&noaudio=1`);
  await page.waitForTimeout(1500);
  const rows = await page.evaluate(async () => {
    const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts'), looks = await import('/src/render/carlooks.ts');
    const r = window.__game.renderer;
    return cars.ROSTER.map((row) => {
      const pic = r.pixelCarWithWheels(cars.applyLivery(veh.makeCar(row.id).spec, null));
      const canvas = pic.c || pic.canvas || pic;
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const seen = new Set();
      let edges = 0, solid = 0;
      const at = (x, y) => (y * canvas.width + x) * 4;
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const i = at(x, y);
          if (data[i + 3] < 128) continue;
          solid++;
          seen.add((data[i] >> 3) << 10 | (data[i + 1] >> 3) << 5 | (data[i + 2] >> 3));
          if (x + 1 < canvas.width && data[at(x + 1, y) + 3] >= 128 && (Math.abs(data[i] - data[at(x + 1, y)]) + Math.abs(data[i + 1] - data[at(x + 1, y) + 1]) + Math.abs(data[i + 2] - data[at(x + 1, y) + 2])) > 40) edges++;
          if (y + 1 < canvas.height && data[at(x, y + 1) + 3] >= 128 && (Math.abs(data[i] - data[at(x, y + 1)]) + Math.abs(data[i + 1] - data[at(x, y + 1) + 1]) + Math.abs(data[i + 2] - data[at(x, y + 1) + 2])) > 40) edges++;
        }
      }
      return { id: row.id, w: canvas.width, h: canvas.height, solid, colours: seen.size, edges, edgeShare: +(edges / Math.max(1, solid)).toFixed(3), ownLook: looks.LOOKS.has(row.id),
        png: canvas.toDataURL('image/png') };
    });
  });
  writeFileSync(out, JSON.stringify(rows, null, 1));
  console.log(rows.length, 'sprites ->', out, errors.length ? 'PAGE ERRORS ' + errors[0] : 'no page errors');
} finally { await browser.close(); server.stop(); }
