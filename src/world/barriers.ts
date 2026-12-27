// barriers.ts - the BARRIERS section (barriers, solid props, clamps). Moved verbatim out of
// lab.ts.
import { rideUp } from "./jersey.ts";
import { hoodooSpires, archShape } from './formations.ts';
import { WRECK_M, SHACK_M, GAS_SHOP, GAS_PUMPS, GAS_POSTS } from './desertjunk.ts';
import { SERVICES_HALL } from './stationbrands.ts';
import { LEVEL } from "./state.ts";
import { isOldBanner } from "../sponsorboards.ts";
import { LAB_START } from "./labstart.ts";
import {
  GRID_REACH_M, barrierCellOf, barriersNear, noteBarrierBuilt, refileBarrier, segsNear,
} from "./barriergrid.ts";
import { activeLamps, resetLamps, type Lamp } from "./lamps.ts";
import { driveOverPost, hitLamp } from "./lampdamage.ts";
import { solidsNear } from "./solidgrid.ts";
import { isSolidWrecked, noteMarshalSolid, smashHut } from "./marshalbox.ts";
import { solidBox } from "./treetrunks.ts";
import { noteHit } from "../physics/punctures.ts";
import { tumblesOverBarrier } from "../physics/tumble.ts";
import { isNarrow, notePost } from "../physics/posthit.ts";
import {
  edgeCorner, hasOpenWheels, noteWheelBump, wheelBox, wheelEdge, wheelReach,
} from "../physics/openwheel.ts";
import { CORNER_OF_WHEEL } from "./wheels.ts";
import {
  DECK_ROAD_HI, DECK_ROAD_LO, PORTAL_LINTEL_M, PORTAL_WALL_M, VENUE_DECK, rampsOf,
} from "./crossinggeo.ts";
import {
  applyRailHit, dents, isTornAfter, railBounce, railContact, railScrape, straightenRails,
} from "./armcodent.ts";
import type {
  Barrier, BarrierKind, BarrierSeg, CarBody, Prop, Solid,
} from "./types.ts";

// =============================================================================================
// BARRIERS (requirement: use aerial photos of tracks on race days for pit layouts and perimeter
// decorations — if you need to make things like ARMCO or FENCES, do). LEVEL.barriers: [{ kind, pts:
// [[x, y],...] }], polylines in metres.
//   armco    steel double rail on posts — solid
// wall concrete — solid pitwall concrete, red / white / blue painted (Thruxton photos) — solid
// fence catch fence, posts + mesh — solid building an invisible solid outline (props draw the
// building)
//   line     painted line (pit lane edge) — NOT solid
//   rock     a canyon's rock wall (highway/canyon.ts) — solid, as a wall
// Solid ones collide with the car's four corners (push out, bounce, scrape) on the same step as
// obstacleClamp; what is drawn is exactly what you hit (user rule: visuals accurate to their
// effects).
export const BARRIER_HALF: Record<BarrierKind, number> = { armco: 0.3, wall: 0.45, pitwall: 0.5,
    fence: 0.15, building: 0.1, line: 0, catchfence: 0.12, rock: 0.5, jersey: 0.4,
    woodfence: 0.12 };
const BARRIER_E = 0.3;           // restitution off a barrier (obstacles use 0.35)
// share of the along-the-wall speed kept per contact step... (scrape)
const BARRIER_SCRAPE = 0.85;
// (the paths offset from the track: world/trackalong.ts)
export { alongTrack, smoothOnTrack } from "./trackalong.ts";
/**
 * Builds a barrier's segments again after its points changed (an armco dent or tear).
 * @param barrier the barrier
 */
function rebuildSegs(barrier: Barrier): void {
  barrier._segs = undefined;
  barrier._rbb = undefined;
  buildSegs(barrier);
  refileBarrier(barrier);
}
/**
 * The barrier as an armco rail that dents (world/armcodent.ts), or null.
 * @param barrier the barrier
 * @returns the rail or null
 */
const railOf = (barrier: Barrier): Barrier | null => (dents(barrier) ? barrier : null);
/**
 * Dents a rail with this step's hit, if any, and builds its segments again when it changed.
 * @param rail the rail, or null
 */
function settleRail(rail: Barrier | null): void {
  if (rail && applyRailHit(rail)) rebuildSegs(rail);
}
/**
 * RESTART (game/session.ts doRestart): every lamp stands again, lit, every wooden hut with them
 * (world/lamps.ts), and every dented or torn armco rail is straight again.
 */
export function resetTrackside(): void {
  resetLamps();
  for (const barrier of straightenRails()) rebuildSegs(barrier);
}
export function prepBarriersOf(level: { barriers?: Barrier[] }): void {
  prepBarriers(level);
}
// m: a segment's box (minX ... maxY) reaches this far past its ends
export const SEG_BOX_PAD = 4;
// m: the sculpture prop's crown across as drawn, and its legs' solid box (a prop's size scales
// both: a venue's sculpture at its scale)
export const SCULPTURE_M = 2.7, SCULPTURE_LEGS_M = 2.2;
// m: the plane prop's wingspan as drawn (a prop's size scales it and its boxes: a venue's, at its
// scale)
export const PLANE_SPAN_M = 9;

