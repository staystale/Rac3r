// Shared render-layer shapes; the CARS / AI / GAME ones list only the fields the render code reads.
import type { PitBox } from '../world/pitlane.ts';
import type { Level, Spray } from "../world/types.ts";
import type { Spec } from "../cars.ts";
import type { Car } from "../vehicle.ts";
import type { OverviewJob } from './overviewjob.ts';

// The shared view object render.ts creates.
export interface View {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  dpr: number;
  PPM: number;
  zoom: number;
  noPatterns: boolean;
  // the GPU painter (glpaint.ts) draws the floor and zone fills: a tile leaves them transparent
  fillsOnGpu: boolean;
}

// The camera object; lx / ly are undefined until follow sets them (updateFly resets them).
export interface Cam {
  x: number;
  y: number;
  initialised: boolean;
  lx?: number;
  ly?: number;
}

// A whole-level picture painted flat once, with the world rectangle it covers.
export interface Overview {
  c: HTMLCanvasElement;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  // (?flylive) a coarser picture of the floor and the countryside round it, painted under this one
  under?: Overview;
  // (?flyworld) its colours are means of finer ones, as a tile's made smaller: not snapped again
  isMean?: boolean;
}

// The level fly-in: time so far, the level centre, the start zoom and the overview picture.
export interface Fly {
  t: number;
  cx: number;
  cy: number;
  z0: number;
  // the zoom it lands at (render/camera.ts stepFly), none: 1
  zEnd?: number;
  ov: Overview;
}

// What levelOverview caches per level (layout and road start decide when it is stale).
export interface OvCache {
  level: Level;
  layout: number;
  s0: number;
  ov: Overview | null;
}

// The camera state other layers read.
export interface CamState {
  fly: Fly | null;
  ovCache: OvCache | null;
  // (?flylive) the overview being painted a band at a time (render/overviewjob.ts)
  ovJob?: OverviewJob | null;
  vZoom: number | null;
  pinZoom: number | null;
  // the menu race: the car framed as on a circuit - no road-ahead lead on the highway (owner 11-07:
  // "for the menu race the observed car is off set too much")
  menuView?: boolean;
  // ?storyhub: the hub scene - the camera HOLDS this view (centre m, zoom) and follows no car
  scene?: { x: number; y: number; zoom: number } | null;
  // ?storyhub: the fly between the menu race and the hub - the camera is lifted off the view it
  // has: moved by x, y (m) and zoomed to this zoom, for the frame only (game/hubscene.ts)
  // ov: the level's flat overview picture, drawn in place of the tiles while the zoom is under the
  // tiles' hand-over (the fly-in's own path, render/tiles.ts)
  // hold (?flyfields): the camera at a world place: it goes the share (0..1, each way) from there
  // to the view it has, then x, y
  lift?: { x: number; y: number; zoom: number; ov: Overview | null;
    hold?: { x: number; y: number; shareX: number; shareY: number } | null,
    /** (?flysharp) how much of the ov picture still lies over the ground the tiles draw, 0..1 */
    veil?: number, isShaded?: boolean,
    /** (?flywarm) pictures to keep on the GPU / upload, one a frame (render/tiles.ts) */
    warm?: HTMLCanvasElement[] } | null;
  // the zoom the last frame was drawn at, the lift in (for the tools)
  shownZoom?: number;
  // zoom hold: the spring move under way (its speed in halvings per s, its way: +1 in / -1 out,
  // caught: near enough, now easing to a stop; the zoom it set last), or null while it holds
  zoomSpring: { rate: number; way: number; caught: boolean; last: number } | null;
  // the followed long vehicle is going backwards (render/longcam.ts)
  reversing?: boolean;
}

