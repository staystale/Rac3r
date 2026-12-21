// tools/thumbart/scenes7.mjs - the endless roads' ROAD-LAYOUT cards (a road in a scenery), one
// per picture, named 'hw-<scenery>-<road>' (menu/roadpick.ts showRoadList). 96 x 60 px, flat colour,
// no vehicles (owner 12-16). The single lane in Countryside came first (worker FK, 12-20); the other
// fourteen (owner 12-20: "do them all") are made the same way: the scenery's setting (the
// scenery cards' own backdrops), then the road, then the verge.
import {
  newPicture, skyBands, cloud, hill, roundTree, tufts, pine, rock, RIM,
} from './kit.mjs';
import { canyonBackdrop, stockholmBackdrop } from './scenes5.mjs';

const TARMAC = '#3b3e44', PAINT = '#e8e8e0', CENTRE = '#e8d890';
const HEDGE = { dark: '#3a6a30', lit: '#4f8a40', rim: RIM };

/**
 * The road's middle (px across) at a row: it winds left and right and settles into the distance.
 * @param row y px, from the horizon down
 * @param horizonY px
 * @returns x px
 */
const windAt = (row, horizonY) => {
  const reach = (row - horizonY) / (60 - horizonY);
  return 48 + (Math.sin(reach * 5.2 + 0.6) * 20 + 6) * (0.15 + reach * 0.85);
};

/**
 * One row of the winding road: tarmac with white edge lines and a dashed centre line.
 * @param pic the picture
 * @param row y px
 * @param horizonY px
 * @param rim the colour of the road's edge
 */
function roadRow(pic, row, horizonY, rim = '#6a6e60') {
  const reach = (row - horizonY) / (60 - horizonY);
  const mid = windAt(row, horizonY), half = 1.5 + reach * 11;
  const left = Math.round(mid - half), wide = Math.round(half * 2);
  pic.rect(left - 1, row, wide + 2, 1, rim);
  pic.rect(left, row, wide, 1, TARMAC);
  pic.rect(left + 1, row, 1, 1, PAINT);
  pic.rect(left + wide - 2, row, 1, 1, PAINT);
  if (Math.floor((row - horizonY) / (2 + reach * 3)) % 2 === 0) {
    pic.rect(Math.round(mid), row, 1, 1, CENTRE);
  }
}

/**
 * A run of hedge (or wall) along both verges, following the road, with gaps (a field gate).
 * @param pic the picture
 * @param horizonY px
 * @param edgeAt x px of the verge's line at a row, on a side (-1 left, 1 right)
 * @param look dark, lit and rim colours
 * @param gapsOf the [from, to] rows left open, on a side
 */
function vergeRun(pic, horizonY, edgeAt, look, gapsOf) {
  for (const side of [-1, 1]) {
    const gaps = gapsOf(side);
    for (let row = horizonY + 3; row < 60; row += 1) {
      if (gaps.some(([from, to]) => row >= from && row < to)) continue;
      const reach = (row - horizonY) / (60 - horizonY);
      const edge = edgeAt(row, side);
      const wide = Math.max(1, Math.round(1 + reach * 5));
      const left = Math.round(side < 0 ? edge - wide : edge);
      pic.rect(left, row, wide, 1, row % 4 === 0 ? look.lit : look.dark);
      pic.set(side < 0 ? left - 1 : left + wide, row, look.rim);
    }
  }
}

/**
 * Hedge runs along both verges of the winding road, with a gap where a field gate would be.
 * @param pic the picture
 * @param horizonY px
 */
function hedgerows(pic, horizonY) {
  vergeRun(pic, horizonY, (row, side) => windAt(row, horizonY)
    + side * (3.5 + ((row - horizonY) / (60 - horizonY)) * 12), HEDGE,
  (side) => (side < 0 ? [[40, 44]] : [[34, 37], [49, 52]]));
}