export function prepBarriers(level: { barriers?: Barrier[] }): void {
  for (const barrier of level.barriers || []) {
    if (barrier._segs) continue;
    buildSegs(barrier);
    noteBarrierBuilt();
  }
}
/**
 * Builds a barrier's segments from its points (each boxed SEG_BOX_PAD past its ends).
 * @param barrier the barrier
 */
function buildSegs(barrier: Barrier): void {
  barrier._segs = [];
  delete barrier._cbb;
  delete barrier._runs;
  for (let i = 0; i < barrier.pts.length - 1; i++) {
    const [startX, startY] = barrier.pts[i], [endX, endY] = barrier.pts[i + 1];
    const dx = endX - startX, dy = endY - startY, lenSq = dx * dx + dy * dy;
    // a stretch an armco rail is torn open on is not there (world/armcodent.ts)
    if (lenSq < 1e-6 || isTornAfter(barrier.pts[i])) continue;
    barrier._segs.push({ ax: startX, ay: startY, dx, dy, l2: lenSq,
        minX: Math.min(startX, endX) - SEG_BOX_PAD, maxX: Math.max(startX, endX) + SEG_BOX_PAD,
        minY: Math.min(startY, endY) - SEG_BOX_PAD, maxY: Math.max(startY, endY) + SEG_BOX_PAD,
        i0: i });
  }
}
// SOLID PROPS (requirement: make sure trees, planes etc are collidable objects).
// LEVEL.solids [{ x, y, w, h, rot }] — rotated boxes, tested against the car's box with the
// separating-axis test. barrierClamp only checks the car's 4 CORNERS against segments, so a tree
// trunk or a wing tip narrower than the car could slip between two corners; SAT cannot miss it.
// Response = the barrier rules (restitution BARRIER_E, scrape BARRIER_SCRAPE, yaw x0.6, shake).
// solidsFromProps builds the boxes from what is drawn, so "move that tree" moves its collision too.
/**
 * Push one rotated solid box (a part of a prop) onto the solids list.
 * @param out the solids list being built
 * @param prop the prop the box belongs to (position, rotation, kind)
 * @param offX box centre offset along the prop's x axis (metres)
 * @param offY box centre offset along the prop's y axis (metres)
 * @param width box width (metres)
 * @param height box height (metres)
 */
function pushPropBox(
  out: Solid[], prop: Prop, offX: number, offY: number, width: number, height: number,
): void {
  const cosRot = Math.cos(prop.rot || 0), sinRot = Math.sin(prop.rot || 0);
  out.push({ x: prop.x + cosRot * offX - sinRot * offY, y: prop.y + sinRot * offX
      + cosRot * offY, w: width, h: height, rot: prop.rot || 0, kind: prop.kind });
}
/**
 * Solid boxes of the big structure props (hangar, grandstand, tower, truck, plane, marshal,
 * board, windsock).
 * @param out the solids list being built
 * @param prop the prop
 * @returns true when the prop kind was handled here
 */
function addStructureSolids(out: Solid[], prop: Prop): boolean {
  const box = (offX: number, offY: number, width: number, height: number): void =>
    pushPropBox(out, prop, offX, offY, width, height);
  switch (prop.kind) {
    // always have w and h
    case 'hangar': case 'grandstand': box(0, 0, prop.w!, prop.h!); return true;
    // a square of size m, or a venue's mapped control tower (w x h)
    case 'tower': box(0, 0, prop.w || prop.size || 9, prop.h || prop.size || 9); return true;
    case 'truck': box(0, 0, 14, 2.5); return true;
    // fuselage, wing, tailplane
    case 'plane': {
      const scale = prop.size ? prop.size / PLANE_SPAN_M : 1;
      box(0.3 * scale, 0, 7 * scale, 1 * scale); box(1.0 * scale, 0, 1.4 * scale, 9 * scale);
      box(-2.8 * scale, 0, 0.8 * scale, 3.2 * scale);
      return true;
    }
    case 'marshal':
      box(0, 0, 2.4, 2);
      // the hut's box knows its hut (world/marshalbox.ts: smashed, it stops being solid)
      noteMarshalSolid(out[out.length - 1], prop);
      return true;
    case 'board': box(0, 0, prop.signW ?? 18, 1.2); return true;
    case 'windsock': box(0, 0, 0.5, 0.5); return true;
    default: return false;
  }
}
/**
 * Solid boxes of the trackside furniture props (tree, gantry, footbridge, bridge).
 * @param out the solids list being built
 * @param prop the prop
 * @returns true when the prop kind was handled here
 */
function addFurnitureSolids(out: Solid[], prop: Prop): boolean {
  const box = (offX: number, offY: number, width: number, height: number): void =>
    pushPropBox(out, prop, offX, offY, width, height);
  switch (prop.kind) {
    // a TREE stops you at its trunk + lower branches (half the canopy); you can clip the outer
    // leaves
    case 'tree': box(0, 0, (prop.s || 4) * 0.5, (prop.s || 4) * 0.5); return true;
    // the two legs
    case 'gantry': box(-(prop.wid || 26) / 2, 0, 1.2, 1.8); box((prop.wid || 26)
        / 2, 0, 1.2, 1.8); return true;
    // stair towers
    case 'footbridge': box(-(prop.wid || 27) / 2, 0, 1.6, 3.0); box((prop.wid || 27)
        / 2, 0, 1.6, 3.0); return true;
    // highway BRIDGES (highway.ts extras): the two ABUTMENTS (4 m blocks) at the ends of the
    // span, out on the grass; the deck is overhead
    case 'bridge': addBridgeSolids(box, prop); return true;
    default: return false;
  }
}
/**
 * A bridge's ends: a highway bridge's two abutments (4 m blocks out on the grass), a drivable
 * venue bridge's ramps and abutments.
 * @param box adds one box in the prop's frame (centre x, y, length, width)
 * @param prop the bridge (wid its span)
 */