// What the camera reads of a car.
export interface CamCar {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

// One wheel as marks.wheelsOf returns it (the fields the particles read).
export interface RenderWheel {
  x: number;
  y: number;
  heat: number;
  slip: number;
  front?: boolean;   // on the front axle
  slot?: number;   // its own number on the body (markwheels.ts)
  spray?: Spray | null;   // what the ground under this wheel throws (marks.ts)
  liquid?: string | null;   // 'puddle' or 'oil': standing liquid under it (render/watersplash.ts)
  under?: string;   // the dry ground under that liquid
}

// What the particles read of a car.
export interface ParticleCar extends CamCar {
  heading: number;
  spec: { len: number; wid: number; paint?: string; lf?: number; lr?: number;
    trackWidth?: number; tyreOpt?: [number, number] };
  surface: { spray?: Spray | null };
  t: { slipSpeedF: number; slipSpeedR: number; loadKF: number; loadKR: number;
    spinF?: boolean; spinR?: boolean; lockedF?: boolean; lockedR?: boolean;
    slidingF?: boolean; slidingR?: boolean };
  tyreT?: unknown;   // truthy when the tyre temperatures are simulated
  dmgEvents?: { scrape?: boolean; amt: number; c: number; metal?: boolean; aim?: number;
    speed?: number }[];
  sparks?: boolean;
  // tyre moments (physics/tyrepressure.ts) and rims sparking (world/metalscrape.ts)
  tyreFx?: { corner: number; kind: 'puff' | 'shreds' }[];
  rimSparks?: boolean[];
  // the wheels gone and what they took (where a corner drags), the ground's spray a
  // corner dragging on soft ground throws (world/metalscrape.ts)
  wheelOff?: boolean[];
  suspOff?: number[];
  tearSize?: number[];
  dragSpray?: (Spray | null)[];
  _rimDebt?: number;
  _dragDebt?: number;
  // a hanging exhaust sparking, a hanging bumper's pieces shedding chips
  // (world/hanging.ts)
  exhaustDrag?: boolean;
  bumperDrag?: boolean[];
  _exDebt?: number;
  _chipDebt?: number;
  _spDebt?: number;
}

// What the particles read of the marks layer.
export interface RenderMarks {
  wheelsOf: (car: ParticleCar) => RenderWheel[];
  shiftX: number;   // layer px the window has moved (getters in marks.ts; 0 = not moved)
  shiftY: number;
  size: number;   // the layer canvas side, px
  canvas: HTMLCanvasElement;
  // a big level's marks in tiles (marktiles.ts): null when the layer holds them
  tiles?: object | null;
  tilePx?: number;
  forEachTile?: (box: number[], draw: (tile: { canvas: HTMLCanvasElement; tileX: number;
    tileY: number }) => void) => void;
}

// One layer of a surface's art: [kind, colour, ...numbers in metres] (painted by textures.ts).
export type ArtLayer = [string, string, ...number[]];

// How one surface is painted: a base colour, then layers drawn in order (SURFACE_ART in ground.ts).
export interface SurfaceArt {
  base: string;
  layers: ArtLayer[];
}

// forSide(i, fn): runs fn in the frame of floor side i (px per metre, edge distance, half length).
export type ForSide = (
  side: number, fn: (ppm: number, dist: number, half: number) => void
) => void;

// What drawArrows reads of the game.
export interface RoadGame {
  jokerTaken?: boolean;
  // ?pitstops: the pit lane's arrows to show (its entrance, along it, your box), as the joker's
  pitArrows?: { x: number; y: number; rot: number; len: number }[] | null;
  // ?pitstops: your box to mark (render/pitbox.ts) and whether its lollipop shows GO
  pitBox?: PitBox | null; pitGo?: unknown; pitParked?: boolean;
}

// The worn cells of one surface for one drawWear pass: rects as x, y, w, h, and their world box.
export interface WearGroup {
  r: number[];
  bx0: number;
  by0: number;
  bx1: number;
  by1: number;
}
// A hit that throws dust: a cone, a bale or a sheep.
export interface PuffHit {
  kind?: string;
  x: number;
  y: number;
  speed: number;
}

// One puff of thrown material.
export interface Puff {
  /** let go of by a full pool and fading out over its last PUFF_OUT_S */
  out?: boolean;
  x: number;
  y: number;
  age: number;
  life: number;
  r0: number;
  grow: number;
  rgb: string;
  vx: number;
  vy: number;
  alpha?: number;   // opacity share (1 when absent): tyre smoke
  air?: number;   // how airborne, 0.15..1 (render/airflow.ts)
  ring?: boolean;   // drawn as a square ring (a ripple: render/watersplash.ts)
  water?: boolean;   // a ripple, droplet or bow-wave puff: a smooth fade (fxroom.ts waterAlpha)
  liq?: string;   // the liquid it lives on (a ripple, a bow puff): re-checked as it lives
  chk?: number;   // its age, s, when its ground was last looked at
  span?: number;   // its own life, s: the clock its growth and fade run on (cuts leave it)
  ai?: boolean;   // thrown by an AI car (let go of before yours: render/particles.ts makeRoom)
}

// One paint chip or spark.
export interface Chip {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  col: string;
  sz: number;
  out?: boolean;   // fading out early to make room (render/particles.ts dropChip)
  fadeK?: number;   // a spark's own fade curve: alpha 1 - (age / life) ^ fadeK
}

// A canvas that silhouette caches its darker copy on (cardamage.ts).
export interface SilCanvas extends HTMLCanvasElement {
  _sil?: HTMLCanvasElement;
}

// The top-view car sprite pixelCar builds and caches: the canvas and its size in art px.
export interface CarSprite {
  c: SilCanvas;
  Lp: number;
  Wp: number;
}

// What the car layers read of a car SPEC (cars.ts Spec).
export type RenderCarSpec =
  Pick<Spec, 'id' | 'paint' | 'trim' | 'kind' | 'lf' | 'lr' | 'len' | 'wid'>
  // num: the livery
  & Partial<Pick<Spec, 'num' | 'trackWidth' | 'trackR' | 'wheelR' | 'rideH' | 'rim' | 'third'
    | 'drive' | 'police' | 'mass' | 'looks' | 'cargo' | 'stickers' | 'tyre'>>
  & { noWing?: boolean };   // its rear wing / spoiler knocked off (render/carparts.ts)

// What the car layers read of a CAR (vehicle.ts Car + what damage.ts / roll.ts / the render
// layers add).
export interface RenderCar extends CamCar, Pick<Car, 'heading' | 'delta' | 'crossing'> {
  spec: RenderCarSpec;
  num?: number;  dmg?: number[];    // the next five are set together with dmg by damageInit
  crushL: number[];
  crushS: number[];
  roofDmg: number;
  wheelOff: boolean[];
  // the suspension thrown with a lost wheel (world/debris.ts SUSP_*), the size of its tearing hit
  suspOff?: number[];
  tearSize?: number[];
  partLost?: string;   // the parts gone (world/debris.ts)
  // a hanging exhaust's metres left (drawn: render/hanging.ts) and its sparking, a
  // hanging bumper piece shedding chips (world/hanging.ts)
  exhaustHang?: number;
  exhaustDrag?: boolean;
  bumperDrag?: boolean[];
  // metal on hard ground sparking (world/metalscrape.ts rims, roll.ts the body): night glows
  rimSparks?: boolean[];
  sparks?: boolean;
  // tyre pressure (physics/tyrepressure.ts) and the wheels' turn (render/tyrelook.ts)
  tyreP?: number[];
  onRim?: boolean[];
  _wheelTurn?: number;
  _wheelAt?: number;
  roll?: { phi: number; w?: number } | null;
  lightsOn?: boolean;
  indicator?: number;
  hazard?: boolean;
  hazardUntil?: number;   // a reset car's hazards, until (wall-clock ms; game/resethazard.ts)
  brakeLight?: number;
  rainLight?: boolean;   // the rear rain light is on (game/sim.ts)
  police?: boolean;   // a police car: its roof light bar (render/lightbar.ts)
  blues?: boolean;   // its light bar going (it is chasing)
  angry?: boolean;   // an angry driver - its headlights flash (render/cars.ts)
  // its lamps on the sim clock (physics/lampsim.ts), when the sim steps them
  lampSim?: import('../physics/lampsim.ts').LampSim;
  handbrakeOn?: number;   // the handbrake is on, 1 (game/loop.ts, game/ai.ts): rear brake heat
  pitLift?: number;   // ?soundtwins: the jack's lift, 0..1 (game/pitstop.ts): the shadow slides
  tyreT?: number[];   // the tyre temperatures (vehicle.ts; a reset makes a new array)
  gear?: number;   // the gear, -1 in reverse (vehicle.ts): its reversing lights
  // caches the car layers set on the car itself
  _dsp?: { key: string; base: CarSprite; sp: CarSprite } | null;
  flaps?: number;   // a stock car's roof flaps standing, 0..1 (physics/roofflaps.ts)
  _bodyMade?: boolean;   // its clean sprite waiting to be read for a roll (rollbody.ts)
}

// One game object the cones layer draws (cones.ts: cones, bales, tyres, animals, debris, ...).
export interface RenderCone {
  x: number;
  y: number;
  kind: string;
  down: number;   // 0 = upright, 1 = flat
  ang: number;
  mode?: string;   // tyres: stack / flat / roll / flip / wobble
  rimCol?: string; spokes?: string;   // a loose wheel's rim (render/wheelface.ts)
  wheelD?: number; rimD?: number;   // its real tyre and rim diameters, m
  col?: string;
  hx: number;   // home position; seeds the scatter of burst straw and broken debris
  hy: number;
  tipped?: boolean;
  paint?: string;
  face?: string;   // a chevron board's face: 'crest' or 'dip' (world/crestsigns.ts)
  bare?: boolean;   // a tyre with no wheel in it, Deaf Valley's (litter.ts)
  num?: string;
  trim?: string;   // a crashed car's part: its trim colour (world/debris.ts)
  // the car it came off and which part (render/carparts.ts cuts it from its sprite)
  carSpec?: RenderCarSpec; cutKind?: string; cutCorner?: number; _n?: number;
  tear?: number;   // the tearing hit's size, 0..1 (a thrown suspension piece)
  tyreW?: number;   // a loose wheel's tyre width, m
  tyres?: number;   // a tyre stack's height in tyres: render/stackshadow.ts
  wear?: number;   // a tyre stack's wear 0..1: render/tyresprite.ts greys worn rubber
  rack?: number;   // the rack set a home's stack stands for (drawn on whole device pixels)
  picked?: boolean;   // the stack the TYRE RACK looks at: ringed
  liftAt?: number;   // a rack stack picked: raised and turning from this time (wall clock, ms)
  dropAt?: number;   // ... and let down again from this time
  brand?: string;   // ?tyrebrand: its brand's colour (render/tyrebrand.ts)
  tread?: string;   // ?realtyres: its tread kind (render/treadlook.ts)
  fade?: number;   // a crashed car's part fading out, 1 .. 0
}

// One rally tape section between two posts.
export interface RenderTape {
  a: { x: number; y: number };
  b: { x: number; y: number };
  gone?: boolean;
  broken?: boolean;
}

// A tape streamer stuck to a car (vehicle.ts).
import type { Streamer } from '../vehicle.ts';
export type { Streamer };

// What drawTape reads of a car.
export interface TapeCar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  spec: { len: number };
  streamers?: Streamer[] | null;   // null = reset; cones.ts sets it
  _stN?: number | null;   // drawTape's count of streamers, to see one lost
}

