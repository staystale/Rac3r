// _n58clear.mjs - THE CARSTLE'S FIELD CARS AGAINST THE THREE TRACKS (?homegarage): for each track's
// scene, many draws of 250 mixed cars; every car's four corners against the road (the least
// distance to its centre line), the run-off's gravel traps, the moat's water ring, the props that
// stand (trees' trunks, lamps, lake, benches, the walls) and the lorry bay. Reports the least
// distances and every hit.
// env: HOMEGARAGE=1 HOMEBUY=1 STORYHUB=1 STORY=1 CARSTLE=1   node tools/scratch/_n58clear.mjs [draws]
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { parkInYard } from '../../src/story/yardpark.ts';
import { sceneOf } from '../../src/world/levels/homes/scene.ts';
import { RING, DITCH } from '../../src/world/levels/homes/carstlemoat.ts';

const DRAWS = Number(process.argv[2] || 10);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
const corners = (spot, car) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([along, across]) => {
  const cos = Math.cos(spot.heading), sin = Math.sin(spot.heading);
  return [spot.x + (along * car.lengthM * cos - across * car.widthM * sin) / 2,
    spot.y + (along * car.lengthM * sin + across * car.widthM * cos) / 2];
});
const inZone = (zone, [px, py]) => {
  const cos = Math.cos(-(zone.rot ?? 0)), sin = Math.sin(-(zone.rot ?? 0));
  const dx = px - zone.x, dy = py - zone.y;
  return Math.abs(dx * cos - dy * sin) < zone.w / 2 && Math.abs(dx * sin + dy * cos) < zone.h / 2;
};
let bad = 0;
for (const id of ['carstle-a', 'carstle-b', 'carstle-c', 'carstle']) {
  const scene = sceneOf(id), line = scene.road.pts(), yard = scene.yard();
  const traps = scene.zones().filter((zone) => zone.surface.id === 'gravel' && zone.rot);
  const solids = scene.props().filter((prop) => ['tree', 'streetlight', 'bench', 'water', 'fountain', 'flowerbed', 'house'].includes(prop.kind)
    && !(prop.kind === 'house' && prop.doors));
  const gravel = parkInYard([], { ...yard, overflow: undefined });
  void gravel;
  let nearest = Infinity, hits = 0, field = 0;
  const what = {};
  let where = '';
  for (let draw = 0; draw < DRAWS; draw++) {
    const cars = Array.from({ length: 250 }, (unused, i) => {
      const row = POOL[(draw * 31 + i * 17) % POOL.length];
      return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw };
    });
    const own = parkInYard(cars, { ...yard, overflow: undefined });
    parkInYard(cars, yard).forEach((spot, i) => {
      if (!spot || own[i]) return;
      field++;
      for (const corner of corners(spot, cars[i])) {
        for (const [x, y] of line) {
          const gap = Math.hypot(x - corner[0], y - corner[1]);
          if (gap < nearest) {
            nearest = gap;
            where = corner[0].toFixed(0) + ',' + corner[1].toFixed(0);
          }
        }
        if (traps.some((zone) => inZone(zone, corner))) hits++;
        if (Math.abs(Math.abs(corner[0]) - RING.halfX) < DITCH.lipM + 0.5 && corner[1] < RING.south
          + DITCH.lipM + 0.5 && corner[1] > RING.north - 4) hits++;
        if (corner[1] < RING.south + DITCH.lipM + 0.5 && Math.abs(corner[0]) < RING.halfX
          + DITCH.lipM + 0.5 && corner[1] > RING.north - 4) hits++;
        for (const prop of solids) {
          const half = prop.kind === 'tree' ? 0.4 : Math.max(prop.w ?? 1, prop.h ?? 1) / 2;
          if (Math.abs(corner[0] - prop.x) < half && Math.abs(corner[1] - prop.y) < half) {
            hits++;
            what[prop.kind + '@' + prop.x.toFixed(0) + ',' + prop.y.toFixed(0)] = 1;
          }
        }
      }
    });
  }
  bad += hits;
  console.log(`${id}: ${field} field cars over ${DRAWS} draws; nearest corner to the road's middle ${nearest.toFixed(1)} m (road half 4.5, kerb 0.7); (at ${where}) hits on traps, moat, props: ${hits} ${Object.keys(what).slice(0, 6).join(' ')}`);
}
process.exit(bad ? 1 : 0);