function addBridgeSolids(box: (offX: number, offY: number, width: number, height: number) => void,
  prop: Prop): void {
  if (prop.look === 'venue') {
    addRampSolids(box, prop);
    return;
  }
  const across = prop.carries === 'foot' ? 3.8 : 8;
  box(-(prop.wid || 30) / 2 - 2, 0, 4, across);
  box((prop.wid || 30) / 2 + 2, 0, 4, across);
}
/**
 * A venue road bridge's ends solid to a car on the ground (world/crossings.ts: one on the bridge
 * meets its walls instead): each abutment with its wing walls across the deck's end (from below
 * the deck), and its ramp's two retaining walls as far as the ramp's foot (from beside it). The
 * measures are the drawing's (render/props/venueprops.ts, world/crossinggeo.ts VENUE_DECK).
 * @param box adds one box in the prop's frame (centre x, y, length, width)
 * @param prop the bridge (wid its span, appL its ramps' lengths)
 */
function addRampSolids(box: (offX: number, offY: number, width: number, height: number) => void,
  prop: Prop): void {
  const half = (prop.wid || 30) / 2, { abutment, wing, road, rampWall } = VENUE_DECK;
  const deck = road + 2 * VENUE_DECK.beam + VENUE_DECK.footway;
  const [rampNeg, rampPos] = rampsOf(prop);
  for (const [end, ramp] of [[-1, rampNeg], [1, rampPos]]) {
    box(end * (half + abutment / 2), 0, abutment, deck + wing);
    const rampMid = end * (half + abutment + ramp / 2);
    box(rampMid, DECK_ROAD_LO - rampWall / 2, ramp, rampWall);
    box(rampMid, DECK_ROAD_HI + rampWall / 2, ramp, rampWall);
  }
}
/**
 * Solid boxes of the small props (gate, block, sculpture, bale, rock).
 * @param out the solids list being built
 * @param prop the prop
 * @returns true when the prop kind was handled here
 */
function addSmallSolids(out: Solid[], prop: Prop): boolean {
  const box = (offX: number, offY: number, width: number, height: number): void =>
    pushPropBox(out, prop, offX, offY, width, height);
  switch (prop.kind) {
    case 'gate': box(0, 0, 6.8, 0.6); return true;
    case 'block': box(0, 0, prop.w!, prop.h!); return true;   // always have w and h
    // a tunnel cover's slat (world/venuecross.ts; over the endless road: none), a moored yacht
    case 'slat': case 'yacht':
      if (prop.kind === 'slat' ? !prop.overRoad : !!prop.moored) box(0, 0, prop.w!, prop.h!);
      return true;
    // a parked car (a venue's car park)
    case 'parkedcar': box(0, 0, 4.2, 1.8); return true;
    // a tunnel portal: its two side walls
    case 'tunnel':
      box(0, -prop.h! / 2 - 0.3, prop.w!, 0.6);
      box(0, prop.h! / 2 + 0.3, prop.w!, 0.6);
      // the lintel's face over the mouth (a car on the ground drives into the cut only from its
      // open end; one in the tunnel passes under it - world/crossings.ts)
      box(prop.w! / 2 - PORTAL_LINTEL_M / 2, 0, PORTAL_LINTEL_M, prop.h! + 2 * PORTAL_WALL_M);
      return true;
    // its legs' box, scaled with its crown (size m across, a venue's at its scale)
    case 'sculpture': {
      const side = prop.size ? SCULPTURE_LEGS_M * prop.size / SCULPTURE_M : SCULPTURE_LEGS_M;
      box(0, 0, side, side);
      return true;
    }
    case 'bale': box(0, 0, 1.6, 1.6); return true;
    // a paddock's gazebo, grader and cabin (render/props/pitbits.ts)
    case 'gazebo': box(0, 0, prop.size || 3, prop.size || 3); return true;
    case 'grader': box(0, 0, 8.4, 2); return true;
    case 'cabin': box(0, 0, prop.w || 4.5, prop.h || 2); return true;
    case 'rock': box(0, 0, (prop.s || 3) * 0.7, (prop.s || 3) * 0.7); return true;
    // (field sheep / cows are LOOSE OBJECTS since S-C, - cones.ts: pushable, a sheep
    // pops into fluff, a cow tips; not solid props)
    // (chevron boards and flag poles are NOT solid since: flimsy signs on stakes that
    // a car flattens — as solid walls they
    // tore a rally car's front wheels off and rolled it at a Killder corner exit, photographed)
    default: return false;
  }
}
/**
 * Solid boxes of Deaf Valley's rock formations (world/formations.ts): a butte's core, each
 * hoodoo spire, an arch's two legs (you drive under its span); its junk (world/desertjunk.ts): a
 * wreck, the gas station's shop and pumps, its canopy's posts.
 * @param out the solids list being built
 * @param prop the prop
 * @returns true when the prop kind was handled here
 */
