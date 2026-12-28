// The PROPS layer of the renderer: the fence, the barriers and the trackside props, each prop
// kind dispatched to its painter in render/props/, with the overhead ones drawn above the cars.
import { drawGatePole } from './props/gatepole.ts';
import { LEVEL, PROPS } from '../world/state.ts';
import type { Prop } from '../world/types.ts';
import type { Cam, View } from './types.ts';
import type { PropCtx, PropDrawer, PropsHelpers } from './props/types.ts';
import { drawPropsFence, drawPropsBarriers } from './props/fence.ts';
import { drawStreetLights } from './props/lamps.ts';
import { drawBushTufts } from './bushtufts.ts';
import { drawLeaves } from './leafpop.ts';
import { drawBridge, drawFootbridge } from './props/bridges.ts';
import {
  drawGarageRow,
  drawGrandstand,
  drawOfficialBox,
  drawGantry,
  drawPitWall,
  drawPylon,
} from './props/buildings.ts';
import { drawGarages, drawTower, drawHangar, drawTwinTower } from './props/structures.ts';
import {
  drawPlane,
  drawWindsock,
  drawTruck,
  drawTree,
  drawRock,
  drawCrowd,
  drawMarshal,
  drawSculpture,
  drawBlock, drawYacht, drawSlat, drawSlatUnder,
  drawChevron,
  drawBale,
  drawFlag,
  drawSlipCount,
  drawGate,
  drawSolarFarm,
  drawBoard,
} from './props/scenery.ts';
import { drawGazebo, drawGrader, drawCabin } from './props/pitbits.ts';
import { drawParkedCar, drawTunnel, drawVenueBridge } from './props/venueprops.ts';
import { drawBin, drawGas, drawBench, drawWashLine, drawStatic } from './props/parkbits.ts';
import { drawFlats, drawHouse, drawShed } from './props/homeroofs.ts';
import { drawBinStore, drawHedge, drawHousePlate, drawTrampoline, drawFountain, drawWater,
  drawGreenhouse, drawPillar, drawPortico, drawFlowerBed, drawTip, drawKeep, drawRoundTower,
  drawStoneWall, drawDrawbridge } from './props/estate.ts';
import { drawButte, drawHoodoo, drawArch } from './props/formations.ts';
import {
  drawWreck, drawGasStation, drawCanopy, drawServices, drawShack,
} from './props/desertjunk.ts';
import { propsNear, screenBox } from './propgrid.ts';
import { eachCountryCell, isCountryOn } from '../world/countryside.ts';
import { FLY_HANDOVER } from './camera.ts';
import { drawFarTree, farLook } from './trees.ts';
import type { FarLook } from './trees.ts';
import { notePropDrawn, notePropsWalked } from '../ui/gpustat.ts';

/** the drawer of each prop kind (a kind with no entry is only positioned) */
const PROP_DRAWERS: Record<string, PropDrawer> = {
  grandstand: drawGrandstand,
  stadium_grandstand: drawGrandstand,
  official_box: drawOfficialBox,
  gantry: drawGantry,
  pit_wall: drawPitWall,
  pylon: drawPylon,
  garages: drawGarages,
  tower: drawTower,
  twintower: drawTwinTower,
  hangar: drawHangar,
  plane: drawPlane,
  windsock: drawWindsock,
  truck: drawTruck,
  tree: drawTree,
  rock: drawRock,
  crowd: drawCrowd,
  marshal: drawMarshal,
  footbridge: drawFootbridge,
  sculpture: drawSculpture,
  block: drawBlock,
  yacht: drawYacht,
  slat: drawSlat,
  chevron: drawChevron,
  bale: drawBale,
  flag: drawFlag,
  gatepole: drawGatePole,
  slipcount: drawSlipCount,
  gate: drawGate,
  solarfarm: drawSolarFarm,
  board: drawBoard,
  bridge: drawBridge,
  river: drawBridge,
  tunnel: drawTunnel,
  parkedcar: drawParkedCar,
  // ?grassovals: a paddock's gazebos, its grader and its catering cabins (props/pitbits.ts)
  gazebo: drawGazebo,
  grader: drawGrader,
  cabin: drawCabin,
  butte: drawButte,
  hoodoo: drawHoodoo,
  arch: drawArch,
  wreck: drawWreck,
  shack: drawShack,
  gasstation: drawGasStation,
  canopy: drawCanopy,
  services: drawServices,
  // ?storyhub: the holiday park's little things (props/parkbits.ts)
  bin: drawBin,
  gas: drawGas,
  bench: drawBench,
  washline: drawWashLine,
  static: drawStatic,
  // ?storyhub: the homes' roofs and grounds (props/homeroofs.ts, props/estate.ts)
  flats: drawFlats,
  house: drawHouse,
  shed: drawShed,
  binstore: drawBinStore,
  trampoline: drawTrampoline,
  fountain: drawFountain,
  water: drawWater,
  greenhouse: drawGreenhouse,
  hedge: drawHedge,
  houseplate: drawHousePlate,
  pillar: drawPillar,
  portico: drawPortico,
  flowerbed: drawFlowerBed,
  trolley: drawTip,
  sofa: drawTip,
  keep: drawKeep,
  roundtower: drawRoundTower,
  stonewall: drawStoneWall,
  drawbridge: drawDrawbridge,
};