// What drawTape reads of the game.
export interface TapeGame {
  cones: {
    tapes?: RenderTape[];
    tapePuffs?: { x: number; y: number; vx: number; vy: number }[];
    clock?: number;
  };
  car: TapeCar;
  ai?: { car: TapeCar }[];
}

// A car as frame hands it to every layer: drawn, smoking / chipping and trailing tape.
export type GameCar = RenderCar & ParticleCar & TapeCar;

// What frame reads of the game (jokerTaken: RoadGame; cones, car, ai: TapeGame).
export interface RenderGame extends RoadGame, TapeGame {
  car: GameCar;
  ai?: { car: GameCar }[];
  traffic?: { cars: GameCar[]; standing?: GameCar[] };   // highway traffic (traffic.js)
  cones: TapeGame["cones"] & { list: RenderCone[]; drainHits: () => PuffHit[] };
  marks: RenderMarks;
  // the race start (game/order.ts armStart): the start gantry's lights glow by it
  start?: { on: boolean; t: number; tGreen: number; green: boolean };
  // the loading screen and its fly-in hold the race this frame (game/loop.ts runSimSteps)
  raceHeld?: boolean;
  ghostCar?: GameCar | null;   // the ghost: the best's car, drawn see-through (game/ghostrun.ts)
}

// One cached ground tile: its canvas, the frame it was last used, and whether wear made it stale.
export interface Tile {
  c: HTMLCanvasElement;
  used: number;
  stale?: boolean;
}

// The counters and flags the tile cache shares with the renderer's getters.
export interface TileState {
  tileFrame: number;
  tilesPainted: number;
  tileMs: number;
  staleRepaints: number;
  msLayers: number;
  newTiles: number;
  perStep: Record<number, number>;
  prefetched: number;
  lastStep: number | null;
  drawnN: number;
  standIn: boolean;
  /** this frame drew the lift's flat overview (the flag above keeps the last tile frame's) */
  fromOverview: boolean;
}

// How many tiles one frame may still paint (n), and the time budget of tileBudget.
export interface TileBudget {
  n: number;
  first?: boolean;
  until?: number | null;
}