function addFormationSolids(out: Solid[], prop: Prop): boolean {
  const size = prop.s || 0;
  if (prop.kind === 'butte') pushPropBox(out, prop, 0, 0, size * 0.8, size * 0.5);
  else if (prop.kind === 'hoodoo')
    for (const spire of hoodooSpires(prop)) pushPropBox(out, prop, spire.x, spire.y, spire.d,
      spire.d);
  else if (prop.kind === 'arch')
    for (const [x, y, wid, len] of archShape(prop).legs) pushPropBox(out, prop, x, y, wid, len);
  else if (prop.kind === 'wreck') pushPropBox(out, prop, 0, 0, WRECK_M[0], WRECK_M[1]);
  else if (prop.kind === 'shack') pushPropBox(out, prop, 0, 0, SHACK_M[0], SHACK_M[1]);
  else if (prop.kind === 'gasstation')
    for (const [x, y, wid, len] of [GAS_SHOP, ...GAS_PUMPS]) pushPropBox(out, prop, x, y, wid, len);
  else if (prop.kind === 'canopy')
    for (const [x, y] of GAS_POSTS) pushPropBox(out, prop, x, y, 0.4, 0.4);
  // (a motorway services hall - highway/stations.ts)
  else if (prop.kind === 'services') pushPropBox(out, prop, ...SERVICES_HALL);
  else return false;
  return true;
}
export function solidsFromProps(props: Prop[]): Solid[] {
  const out: Solid[] = [];
  for (const prop of props) {
    if (isOldBanner(prop) || addStructureSolids(out, prop)) continue;
    if (addFurnitureSolids(out, prop)) continue;
    if (addFormationSolids(out, prop)) continue;
    addSmallSolids(out, prop);
  }
  for (const solid of out) solid.r = Math.hypot(solid.w, solid.h) / 2;
  return out;
}
// the idx-th of four numbers (no array per call)
function pickAxis(
  idx: number, first: number, second: number, third: number, fourth: number,
): number {
  return idx === 0 ? first : idx === 1 ? second : idx === 2 ? third : fourth;
}
/**
 * Bounce the car off a surface: restitution BARRIER_E along the normal, BARRIER_SCRAPE along the
 * wall, yaw damping and shake. Only acts when the car moves into the surface.
 * @param car the car body (velocity, yawRate, shake are changed)
 * @param nx surface normal x (unit, pointing at the car)
 * @param ny surface normal y
 * @param elastic the bounce (an armco rail's is softer: world/armcodent.ts)
 */
function bounceOffNormal(car: CarBody, nx: number, ny: number, elastic = BARRIER_E,
  scrape = BARRIER_SCRAPE): void {
  const normalSpeed = car.vx * nx + car.vy * ny;
  if (normalSpeed < 0) {
    const tangX = -ny, tangY = nx, tangSpeed = car.vx * tangX + car.vy * tangY;
    const vn2 = -normalSpeed * elastic, vt2 = tangSpeed * scrape;
    car.vx = nx * vn2 + tangX * vt2;
    car.vy = ny * vn2 + tangY * vt2;
    car.yawRate *= 0.6;
    car.shake = Math.min(1.0, (car.shake || 0) + Math.abs(normalSpeed) * 0.12);
  }
}
/** Result of the separating-axis test between the car and a solid box. */
interface SatResult {
  best: number;      // smallest overlap; <= 0 when the boxes do not touch
  pushX: number;     // unit push direction x
  pushY: number;     // unit push direction y
}
/**
 * Separating-axis test of the car box against one solid box on the 4 axes.
 * @param car the car body
 * @param solid the solid box
 * @param halfLen car half length
 * @param halfWid car half width
 * @param cosHead cos of the car heading
 * @param sinHead sin of the car heading
 * @param centre the box's centre when it is not the car's (an open wheel: physics/openwheel.ts)
 * @returns the smallest overlap and the push direction (best = -1 when separated)
 */
function satAgainstSolid(
  car: CarBody, solid: Solid, halfLen: number, halfWid: number, cosHead: number, sinHead: number,
  centre: Point2 = car,
): SatResult {
  const dx = centre.x - solid.x, dy = centre.y - solid.y;
  const cosRot = Math.cos(solid.rot), sinRot = Math.sin(solid.rot), halfW = solid.w / 2,
      halfH = solid.h / 2;
  // SAT on the 4 axes: overlap = sum of projected half-extents - |centre distance on the axis|
  let best = Infinity, pushX = 0, pushY = 0;
  // no allocation per call (memory diet: k-loop instead of an array of axis arrays)
  for (let idx = 0; idx < 4; idx++) {
    const axisX = pickAxis(idx, cosHead, -sinHead, cosRot, -sinRot);
    const axisY = pickAxis(idx, sinHead, cosHead, sinRot, cosRot);
    const carExtent = halfLen * Math.abs(cosHead * axisX + sinHead * axisY)
        + halfWid * Math.abs(-sinHead * axisX + cosHead * axisY);
    const boxExtent = halfW * Math.abs(cosRot * axisX + sinRot * axisY)
        + halfH * Math.abs(-sinRot * axisX + cosRot * axisY);
    const dist = dx * axisX + dy * axisY, overlap = carExtent + boxExtent - Math.abs(dist);
    if (overlap <= 0) {
      best = -1;
      break;
    }
    if (overlap < best) {
      best = overlap;
      const sign = dist >= 0 ? 1 : -1;
      pushX = axisX * sign;
      pushY = axisY * sign;
    }
  }
  return { best, pushX, pushY };
}
export function solidClamp(car: CarBody): void {
  const spec = car.spec, halfLen = spec.len * 0.48, halfWid = spec.wid * 0.48;
  // the solids and posts near the car (world/solidgrid.ts), or all of them for a long body
  const open = hasOpenWheels(car);
  const found = solidsNear(car.x, car.y, open ? wheelReach(car) : Math.hypot(halfLen, halfWid));
  const list = found ? found.solids : LEVEL.solids, lamps = found ? found.lamps : activeLamps();
  if ((!list || !list.length) && !lamps.length) return;
  // a tree: its trunk only (world/treetrunks.ts)
  if (list) for (const solid of list) clampSolid(car, solidBox(solid), halfLen, halfWid, open);
  // the lamp posts: a hit may lean, dim or snap them; a fallen post is driven over
  for (const lamp of lamps) {
    if (lamp.down) driveOverPost(car, lamp);
    else clampSolid(car, lamp.solid, halfLen, halfWid, open, lamp);
  }
}
/**
 * The car's body, then its open wheels, against one solid box; the hit is noted.
 * @param car the car
 * @param solid the solid box
 * @param halfLen the car's half length for clamping, m
 * @param halfWid the car's half width for clamping, m
 * @param open whether its wheels are exposed (physics/openwheel.ts)
 * @param lamp the lamp the solid is a post of, if it is one
 */
