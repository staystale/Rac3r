// where each car's wheels are DRAWN per side (car frame, sprite px): the game's own numbers
// node tools/scratch/_wheelmeasure.mjs [after]  ('after' applies the fix's rounding, cars.ts wholeHalf)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
const srv = await startServer(); const b = await launchBrowser();
const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await gotoGame(p, srv.url + '/?touch=1&menu=0&guide=0&noaudio=1');
const process_after = process.argv.includes('after');
const rows = await p.evaluate(async (process_after) => {
  const cars = await import('/src/cars.ts'), veh = await import('/src/vehicle.ts'), rc = await import('/src/render/cars.ts');
  const sh = await import('/src/render/shared.ts'), wh = await import('/src/world/wheels.ts');
  const out = [];
  for (const row of cars.ROSTER) {
    const spec = rc.drawnSpec(veh.makeCar(row.id).spec), sprite = window.__game.renderer.pixelCar(spec);
    const res = [];
    for (const rear of [false, true]) {
      const half = spec.trackR ? wh.halfTrackAt(spec, rear) * sh.SPRITE_PPM
        : Math.max((spec.trackWidth || 1.5) / 2 * sh.SPRITE_PPM, sprite.Wp / 2) + (spec.kind === 'track' ? 1 : 0);
      const tyre = rc.tyreBox(spec, rear);
      const hh = process_after ? Math.ceil(half - 0.5) : half;
      const yl = Math.round(-hh), yr = Math.round(hh);
      // how far the tyre's outer edge is past the body's edge, left / right (sprite px)
      res.push({ rear, half, yl, yr, wid: tyre.wid, outL: (-yl + tyre.wid / 2) - sprite.Wp / 2, outR: (yr + tyre.wid / 2) - sprite.Wp / 2 });
    }
    out.push({ id: row.id, Wp: sprite.Wp, res });
  }
  return out;
}, process_after);
let bad = 0, total = 0;
for (const r of rows) for (const e of r.res) { total++; if (e.outL !== e.outR) { bad++; } }
console.log('axles', total, 'with left != right overhang', bad);
for (const r of rows.filter(r => r.res.some(e => e.outL !== e.outR)).slice(0, 12)) console.log(r.id, 'Wp', r.Wp, JSON.stringify(r.res.map(e => ({ half: +e.half.toFixed(2), yl: e.yl, yr: e.yr, wid: e.wid, outL: e.outL, outR: e.outR }))));
console.log('cars', rows.length, 'odd Wp', rows.filter(r => r.Wp % 2).length);
await b.close(); srv.stop();
