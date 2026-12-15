// ck_height.mjs (worker CK): the ground height along a level's road (world/terrain.ts heightAt) and
// where the crests are. node ck_height.mjs <level> [from] [to]
process.env.ESTONIA = '1'; process.env.DRIFT = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const { heightAt } = await import('../../../src/world/terrain.ts');
addStageLevels();
const [lv, from = '0', to = '99999'] = process.argv.slice(2);
L.setLevel(lv);
const sub = L.LEVEL.subtrack;
const STEP = 1;
const pts = [];
for (let s = +from; s < Math.min(+to, sub.totalDist); s += STEP) {
  const p = L.onTrack(sub, s, 0, {});
  pts.push({ s, h: heightAt(p.x, p.y) });
}
// grade over 3 m and the crest curvature over 6 m
const out = [];
for (let i = 6; i < pts.length - 6; i++) {
  const kappa = -(pts[i + 3].h - 2 * pts[i].h + pts[i - 3].h) / 9 / 1;
  const up = (pts[i].h - pts[i - 3].h) / 3;
  if (kappa > 0.03 && up > 0.06) out.push({ s: pts[i].s, up: +up.toFixed(2), kappa: +kappa.toFixed(3), h: +pts[i].h.toFixed(2) });
}
// group
let last = -99, shown = 0;
for (const o of out) if (o.s - last > 15) { console.log(JSON.stringify(o)); last = o.s; shown++; }
console.log(lv, 'crest points', out.length, 'groups', shown);
