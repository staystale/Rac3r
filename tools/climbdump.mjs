// climbdump.mjs - A HILL CLIMB'S BUILT DATA AS A HASH (so a change to the shared climb builder can be
// shown to leave the climbs that already exist exactly as they were): per level, a sha256 of its
// road points, rises, props, loose objects, solids and paint, as JSON. Run it on both sides of a
// change and compare the lines.
//   node tools/climbdump.mjs [level ids, comma; default the three climbs the game has]
import { createHash } from 'node:crypto';
import * as L from '../src/lab.ts';

const ids = (process.argv[2] || 'shelsley-squalls,prescot-free,spikes-peak').split(',');
for (const id of ids) {
  const level = L.LEVELS.find((entry) => entry.id === id);
  L.buildLevel(level);
  const sub = level.subtrack;
  const rise = [0, 100, 300, 600, 900].map((dist) => level.roadRiseAt
    ? level.roadRiseAt(sub.pts[Math.min(sub.pts.length - 1, dist)].x, sub.pts[Math.min(sub.pts.length
      - 1, dist)].y) : null);
  const text = JSON.stringify({ pts: sub.pts.map((pt) => [pt.x, pt.y, pt.dist]), rise,
    props: level.props, cones: level.cones, solids: level.solids, paint: level.paint,
    bounds: level.bounds });
  console.log(id, sub.pts.length, 'pts', (level.props || []).length, 'props',
    createHash('sha256').update(text).digest('hex').slice(0, 16));
}
