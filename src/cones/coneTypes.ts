// cones/coneTypes.ts: the shapes the loose-object simulation shares - a live loose object, a tape
// section, a car as the objects see it, and the one cones context (cones.ts createCones).
import type { Cone } from '../world/types.ts';

/** A live loose object: a cone, tyre, stack, bale, animal, debris, tape post ... */
export interface Loose {
  kind: string;
  // how it moves: 'cone' (topples), 'stack', 'roll', 'flip', 'wobble', 'flat', or its kind
  mode: string;
  // a torn-off wheel's rim colour and spoke pattern (render/wheelface.ts)
  rimCol?: string; spokes?: string;
  wheelD?: number; rimD?: number;   // its real tyre and rim diameters, m
  tyreW?: number;   // its tyre width, m
  x: number; y: number; vx: number; vy: number;
  hx?: number; hy?: number;   // its home spot (where the level put it)
  ang: number; spin: number;
  down: number;   // 0 upright .. 1 knocked flat
  moved: boolean;   // knocked (the tally)
  mass: number; r: number;
  col?: string; tape?: string | number; idx?: number; field?: number;   // the level's tags
  paint?: string; num?: string;
  face?: string;   // a chevron board's face (world/crestsigns.ts)
  bare?: boolean;   // a tyre with no wheel in it, Deaf Valley's (litter.ts)
  hitCount: number;
  hitBy?: object;   // the last car that hit it itself (not a cone another one rolled into)
  rollDist: number; flipPhase: number; flipSpeed: number; wobblePhase: number; wobbleAmp: number;
  _s?: number;   // the road distance it belongs to (streamed levels drop it with that stretch)
  _n?: number;   // a fixed creation index (hits are taken in list order)
  _awake?: boolean;   // on the awake list (cones/coneSleep.ts)
  _ck?: number;   // the rest-grid cell it is filed in
  tyres?: number;   // a tyre stack's height in tyres (coneConsts.ts heightenStack)
  wear?: number;   // a tyre stack's wear 0..1 (LevelObj)
  brand?: string;   // ?tyrebrand: the brand's colour a tyre carries (render/tyrebrand.ts)
  tread?: string;   // ?realtyres: a thrown wheel's tread kind (render/treadlook.ts)
  rack?: number;   // the rack set a home's stack stands for (game/hubrack.ts)
  picked?: boolean;   // the stack the TYRE RACK looks at (marked in the scene)
  liftAt?: number;   // a rack stack picked: raised and turning from this time (wall clock, ms)
  dropAt?: number;   // ... and let down again from this time
  // the crowd it moves in this step, its index there and the spot it is filed by
  _cs?: number; _ci?: number; _sx?: number; _sy?: number;
  _restX?: number; _restY?: number; _restCk?: number;   // its spot + cell when last at rest
  over?: boolean; overTried?: boolean;   // hopping a wall
  impacts?: number; _lastHit?: number;   // distinct hits (chevrons, flags, breaking debris)
  tipped?: boolean;   // a cow on its side
  water?: number;   // a crash-cushion barrel's water left, wear cells (cones/coneCushion.ts)
  flat?: boolean;   // flattened: driven over
  _nailT?: number;   // the last time its nails had a go at a tyre
  _stoneT?: number;   // a stone: the last time a car touched it (cones/stones.ts)
  // a tumbleweed: its breeze, m/s, the s it takes it to the road's middle, and
  // whether a gust has taken it yet
  wind?: [number, number]; lead?: number; blowing?: boolean;
  part?: boolean; trim?: string; fade?: number;   // a crashed car's part (world/debris.ts)
  fromLoad?: boolean;   // thrown off a trailer (world/loadthrow.ts): reset / restart clears it
  // its chance a car meeting it drives over it (at the hatch's ground clearance); this meeting's
  // roll and when a car was last near (cones/coneCar.ts rollsOver)
  overChance?: number; _roll?: number; _meetT?: number;
  // the car it came off and which part (render/carparts.ts cuts it from its sprite)
  carSpec?: object; cutKind?: string; cutCorner?: number;
  // the size of the tearing hit that threw it (a suspension piece: drawn kinked by it)
  tear?: number;
  _g?: GroundRead;   // the ground it last read (cones/coneGround.ts)
}

/** A loose object as the level gives it (world/types.ts Cone, maybe streamed or in a field). */
export type LevelObj = Cone & {
  field?: number; _s?: number;
  tyres?: number;   // a tyre stack's own height in tyres (else its place picks 1-4)
  wear?: number;   // a tyre stack's wear 0 (new) .. 1 (gone)
  brand?: string;   // ?tyrebrand: the brand's colour the stack carries
  tread?: string;   // ?realtyres: a home stack's tread kind (render/treadlook.ts)
  rack?: number;   // the rack set a home's stack stands for (game/hubrack.ts)
  picked?: boolean;   // the stack the TYRE RACK looks at
};

/** A stretch of rally tape between two consecutive posts. */
export interface TapeSection {
  a: Loose; b: Loose; rest: number;   // its posts and their rest distance
  broken: boolean; gone?: boolean;
  hits?: number; at?: number;   // hits taken; the time of the last
}

/** A snapped tape section trailing from a car (render.ts draws it). */
import type { Streamer } from '../vehicle.ts';
export type { Streamer };

/** A hit the renderer turns into dust (render/particles.ts). */
export interface ConeHit { x: number; y: number; speed: number; kind?: string }

/** A car as the loose objects see it. */
export interface ConeCar {
  x: number; y: number; vx: number; vy: number; heading: number; yawRate: number;
  spec: { len: number; wid: number; mass: number; lf: number; lr: number; trackWidth?: number;
    rideH?: number };   // rideH: its ground clearance, m (cars.ts)
  crossing?: number;   // the bridge / tunnel it is on (world/crossings.ts), -1 on the ground
  streamers?: Streamer[] | null;   // (null: reset)
  burstTyre?: number; burstSlow?: boolean;   // damage.ts applyBurst: a tyre to burst, slowly
  wheelOff?: boolean[];
  _hitKind?: string | null;   // the sharpest thing hit this step (physics/punctures.ts)
}

/** The one cones context every step shares (cones.ts createCones). */
export interface ConesCtx {
  list: Loose[];
  clock: number;   // sim time (distinct-impact counting)
  sections: TapeSection[];
  puffs: { x: number; y: number; vx: number; vy: number }[];   // tape gone in a puff (render)
  nextN: number;
  objectHits: boolean;   // false: harness baselines only
  hits: ConeHit[];   // drained by render.ts each frame for dust
  restGrid: Map<number, Loose[]>;   // cell key -> objects at rest in it
  movers: Loose[]; prevMovers: Loose[];
  awake: Loose[];   // the objects a step walks, in list order (cones/coneSleep.ts)
  burst: Loose[];   // reused every step
}

/** What a moving loose object last read of the ground under it (cones/coneGround.ts). */
export interface GroundRead {
  x: number; y: number;   // where it was read, m
  decel: number;   // the slide's friction there, m/s2 (4.5 on tarmac)
  scale: number;   // decel / 4.5, scaling an exponential drag
  gx: number; gy: number;   // gravity along the slope, m/s2 (downhill)
}
