// dakarterrain.ts - THE DAKAR DESERT'S TERRAIN (owner 12-06 v2: "really mix it up, make
// sure it's unpredictable desert terrain: steeper hills, bigger pits, oases, hidden pits, ditches,
// strange terrain, steep drops in places"). All of it is the engine's own ground: Bump heights
// (world/terrain.ts: hump, dip, bowl, table - the same heights the physics drives on and the
// hill-shading draws), Level.patches (a spot of another ground look), Level.covers (water) and
// props - no second terrain system. Seeded: the stage's stream, so a stage is the same every time
// and the three differ. NOTHING IS INVISIBLE AND UNAVOIDABLE: every feature is off the route's
// line except the wadis (shallow and wide), the hidden pits are shallow hollows shown only by the
// hill-shading's darker far wall, the drops are marked by two boulders at their lip.
import { beside } from './dakarlib.ts';
import type { Build } from './dakarlib.ts';
import { SURFACES } from './world/surfaces.ts';
import type { Patch } from './world/types.ts';

// (the route's own line is kept clear of every feature but the wadis - the AI racers' line - by
// the theme's routeClearM)
// m of the start and finish the terrain keeps clear of; m either side of a gate it keeps clear of
const ENDS_CLEAR_M = 140, GATE_CLEAR_M = 34, GATE_EVERY_M = 400;
// how many tries a feature gets to find a free spot
const TRIES = 12;

/** A free spot for a feature: beside the route, off its line, off the camp and the gates. */
interface Place { x: number; y: number; dist: number; side: number; h: number }

/**
 * Whether a spot with a radius is clear of the route's line.
 * @param build the stage so far
 * @param x m
 * @param y m
 * @param radius m the feature reaches
 * @returns true when clear
 */
export function clearOfRoute(build: Build, x: number, y: number, radius: number): boolean {
  const limit = radius + build.theme.routeClearM;
  for (const point of build.route) {
    if (Math.abs(point.x - x) < limit && Math.abs(point.y - y) < limit
      && Math.hypot(point.x - x, point.y - y) < limit) return false;
  }
  return true;
}

/**
 * Finds a free spot for a feature.
 * @param build the stage so far
 * @param radius m the feature takes
 * @param offMin m least from the route's line
 * @param offMax m most from it
 * @param onRoute true: the route's line may run through it (the wadis)
 * @returns the spot, or null when none was free
 */
export function findSpot(build: Build, radius: number, offMin: number, offMax: number,
  onRoute = false): Place | null {
  const { rand, route, taken, lengthM } = build;
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const dist = ENDS_CLEAR_M + rand() * (lengthM - ENDS_CLEAR_M * 2);
    const gateGap = Math.abs(((dist + GATE_EVERY_M / 2) % GATE_EVERY_M) - GATE_EVERY_M / 2);
    const side = rand() < 0.5 ? -1 : 1, off = onRoute ? 0 : side * (offMin + rand() * (offMax
      - offMin));
    if (gateGap < GATE_CLEAR_M + radius * 0.5 && !onRoute) continue;
    const spot = beside(route, dist, off);
    if (!onRoute && !clearOfRoute(build, spot.x, spot.y, radius)) continue;
    if (!taken.put(spot.x, spot.y, radius)) continue;
    return { x: spot.x, y: spot.y, dist, side, h: spot.h };
  }
  return null;
}

/**
 * A patch of another ground look (the engine's own: Level.patches).
 * @param build the stage so far
 * @param spot its middle
 * @param size m across (x), and m across (y)
 * @param look the surface and its art
 * @param rot rad
 */
function patch(build: Build, spot: { x: number; y: number }, size: [number, number],
  look: { surface: Patch['surface']; art?: string }, rot = 0): void {
  build.patches.push({ x: spot.x, y: spot.y, w: size[0], h: size[1], surface: look.surface,
    art: look.art, rot });
}

/**
 * Steep hills and dune ridges: tall humps, some in a chain (a ridge with a steep face).
 * @param build the stage so far
 */
