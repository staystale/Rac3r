// carstlecheck.mjs - the Carstle's three tracks as built (?carstle): for the home level and the
// driven level of each: the road is a closed loop with no corner tighter than a car can turn; no
// solid (wall, tower, keep, tree, pillar) stands on it; every point of the road where it crosses
// the moat is under a bridge deck; no solid barrier stands on it; the lane out leaves the road and
// its gate is on the lane, never on the road; the car's grid is on the road behind the lap line.
// STORY=1 STORYHUB=1 HOMEBUY=1 CARSTLE=1 FLYFIELDS=1 FLYLIVE=1 node tools/carstlecheck.mjs [a b c]
import * as L from '../src/lab.ts';
import { TRACK_FACTS } from '../src/world/levels/homes/carstletracks.ts';
import { DITCH, RING, loopSpan, ringAt, rampsFor } from '../src/world/levels/homes/carstlemoat.ts';
import { LAYOUTS, measure } from './scratch/_carstlelayouts.mjs';
import { ROSTER } from '../src/cars.ts';
import { CAR_VALUES } from '../src/carvalues.ts';
import { parkInYard } from '../src/story/yardpark.ts';
import { sceneOf } from '../src/world/levels/homes/scene.ts';
import { LORRY_BAY } from '../src/world/levels/homes/carstle.ts';

const KEYS = process.argv.length > 2 ? process.argv.slice(2) : ['a', 'b', 'c'];
const ROAD_HALF_M = 4.5, EDGE_ROOM_M = 0.4, MIN_RADIUS_M = 7;
let failed = 0;
const report = (ok, text) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + text);
  if (!ok) failed++;
};

/** The distance from a point to a rotated box (0 inside), m. */
function boxGap(solid, x, y) {
  const cos = Math.cos(solid.rot || 0), sin = Math.sin(solid.rot || 0), dx = x - solid.x, dy = y - solid.y;
  const along = dx * cos + dy * sin, across = -dx * sin + dy * cos;
  return Math.hypot(Math.max(Math.abs(along) - solid.w / 2, 0), Math.max(Math.abs(across) - solid.h / 2, 0));
}

/** The smallest radius of the line (three points 8 m apart), m. */
function tightest(points) {
  let least = Infinity;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 4) % points.length], c = points[(i + 8) % points.length];
    const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y);
    const ca = Math.hypot(a.x - c.x, a.y - c.y);
    const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));
    if (area2 > 1e-6) least = Math.min(least, ab * bc * ca / (2 * area2));
  }
  return least;
}

// the figures on the cards are the measured ones (the table is the coverage: every track has one)
for (const row of LAYOUTS) {
  const facts = TRACK_FACTS[row.key.toLowerCase()], figures = measure(row.points);
  report(!!facts && facts.lengthM === Math.round(figures.lengthM / 10) * 10
    && facts.corners === figures.corners,
  'card length and corners of track ' + row.key + ' (' + JSON.stringify(facts) + ') = measured ('
    + Math.round(figures.lengthM) + ' m, ' + figures.corners + ' corners, '
    + figures.lapS.toFixed(1) + ' s)');
}

