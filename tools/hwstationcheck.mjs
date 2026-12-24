// hwstationcheck.mjs - STATIONS BESIDE THE ROAD: builds the endless highway on every scenery x
// road type over many seeds, and counts every petrol station, canopy and services solid whose
// footprint reaches the carriageway (the road's half width plus the shoulder, from the road's
// centre line). Any one fails. node tools/hwstationcheck.mjs [seeds] [km]
import * as L from '../src/lab.ts';
import { createHighway, setHighwayPreset, resetHighway, stepHighway } from '../src/highway.ts';
import { solidsFromProps } from '../src/world/barriers.ts';

const SEEDS = +(process.argv[2] || 40), KM = +(process.argv[3] || 6);
const SCENERIES = ['countryside', 'canyon', 'stockholm'];
const ROADS = ['motorway', 'interstate', 'dual', 'walled', 'twisty'];
const KINDS = new Set(['gasstation', 'canopy', 'services']);
const STEP_M = 4;

/**
 * Distance from a point to the nearest road point (centre line sampled every few m).
 * @param pts the road points seen
 * @param x world x
 * @param y world y
 * @returns metres
 */
function nearest(pts, x, y) {
  let best = Infinity;
  for (const pt of pts) {
    if (Math.abs(pt.x - x) > 60 || Math.abs(pt.y - y) > 60) continue;
    best = Math.min(best, Math.hypot(pt.x - x, pt.y - y));
  }
  return best;
}

/**
 * Walks a road to KM km, keeping every road point and station prop seen.
 * @param seed the road's seed
 * @param road the road type
 * @param scenery the scenery
 * @returns the road points by distance and the station props by position
 */
function walk(seed, road, scenery) {
  const level = createHighway(seed, road);
  setHighwayPreset(level, road, scenery);
  resetHighway(level);
  const seen = new Map(), props = new Map(), state = level._hw;
  let guard = 0;
  while (state.driven < KM * 1000 && guard++ < 4000) {
    for (const pt of state.pts) seen.set(pt.s, { x: pt.x, y: pt.y });
    for (const prop of level.props)
      if (KINDS.has(prop.kind)) props.set(prop.kind + prop.x + ':' + prop.y, prop);
    const target = state.pts.find((pt) => pt.s >= state.best + 150) || state.pts.at(-1);
    stepHighway(level, { x: target.x, y: target.y, vx: 0, vy: 0 });
  }
  return { level, pts: [...seen.values()], props: [...props.values()] };
}

let total = 0;
const counts = {};
for (const scenery of SCENERIES) {
  for (const road of ROADS) {
    let bad = 0, stations = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const { level, pts, props } = walk(seed * 7919, road, scenery);
      const half = level._hw.geo.hw + (level._cfg.shoulder || 0);
      for (const solid of solidsFromProps(props)) {
        stations++;
        // (the box's corners and middle against the centre line)
        const cosRot = Math.cos(solid.rot), sinRot = Math.sin(solid.rot);
        for (const [cu, cv] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const px = solid.x + (cu * solid.w / 2) * cosRot - (cv * solid.h / 2) * sinRot;
          const py = solid.y + (cu * solid.w / 2) * sinRot + (cv * solid.h / 2) * cosRot;
          if (nearest(pts, px, py) < half) { bad++; break; }
        }
      }
    }
    counts[scenery + ' ' + road] = `${bad}/${stations}`;
    total += bad;
  }
}
console.log(counts);
console.log(`stations on the carriageway: ${total}`);
process.exit(total ? 1 : 0);
