// _stubrigs_probe.mjs - the trailer's body sprite outline against its wheel rows (px).
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';
const srv = await startServer(); const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await gotoGame(page, srv.url + '/?pc=1&menu=0&guide=0&noaudio=1' + extraQuery());
await page.mouse.click(422, 195); await page.waitForTimeout(500);
const res = await page.evaluate(async (ids) => {
  const st = await import('/src/game/state.ts'), cars = await import('/src/cars.ts');
  const draw = await import('/src/render/cars.ts'), shared = await import('/src/render/shared.ts');
  const wr = await import('/src/render/axlerows.ts');
  const rend = window.__game.renderer, out = [];
  for (const [id, trailer] of ids) {
    st.shared.started = true; window.__game.launch('test-track', id, { ai: 0, time: 12, trailer });
    await new Promise((r) => setTimeout(r, 2500));
    const bodies = trailer === 'none' ? [st.game.car] : [st.game.car, st.game.car.trailer];
    for (const body of bodies) {
      const spec = draw.drawnSpec(body.spec), spr = rend.pixelCar(spec), c = spr.c;
      const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const first = [], last = [];
      for (let x = 0; x < c.width; x++) { let f = -1, l = -1;
        for (let y = 0; y < c.height; y++) if (px[(y * c.width + x) * 4 + 3]) { if (f < 0) f = y; l = y; }
        first.push(f); last.push(l); }
      const rows = wr.wheelRows(spec, 0).filter((r) => r[3] === 2);
      out.push({ id: spec.id, cargo: spec.cargo, w: c.width, h: c.height, Wp: spr.Wp, Lp: spr.Lp,
        len: spec.len, wid: spec.wid, track: spec.trackWidth, lf: spec.lf, lr: spec.lr, mass: spec.mass,
        axles: rows.map((r) => Math.round(r[0] * shared.SPRITE_PPM)),
        outline: [4, 8, 12, 16, 20].map((x) => `${first[Math.round(c.width / 2 + rows[0][0] * shared.SPRITE_PPM + x - 10)]}/${last[Math.round(c.width / 2 + rows[0][0] * shared.SPRITE_PPM + x - 10)]}`).join(' ') });
    }
  }
  return out;
}, [['scanyah-r450', 'curtain'], ['scanyah-r450', 'tanker-fuel'], ['volvoh-fh460', 'none'], ['hatch-fwd', 'none']]);
for (const r of res) console.log(JSON.stringify(r));
await browser.close(); srv.stop();