for (const key of KEYS) for (const driven of [false, true]) {
  const id = 'storyhub-carstle-' + key + (driven ? '-track' : '');
  L.setLevel(id);
  const level = L.LEVEL, road = level.subtrack, tag = id + ': ';
  const points = road.pts;
  const gap0 = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y);
  report(gap0 < 3 && points.length > 100, tag + 'the road is a closed loop of ' + Math.round(road.totalDist)
    + ' m (' + points.length + ' points, the ends ' + gap0.toFixed(1) + ' m apart)');
  const radius = tightest(points);
  report(radius >= MIN_RADIUS_M, tag + 'the tightest corner is ' + radius.toFixed(1) + ' m radius (least ' + MIN_RADIUS_M + ')');
  // solids on the road
  const hits = new Map();
  for (const point of points) {
    for (const solid of level.solids || []) {
      if (boxGap(solid, point.x, point.y) < ROAD_HALF_M + EDGE_ROOM_M) {
        const name = solid.kind + '@' + Math.round(solid.x) + ',' + Math.round(solid.y);
        hits.set(name, (hits.get(name) ?? 0) + 1);
      }
    }
  }
  report(hits.size === 0, tag + 'no solid on or within ' + EDGE_ROOM_M + ' m of the road'
    + (hits.size ? ': ' + [...hits.keys()].slice(0, 8).join(' ') : ''));
  // solid barriers
  const road2 = ROAD_HALF_M + EDGE_ROOM_M;
  const barrierHits = [];
  for (const barrier of level.barriers || []) {
    if (barrier.kind === 'line') continue;
    for (const [bx, by] of barrier.pts) {
      if (points.some((point) => Math.hypot(point.x - bx, point.y - by) < road2)) barrierHits.push(barrier.kind + '@' + Math.round(bx) + ',' + Math.round(by));
    }
  }
  report(barrierHits.length === 0, tag + 'no solid barrier point on the road' + (barrierHits.length ? ': ' + barrierHits.slice(0, 6).join(' ') : ''));
  // the moat is ONE closed ring of the game's own water (covers, permanent) in ONE ditch (a ring
  // bump), unbroken but under the decks; every deck reaches both banks; the road over the ditch is
  // on a deck
  const ringBump = (level.bumps || []).find((bump) => bump.kind === 'ring');
  const moatWaters = (level.covers || []).filter((cover) => cover.water && cover.cover === 'wet');
  const outline = (px, py) => {
    const gapX = Math.abs(px) - RING.halfX, gapY = Math.abs(py - (RING.north + RING.south) / 2)
      - (RING.south - RING.north) / 2;
    return Math.abs(Math.hypot(Math.max(gapX, 0), Math.max(gapY, 0)) + Math.min(Math.max(gapX, gapY), 0));
  };
  const inCover = (cover, px, py) => cover.shape === 'ellipse'
    ? Math.hypot(px - cover.x, py - cover.y) <= cover.w / 2 + 0.05
    : Math.abs(px - cover.x) <= cover.w / 2 + 0.05 && Math.abs(py - cover.y) <= cover.h / 2 + 0.05;
  const decks = (level.props || []).filter((prop) => prop.kind === 'drawbridge');
  const onDeck = (px, py) => decks.some((deck) => boxGap({ x: deck.x, y: deck.y, w: deck.w, h: deck.h, rot: deck.rot || 0 }, px, py) === 0);
  const ringPoints = [];
  const loop = [[-45, RING.north], [45, RING.north], [45, RING.south], [-45, RING.south]];
  loop.forEach(([fx, fy], i) => {
    const [tx, ty] = loop[(i + 1) % 4], steps = Math.round(Math.hypot(tx - fx, ty - fy));
    for (let step = 0; step < steps; step++) ringPoints.push([fx + (tx - fx) * step / steps, fy + (ty - fy) * step / steps]);
  });
  const dry = ringPoints.filter(([px, py]) => !moatWaters.some((cover) => inCover(cover, px, py)) && !onDeck(px, py));
  report(!!ringBump && moatWaters.length >= 8 && dry.length === 0, tag + 'the moat is one closed ring: ' + moatWaters.length
    + ' water covers and one ditch bump, ' + dry.length + ' points of its middle line neither water nor under a deck'
    + (dry.length ? ' (first ' + dry.slice(0, 3).map((point) => point.map(Math.round).join(',')).join(' ') + ')' : ''));
  const reaches = decks.every((deck) => {
    const ends = deck.rot ? [[deck.x - deck.h / 2, deck.y], [deck.x + deck.h / 2, deck.y]] : [[deck.x, deck.y - deck.h / 2], [deck.x, deck.y + deck.h / 2]];
    return ends.every(([ex, ey]) => outline(ex, ey) >= DITCH.lipM - 0.01);
  });
  report(decks.length >= 1 && reaches, tag + 'every deck (' + decks.length + ') reaches past both lips');
  const wet = points.filter((point) => outline(point.x, point.y) < DITCH.lipM && !onDeck(point.x, point.y));
  report(wet.length === 0, tag + 'the road over the ditch is all on a deck (' + wet.length + ' points off one)');
  // the road is WOOD exactly where it is on a deck (the road's own sectors: the wheels feel it)
  // (a point ON a deck's edge, within 5 cm, is either: the boundary belongs to neither side)
  const beams = decks.filter((deck) => deck.look === 'beams' && deck.w < 12
    && !(Math.abs(deck.x) < 4 && deck.y > 0));
  const onBeams = (point, grow) => beams.some((deck) => boxGap({ x: deck.x, y: deck.y,
    w: deck.w + grow, h: deck.h + grow, rot: deck.rot || 0 }, point.x, point.y) === 0);
  const wrongWood = points.filter((point) => {
    const isWood = level.subtrack.sectorAt(point.dist).surface.id === 'wood';
    if (onBeams(point, 0.1) && !onBeams(point, -0.1)) return false;
    return isWood !== onBeams(point, -0.1);
  });
  const first = wrongWood[0];
  report(wrongWood.length === 0, tag + 'the road is wood exactly on its decks (' + wrongWood.length
    + ' points wrong ' + JSON.stringify(wrongWood.map((point) => [Math.round(point.x * 10) / 10, Math.round(point.y * 10) / 10, Math.round(point.dist), level.subtrack.sectorAt(point.dist).surface.id])) + JSON.stringify(decks.map((deck) => [deck.x, deck.y, deck.w, deck.h])) + (first ? ', first at ' + Math.round(first.x) + ',' + Math.round(first.y) + ' dist '
      + Math.round(first.dist) : '') + ')');
  // no car can be stuck for good: walk the ditch's floor a metre at a time; a stretch a car can be
  // shut into (between decks and the front's corner towers) has a ramp whose slope it can reach
  const crossings = decks.map((deck) => (deck.rot
    ? { x: deck.x, y: deck.y, halfX: deck.h / 2, halfY: deck.w / 2, travel: 'x' }
    : { x: deck.x, y: deck.y, halfX: deck.w / 2, halfY: deck.h / 2, travel: 'y' }));
  const spans = crossings.map(loopSpan);
  for (const tower of [-35, 35]) spans.push([RING.halfX - tower - 5.5, RING.halfX - tower + 5.5]);
  const loopM = 180 + 2 * (RING.south - RING.north);
  const blocked = (dist) => spans.some(([from, to]) => [0, loopM, -loopM].some((shift) =>
    dist + shift >= from && dist + shift <= to));
  const ramps = rampsFor(crossings);
  let stretch = [], shut = 0, runs = 0;
  const closeRun = () => {
    if (stretch.length < 3) { stretch = []; return; }
    runs++;
    if (!ramps.some((ramp) => stretch.some((dist) => Math.abs(((dist - ramp.dist) % loopM + loopM) % loopM) < 0.51
      || Math.abs(((ramp.dist - dist) % loopM + loopM) % loopM) < 0.51))) shut++;
    stretch = [];
  };
  let origin = 0;
  while (origin < loopM && !blocked(origin)) origin++;   // (start at a block: no stretch wraps)
  for (let step = 0; step < loopM; step++) {
    const dist = (origin + step) % loopM;
    if (blocked(dist)) closeRun(); else stretch.push(dist);
  }
  closeRun();
  report(shut === 0 && runs > 0, tag + 'no car can be stuck for good: every stretch of the ditch ('
    + runs + ') has a ramp (' + shut + ' without)');
  // the lane out: a service road from the lorry bay's east end through the road; its gate beyond
  const lane = (level.lanes || [])[0], bayEnd = 53 + 33 / 2;
  const crosses = lane && points.some((point) => Math.abs(point.y - lane.pts[0][1]) < lane.width / 2 && point.x > lane.pts[0][0]);
  report(!!lane && Math.abs(lane.pts[0][0] - bayEnd) < 0.01 && crosses, tag + 'the lane out leaves the lorry bay and crosses the road');
  const gates = (level.barriers || []).filter((barrier) => barrier.kind === 'fence');
  report(driven ? gates.length === 1 : gates.length === 0, tag + (driven ? 'the lane has its gate shut' : 'the lane is open (no gate)'));
  if (driven && gates.length && lane) {
    const gateX = gates[0].pts[0][0], roadEast = Math.max(...points.filter((point) => Math.abs(point.y - lane.pts[0][1]) < 3).map((point) => point.x));
    const roadGap = Math.min(...points.map((point) => Math.hypot(point.x - gateX, point.y - gates[0].pts[0][1])));
    report(gateX > roadEast + ROAD_HALF_M && roadGap > ROAD_HALF_M + 3, tag + 'the gate stands on the lane ' + (gateX - roadEast).toFixed(1) + ' m beyond the road, ' + roadGap.toFixed(1) + ' m off it');
  }
  // trees and the dressing stand off what they must (trees off the castle, moat, yard, bay, cage,
  // lake and the road; cones and boards off the road and its run-off)
  const rectGap = (rect, x, y) => Math.hypot(Math.max(Math.abs(x - rect.x) - rect.w / 2, 0), Math.max(Math.abs(y - rect.y) - rect.h / 2, 0));
  // (an outlined zone, a bend's gravel trap, by its outline: 0 inside)
  const outlineGap = (poly, x, y) => {
    let inside = false, least = Infinity;
    poly.forEach(([ax, ay], i) => {
      const [bx, by] = poly[(i + 1) % poly.length], dx = bx - ax, dy = by - ay;
      if ((ay > y) !== (by > y) && x < ax + dx * (y - ay) / dy) inside = !inside;
      const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      least = Math.min(least, Math.hypot(x - ax - along * dx, y - ay - along * dy));
    });
    return inside ? 0 : least;
  };
  const zoneGap = (zone, x, y) => (zone.poly ? outlineGap(zone.poly, x, y) : rectGap(zone, x, y));
  const structures = (level.solids || []).filter((solid) => solid.kind !== 'tree' && solid.kind !== 'gantry');
  const waters = [...(level.props || []).filter((prop) => prop.kind === 'water'),
    ...(level.covers || []).filter((cover) => cover.water && outline(cover.x, cover.y) > 6)];
  const hardZones = (level.zones || []).filter((zone) => ['gravel', 'concrete'].includes(zone.surface.id));
  const badTrees = [];
  for (const tree of (level.props || []).filter((prop) => prop.kind === 'tree')) {
    const onStructure = structures.some((solid) => boxGap(solid, tree.x, tree.y) < 3);
    const onWater = waters.some((water) => rectGap(water, tree.x, tree.y) < 3) || outline(tree.x, tree.y) < DITCH.lipM + 3;
    const onZone = hardZones.some((zone) => zoneGap(zone, tree.x, tree.y) < 3);
    // (a trunk 3 m off the road's edge and no crown over the tarmac)
    const onRoad = points.some((point) => Math.hypot(point.x - tree.x, point.y - tree.y)
      < ROAD_HALF_M + Math.max(3, (tree.s ?? 8) / 2));
    if (onStructure || onWater || onZone || onRoad) badTrees.push(Math.round(tree.x) + ',' + Math.round(tree.y));
  }
  report(badTrees.length === 0, tag + 'every tree stands 3 m off the castle, moat, lake, yard, bay, cage and 6.5 m off the road'
    + (badTrees.length ? ': ' + badTrees.slice(0, 8).join(' ') : ''));
  const stuff = [...(level.cones || []), ...(level.boards || [])];
  const badStuff = stuff.filter((item) => points.some((point) => Math.hypot(point.x - item.x, point.y - item.y) < ROAD_HALF_M + 3));
  report(!driven || (stuff.length > 0 && badStuff.length === 0), tag + stuff.length + ' cones and boards, none within 3 m of the road edge'
    + (badStuff.length ? ': ' + badStuff.length + ' too near' : ''));
  const gantry = (level.props || []).find((prop) => prop.kind === 'gantry');
  report(!!gantry && (level.subtrack.curvedKerbs || []).length > 0, tag + 'a start gantry and ' + (level.subtrack.curvedKerbs || []).length + ' kerbs');
  // the chequered line lies ACROSS the road, square to it (its rot is the road's heading, as the
  // Test Track's), and the FINISH board stands clear of the gantry's feet
  const chequered = (level.paint || []).find((mark) => mark.kind === 'chequered');
  const near = chequered && points.reduce((best, point) => (Math.hypot(point.x - chequered.x,
    point.y - chequered.y) < Math.hypot(best.x - chequered.x, best.y - chequered.y) ? point : best));
  const turnGap = chequered ? Math.abs(Math.sin(chequered.rot - near.heading)) : 1;
  report(!!chequered && turnGap < 0.1 && chequered.wid >= level.subtrack.width,
    tag + 'the chequered line lies across the full road width (its direction is the road\'s: '
    + (chequered ? turnGap.toFixed(3) : 'none') + ' off)');
  const post = (level.props || []).find((prop) => prop.kind === 'gantry');
  const finish = (level.boards || []).find((board) => board.label === 'FINISH');
  const feet = post ? [-1, 1].map((side) => [post.x + side * post.wid / 2 * Math.cos(post.rot),
    post.y + side * post.wid / 2 * Math.sin(post.rot)]) : [];
  report(!finish || feet.every(([fx, fy]) => Math.hypot(finish.x - fx, finish.y - fy) > 5),
    tag + 'the FINISH board stands 5 m clear of the gantry\'s feet');
  // the grid
  const spawn = level.spawn;
  const spawnGap = Math.min(...points.map((point) => Math.hypot(point.x - spawn.x, point.y - spawn.y)));
  report(driven ? spawnGap < 1 : true, tag + 'the car stands ' + spawnGap.toFixed(1) + ' m from the road line' + (driven ? ' (on the grid)' : ' (the home: at its stand)'));
  // a full 20-car grid (game/grid.ts: slot k is 7 m back along the road from the spawn, columns
  // 3.2 m either side in turn): every slot clear of the decks (6 m), the lane's crossing (10 m)
  // and the moat's bank (lip + 2 m); says how many slots are clear before the first that is not
  if (driven) {
    const here = points.reduce((best, point) => (Math.hypot(point.x - spawn.x, point.y - spawn.y)
      < Math.hypot(best.x - spawn.x, best.y - spawn.y) ? point : best), points[0]);
    const total = level.subtrack.totalDist, laneAt = (level.lanes || [])[0];
    const joins = points.filter((point) => laneAt && Math.abs(point.y - laneAt.pts[0][1]) < 1.5 && point.x > laneAt.pts[0][0] - 60);
    const slotPoint = (slot) => {
      const want = ((here.dist - slot * 7) % total + total) % total;
      const at = points.reduce((best, point) => (Math.abs(point.dist - want) < Math.abs(best.dist - want) ? point : best), points[0]);
      const side = (slot % 2 ? 1 : -1) * 3.2;
      return [at.x + at.nx * side, at.y + at.ny * side];
    };
    let clearSlots = 0;
    for (let slot = 0; slot < 20; slot++) {
      const [px, py] = slotPoint(slot);
      const bad = crossings.some((one) => Math.abs(px - one.x) < one.halfX + 6 && Math.abs(py - one.y) < one.halfY + 6)
        || joins.some((join) => Math.hypot(join.x - px, join.y - py) < 10)
        || outline(px, py) < DITCH.lipM + 2;
      if (bad) break;
      clearSlots++;
    }
    report(clearSlots === 20, tag + 'a 20-car grid is clear of the decks, the lane and the moat (' + clearSlots + ' slots clear)');
  }
}
// ?homegarage: THE FIELD CARS AGAINST EACH LAYOUT (the 250-car yard, many mixed fleets): none on the
// outside of a bend within 6 m of the road's edge (the car that runs wide ends up there), none on the
// straight run-off beyond a bend (45 m on, a car's width and a metre either side), none on the lane
// out, the lorry bay or the way your own car drives out; a straight may be near. The carstle has no
// pit lane or joker way: its only other ways are the lane out and the gate drive.
const BEND_RAD = 0.25, EDGE_ROOM_OUT_M = 6, RUNOFF_M = 45, RUNOFF_HALF_M = 3.5, DRAWS = 20;
const CAR_POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
for (const key of KEYS) {
  const scene = sceneOf('carstle-' + key), line = scene.road.pts(), half = scene.road.widthM / 2;
  const yard = scene.yard();
  if (!yard.overflow) {
    console.log('info field: no overflow yard (the switch is off): the field checks are skipped');
    break;
  }
  // (the bends: where the line turns more than BEND_RAD over 12 m either side, and which way is out)
  const bends = [];
  line.forEach(([x, y], i) => {
    const before = line[(i + line.length - 6) % line.length], after = line[(i + 6) % line.length];
    const headA = Math.atan2(y - before[1], x - before[0]), headB = Math.atan2(after[1] - y, after[0] - x);
    const turn = Math.atan2(Math.sin(headB - headA), Math.cos(headB - headA));
    if (Math.abs(turn) < BEND_RAD) return;
    const dx = Math.cos(headA), dy = Math.sin(headA), way = Math.sign(turn);
    bends.push({ x, y, dx, dy, outX: way * dy, outY: -way * dx });
  });
  const laneY = scene.exit.y, laneHalf = scene.exit.widthM / 2 + 1.5;
  const bay = { x0: LORRY_BAY.x - LORRY_BAY.w / 2 - 1.5, x1: LORRY_BAY.x + LORRY_BAY.w / 2 + 1.5,
    y0: LORRY_BAY.y - LORRY_BAY.h / 2 - 1.5, y1: LORRY_BAY.y + LORRY_BAY.h / 2 + 1.5 };
  const bad = { outside: new Set(), runoff: new Set(), ways: new Set() };
  for (let draw = 0; draw < DRAWS; draw++) {
    const fleet = Array.from({ length: 250 }, (unused, i) => {
      const row = CAR_POOL[(draw * 31 + i * 17) % CAR_POOL.length];
      return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw };
    });
    const gravel = parkInYard(fleet, { ...yard, overflow: undefined });
    parkInYard(fleet, yard).forEach((spot, i) => {
      if (!spot || gravel[i]) return;
      const cos = Math.cos(spot.heading), sin = Math.sin(spot.heading);
      const corners = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([along, across]) => [
        spot.x + (along * fleet[i].lengthM * cos - across * fleet[i].widthM * sin) / 2,
        spot.y + (along * fleet[i].lengthM * sin + across * fleet[i].widthM * cos) / 2]);
      const tag = spot.x.toFixed(0) + ',' + spot.y.toFixed(0);
      for (const [cx, cy] of corners) {
        for (const bend of bends) {
          const gapX = cx - bend.x, gapY = cy - bend.y, across = gapX * bend.outX + gapY * bend.outY;
          const along = gapX * bend.dx + gapY * bend.dy;
          if (across > half && across - half < EDGE_ROOM_OUT_M && Math.abs(along) < 12) bad.outside.add(tag);
          if (along > 0 && along < RUNOFF_M && across > half - 1 && Math.abs(across - gapX * 0 - 0) >= 0) {
            // (the straight on: its lateral gap from the bend's tangent line)
            const lateral = Math.abs(gapX * bend.dy - gapY * bend.dx);
            if (lateral < RUNOFF_HALF_M) bad.runoff.add(tag);
          }
        }
        if (cx > scene.exit.fromX - 30 && Math.abs(cy - laneY) < laneHalf) bad.ways.add(tag + ' lane');
        if (cx > bay.x0 && cx < bay.x1 && cy > bay.y0 && cy < bay.y1) bad.ways.add(tag + ' lorry bay');
        // (your own car's way out of its place: from the east end of the rows to the lane, 3.5 m wide)
        if (cx > 30 && cx < scene.exit.fromX + 30 && Math.abs(cy - (12 + (cx - 30) * 0.06)) < 1.75) bad.ways.add(tag + ' drive-out');
      }
    });
  }
  const listed = (set) => ' ' + [...set].slice(0, 6).join(' ');
  report(bad.outside.size === 0, 'field ' + key + ': no car within ' + EDGE_ROOM_OUT_M + ' m of the road\'s edge on the outside of a bend (' + bends.length + ' bend points)' + (bad.outside.size ? listed(bad.outside) : ''));
  report(bad.runoff.size === 0, 'field ' + key + ': none on the run-off straight on from a bend (' + RUNOFF_M + ' m, ' + RUNOFF_HALF_M + ' m a side)' + (bad.runoff.size ? listed(bad.runoff) : ''));
  report(bad.ways.size === 0, 'field ' + key + ': none on the lane out, the lorry bay or the drive-out' + (bad.ways.size ? listed(bad.ways) : ''));
}
console.log(failed ? 'carstlecheck: ' + failed + ' FAILED' : 'carstlecheck: all ok');
process.exit(failed ? 1 : 0);