function clampSolid(car: CarBody, solid: Solid, halfLen: number, halfWid: number, open: boolean,
    lamp: Lamp | null = null): void {
  const vx0 = car.vx, vy0 = car.vy;
  clampToSolid(car, solid, halfLen, halfWid, lamp);
  // a post snapped by the body is down: the wheels go through it too
  if (open && !(lamp && lamp.down)) clampWheelsToSolid(car, solid, lamp);
  if (car.vx !== vx0 || car.vy !== vy0) noteHit(car, lamp ? 'lamp' : solid.kind);
}
/** A point, world m. */
type Point2 = { x: number; y: number };
const wheelScratch = { x: 0, y: 0, hl: 0, hw: 0, cos: 1, sin: 0 }, edgeScratch = { x: 0, y: 0 };
/**
 * An open-wheeler's exposed wheels against one solid box (physics/openwheel.ts): each wheel's
 * box clamps as the body's does; a hit into a wheel is noted for the damage.
 * @param car the car
 * @param solid the solid box
 * @param lamp the lamp it is a post of, if it is one
 */
function clampWheelsToSolid(car: CarBody, solid: Solid, lamp: Lamp | null): void {
  for (let wheel = 0; wheel < 4; wheel++) {
    const box = wheelBox(car, wheel, wheelScratch);
    if (!box) continue;
    const vx0 = car.vx, vy0 = car.vy;
    clampToSolid(car, solid, box.hl, box.hw, lamp, box);
    noteWheelBump(car, CORNER_OF_WHEEL[wheel], vx0, vy0);
  }
}
/**
 * An open-wheeler's exposed wheels against one barrier segment: each wheel's outer edge, front
 * and back of the tyre, clamps as a corner does.
 * @param car the car
 * @param seg the segment
 * @param half half the barrier's thickness, m
 * @param rail the armco rail it is part of, when it dents
 */
function clampWheelsToSeg(car: CarBody, seg: BarrierSeg, half: number, rail: Barrier | null): void {
  for (let index = 0; index < 8; index++) {
    const edge = wheelEdge(car, index, edgeScratch);
    if (!edge) continue;
    const vx0 = car.vx, vy0 = car.vy;
    clampCornerToSeg(car, seg, half, edge.x, edge.y, rail);
    noteWheelBump(car, edgeCorner(index), vx0, vy0);
  }
}
/**
 * Push the car out of one solid box and bounce it, when they overlap.
 * @param car the car body
 * @param solid the solid box
 * @param halfLen the car's half length for clamping, m
 * @param halfWid the car's half width for clamping, m
 * @param lamp the lamp the solid is a post of, if it is one
 * @param centre the box's centre when it is not the car's (an open wheel)
 */
function clampToSolid(car: CarBody, solid: Solid, halfLen: number, halfWid: number,
    lamp: Lamp | null = null, centre: Point2 = car): void {
  const dx = centre.x - solid.x, dy = centre.y - solid.y;
  if (dx * dx + dy * dy > (Math.hypot(halfLen, halfWid) + solid.r!) ** 2) return;
  // a smashed hut is no longer solid
  if (solid.kind === 'marshal' && isSolidWrecked(solid)) return;
  const cosHead = Math.cos(car.heading), sinHead = Math.sin(car.heading);
  const { best, pushX, pushY } =
    satAgainstSolid(car, solid, halfLen, halfWid, cosHead, sinHead, centre);
  if (best <= 0) return;
  const into = -(car.vx * pushX + car.vy * pushY);
  // a street light's post or a tree's trunk takes the damage in one spot (physics/posthit.ts)
  if (isNarrow(lamp ? lamp.kind : solid.kind)) notePost(car, solid.x, solid.y, into);
  // a lamp post: the hit leans / dims it, or snaps it and the car goes through (no bounce)
  if (lamp && hitLamp(lamp, car, into, pushX, pushY)) return;
  // a wooden marshal hut: smashed, the car goes through it (world/marshalbox.ts)
  if (solid.kind === 'marshal' && smashHut(solid, car, into, pushX, pushY)) return;
  car.x += pushX * best;
  car.y += pushY * best;
  bounceOffNormal(car, pushX, pushY);
}
/**
 * Push one car corner out of a barrier segment and bounce the car if it pokes in.
 * @param car the car body
 * @param seg the barrier segment
 * @param half half thickness of the barrier
 * @param cornerX world x of the car corner
 * @param cornerY world y of the car corner
 * @param rail the armco rail the segment is part of, when it dents (world/armcodent.ts)
 */
