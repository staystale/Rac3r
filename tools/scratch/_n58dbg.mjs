import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { parkInYard } from '../../src/story/yardpark.ts';
import { sceneOf } from '../../src/world/levels/homes/scene.ts';
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
const yard = sceneOf('carstle').yard();
const boxOf = (x, y, w, h, rot) => { const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
  const hx = (w * c + h * s) / 2, hy = (w * s + h * c) / 2; return { x0: x - hx, x1: x + hx, y0: y - hy, y1: y + hy }; };
let shown = 0;
for (let draw = 0; draw < 200 && shown < 4; draw++) {
  const cars = Array.from({ length: 250 }, (unused, i) => { const row = POOL[(draw * 31 + i * 17) % POOL.length];
    return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw }; });
  const spots = parkInYard(cars, yard);
  const boxes = spots.map((s, i) => s && boxOf(s.x, s.y, cars[i].widthM, cars[i].lengthM, s.heading + Math.PI / 2));
  for (let i = 0; i < 250; i++) for (let j = i + 1; j < 250; j++) {
    const a = boxes[i], b = boxes[j];
    if (a && b && a.x0 + 0.06 < b.x1 && b.x0 + 0.06 < a.x1 && a.y0 + 0.06 < b.y1 && b.y0 + 0.06 < a.y1 && shown++ < 4)
      console.log(draw, i, j, JSON.stringify(spots[i]), cars[i].lengthM, cars[i].widthM, JSON.stringify(spots[j]), cars[j].lengthM, cars[j].widthM);
  }
}
const draw = 28;
const cars = Array.from({ length: 250 }, (unused, i) => { const row = POOL[(draw * 31 + i * 17) % POOL.length];
  return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw }; });
const own = parkInYard(cars, { ...yard, overflow: undefined });
const first = yard.overflow[0], inW = parkInYard(cars.filter((c, i) => !own[i]), { ...first, overflow: undefined });
console.log('gravel', own.filter(Boolean).length, 'W placed', inW.filter(Boolean).length, 'of', inW.length);
const leftIdx = cars.map((c, i) => i).filter((i) => !own[i]);
leftIdx.forEach((index, order) => { if (index === 134 || index === 243) console.log(index, order, JSON.stringify(inW[order])); });
console.log(JSON.stringify(first));