// OVERHEAD props span the track ABOVE the cars and are drawn AFTER them. MEASURED BUG (user,
// "the gantry being below cars on the naffcar track"): every prop was drawn before
// the car, so cars drove OVER the start gantry.
// (a desert arch too: you drive under its span; a gas station's canopy - highway/canyon.ts)
const OVERHEAD = new Set(['gantry', 'footbridge', 'bridge', 'arch', 'canopy']);
// every prop is drawn this far off the screen at least (more for a big one: propVisible)
const SCREEN_PAD_PX = 150;
/**
 * Whether a prop is on screen, with a margin by the prop's own size.
 * @param view the canvas view
 * @param prop the prop
 * @param screenX the prop's screen x
 * @param screenY the prop's screen y
 * @param ppm pixels per metre
 * @returns true when the prop is worth drawing
 */
function propVisible(view: View, prop: Prop, screenX: number, screenY: number, ppm: number) {
  // margin by the prop's own size (a fixed 150 px let a 20 m hangar pop in at the screen edge)
  const margin = Math.max(
    SCREEN_PAD_PX,
    Math.max(prop.w || 0, prop.h || 0, prop.size || 0, prop.wid || 0, prop.s || 0, 18) * ppm
      * 0.75,
    (prop.reach || 0) * ppm,
  );
  return !(
    screenX < -margin ||
    screenX > view.W + margin ||
    screenY < -margin ||
    screenY > view.H + margin
  );
}

// pr.w, h, seed, label, front, back and banner are optional on Prop, but every kind
// that reads them sets them (the ! below)
/**
 * Draws the props of one layer: the ones under the cars, or the OVERHEAD ones above them.
 * @param propCtx the view, camera and painter helpers
 * @param overhead true for the overhead layer
 */
function drawPropList(propCtx: PropCtx, overhead = false) {
  const { PPMz } = propCtx;
  const ppm = PPMz();
  // bushes' leaves poke up over the cars (under the lamp heads and the tree canopies)
  if (overhead) drawBushTufts(propCtx, ppm);
  // the leaves a car knocked out of a bush - high ones over the cars, falling ones under
  drawLeaves(propCtx, ppm, overhead);
  // the street lights: standing heads hang above the cars, fallen posts lie under them
  drawStreetLights(propCtx, ppm, overhead);
  // (?flylive: the trees of the countryside beyond the floor)
  if (isCountryOn()) {
    const box = screenBox(propCtx.view, propCtx.toScreenX, propCtx.toScreenY, SCREEN_PAD_PX);
    const isFar = propCtx.view.zoom < FLY_HANDOVER, look = isFar ? farLook() : null;
    eachCountryCell({ x0: box.left, y0: box.top, x1: box.right, y1: box.bottom }, (cell) => {
      for (const tree of cell.trees) {
        if (!look || tree.kind !== 'tree') drawListedProp(propCtx, tree, ppm, overhead);
        else if (overhead) drawFarTreeOn(propCtx, tree, ppm, look);
      }
    });
  }
  if (!PROPS || !PROPS.length) return;
  // the endless road changes its props as it goes (highway/*.ts): it walks the whole list
  const near = LEVEL.endless ? null : propsNear(PROPS, screenBox(propCtx.view,
    propCtx.toScreenX, propCtx.toScreenY, SCREEN_PAD_PX));
  // (the phone report: how many it looks at)
  notePropsWalked(near ? near.length : PROPS.length);
  if (near) for (const idx of near) drawListedProp(propCtx, PROPS[idx], ppm, overhead);
  else for (const prop of PROPS) drawListedProp(propCtx, prop, ppm, overhead);
}