function clampCornerToSeg(
  car: CarBody, seg: BarrierSeg, half: number, cornerX: number, cornerY: number,
  rail: Barrier | null,
): void {
  // torn open earlier this step
  if (seg.torn) return;
  let frac = ((cornerX - seg.ax) * seg.dx + (cornerY - seg.ay) * seg.dy) / seg.l2;
  frac = frac < 0 ? 0 : frac > 1 ? 1 : frac;
  const nearX = seg.ax + seg.dx * frac, nearY = seg.ay + seg.dy * frac;
  let nx = cornerX - nearX, ny = cornerY - nearY;
  const dist = Math.hypot(nx, ny);
  if (dist >= half) return;
  if (dist < 1e-6) {
    nx = -seg.dy;
    ny = seg.dx;
  }
  const normLen = Math.hypot(nx, ny);
  nx /= normLen;
  ny /= normLen;
  // which side the car is on: the side its CENTRE is on (a corner may have poked through)
  const side = Math.sign((car.x - nearX) * nx + (car.y - nearY) * ny) || 1;
  nx *= side;
  ny *= side;
  // an armco rail: the hit dents it (after the clamp), or tears it and the car goes through
  if (rail && railContact(rail, seg, frac, nx, ny, car)) return;
  const push = half - dist * side;
  car.x += nx * push;
  car.y += ny * push;
  bounceOffNormal(car, nx, ny, rail ? railBounce(rail) : BARRIER_E,
    rail ? railScrape(rail) : BARRIER_SCRAPE);
}
/**
 * Clamp the car's four corners against one barrier segment.
 * @param car the car body
 * @param seg the barrier segment
 * @param half half thickness of the barrier
 * @param halfLen car half length
 * @param halfWid car half width
 * @param cosHead cos of the car heading
 * @param sinHead sin of the car heading
 * @param rail the armco rail the segment is part of, when it dents
 */
function clampCornersToSeg(
  car: CarBody, seg: BarrierSeg, half: number, halfLen: number, halfWid: number,
  cosHead: number, sinHead: number, rail: Barrier | null,
): void {
  // no allocation per call (memory diet: corners by idx)
  for (let idx = 0; idx < 4; idx++) {
    const fore = idx < 2 ? halfLen : -halfLen, lateral = (idx % 2 === 0) ? halfWid : -halfWid;
    const cornerX = car.x + cosHead * fore - sinHead * lateral, cornerY = car.y
        + sinHead * fore + cosHead * lateral;
    clampCornerToSeg(car, seg, half, cornerX, cornerY, rail);
  }
}
/**
 * A segment's end against the car's body (owner 11-09, passed: "wooden fence and other barriers
 * can't be hit on the end ?"): the corners alone let a barrier's end, or a bend's point, run in
 * between them - MEASURED, tools/scratch/_barrierend.mjs: driven at a
 * fence's end along its line, the end went 0.85 m into the car, which drove 40 m on down the line,
 * through it. Inside the body (grown by the barrier's half width), the car is pushed out the
 * shorter way - back off it, or sideways - and bounces or tears the rail as off any face.
 * @param car the car body
 * @param seg the segment
 * @param end 0 its start, 1 its end
 * @param box the barrier's half width, the car's half length and width, its heading's cos and sin
 * @param box.half m
 * @param box.halfLen m
 * @param box.halfWid m
 * @param box.cosHead cos
 * @param box.sinHead sin
 * @param rail the Armco rail (dents, tears), or null
 */
function clampPointToCar(car: CarBody, seg: BarrierSeg, end: number,
  box: { half: number; halfLen: number; halfWid: number; cosHead: number; sinHead: number },
  rail: Barrier | null): void {
  if (seg.torn) return;
  const { half, halfLen, halfWid, cosHead, sinHead } = box;
  const relX = seg.ax + seg.dx * end - car.x, relY = seg.ay + seg.dy * end - car.y;
  const along = relX * cosHead + relY * sinHead, across = -relX * sinHead + relY * cosHead;
  const inLong = halfLen + half - Math.abs(along), inLat = halfWid + half - Math.abs(across);
  if (inLong <= 0 || inLat <= 0) return;
  // the push: away from the point, along the car or across it, whichever is shorter
  const lengthwise = inLong < inLat, sign = -(Math.sign(lengthwise ? along : across) || 1);
  const nx = lengthwise ? cosHead * sign : -sinHead * sign,
    ny = lengthwise ? sinHead * sign : cosHead * sign, depth = lengthwise ? inLong : inLat;
  if (rail && railContact(rail, seg, end, nx, ny, car)) return;
  car.x += nx * depth;
  car.y += ny * depth;
  bounceOffNormal(car, nx, ny, rail ? railBounce(rail) : BARRIER_E,
    rail ? railScrape(rail) : BARRIER_SCRAPE);
}

