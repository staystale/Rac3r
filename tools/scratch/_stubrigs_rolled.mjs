// _stubrigs_rolled.mjs - ROLLED underside of the heavy vehicles and every trailer: the picture a
// rolled body wears (render/carprofile.ts paintUnderProfile, as render/rollbody.ts paints it: the
// top sprite is the outline with ?stubtuck) with one wheel torn at each corner; the arm pixels
// (the underside's arm colours) past the top sprite's outermost row of their column are out.
// CHECK_PORT=8180 [RAC3R_QUERY=stubtuck=1] node tools/scratch/_stubrigs_rolled.mjs [json out]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const TRAILERS = ['curtain', 'box', 'flatbed-pallets', 'flatbed-pipes', 'flatbed-container',
  'tanker-fuel', 'haulage-logs', 'military-tarp', 'transporter-loaded', 'transporter-empty'];
const rows = await page.evaluate(async ({ trailers, sizes }) => {
  const st = await import('/src/game/state.ts'), db = await import('/src/world/debris.ts');
  const cars = await import('/src/cars.ts'), cp = await import('/src/render/carprofile.ts');
  const fx = await import('/src/core/fixes.ts'), draw = await import('/src/render/cars.ts');
  const dm = await import('/src/damage.ts');
  const rend = window.__game.renderer, out = [];
  const ARMS = new Set(['8a8f98', '5a5d66']);
  const measure = (label, spec) => {
    const top = rend.pixelCar(spec), tw = top.c.width, th = top.c.height;
    const px = top.c.getContext('2d').getImageData(0, 0, tw, th).data;
    const first = new Int16Array(tw).fill(-1), last = new Int16Array(tw).fill(-1);
    for (let x = 0; x < tw; x++) for (let y = 0; y < th; y++) if (px[(y * tw + x) * 4 + 3] > 0) {
      if (first[x] < 0) first[x] = y; last[x] = y;
    }
    for (const corner of [0, 1, 2, 3]) for (const size of sizes) {
      const car = { spec };
      dm.damageInit(car);
      car.wheelOff = [false, false, false, false]; car.suspOff = [0, 0, 0, 0];
      car.tearSize = [0, 0, 0, 0]; car.dmg = [0, 0, 0, 0]; car.dmg[corner] = 1;
      car.wheelOff[corner] = true; db.wheelBits(car, corner, size); car.wheelOff[corner] = true;
      const pic = cp.paintUnderProfile(spec, top.Wp, car, fx.FIX.stubtuck ? top.c : undefined);
      const img = pic.img, side = corner % 2 ? 1 : -1;
      let reach = 0, count = 0, at = null;
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
        if (x >= tw) continue;
        const i = (y * img.width + x) * 4;
        const hex = [img.data[i], img.data[i + 1], img.data[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
        if (!img.data[i + 3] || !ARMS.has(hex)) continue;
        if ((y < img.height / 2 ? -1 : 1) !== side) continue;
        const over = first[x] < 0 ? Math.abs(y + 0.5 - th / 2) : side < 0 ? first[x] - y : y - last[x];
        if (over > 0) { count++; if (over > reach) { reach = over; at = [x, y]; } }
      }
      out.push({ id: label, corner, size, reach, count, at });
    }
  };
  for (const id of cars.CAR_IDS) {
    const spec = draw.drawnSpec(cars.spec(id));
    if (id === 'scanyah-r450' || id === 'volvoh-fh460' || ['van', 'bus', 'schoolbus'].includes(spec.kind))
      if (!cp.profileOf(spec).open) measure(id, spec);
  }
  st.shared.started = true;
  for (const choice of trailers) {
    window.__game.launch('test-track', 'scanyah-r450', { ai: 0, time: 12, trailer: choice });
    await new Promise((r) => setTimeout(r, 2500));
    const rig = st.game.car.trailer;
    if (rig) measure('trailer:' + choice, draw.drawnSpec(rig.spec));
  }
  return out;
}, { trailers: TRAILERS, sizes: [0.1, 0.35, 0.6, 0.8, 1] });
const byId = new Map();
for (const r of rows) {
  const c = byId.get(r.id) || { id: r.id, reach: -1 };
  if (r.reach > c.reach) Object.assign(c, r);
  byId.set(r.id, c);
}
for (const c of byId.values()) console.log(`${c.id.padEnd(26)} reach ${c.reach} px (${(c.reach / 17.3).toFixed(2)} m) corner ${c.corner} tear ${c.size} out ${c.count} at ${JSON.stringify(c.at)}`);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(rows));
await browser.close(); srv.stop();