/**
 * A bend sign: a post and a small board with a chevron, on the outside of a bend.
 * @param pic the picture
 * @param x px
 * @param foot y px
 */
function chevronSign(pic, x, foot) {
  pic.rect(x, foot - 3, 1, 3, '#7a7a74');
  pic.outlined((layer) => layer.rect(x - 2, foot - 8, 5, 5, '#f2c818'), RIM);
  pic.set(x - 1, foot - 7, RIM);
  pic.set(x, foot - 6, RIM);
  pic.set(x - 1, foot - 5, RIM);
}

/**
 * Countryside's setting, no road: sky, clouds, hills and striped fields, the horizon at row 28.
 * @param pic the picture
 */
function countrysideBackdrop(pic) {
  skyBands(pic, ['#6ab0e4', '#8ccaee', '#bcdff2'], [9, 18, 27]);
  cloud(pic, 8, 6, 18);
  cloud(pic, 66, 12, 14);
  hill(pic, [[0, 29], [26, 25], [58, 28], [96, 24]], '#5a8a48', '#78a860', 60);
  pic.rect(0, 28, 96, 32, '#6a9a4c');
  for (let y = 30, wide = 2; y < 60; y += wide + 3, wide += 1) pic.rect(0, y, 96, wide, '#7aaa58');
}

/**
 * Countryside, SINGLE LANE: a narrow two-way road winding down through hedged fields.
 * @returns the picture
 */
function drawCountrysideSingleLane() {
  const pic = newPicture();
  const horizonY = 28;
  countrysideBackdrop(pic);
  for (let row = horizonY; row < 60; row++) roadRow(pic, row, horizonY);
  hedgerows(pic, horizonY);
  const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
  roundTree(pic, 8, 48, 6, oak);
  roundTree(pic, 88, 40, 5, oak);
  roundTree(pic, 70, 33, 3, oak);
  roundTree(pic, 20, 34, 3, oak);
  chevronSign(pic, 64, 51);
  tufts(pic, [[24, 56], [78, 57]], '#3a6a30');
  return pic;
}

// the four straight roads (menu/roadpick.ts HW_ROADS; highway/presets.ts): lanes each way, the
// road's half width at the bottom edge, the central reservation and its half width there
const ROADS = {
  motorway: { lanes: 3, half: 34, median: 'jersey', medianHalf: 2 },
  interstate: { lanes: 4, half: 56, median: 'open', medianHalf: 5 },
  dual: { lanes: 2, half: 22, median: 'armco', medianHalf: 2 },
  walled: { lanes: 3, half: 34, median: 'jersey', medianHalf: 2, walls: true },
};
const BARRIER = '#9a9a94', ARMCO = '#c4c8cc', POST = '#5a5e66', CONCRETE = '#b4b4ac';
const SCENERY = {
  countryside: { horizonY: 28, open: '#6a9a4c', rim: '#6a6e60' },
  canyon: { horizonY: 27, open: '#d8b06a', rim: '#f4f0e0' },
  stockholm: { horizonY: 32, open: '#7a8a76', rim: '#6a6e60' },
};

/**
 * One row of a straight road in perspective: the edge lines, the lane lines and the central
 * reservation (a Jersey barrier, an open strip, or Armco with its posts).
 * @param pic the picture
 * @param row y px
 * @param horizonY px
 * @param road the road (ROADS)
 * @param look the scenery (SCENERY)
 */