function layHills(build: Build): void {
  const { rand, bumps, landmarks } = build, counts = build.theme.terrain;
  for (let index = 0; index < counts.hills; index++) {
    const radius = 11 + rand() * 12, spot = findSpot(build, radius + 6, 16 + radius, 150);
    if (!spot) continue;
    const high = 1.5 + rand() * 1.3;
    bumps.push({ kind: 'hump', x: spot.x, y: spot.y, r: radius, h: high });
    build.anchors.push({ x: spot.x, y: spot.y, r: radius * 1.1 });
    landmarks.push({ kind: 'hills', x: spot.x, y: spot.y, size: radius * 2.6 });
  }
  for (let index = 0; index < counts.ridges; index++) {
    const spot = findSpot(build, 48, 60, 170);
    if (!spot) continue;
    const angle = rand() * Math.PI, step = 13;
    for (let link = -2; link <= 2; link++) {
      bumps.push({ kind: 'hump', x: spot.x + Math.cos(angle) * link * step,
        y: spot.y + Math.sin(angle) * link * step, r: 15, h: 1.9 + rand() * 0.6 });
    }
    for (let link = -2; link <= 2; link++) {
      build.anchors.push({ x: spot.x + Math.cos(angle) * link * step,
        y: spot.y + Math.sin(angle) * link * step, r: 17 });
    }
    landmarks.push({ kind: 'ridge', x: spot.x, y: spot.y, size: 80, rot: angle });
  }
  // LARGE dunes: far bigger than the humps above (owner 12-07), a long slope to climb and a face
  // to come down, off the route's line
  for (let index = 0; index < counts.largeDunes; index++) {
    const radius = 32 + rand() * 28, spot = findSpot(build, radius + 8, 22 + radius, 190);
    if (!spot) continue;
    bumps.push({ kind: 'hump', x: spot.x, y: spot.y, r: radius, h: 3 + rand() * 3.2 });
    build.anchors.push({ x: spot.x, y: spot.y, r: radius * 1.2 });
    landmarks.push({ kind: 'dunes', x: spot.x, y: spot.y, size: radius * 2.4 });
  }
  // random steep bits: short and sharp
  for (let index = 0; index < counts.steepBits; index++) {
    const radius = 5 + rand() * 4, spot = findSpot(build, radius + 3, 11 + radius, 120);
    if (spot) bumps.push({ kind: 'hump', x: spot.x, y: spot.y, r: radius, h: 0.9 + rand() * 0.8 });
  }
}

/**
 * Bowls: big round pits dug into the ground, a sandy floor, a wall rising all round.
 * @param build the stage so far
 */
function layBowls(build: Build): void {
  const { rand, bumps, landmarks } = build;
  for (let index = 0; index < build.theme.terrain.bowls; index++) {
    const floor = 6 + rand() * 7, rim = floor + 14 + rand() * 18;
    const spot = findSpot(build, rim + 4, 24 + rim, 150);
    if (!spot) continue;
    bumps.push({ kind: 'bowl', x: spot.x, y: spot.y, r0: floor, R: rim, h: 1.8 + rand() * 1.0 });
    build.anchors.push({ x: spot.x, y: spot.y, r: floor * 1.2 });
    landmarks.push({ kind: 'bowl', x: spot.x, y: spot.y, size: rim * 2 });
  }
}

/**
 * Hidden pits: small, shallow hollows beside the route. The hill-shading darkens one's far wall,
 * a patch of darker ground was tried and read as an obvious hole: subtle, never invisible.
 * @param build the stage so far
 */
function layPits(build: Build): void {
  const { rand, bumps } = build, counts = build.theme.terrain;
  for (let index = 0; index < counts.pits; index++) {
    const radius = 3.6 + rand() * 3, spot = findSpot(build, radius + 2, 10 + radius, 55);
    if (!spot) continue;
    bumps.push({ kind: 'dip', x: spot.x, y: spot.y, r: radius, d: 0.45 + rand() * 0.35 });
  }
  // little potholes: many, small, shallow, scattered either side of the corridor
  for (let index = 0; index < counts.potholes; index++) {
    const radius = 1.4 + rand() * 1.8, spot = findSpot(build, radius + 1, 7 + radius, 80);
    if (spot) bumps.push({ kind: 'dip', x: spot.x, y: spot.y, r: radius, d: 0.28 + rand() * 0.3 });
  }
}

/**
 * Wadis (dry riverbeds) across the route: a wide shallow trench with a pale sand floor; and
 * ditches off it: narrow and deep, running beside it.
 * @param build the stage so far
 */
