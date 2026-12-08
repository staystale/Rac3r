// cones.ts — knockable cones, tyre stacks, and individual tyres with realistic simulated dynamics.
// Cones topple and slide. Tyre stacks absorb momentum, and shatter into individual tyres
// that roll upright on their tread, tumble/flip, wobble, and slide flat on the floor.
// The simulation lives in src/cones/ (coneConsts, coneWalls, coneCar, coneTape, coneGrid,
// coneStep); this file builds the one context they share and returns the cones object.

import { atLoad } from "./core/fixes.ts";
import { FX0, FX1, FY0, FY1 } from "./world/bounds.ts";
import { CONES, LEVEL } from "./world/state.ts";
import { cornerTyres } from "./world/lampplan.ts";
import { fileAtRest, rebuildRestGrid } from "./cones/coneGrid.ts";
import { stepCones } from "./cones/coneStep.ts";
import { joinAwake, wakeAll } from "./cones/coneSleep.ts";
import { CONE_R, DEBRIS, TOPPLES, heightenStack } from "./cones/coneConsts.ts";
import { stoneOverChance } from './cones/stones.ts';
import type { ConesCtx, Loose, LevelObj, ConeCar, TapeSection } from './cones/coneTypes.ts';

export { DEBRIS };

/**
 * The mass of a level object by kind.
 * @param levelObj the level object
 * @returns kg
 */
function massOf(levelObj: LevelObj) {
  const debris = DEBRIS[levelObj.kind || ''];
  return debris ? debris.mass : levelObj.kind === 'sheep' ? 12
      : levelObj.kind === 'cow' ? 250 : levelObj.kind === 'tapepost' ? 4 : levelObj.kind
      === 'banger' ? 1400 : levelObj.kind === 'caravan' ? 1800 : levelObj.kind === 'podium'
      ? 900 : levelObj.kind === 'bale' ? 250 : levelObj.kind === 'tyrestack' ? 38
      : levelObj.kind === 'tyre' ? 12 : levelObj.kind === 'chevron' ? 45 : levelObj.kind
      === 'flag' ? 12 : 2;
}

/**
 * The radius of a level object by kind.
 * @param levelObj the level object
 * @returns metres
 */
function radiusOf(levelObj: LevelObj) {
  const debris = DEBRIS[levelObj.kind || ''];
  return debris ? debris.r : levelObj.kind === 'sheep' ? 0.55
      : levelObj.kind === 'cow' ? 1.0 : levelObj.kind === 'tapepost' ? 0.15 : levelObj.kind
      === 'banger' ? 2.1 : levelObj.kind === 'caravan' ? 2.4 : levelObj.kind === 'podium'
      ? 1.7 : levelObj.kind === 'bale' ? 0.8 : levelObj.kind === 'tyrestack' ? 0.48
      : levelObj.kind === 'tyre' ? 0.42 : levelObj.kind === 'chevron' ? 1.1 : levelObj.kind
      === 'flag' ? 0.35 : CONE_R * 1.35;
}

/**
 * A level object -> a live loose object (shared by reset and spawn).
 * @param levelObj the level object
 * @returns the live object
 */
function live(levelObj: LevelObj): Loose {
  const obj = liveAsPlaced(levelObj);
  // a tyre stack 1-4 tyres high
  if (obj.kind === 'tyrestack') heightenStack(obj);
  return obj;
}

/**
 * A level object -> a live loose object as the level placed it.
 * @param levelObj the level object
 * @returns the live object
 */