/**
 * A barrier's box round its segments (cached on it; cleared when its segments are built again).
 * @param barrier the barrier
 * @returns [minX, minY, maxX, maxY]
 */
function barrierBox(barrier: Barrier): [number, number, number, number] {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const seg of barrier._segs!) {
    minX = Math.min(minX, seg.minX); minY = Math.min(minY, seg.minY);
    maxX = Math.max(maxX, seg.maxX); maxY = Math.max(maxY, seg.maxY);
  }
  return [minX, minY, maxX, maxY];
}
/**
 * Whether a point lies more than a reach outside a barrier's box (a far run is skipped whole).
 * @param barrier the barrier (with _segs)
 * @param x world x
 * @param y world y
 * @param reach metres
 * @returns true when far
 */
export function isFarFrom(barrier: Barrier, x: number, y: number, reach: number): boolean {
  const box = barrier._cbb || (barrier._cbb = barrierBox(barrier));
  return x < box[0] - reach || x > box[2] + reach || y < box[1] - reach || y > box[3] + reach;
}

// a barrier's segments boxed in runs of this many: a body clear of a run's box is clear of every
// segment in it, so the run is skipped whole (a rail dented by a pile-up has ~130 segments, which
// each of ~950 thrown tyres tested a step: tools/crashbench.mjs)
export const SEG_RUN = 8;

/**
 * The boxes round a barrier's runs of SEG_RUN segments, flat [minX, minY, maxX, maxY, ...] by run
 * (cached on it; cleared when its segments are built again).
 * @param barrier the barrier (with _segs)
 * @returns the boxes, 4 numbers a run
 */
export function segRunBoxes(barrier: Barrier): number[] {
  if (barrier._runs) return barrier._runs;
  const segs = barrier._segs!, boxes: number[] = [];
  for (let first = 0; first < segs.length; first += SEG_RUN) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = first; i < Math.min(segs.length, first + SEG_RUN); i++) {
      minX = Math.min(minX, segs[i].minX); minY = Math.min(minY, segs[i].minY);
      maxX = Math.max(maxX, segs[i].maxX); maxY = Math.max(maxY, segs[i].maxY);
    }
    boxes.push(minX, minY, maxX, maxY);
  }
  barrier._runs = boxes;
  return boxes;
}
/**
 * Whether a car can touch a barrier now: a solid one with segments, near it, and not one it is
 * tumbling over (a low one: physics/tumble.ts).
 * @param car the car body
 * @param barrier the barrier
 * @returns true when it is to be clamped against
 */
function meetsBarrier(car: CarBody, barrier: Barrier): boolean {
  return !!BARRIER_HALF[barrier.kind] && !!barrier._segs
    && !isFarFrom(barrier, car.x, car.y, car.spec.len) && !tumblesOverBarrier(car, barrier.kind);
}
export function barrierClamp(car: CarBody): void {
  clampToBarriers(car, LEVEL.barriers);
}

/**
 * A barrier just hit: noted (the puncture's kind), and a Jersey barrier's sloped face - a car
 * glancing off it fast may ride up and roll (world/jersey.ts).
 * @param car the car body (its velocity after the clamp)
 * @param barrier the barrier
 * @param vx0 its velocity before, x
 * @param vy0 its velocity before, y
 */
function hitBarrier(car: CarBody, barrier: Barrier, vx0: number, vy0: number): void {
  noteHit(car, barrier.kind);
  if (barrier.kind === 'jersey') rideUp(car, vx0, vy0, barrier._segs);
}

/**
 * The car against a list of barriers: its corners (and open wheels) pushed out of every segment
 * near it, the hit noted, an armco rail dented.
 * @param car the car body
 * @param list the barriers (the level's, or a bridge's or tunnel's walls: world/crossings.ts)
 */
export function clampToBarriers(car: CarBody, list: Barrier[] | undefined): void {
  if (!list || !list.length) return;
  if (clampByGrid(car, list)) return;
  const spec = car.spec, cosHead = Math.cos(car.heading), sinHead = Math.sin(car.heading);
  const halfLen = spec.len * 0.48, halfWid = spec.wid * 0.48, open = hasOpenWheels(car);
  for (const barrier of list) {
    const half = BARRIER_HALF[barrier.kind];
    if (!meetsBarrier(car, barrier)) continue;
    const vx0 = car.vx, vy0 = car.vy, rail = railOf(barrier);
    // (! : meetsBarrier checked it has segments)
    for (const seg of barrier._segs!) {
      if (car.x < seg.minX - spec.len || car.x > seg.maxX + spec.len
          || car.y < seg.minY - spec.len || car.y > seg.maxY + spec.len) continue;
      clampCornersToSeg(car, seg, half, halfLen, halfWid, cosHead, sinHead, rail);
      if (open) clampWheelsToSeg(car, seg, half, rail);
      // (its ends against the car's body)
      for (const end of [0, 1])
        clampPointToCar(car, seg, end, { half, halfLen, halfWid, cosHead, sinHead }, rail);
    }
    if (car.vx !== vx0 || car.vy !== vy0) hitBarrier(car, barrier, vx0, vy0);
    settleRail(rail);
  }
}

// the car's box for the grid's clamp (reused: no allocation a call)
const GRID_POSE = { half: 0, halfLen: 0, halfWid: 0, cosHead: 0, sinHead: 0 };

