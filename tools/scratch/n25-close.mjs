// n25-close.mjs - closes a hand-laid drift layout: solves two straights so the loop's end meets its
// start (through the game's own driftLayoutPoints). Usage: edit PIECES, node tools/scratch/n25-close.mjs
const { driftLayoutPoints } = await import('../../src/world/levels/driftmarks.ts');
const pieces = (first, mid) => [['straight', first], ['arc', 42, -90], ['arc', 65, -90],
  ['straight', 45], ['arc', 32, 48], ['arc', 30, -82], ['straight', mid], ['arc', 30, -95],
  ['arc', 58, -50]];
const gap = (first, mid) => {
  const pts = driftLayoutPoints(pieces(first, mid), 1, 1, 0.5, 0);
  // (the walker's last point is one step short of the start: add that step's own advance)
  const last = pts[pts.length - 1], head = pts[0];
  return [head[0] - last[0], head[1] - last[1], pts];
};
let first = 175, mid = 100;
for (let it = 0; it < 30; it++) {
  const [gx, gy] = gap(first, mid), e = 1;
  const [ax, ay] = gap(first + e, mid), [bx, by] = gap(first, mid + e);
  const a = (ax - gx) / e, b = (bx - gx) / e, c = (ay - gy) / e, d = (by - gy) / e;
  const det = a * d - b * c;
  first -= (d * gx - b * gy) / det;
  mid -= (-c * gx + a * gy) / det;
}
console.log(first, mid, gap(first, mid).slice(0, 2));
