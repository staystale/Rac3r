// _stubrigs_measure.mjs - how far a torn wheel's leftover arms reach past the DRAWN body outline on
// the HEAVY vehicles: the tractor units, the rigid vans and buses, every trailer. UPRIGHT. As
// _stubtuck_measure.mjs: the arm rectangles (by colour) and the body sprites are recorded as drawn,
// grouped by their transform (one group per body in the frame); a pixel is out when it lies past
// the body sprite's outermost opaque row in its column. Reach = furthest out pixel, px.
// CHECK_PORT=8180 RAC3R_QUERY=stubtuck=1 node tools/scratch/_stubrigs_measure.mjs [json out]
import { writeFileSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const TRAILERS = ['curtain', 'box', 'flatbed-pallets', 'flatbed-pipes', 'flatbed-container',
  'tanker-fuel', 'haulage-logs', 'military-tarp', 'transporter-loaded', 'transporter-empty'];
const rows = await page.evaluate(async ({ sizes, trailers, only, crush }) => {
  const st = await import('/src/game/state.ts'), dm = await import('/src/damage.ts');
  const db = await import('/src/world/debris.ts'), cars = await import('/src/cars.ts');
  const shared = await import('/src/render/shared.ts');
  st.shared.started = true;
  const MIN_SCALE = 1.2, ZOOM_TRAILER = 2.2;
  const ARM = new Set(['#2a2d34', '#4a4f57', '#16181d', '#202227']);
  let rec = null;
  // the clip's x range (car frame) is followed, so an arm pixel the clip cuts is not counted
  let clipX = null; const clipStack = []; let lastRect = null;
  const proto = CanvasRenderingContext2D.prototype, save = proto.save, restore = proto.restore;
  const clip = proto.clip, rectFn = proto.rect;
  proto.save = function () { clipStack.push(clipX); return save.apply(this, arguments); };
  proto.restore = function () { clipX = clipStack.length ? clipStack.pop() : null; return restore.apply(this, arguments); };
  proto.rect = function (x, y, w, h) { lastRect = [x, x + w]; return rectFn.apply(this, arguments); };
  proto.clip = function () { if (lastRect) clipX = lastRect; return clip.apply(this, arguments); };
  const fill = CanvasRenderingContext2D.prototype.fillRect;
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
    const style = String(this.fillStyle).toLowerCase();
    if (rec && !(clipX && (x < clipX[0] || x + w > clipX[1])) && ARM.has(style) && !(w === 1 && h === 1 && style === '#16181d')) {
      const m = this.getTransform();
      rec.push({ t: 'arm', m: `${m.a},${m.b},${m.e},${m.f}`, x, y, w, h, s: style });
    }
    return fill.apply(this, arguments);
  };
  CanvasRenderingContext2D.prototype.drawImage = function (src) {
    if (rec && src instanceof HTMLCanvasElement && this.globalAlpha === 1 && src.width > 30) {
      const m = this.getTransform();
      rec.push({ t: 'body', m: `${m.a},${m.b},${m.e},${m.f}`, src, ox: arguments[1], oy: arguments[2],
        scale: Math.hypot(m.a, m.b) });
    }
    return draw.apply(this, arguments);
  };
  const frames = async () => { for (let n = 0; n < 4; n++) await new Promise((r) => requestAnimationFrame(r)); };
  // one frame's records grouped by transform (one group per body drawn at it)
  const grab = async () => {
    await frames(); clipX = null; clipStack.length = 0; rec = []; await frames();
    const got = rec; rec = null;
    const groups = new Map();
    for (const e of got) {
      const g = groups.get(e.m) || { arms: [], bodies: [] };
      (e.t === 'arm' ? g.arms : g.bodies).push(e);
      groups.set(e.m, g);
    }
    return groups;
  };
  // the outline of every enlarged body of a frame (the cars with their wheels on): outermost
  // opaque row per column, read at once (a sprite's canvas is reused)
  const outlines = (groups) => {
    const map = new Map();
    for (const [m, g] of groups) {
      const body = g.bodies.filter((b) => b.scale > MIN_SCALE).pop();
      if (!body) continue;
      const bw = body.src.width, bh = body.src.height;
      const px = body.src.getContext('2d').getImageData(0, 0, bw, bh).data;
      const first = new Int16Array(bw).fill(-1), last = new Int16Array(bw).fill(-1);
      for (let x = 0; x < bw; x++) for (let y = 0; y < bh; y++) if (px[(y * bw + x) * 4 + 3] > 0) {
        if (first[x] < 0) first[x] = y; last[x] = y;
      }
      map.set(m, { first, last, bw, bh, ox: body.ox, oy: body.oy });
    }
    return map;
  };
  // the torn body's arms against its OWN whole outline (the same body, its wheels on)
  const WINDOW_PX = 14, SPREAD_M = 1.31;
  // the torn corner's own axles (a trailer's three), in the sprite's columns
  const axlesOf = (spec, corner, bw) => {
    const rear = corner > 1, base = rear ? -spec.lr : spec.lf;
    const xs = spec.kind === "trailer" ? [-SPREAD_M, 0, SPREAD_M].map((d) => base + d) : [base];
    return xs.map((x) => bw / 2 + x * shared.SPRITE_PPM);
  };
  const reachOf = (torn, whole, spec, corner) => {
    let best = null;
    for (const [m, g] of torn) {
      const line = whole.get(m);
      if (!g.arms.length || !line) continue;
      const { first, last, bw, bh, ox, oy } = line, axles = axlesOf(spec, corner, bw);
      let reach = 0, count = 0, worst = null;
      const sty = new Map();
      for (const { x: rx, y: ry, w: rw, h: rh, s: st } of g.arms)
        for (let ix = 0; ix < Math.max(1, Math.round(rw)); ix++)
          for (let iy = 0; iy < Math.max(1, Math.round(rh)); iy++) {
            const cx = Math.round(rx - ox) + ix, cy = Math.round(ry - oy) + iy;
            if (cx < 0 || cx >= bw) continue;
            if (!axles.some((a) => Math.abs(cx - a) <= WINDOW_PX)) continue;
            const over = first[cx] < 0 ? Math.abs(cy + 0.5 - bh / 2)
              : cy < bh / 2 ? first[cx] - cy : cy - last[cx];
            if (over > 0) { sty.set(st + ":" + rw + "x" + rh + "@" + cx + "," + cy, 1); count++; if (over > reach) worst = [cx, cy, first[cx], last[cx]]; reach = Math.max(reach, over); }
          }
      if (!best || g.arms.length > best.arms) best = { reach, count, arms: g.arms.length, worst, styles: JSON.stringify([...sty]) };
    }
    return best;
  };
  const out = [];
  const tear = (body, corner, size, crush) => {
    body.wheelOff = body.wheelOff || [false, false, false, false];
    dm.damageInit(body);
    body.wheelOff = [false, false, false, false]; body.suspOff = [0, 0, 0, 0];
    body.tearSize = [0, 0, 0, 0]; body.dmg = [0, 0, 0, 0]; body.roll = null; body.partLost = '';
    body.dmg[corner] = 1; if (crush) body.crushS[corner] = crush;
    body.wheelOff[corner] = true; db.wheelBits(body, corner, size); body.wheelOff[corner] = true;
  };
  const clear = (body) => {
    dm.damageInit(body);
    body.wheelOff = [false, false, false, false]; body.suspOff = [0, 0, 0, 0];
    body.tearSize = [0, 0, 0, 0]; body.dmg = [0, 0, 0, 0]; body.roll = null; body.partLost = '';
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const targets = [];
  for (const id of cars.CAR_IDS) {
    const spec = cars.spec(id);
    if (only && !only.includes(id)) continue;
    if (only || id === 'hatch-fwd' || id === 'scanyah-r450' || id === 'volvoh-fh460' || ['van', 'bus', 'schoolbus'].includes(spec.kind))
      targets.push({ label: id, car: id, trailer: 'none', pick: 'car' });
  }
  for (const choice of (only && !only.includes("trailers") ? [] : trailers)) targets.push({ label: 'trailer:' + choice, car: 'scanyah-r450',
    trailer: choice, pick: 'trailer' });
  for (const target of targets) {
    window.__game.launch('test-track', target.car, { ai: 0, time: 12, trailer: target.trailer });
    await sleep(3500);
    st.shared.paused = true;
    window.__game.renderer.debugZoom(target.pick === 'trailer' ? ZOOM_TRAILER : 5);
    const car = st.game.car; car.vx = car.vy = 0; car.heading = Math.PI;
    const body = target.pick === 'trailer' ? car.trailer : car;
    if (!body) { out.push({ id: target.label, err: 'no body' }); continue; }
    if (target.pick === 'trailer') { body.vx = body.vy = 0; }
    const corners = target.pick === 'trailer' ? [2, 3] : [0, 1, 2, 3];
    for (const corner of corners) for (const size of sizes) {
      clear(body);
      // (the same body, its wheel on: crushed as much, so the outline is the drawn one)
      if (crush) { body.dmg[corner] = 0; body.crushS[corner] = crush; }
      const whole = outlines(await grab());
      tear(body, corner, size, crush);
      const got = reachOf(await grab(), whole, body.spec, corner);
      if (!got) { out.push({ id: target.label, corner, size, err: 'no frame' }); continue; }
      out.push({ id: target.label, corner, size, ...got });
    }
    clear(body);
  }
  return { rows: out, ppm: shared.SPRITE_PPM };
}, { sizes: [0.1, 0.35, 0.6, 0.8, 1], trailers: TRAILERS, crush: Number(process.env.CRUSH || 0), only: process.env.ONLY ? process.env.ONLY.split(",") : null });
const { rows: data, ppm } = rows;
const byId = new Map();
for (const r of data) {
  if (r.err) { console.log('ERR row', JSON.stringify(r)); continue; }
  const c = byId.get(r.id) || { id: r.id, reach: -1 };
  if (r.reach > c.reach) Object.assign(c, { styles: r.styles, reach: r.reach, corner: r.corner, size: r.size, count: r.count, arms: r.arms, worst: r.worst });
  byId.set(r.id, c);
}
for (const c of byId.values()) console.log(`${c.id.padEnd(26)} reach ${c.reach} px (${(c.reach / ppm).toFixed(2)} m) corner ${c.corner} tear ${c.size} out ${c.count}/${c.arms} worst ${JSON.stringify(c.worst)} ${process.env.STYLES ? c.styles : ""}`);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ ppm, data }));
await browser.close(); srv.stop();
