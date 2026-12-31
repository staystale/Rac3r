// n76-glass.mjs - WHAT THE GLASS SHOWED OF A FLIGHT (n61-flyrec.mjs CAST=1): the land's movement
// from picture to picture measured in the pictures themselves, against what the game's own rows say
// (each picture carries its frame's number). Two bands of the screen are matched, so the zoom shows
// too. node tools/scratch/n76-glass.mjs dir [part of the name]   env: ALL=1 every picture
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { launchBrowser } from '../lib/browser.mjs';

const [dir, part = ''] = process.argv.slice(2), browser = await launchBrowser();
const page = await (await browser.newContext()).newPage();
await page.goto('about:blank');

/** In the page: the picture's number and the match of it on the one before, a band at a time. */
async function measure(list) {
  const kept = window.kept ??= { last: null }, out = [];
  for (const data of list) {
    const bytes = Uint8Array.from(atob(data), (one) => one.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
    const { width, height } = bitmap, canvas = new OffscreenCanvas(width, height);
    const c2d = canvas.getContext('2d', { willReadFrequently: true });
    c2d.drawImage(bitmap, 0, 0);
    const { data: rgba } = c2d.getImageData(0, 0, width, height);
    const grey = new Float32Array(width * height);
    for (let at = 0; at < grey.length; at++) grey[at] = rgba[at * 4] * 0.3 + rgba[at * 4 + 1] * 0.6
      + rgba[at * 4 + 2] * 0.1;
    let frame = 0;
    for (let bit = 0; bit < 16; bit++) frame |= (grey[(bit * 8 + 4) * width + 3] > 128 ? 1 : 0) << bit;
    const bands = [];
    // (a band: the mean step in grey for a shift; the best one, and between px by a parabola)
    for (const middle of [0.3, 0.7]) {
      if (!kept.last) break;
      const from = Math.round(height * middle) - 50, to = from + 100;
      const cost = (moveX, moveY) => {
        let sum = 0, n = 0;
        for (let y = from; y < to; y += 2) for (let x = 40; x < width - 40; x += 3) {
          sum += Math.abs(grey[y * width + x] - kept.last[(y - moveY) * width + x - moveX]);
          n++;
        }
        return sum / n;
      };
      let best = { cost: Infinity, x: 0, y: 0 };
      for (let moveY = -60; moveY <= 60; moveY++) for (const moveX of [0, -3, 3]) {
        const own = cost(moveX, moveY);
        if (own < best.cost) best = { cost: own, x: moveX, y: moveY };
      }
      for (let turn = 0; turn < 3; turn++) for (let moveY = best.y - 2; moveY <= best.y + 2; moveY++) {
        for (let moveX = best.x - 2; moveX <= best.x + 2; moveX++) {
          const own = cost(moveX, moveY);
          if (own < best.cost) best = { cost: own, x: moveX, y: moveY };
        }
      }
      const between = (low, high) => (low - high) / (2 * Math.max(1e-6, low + high - 2 * best.cost));
      bands.push({ cost: best.cost, still: cost(0, 0),
        x: best.x + between(cost(best.x - 1, best.y), cost(best.x + 1, best.y)),
        y: best.y + between(cost(best.x, best.y - 1), cost(best.x, best.y + 1)) });
    }
    kept.last = grey;
    out.push({ frame, bands, width, height });
  }
  return out;
}

for (const name of readdirSync(dir).filter((each) => /-cast$/.test(each) && each.includes(part))) {
  const { rows } = JSON.parse(readFileSync(`${dir}/${name.replace(/-cast$/, '')}.json`, 'utf8'));
  const list = JSON.parse(readFileSync(`${dir}/${name}/cast.json`, 'utf8')), read = [];
  await page.evaluate(() => { window.kept = { last: null }; });
  for (let at = 0; at < list.length; at += 10) {
    read.push(...await page.evaluate(measure, list.slice(at, at + 10)
      .map((one) => readFileSync(`${dir}/${name}/${one.name}.jpg`, 'base64'))));
  }
  const byFrame = new Map(rows.map((row) => [row.frame, row])), first = rows.find((row) => row.phase);
  // (the land's place on the screen by the game's rows, css px along the trip: the layer's own while
  // it covers, else the live camera's)
  console.log(`\n== ${name}: ${read.length} pictures of ${rows.length} frames, ${read[0].width} x ${
    read[0].height}`);
  const wanted = (one, two) => {
    if (one.covered !== two.covered) return Math.abs(two.metres - one.metres) * two.ppm;
    if (two.covered) return Math.abs(two.metres - one.metres) * two.ppm;
    return Math.abs(two.camY - one.camY) * window6(two);
  };
  const window6 = (row) => row.shown ?? row.ppm * row.zoom / rows.peakZoom;
  rows.peakZoom = rows.filter((row) => row.phase === 'over' || row.phase === 'cruise')
    .at(-1)?.zoom ?? 1;
  const table = [];
  read.forEach(({ frame, bands }, index) => {
    const row = byFrame.get(frame), old = byFrame.get(read[index - 1]?.frame);
    if (!row?.phase || !old?.phase || !bands.length) return;
    const shift = (bands[0].y + bands[1].y) / 2;
    table.push({ t: row.t - first.t, name: list[index].name, frames: frame - old.frame,
      ms: row.t - old.t, glassMs: list[index].t - list[index - 1].t, phase: row.phase,
      covered: row.covered, up: row.up, shift, x: (bands[0].x + bands[1].x) / 2,
      spread: bands[1].y - bands[0].y, cost: Math.max(bands[0].cost, bands[1].cost),
      wanted: wanted(old, row), zoom: row.zoom });
  });
  writeFileSync(`${dir}/${name.replace(/-cast$/, '')}-glass.json`, JSON.stringify(table));
  const sums = {};
  table.forEach((one, index) => {
    const sum = sums[one.phase] ??= { n: 0, off: 0, most: 0, frames: 0 };
    const off = Math.abs(Math.abs(one.shift) - one.wanted);
    sum.n++;
    sum.off += off;
    if (one.cost < 12) sum.most = Math.max(sum.most, off);
    const last = table[index - 1];
    const isTurn = last && (last.phase !== one.phase || last.covered !== one.covered
      || last.up !== one.up);
    if (process.env.ALL !== '1' && !isTurn && off < 3 && one.frames < 3) return;
    console.log(`  ${(one.t / 1000).toFixed(3)} #${one.name} ${one.phase.padEnd(8)}${one.covered ? 'fields'
      : one.up ? 'both  ' : 'live  '} frames ${one.frames} ms ${one.ms.toFixed(0)} glass ${
      one.glassMs.toFixed(0)} | land moved ${one.shift.toFixed(1)} px (x ${one.x.toFixed(1)
    }, zoom ${one.spread.toFixed(1)}), the game's row says ${one.wanted.toFixed(1)}, fit ${
      one.cost.toFixed(1)}`);
  });
  console.log('  ' + Object.entries(sums).map(([phase, sum]) => `${phase}: ${sum.n} pictures, off by ${
    (sum.off / sum.n).toFixed(2)} px on average, ${sum.most.toFixed(1)} at most`).join('\n  '));
}
await browser.close();