function straightRow(pic, row, horizonY, road, look) {
  const reach = (row - horizonY) / (60 - horizonY), mid = 48;
  const half = 1 + (road.half - 1) * reach, inner = Math.max(0.5, road.medianHalf * reach);
  const left = Math.round(mid - half), wide = Math.round(half * 2);
  pic.rect(left - 1, row, wide + 2, 1, look.rim);
  pic.rect(left, row, wide, 1, TARMAC);
  pic.set(left + 1, row, PAINT);
  pic.set(left + wide - 2, row, PAINT);
  const strip = Math.max(1, Math.round(inner * 2));
  const colour = road.median === 'open' ? look.open : road.median === 'armco'
    ? (row % 3 === 0 ? POST : ARMCO) : BARRIER;
  pic.rect(Math.round(mid - strip / 2), row, strip, 1, colour);
  if (Math.floor((row - horizonY) / (2 + reach * 3)) % 2 !== 0) return;
  for (const side of [-1, 1]) {
    for (let lane = 1; lane < road.lanes; lane++) {
      const edge = mid + side * inner, far = mid + side * half;
      pic.set(Math.round(edge + (far - edge) * lane / road.lanes), row, PAINT);
    }
  }
}

/**
 * A tall concrete wall each side of the road, close to the carriageway: a wedge running from the
 * vanishing point out past the picture's edge, with a lit top.
 * @param pic the picture
 * @param horizonY px
 * @param road the road (ROADS)
 */
function concreteWalls(pic, horizonY, road) {
  const height = 15;
  for (const side of [-1, 1]) {
    const near = 48 + side * road.half, edgeX = side < 0 ? 0 : 96;
    const topAt = (x) => horizonY + (60 - height - horizonY) * Math.abs(x - 48) / road.half;
    pic.poly([[48 + side, horizonY], [edgeX, topAt(edgeX)], [edgeX, 60], [near, 60]], CONCRETE);
    for (let x = side < 0 ? 0 : 49; x < (side < 0 ? 48 : 96); x++) {
      pic.set(x, Math.round(topAt(x)), '#e4e4dc');
      pic.set(x, Math.round(topAt(x)) - 1, RIM);
    }
    // panel joints
    for (let step = 1; step < 6; step++) {
      const x = 48 + side * road.half * (1 - Math.pow(0.62, step)) * 1;
      const ground = horizonY + (60 - horizonY) * Math.abs(x - 48) / road.half;
      if (ground <= 60) pic.rect(Math.round(x), Math.round(topAt(x)), 1,
        Math.round(ground - topAt(x)), '#8a8a84');
    }
  }
}

/**
 * The scenery's roadside on a straight road: hedged fields and round trees, red rock, or noise
 * walls hugging the road and dark pines.
 * @param pic the picture
 * @param scenery the scenery
 * @param road the road (ROADS)
 * @param horizonY px
 */
function straightVerge(pic, scenery, road, horizonY) {
  const reachAt = (row) => (row - horizonY) / (60 - horizonY);
  if (scenery === 'countryside') {
    if (!road.walls) {
      vergeRun(pic, horizonY, (row, side) => 48 + side * (1 + (road.half - 1) * reachAt(row)
        + 3 + reachAt(row) * 12), HEDGE, (side) => (side < 0 ? [[40, 44]] : [[34, 37], [49, 52]]));
    }
    const oak = { crown: '#3f7a3a', lit: '#5c9a4c', shade: '#2c5a2a', trunk: '#4a3626' };
    roundTree(pic, 8, 48, 6, oak);
    roundTree(pic, 88, 44, 5, oak);
    roundTree(pic, 70, 33, 3, oak);
    roundTree(pic, 22, 34, 3, oak);
  } else if (scenery === 'canyon') {
    pic.poly([[18, 60], [34, 54], [46, 60]], '#e8c27c');
    pic.poly([[70, 58], [80, 54], [92, 60]], '#e8c27c');
    const red = { mid: '#a8502c', lit: '#cc7040', shade: '#7a3820' };
    rock(pic, 8, 49, 9, red);
    rock(pic, 90, 47, 8, red);
    rock(pic, 78, 38, 5, red);
    tufts(pic, [[22, 50], [74, 52]], '#6a8a3a');
  } else {
    const fir = { body: '#16382c', dark: '#0f2a22', lit: '#2c6450', tip: null };
    for (const [x, y, size] of [[4, 34, 1], [90, 34, 1], [16, 34, 1]]) pine(pic, x, y, size, fir);
  }
}