/**
 * clampToBarriers by the barrier grid (world/barriergrid.ts): the barriers and segments within
 * reach of the car's cell, in list order, with the same tests and clamps as the walk. A barrier
 * met with no segment in reach is left out: nothing in the walk would change it (no clamp, no
 * hit, no dent). Once a push takes the car out of its cell, the rest is walked whole.
 * @param car the car body
 * @param list the barriers
 * @returns true when it clamped (the car within the grid's reach)
 */
function clampByGrid(car: CarBody, list: Barrier[]): boolean {
  const spec = car.spec;
  if (!(spec.len < GRID_REACH_M)) return false;
  GRID_POSE.halfLen = spec.len * 0.48; GRID_POSE.halfWid = spec.wid * 0.48;
  GRID_POSE.cosHead = Math.cos(car.heading); GRID_POSE.sinHead = Math.sin(car.heading);
  const open = hasOpenWheels(car), cell = barrierCellOf(car.x, car.y);
  let near: number[] | null = barriersNear(list, cell), slot = 0, index = -1;
  for (;;) {
    if (near && barrierCellOf(car.x, car.y) !== cell) near = null;
    index = near ? (slot < near.length ? near[slot++] : list.length) : index + 1;
    if (index >= list.length) return true;
    const barrier = list[index];
    if (!meetsBarrier(car, barrier)) continue;
    clampBarrierSegs(car, barrier, open, near ? segsNear(barrier, cell) : null, cell);
  }
}

/**
 * One barrier's segments against the car (those of a cell, or all of them), then its hit and
 * dent, as the walk does.
 * @param car the car body
 * @param barrier the barrier
 * @param open whether it has open wheels
 * @param segsInCell the segments within reach of the car's cell by index, or null for all
 * @param cell the car's cell
 */
function clampBarrierSegs(car: CarBody, barrier: Barrier, open: boolean,
    segsInCell: number[] | null, cell: number): void {
  const half = BARRIER_HALF[barrier.kind], vx0 = car.vx, vy0 = car.vy, rail = railOf(barrier);
  const segs = barrier._segs!, len = car.spec.len, pose = GRID_POSE;
  pose.half = half;
  let near = segsInCell, slot = 0, index = -1;
  for (;;) {
    if (near && barrierCellOf(car.x, car.y) !== cell) near = null;
    index = near ? (slot < near.length ? near[slot++] : segs.length) : index + 1;
    if (index >= segs.length) break;
    const seg = segs[index];
    if (car.x < seg.minX - len || car.x > seg.maxX + len
        || car.y < seg.minY - len || car.y > seg.maxY + len) continue;
    clampCornersToSeg(car, seg, half, pose.halfLen, pose.halfWid, pose.cosHead, pose.sinHead,
      rail);
    if (open) clampWheelsToSeg(car, seg, half, rail);
    clampPointToCar(car, seg, 0, pose, rail);
    clampPointToCar(car, seg, 1, pose, rail);
  }
  if (car.vx !== vx0 || car.vy !== vy0) hitBarrier(car, barrier, vx0, vy0);
  settleRail(rail);
}

// Painted floor figures — all data, all in metres. `kind` picks how render.ts draws it.
export const LAB_PAINT = [
  { kind: 'ring', x: 0, y: 0, r: 40, lw: 0.18, tone: 0.55 },      // skidpad
  { kind: 'ring', x: 0, y: 0, r: 20, lw: 0.12, tone: 0.35 },
  // the start box (world/labstart.ts)
  { kind: 'box', x: LAB_START.x, y: LAB_START.y, w: 6, h: 11, tone: 0.5 },
  { kind: 'box', x: 210, y: 200, w: 60, h: 60, tone: 0.40 },      // donut pad, south-east
  // drag strip along the south edge
  { kind: 'lane', x: -120, y: 240, w: 200, h: 11, tone: 0.35 },
  // SUSPENSION TEST ZONE mark-out: the whole zone, then one box per lane
  // tones 0.55-0.8: the first cut at 0.30 was invisible against the lab grid (photographed)
  // top edge at y 166: at 161 it ran into the mud / sand test panels north of the zone
  // (photographed)
  { kind: 'box', x: -124, y: 190, w: 242, h: 48, tone: 0.8 },
  { kind: 'lane', x: -195, y: 172, w: 80, h: 10, tone: 0.55 },
  { kind: 'lane', x: -190, y: 187, w: 90, h: 10, tone: 0.55 },
  { kind: 'lane', x: -205, y: 203, w: 56, h: 10, tone: 0.55 },
];

// Distance boards down the braking straight, in metres from its start. These make a braking test
// readable without a HUD number, which is the point of painting them.
export const LAB_BOARDS = [
  { x: -25, y: 240, label: '0' },
  { x: -75, y: 240, label: '50' },
  { x: -125, y: 240, label: '100' },
  { x: -175, y: 240, label: '150' },
  // SUSPENSION TEST ZONE labels, painted on the floor at the WEST end of each lane (you enter from
  // the west)
  { x: -118, y: 172, label: 'SUSPENSION TEST' },
  { x: -242, y: 172, label: 'WHOOPS' },
  { x: -242, y: 187, label: 'DIPS' },
  { x: -242, y: 203, label: 'WASHBOARD' },
  { x: -36, y: 166, label: 'BOWL' },
];

// Cones. Loose clusters, a slalom, and a gate — something to aim at and knock over later (Step 6).
// r is the base radius in metres (a real traffic cone base is ~0.18 m).