function layWadis(build: Build): void {
  const { rand, bumps, landmarks, props } = build, counts = build.theme.terrain;
  for (let index = 0; index < counts.wadis; index++) {
    const spot = findSpot(build, 20, 0, 0, true);
    if (!spot) continue;
    const across = spot.h + Math.PI / 2 + (rand() - 0.5) * 0.7, half = 70;
    for (let along = -half; along <= half; along += 8) {
      bumps.push({ kind: 'dip', x: spot.x + Math.cos(across) * along, y: spot.y + Math.sin(across)
        * along, r: 9, d: 0.38 });
    }
    for (let along = -half; along <= half; along += 14) {
      build.anchors.push({ x: spot.x + Math.cos(across) * along,
        y: spot.y + Math.sin(across) * along, r: 11 });
    }
    landmarks.push({ kind: 'wadi', x: spot.x, y: spot.y, size: half * 2, rot: across });
    for (let stone = 0; stone < 6; stone++) {
      const along = (rand() - 0.5) * half * 1.6, drift = (rand() - 0.5) * 10;
      props.push({ kind: 'rock', x: spot.x + Math.cos(across) * along + Math.cos(spot.h) * drift,
        y: spot.y + Math.sin(across) * along + Math.sin(spot.h) * drift, s: 0.8 + rand() * 0.8,
        pal: 'red', seed: 300 + stone } as never);
    }
  }
  for (let index = 0; index < counts.ditches; index++) {
    const spot = findSpot(build, 45, 40, 130);
    if (!spot) continue;
    const angle = rand() * Math.PI;
    for (let along = -28; along <= 28; along += 4) {
      bumps.push({ kind: 'dip', x: spot.x + Math.cos(angle) * along,
        y: spot.y + Math.sin(angle) * along,
        r: 5, d: 0.5 });
    }
  }
}

/**
 * Steep drops: a raised table (flat top, steep edges all round - never a wall to hit from the low
 * side), two boulders at its end.
 * @param build the stage so far
 */
function layDrops(build: Build): void {
  const { rand, bumps, props, landmarks } = build;
  for (let index = 0; index < build.theme.terrain.drops; index++) {
    const spot = findSpot(build, 30, 34, 120);
    if (!spot) continue;
    const angle = rand() * Math.PI * 2, len = 44, wide = 24, high = 1 + rand() * 0.7;
    bumps.push({ kind: 'table', x: spot.x, y: spot.y, rot: angle, len, wid: wide, h: high });
    const lipX = spot.x + Math.cos(angle) * len / 2, lipY = spot.y + Math.sin(angle) * len / 2;
    for (const side of [-1, 1]) {
      props.push({ kind: 'rock', x: lipX - Math.sin(angle) * side * wide * 0.42,
        y: lipY + Math.cos(angle) * side * wide * 0.42, s: 1.3, pal: 'red',
        seed: 400 + index } as never);
    }
    landmarks.push({ kind: 'drop', x: spot.x, y: spot.y, size: 30, rot: angle });
  }
}

/**
 * Oases: a pool, greener ground round it, palms (trees) ringing it.
 * @param build the stage so far
 */
function layOases(build: Build): void {
  const { rand, covers, props, landmarks } = build;
  for (let index = 0; index < build.theme.terrain.oases; index++) {
    const spot = findSpot(build, 34, 50, 130);
    if (!spot) continue;
    const angle = rand() * 3;
    patch(build, spot, [58, 44], { surface: SURFACES.grass }, angle);
    covers.push({ x: spot.x, y: spot.y, w: 20, h: 13, cover: 'wet', water: true,
      shape: 'ellipse', rot: angle });
    for (let palm = 0; palm < 8; palm++) {
      const turn = (palm / 8) * Math.PI * 2 + rand() * 0.5, far = 19 + rand() * 7;
      props.push({ kind: 'tree', x: spot.x + Math.cos(turn) * far, y: spot.y + Math.sin(turn) * far
        * 0.8, s: 3.4 + rand() * 1.6, seed: 500 + palm + index * 10 } as never);
    }
    landmarks.push({ kind: 'oasis', x: spot.x, y: spot.y, size: 50 });
  }
}

/**
 * Lays all the desert's terrain.
 * @param build the stage so far
 */
export function layTerrain(build: Build): void {
  layHills(build);
  layBowls(build);
  layPits(build);
  layWadis(build);
  layDrops(build);
  layOases(build);
}