/**
 * A straight road card: the scenery's setting, then the road running to the horizon, then the
 * roadside.
 * @param scenery countryside, canyon or stockholm
 * @param roadKey motorway, interstate, dual or walled
 * @returns the picture
 */
function straightCard(scenery, roadKey) {
  const pic = newPicture(), look = SCENERY[scenery], road = ROADS[roadKey];
  if (scenery === 'canyon') canyonBackdrop(pic);
  else if (scenery === 'stockholm') stockholmBackdrop(pic);
  else countrysideBackdrop(pic);
  for (let row = look.horizonY; row < 60; row++) straightRow(pic, row, look.horizonY, road, look);
  if (road.walls) concreteWalls(pic, look.horizonY, road);
  straightVerge(pic, scenery, road, look.horizonY);
  return pic;
}

/**
 * Deaf Valley or Getaway Stockholm, SINGLE LANE: the same winding two-way road as in
 * Countryside, through the canyon floor (boulders) or between noise walls (pines).
 * @param scenery canyon or stockholm
 * @returns the picture
 */
function windingCard(scenery) {
  const pic = newPicture(), look = SCENERY[scenery], horizonY = look.horizonY;
  if (scenery === 'canyon') canyonBackdrop(pic);
  else {
    stockholmBackdrop(pic);
    // (the winding road has no long noise wall beside it: plain city ground, short walls later)
    pic.rect(0, horizonY, 96, 28, '#8d9196');
  }
  for (let row = horizonY; row < 60; row++) roadRow(pic, row, horizonY, look.rim);
  const reachAt = (row) => (row - horizonY) / (60 - horizonY);
  if (scenery === 'canyon') {
    const red = { mid: '#a8502c', lit: '#cc7040', shade: '#7a3820' };
    rock(pic, 10, 54, 9, red);
    rock(pic, 88, 44, 7, red);
    rock(pic, 72, 36, 4, red);
    rock(pic, 24, 38, 4, red);
    tufts(pic, [[20, 57], [80, 57]], '#6a8a3a');
  } else {
    const wall = { dark: '#6a7a8a', lit: '#8a9aaa', rim: RIM };
    vergeRun(pic, horizonY, (row, side) => windAt(row, horizonY)
      + side * (3.5 + reachAt(row) * 12), wall, (side) => (side < 0 ? [[44, 48]] : [[40, 43]]));
    const fir = { body: '#16382c', dark: '#0f2a22', lit: '#2c6450', tip: null };
    for (const [x, y, size] of [[5, 40, 1], [90, 40, 1], [10, 60, 2], [86, 60, 2]]) {
      pine(pic, x, y, size, fir);
    }
  }
  return pic;
}

const straight = (scenery, road) => () => straightCard(scenery, road);
export const ROAD_CARDS = {
  'hw-countryside-motorway': straight('countryside', 'motorway'),
  'hw-countryside-interstate': straight('countryside', 'interstate'),
  'hw-countryside-dual': straight('countryside', 'dual'),
  'hw-countryside-walled': straight('countryside', 'walled'),
  'hw-countryside-twisty': drawCountrysideSingleLane,
  'hw-canyon-motorway': straight('canyon', 'motorway'),
  'hw-canyon-interstate': straight('canyon', 'interstate'),
  'hw-canyon-dual': straight('canyon', 'dual'),
  'hw-canyon-walled': straight('canyon', 'walled'),
  'hw-canyon-twisty': () => windingCard('canyon'),
  'hw-stockholm-motorway': straight('stockholm', 'motorway'),
  'hw-stockholm-interstate': straight('stockholm', 'interstate'),
  'hw-stockholm-dual': straight('stockholm', 'dual'),
  'hw-stockholm-walled': straight('stockholm', 'walled'),
  'hw-stockholm-twisty': () => windingCard('stockholm'),
};