function liveAsPlaced(levelObj: LevelObj): Loose {
  return {
    kind: levelObj.kind || 'cone',
    mode: levelObj.kind === 'tyrestack' ? 'stack' : levelObj.kind === 'tyre' ? 'flat'
        : TOPPLES.has(levelObj.kind || '') ? 'cone' : levelObj.kind || 'cone',
    x: levelObj.x, y: levelObj.y, hx: levelObj.x, hy: levelObj.y,
    vx: 0, vy: 0, ang: levelObj.rot || 0, spin: 0, down: 0, moved: false,
    mass: massOf(levelObj),
    r: radiusOf(levelObj),
    // field: a highway field's animals go when the field is cleared
    col: levelObj.col, tape: levelObj.tape, idx: levelObj.idx, field: levelObj.field,
    paint: levelObj.paint, bare: levelObj.bare,
    num: levelObj.num,
    // (a stone's chance of being driven over: cones/stones.ts)
    overChance: stoneOverChance(levelObj.kind || ''),
    wind: levelObj.wind, lead: levelObj.lead,
    hitCount: 0,
    rollDist: 0,
    flipPhase: 0,
    flipSpeed: 0,
    wobblePhase: 0,
    wobbleAmp: 0,
    _s: levelObj._s,
  };
}

/**
 * The tape SECTIONS: consecutive posts of the same tape.
 * @param list the live objects
 * @returns the sections
 */
function tapeSections(list: Loose[]): TapeSection[] {
  const sections: TapeSection[] = [];
  const byTape = new Map<string | number | undefined, Loose[]>();
  for (const obj of list) if (obj.kind === 'tapepost') {
    if (!byTape.has(obj.tape)) byTape.set(obj.tape, []);
    byTape.get(obj.tape)!.push(obj);
  }
  for (const posts of byTape.values()) {
    posts.sort((postA, postB) => postA.idx! - postB.idx!);
    for (let i = 0; i + 1 < posts.length; i++) if (posts[i + 1].idx === posts[i].idx!
        + 1) sections.push({ a: posts[i], b: posts[i + 1], rest: Math.hypot(posts[i + 1].x
        - posts[i].x, posts[i + 1].y - posts[i].y), broken: false });
  }
  return sections;
}

// THE TYRE WALL'S THREE LOOKS (for the owner's pick; local switches, shots only): ?pewalla = the
// wall clamped onto the floor's edge as the base does; none = it stands where the map put it (this
// branch); ?pewallc = the objects outside the floor are not placed
const WALL_AS_BASE = atLoad('pewalla'), WALL_TRIMMED = atLoad('pewallc');

// m past the farthest loose object a level placed that the objects' floor reaches
const PLACED_REACH_M = 2;

/**
 * The floor the loose objects live on: the world's, widened to hold every object the level
 * placed (a mapped tyre wall can stand outside it; it slid to the floor's edge when woken). The
 * world's edge itself - kerb, run-off, fence - is not touched.
 * @param list the level's loose objects at load
 * @returns the rectangle, m
 */
function floorHolding(list: Loose[]): ConesCtx['floor'] {
  const floor = { x0: FX0, x1: FX1, y0: FY0, y1: FY1 };
  for (const obj of list) {
    if (obj.x < floor.x0) floor.x0 = obj.x - PLACED_REACH_M;
    if (obj.x > floor.x1) floor.x1 = obj.x + PLACED_REACH_M;
    if (obj.y < floor.y0) floor.y0 = obj.y - PLACED_REACH_M;
    if (obj.y > floor.y1) floor.y1 = obj.y + PLACED_REACH_M;
  }
  return floor;
}

/**
 * Rebuild the list, tape sections and rest grid for the level.
 * @param ctx the cones context
 */
function resetCones(ctx: ConesCtx) {
  // the level's objects, and the tyre rings round its corner floodlights
  ctx.list = [...CONES, ...cornerTyres(LEVEL)].filter((obj) => !WALL_TRIMMED
    || (obj.x >= FX0 && obj.x <= FX1 && obj.y >= FY0 && obj.y <= FY1)).map(live);
  ctx.hits.length = 0;
  ctx.list.forEach((obj, i) => { obj._n = i; }); ctx.nextN = ctx.list.length;
  // the tape SECTIONS: consecutive posts of the same tape
  ctx.sections = tapeSections(ctx.list); ctx.puffs = [];
  rebuildRestGrid(ctx);
  ctx.floor = WALL_AS_BASE ? { x0: FX0, x1: FX1, y0: FY0, y1: FY1 } : floorHolding(ctx.list);
}

