// _stubtuck_measure.mjs - how far a torn wheel's leftover arms reach past the DRAWN body outline,
// over the whole roster, UPRIGHT. The game draws the car as usual; the arm rectangles (by their
// colours) and the body sprite are recorded as they are drawn; the outline is the body sprite's
// own alpha (outermost opaque row per column, the body before its wing is carved: the car with
// its wheel on). A pixel is "out" when it lies past that row. Reach = furthest out pixel, px.
// CHECK_PORT=8186 RAC3R_QUERY=stubtuck=1 node tools/scratch/_stubtuck_measure.mjs [json out]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const srv = await startServer(); const browser = await launchBrowser();

const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const result = await page.evaluate(async (sizes) => {
  const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
  const db = await import('/src/world/debris.ts'), cars = await import('/src/cars.ts');
  const shared = await import('/src/render/shared.ts');
  st.shared.started = true; window.__game.launch('test-track', 'hatch-fwd', { ai: 0, time: 12 });
  await new Promise((r) => setTimeout(r, 3500));
  st.shared.paused = true;
  const car = st.game.car, rend = window.__game.renderer;
  const ARM = new Set(['#2a2d34', '#4a4f57', '#16181d']);
  let rec = null;
  // the clip's x range (car frame) is followed, so an arm pixel the clip cuts is not counted
  let clipX = null; const clipStack = []; let lastRect = null;
  const proto = CanvasRenderingContext2D.prototype, save = proto.save, restore = proto.restore, clip = proto.clip, rectFn = proto.rect;
  proto.save = function () { clipStack.push(clipX); return save.apply(this, arguments); };
  proto.restore = function () { clipX = clipStack.length ? clipStack.pop() : null; return restore.apply(this, arguments); };
  proto.rect = function (x, y, w, h) { lastRect = [x, x + w]; return rectFn.apply(this, arguments); };
  proto.clip = function () { if (lastRect) clipX = lastRect; return clip.apply(this, arguments); };
  const fill = CanvasRenderingContext2D.prototype.fillRect, draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
    if (rec && !(clipX && (x < clipX[0] || x + w > clipX[1])) && ARM.has(String(this.fillStyle).toLowerCase()) && !(w === 1 && h === 1 && String(this.fillStyle).toLowerCase() === '#16181d')) {
      const m = this.getTransform();
      rec.push({ t: 'arm', m: `${m.a},${m.b},${m.e},${m.f}`, x, y, w, h, s: String(this.fillStyle) });
    }
    return fill.apply(this, arguments);
  };
  CanvasRenderingContext2D.prototype.drawImage = function (src) {
    if (rec && src instanceof HTMLCanvasElement && this.globalAlpha === 1 && src.width > 30) {
      const m = this.getTransform();
      rec.push({ t: 'body', m: `${m.a},${m.b},${m.e},${m.f}`, src, ox: arguments[1], oy: arguments[2] });
    }
    return draw.apply(this, arguments);
  };
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
  const grab = async () => {
    rec = []; await frames(); const got = rec; rec = null;
    // the car's body: the last canvas drawn enlarged into the car's own picture (after its arms; the
    // picture's blit to the screen is at scale 1)
    const bodies = got.map((e, i) => (e.t === 'body' && +e.m.split(',')[0] > 1.5 ? i : -1)).filter((i) => i >= 0);
    if (!bodies.length) return null;
    const last = bodies[bodies.length - 1], prev = bodies.length > 1 ? bodies[bodies.length - 2] : -1;
    const body = got[last];
    return { body, arms: got.slice(prev + 1, last).filter((e) => e.t === 'arm' && e.m === body.m) };
  };
  const out = [];
  const setup = (corner, size, torn) => {
    dm.damageInit(car);
    car.wheelOff = [false, false, false, false]; car.suspOff = [0, 0, 0, 0];
    car.tearSize = [0, 0, 0, 0]; car.dmg = [0, 0, 0, 0]; car.roll = null; car.partLost = '';
    car.dmg[corner] = 1;
    if (torn) { car.wheelOff[corner] = true; db.wheelBits(car, corner, size); car.wheelOff[corner] = true; }
  };
  rend.debugZoom(5); car.vx = car.vy = 0;
  for (const id of cars.CAR_IDS) {
    const spec = cars.spec(id);
    if (spec.kind === 'trailer' || /trailer/.test(id)) continue;
    car.spec = spec; car._bodyMade = false; car.heading = Math.PI;
    setup(0, 0, false);
    const whole = await grab();
    if (!whole) { out.push({ id, err: 'no body' }); continue; }
    // (an open-wheeler draws its other wheels' real arms: not part of this)
    if (whole.arms.length) { out.push({ id, open: true }); continue; }
    const body = whole.body, bw = body.src.width, bh = body.src.height;
    const px = body.src.getContext('2d').getImageData(0, 0, bw, bh).data;
    const first = new Int16Array(bw).fill(-1), last = new Int16Array(bw).fill(-1);
    for (let x = 0; x < bw; x++) for (let y = 0; y < bh; y++) if (px[(y * bw + x) * 4 + 3] > 0) {
      if (first[x] < 0) first[x] = y; last[x] = y;
    }
    for (const corner of [0, 1, 2, 3]) for (const size of sizes) {
      setup(corner, size, true);
      const got = await grab();
      if (!got) { out.push({ id, corner, size, err: 'no frame' }); continue; }
      let reach = 0, count = 0, total = 0, worst = null;
      for (const { x: rx, y: ry, w: rw, h: rh, s: style } of got.arms)
        for (let ix = 0; ix < Math.max(1, Math.round(rw)); ix++)
          for (let iy = 0; iy < Math.max(1, Math.round(rh)); iy++) {
            const cx = Math.round(rx - body.ox) + ix, cy = Math.round(ry - body.oy) + iy;
            total++;
            if (cx < 0 || cx >= bw) continue;
            const north = cy < bh / 2;
            const over = first[cx] < 0 ? Math.abs(cy + 0.5 - bh / 2)
              : north ? first[cx] - cy : cy - last[cx];
            if (over > 0) { count++; if (over > reach) worst = [cx, cy, first[cx], last[cx], style, rw, rh]; reach = Math.max(reach, over); }
          }
      out.push({ id, corner, size, reach, count, total, worst });
    }
  }
  return { rows: out, ppm: shared.SPRITE_PPM };
}, [0.1, 0.35, 0.6]);
const { rows: data, ppm } = result;
// ROLLED: the underside picture the rolled body wears (render/carprofile.ts paintUnderProfile),
// painted for each car with one wheel torn, as render/rollbody.ts paints it (the top sprite is the
// outline with ?stubtuck). The torn corner's arm pixels (the underside's arm colour, on its side,
// near its axle) past the top sprite's outermost row of their column are out.
const rolled = await page.evaluate(async (sizes) => {
  const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
  const db = await import('/src/world/debris.ts'), cars = await import('/src/cars.ts');
  const cp = await import('/src/render/carprofile.ts'), fx = await import('/src/core/fixes.ts');
  const draw = await import('/src/render/cars.ts'), shared = await import('/src/render/shared.ts');
  const car = st.game.car, rend = window.__game.renderer, out = [];
  for (const id of cars.CAR_IDS) {
    const spec = draw.drawnSpec(cars.spec(id));
    if (spec.kind === 'trailer' || /trailer/.test(id) || cp.profileOf(spec).open) continue;
    car.spec = cars.spec(id);
    const top = rend.pixelCar(spec), tw = top.c.width, th = top.c.height;
    const px = top.c.getContext('2d').getImageData(0, 0, tw, th).data;
    const first = new Int16Array(tw).fill(-1), last = new Int16Array(tw).fill(-1);
    for (let x = 0; x < tw; x++) for (let y = 0; y < th; y++) if (px[(y * tw + x) * 4 + 3] > 0) {
      if (first[x] < 0) first[x] = y; last[x] = y;
    }
    for (const corner of [0, 1, 2, 3]) for (const size of sizes) {
      dm.damageInit(car);
      car.wheelOff = [false, false, false, false]; car.suspOff = [0, 0, 0, 0];
      car.tearSize = [0, 0, 0, 0]; car.dmg = [0, 0, 0, 0]; car.dmg[corner] = 1;
      car.wheelOff[corner] = true; db.wheelBits(car, corner, size); car.wheelOff[corner] = true;
      const pic = cp.paintUnderProfile(spec, top.Wp, car, fx.FIX.stubtuck ? top.c : undefined);
      const img = pic.img, rear = corner > 1, side = corner % 2 ? 1 : -1;
      const axle = Math.round(spec.len * shared.SPRITE_PPM) / 2 + (rear ? -spec.lr : spec.lf) * shared.SPRITE_PPM + 2;
      let reach = 0, count = 0;
      for (let y = 0; y < img.height; y++) for (let x = Math.floor(axle - 14); x < axle + 14; x++) {
        if (x < 0 || x >= img.width) continue;
        const i = (y * img.width + x) * 4;
        if (img.data[i] !== 0x8a || img.data[i + 1] !== 0x8f || img.data[i + 2] !== 0x98 || !img.data[i + 3]) continue;
        if ((y < img.height / 2 ? -1 : 1) !== side) continue;
        const over = first[x] < 0 ? Math.abs(y + 0.5 - th / 2) : side < 0 ? first[x] - y : y - last[x];
        if (over > 0) { count++; reach = Math.max(reach, over); }
      }
      out.push({ id, corner, size, reach, count });
    }
  }
  return out;
}, [0.1, 0.35, 0.6]);
function table(label, rows) {
  const per = new Map();
  for (const r of rows) {
    if (r.err || r.open) continue;
    const c = per.get(r.id) || { id: r.id, reach: 0 };
    if (r.reach > c.reach) { c.reach = r.reach; c.size = r.size; c.corner = r.corner; c.count = r.count; }
    per.set(r.id, c);
  }
  const list = [...per.values()].sort((a, b) => b.reach - a.reach), reaches = list.map((c) => c.reach).sort((a, b) => a - b);
  console.log(`${label}: cars ${list.length}, reaching past the outline ${list.filter((c) => c.reach > 0).length}, median worst ${reaches[Math.floor(reaches.length / 2)]} px, max ${reaches[reaches.length - 1]} px (${(reaches[reaches.length - 1] / ppm).toFixed(2)} m)`);
  for (const c of list.slice(0, 12)) if (c.reach > 0) console.log(`  ${c.id.padEnd(22)} ${c.reach} px (${(c.reach / ppm).toFixed(2)} m) corner ${c.corner} tear ${c.size} px-out ${c.count}`);
}
table('ROLLED underside', rolled);
const byCar = new Map();
for (const r of data) {
  if (r.err || r.open) continue;
  const c = byCar.get(r.id) || { id: r.id, reach: 0, size: 0, corner: 0, count: 0, total: 0 };
  if (r.reach > c.reach) { c.reach = r.reach; c.size = r.size; c.corner = r.corner; c.count = r.count; c.worst = r.worst; }
  c.total = Math.max(c.total, r.total);
  byCar.set(r.id, c);
}
const list = [...byCar.values()].sort((a, b) => b.reach - a.reach);
const reaches = list.map((c) => c.reach).sort((a, b) => a - b);
const med = reaches[Math.floor(reaches.length / 2)];
const outList = list.filter((c) => c.reach > 0);
console.log(`cars ${list.length}, reaching past the outline ${outList.length}, median worst reach ${med} px, max ${reaches[reaches.length - 1]} px (${(reaches[reaches.length - 1] / ppm).toFixed(2)} m), ppm ${ppm}`);
for (const c of list.slice(0, 25)) console.log(`${c.id.padEnd(22)} reach ${c.reach} px (${(c.reach / ppm).toFixed(2)} m) corner ${c.corner} tear ${c.size} px-out ${c.count}/${c.total} worst ${JSON.stringify(c.worst)}`);
console.log('open-wheelers skipped:', data.filter((r) => r.open).map((r) => r.id).join(' '));
const errs = data.filter((r) => r.err); if (errs.length) console.log('errors', errs.length, errs.slice(0, 3));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ ppm, list, data }));
await browser.close(); srv.stop();