/**
 * Draws a countryside tree for the far view (zoomed out under the tiles' hand-over): two squares.
 * @param propCtx the view, camera and painter helpers
 * @param tree the tree
 * @param ppm pixels per metre
 * @param look the season and the snow
 */
function drawFarTreeOn(propCtx: PropCtx, tree: Prop, ppm: number, look: FarLook) {
  const { view, toScreenX, toScreenY } = propCtx;
  const x = toScreenX(tree.x), y = toScreenY(tree.y), size = (tree.s || 4) * ppm;
  if (x < -size || x > view.W + size || y < -size || y > view.H + size) return;
  drawFarTree(view.ctx, x, y, size, tree, look);
}

/**
 * Draws one prop of the list in its layer: a garage row or a slip road by its own painter, any
 * other prop when on screen.
 * @param propCtx the view, camera and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 * @param overhead true for the overhead layer
 */
function drawListedProp(propCtx: PropCtx, prop: Prop, ppm: number, overhead: boolean) {
  // a tree's canopy hangs over the cars too; a drivable bridge is in both layers
  const isOver = OVERHEAD.has(prop.kind) || prop.kind === 'tree' || !!prop.overRoad;
  if (isOver !== overhead && !isDrivableBridge(prop) && !isSlatUnder(prop, overhead)) return;
  if (prop.kind === 'garagerow') {
    drawGarageRow(propCtx, prop, ppm);
    return;
  }
  if (prop.kind === 'slip') {
    propCtx.drawSlip(prop, ppm);
    return;
  }
  drawOneProp(propCtx, prop, ppm, overhead);
}

/**
 * Draws one prop at its place and turn, when on screen.
 * @param propCtx the view, camera and painter helpers
 * @param prop the prop
 * @param ppm pixels per metre
 * @param overhead true in the overhead layer (a drivable bridge's deck, else its base)
 */
function drawOneProp(propCtx: PropCtx, prop: Prop, ppm: number, overhead: boolean) {
  const { view, toScreenX, toScreenY } = propCtx;
  const screenX = toScreenX(prop.x), screenY = toScreenY(prop.y);
  if (!propVisible(view, prop, screenX, screenY, ppm)) return;
  notePropDrawn(prop.kind === 'tree');
  view.ctx.save();
  view.ctx.translate(screenX, screenY);
  if (prop.rot) view.ctx.rotate(prop.rot);
  const drawer = PROP_DRAWERS[prop.kind];
  if (isDrivableBridge(prop)) drawVenueBridge(propCtx, prop, ppm, overhead ? 'deck' : 'base');
  else if (isSlatUnder(prop, overhead)) drawSlatUnder(propCtx, prop, ppm);
  else if (drawer) drawer(propCtx, prop, ppm);
  view.ctx.restore();
}

/**
 * Whether this is the ground pass of a slat over the endless road: its shade and
 * shadow under the cars (props/scenery.ts drawSlatUnder), the slat over them.
 * @param prop the prop
 * @param overhead the overhead pass
 * @returns true for one
 */
const isSlatUnder = (prop: Prop, overhead: boolean): boolean => !overhead
  && prop.kind === 'slat' && !!prop.overRoad;

/**
 * Whether a prop is a drivable venue bridge (world/crossings.ts): its ramps and abutments are drawn
 * under the cars (ground a car drives up), its deck over them.
 * @param prop the prop
 * @returns true for one
 */
const isDrivableBridge = (prop: Prop): boolean => prop.kind === 'bridge'
  && prop.look === 'venue';

/**
 * Builds the props layer: the fence, the barriers and the trackside props.
 * @param view the canvas view
 * @param cam the camera
 * @param helpers the renderer, ground and road helpers the drawers use
 * @returns the drawFence, drawBarriers and drawProps painters
 */
export function createProps(view: View, cam: Cam, helpers: PropsHelpers) {
  const propCtx: PropCtx = { view, cam, ...helpers };
  return {
    drawFence: () => drawPropsFence(propCtx),
    drawBarriers: () => drawPropsBarriers(propCtx),
    drawProps: (overhead = false) => drawPropList(propCtx, overhead),
  };
}