// A PERSISTENT GRID of the objects AT REST (cones/coneGrid.ts), built once per level (reset) —
// they do not move, so it stays valid. Each step only the MOVING objects are tested: against the
// resting objects in their 3x3 cells, and against each other directly (there are only ever a
// handful). An object that comes to rest is filed into the cell it stopped in. MEASURED
// (tools/objcheck.mjs, car into the Stock Car wall):
//   grid rebuilt every step ..... 446 us/step mean with debris flying
//   movers vs whole list ........ 437-626 us (noisy; the list is 633 long)
//   this ........................ see objcheck — the figure is written into ENGINE.md

// objectHits: false is for harness baselines only
export function createCones({ objectHits = true }: { objectHits?: boolean } = {}) {
  const ctx: ConesCtx = {
    list: [], clock: 0, sections: [], puffs: [], nextN: 0, objectHits,
    hits: [],           // {x, y, speed, kind} drained by render.ts each frame for dust
    restGrid: new Map(),        // cell key -> objects at rest in it
    movers: [], prevMovers: [], awake: [],
    burst: [],                  // reused every step
    floor: { x0: FX0, x1: FX1, y0: FY0, y1: FY1 },
  };
  const { hits } = ctx;
  const reset = () => {
    resetCones(ctx);
    wakeAll(ctx);
  };
  const step = (carOrCars: ConeCar | ConeCar[], dt: number) => stepCones(ctx, carOrCars, dt);

  reset();
  return {
    get list() { return ctx.list; },
    get tapes() { return ctx.sections; },
    get tapePuffs() { return ctx.puffs; },
    get clock() { return ctx.clock; },
    get hits() { return hits; },
    drainHits() {
      const copy = hits.slice();
      hits.length = 0;
      return copy;
    },
    // CONES ONLY (requirement: the cone counter should only count cones, not tyres too) — tyre
    // walls, bales etc. are not the course
    get knocked() {
      return ctx.list.reduce((count, obj) => count + (obj.kind === 'cone' && (obj.down > 0.5
          || obj.moved) ? 1 : 0), 0);
    },
    get total() {
      return ctx.list.reduce((count, obj) => count + (obj.kind === 'cone' ? 1 : 0), 0);
    },
    step, reset,
    // a loose object made during play (DAMAGE: a torn-off wheel) — a rolling tyre with everything
    // the list's tyres carry
    add(extra: Partial<Loose> & { x: number; y: number; vx: number; vy: number }) {
      ctx.list.push({ kind: 'tyre', mode: 'roll', mass: 12, r: 0.42, hx: extra.x,
        hy: extra.y, moved: true, hitCount: 1, down: 0, ang: 0, spin: 0,
      flipPhase: 0, flipSpeed: 0, wobblePhase: 0, wobbleAmp: 0, rollDist: 0, ...extra,
        _n: ctx.nextN++ });
      joinAwake(ctx, ctx.list[ctx.list.length - 1]);
    },
    // for harnesses that add objects by hand
    rebuildGrid: () => {
      rebuildRestGrid(ctx);
      wakeAll(ctx);
    },
    // STREAMED objects (the endless highway: "littered with tyres and cones, chevrons
    // for the corners"): spawn adds level objects as the road grows ahead; cull(keep) drops every
    // object keep rejects (the road behind) and refiles the rest grid
    spawn(objs: LevelObj[]) {
      for (const levelObj of objs) {
        const obj = live(levelObj);
        obj._n = ctx.nextN++;
        ctx.list.push(obj);
        fileAtRest(ctx, obj);
        joinAwake(ctx, obj);
      }
    },
    cull(keep: (obj: Loose) => boolean) {
      const before = ctx.list.length;
      ctx.list = ctx.list.filter(keep);
      if (ctx.list.length !== before) ctx.awake = ctx.awake.filter(keep);
      if (ctx.list.length !== before) rebuildRestGrid(ctx);
      return before - ctx.list.length;
    },
  };
}
