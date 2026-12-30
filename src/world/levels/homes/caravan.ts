// world/levels/homes/caravan.ts - THE CARAVAN PARK AS A HOME SCENE (docs/specs/story-hub.md): a
// static caravan on a cheap holiday park. The layout's numbers are storyhubmap.ts, the dressing
// storyhubdress.ts; this file adds the pitches' pads and kerbs, the paint, the puddles and the
// hump, and hands the lot to the shared builder as one HomeScene.
import { SURFACES } from '../../surfaces.ts';
import { ISLAND_Y, SITE, STATIC, EXIT, PARK_FLOOR, siteRoad, myPitch, southRowX, northRowX,
  islandRowX, rackSpots, homeYard } from '../storyhubmap.ts';
import { hedgeBeds, neighbourBays, parkLamps, parkProps } from '../storyhubdress.ts';
import type { Barrier, Cover, Paint, Prop, Zone } from '../../types.ts';
import { FIX } from '../../../core/fixes.ts';
import { PASSERS } from './traffic.ts';
import type { HomeScene } from './scene.ts';

// ?homestreets: the lamp by the north fence at x 78 stood on a passing bus's swing: 3 m further out
const NORTH_LAMP = { x: 78, y: -30, outM: 3 };

/** @returns the park's lamps (?homestreets: the north fence's last lamp set back off the road) */
function lampsOf(): Prop[] {
  return parkLamps().map((lamp) => (FIX.homestreets && lamp.x === NORTH_LAMP.x
    && lamp.y === NORTH_LAMP.y ? { ...lamp, y: lamp.y - NORTH_LAMP.outM } : lamp));
}

// a pitch's hardstanding: the concrete pad under a neighbour's static (w x h m)
const PAD = { w: 14, h: 7.5 };
// the kerb lines' colour (a pale pavement grey, as the Test Centre's)
const KERB_COLOUR = '#c4c7cc';
// m: the view sits this far east of the pitch (west: your neighbour's static shows beside yours)
const LOOK_EAST_M = -4;
// m: how much of the park the view wants to show across and down at least
const WANT_M = { w: 56, h: 40 };

/** A painted box (centre and size, m): a pitch's marked edge. */
const box = (x: number, y: number, width: number, height: number): Paint =>
  ({ kind: 'box', x, y, w: width, h: height, lw: 0.14, tone: 0.8 });

/** @returns the zones: every neighbour's gravel pad and yours (concrete, its whole length) */
function zones(): Zone[] {
  const mine = myPitch();
  const pad = (x: number, y: number): Zone => ({ x, y, w: PAD.w, h: PAD.h,
    surface: SURFACES.concrete });
  return [
    ...southRowX().map((x) => pad(x, mine.caravan.y)),
    ...northRowX().map((x) => pad(x, SITE.y0 - (mine.caravan.y - SITE.y1))),
    ...islandRowX().flatMap((x) => [pad(x, ISLAND_Y.north), pad(x, ISLAND_Y.south)]),
    { x: mine.pad.x, y: mine.pad.y, w: mine.pad.w, h: mine.pad.h, surface: SURFACES.concrete },
  ];
}

/** @returns the kerbs: a pale kerb line round every pitch's hardstanding and yours */
function kerbs(): Barrier[] {
  const mine = myPitch();
  const rect = (x: number, y: number, wide: number, high: number): Barrier => ({ kind: 'line',
    col: KERB_COLOUR, pts: [[x - wide / 2, y - high / 2], [x + wide / 2, y - high / 2],
      [x + wide / 2, y + high / 2], [x - wide / 2, y + high / 2], [x - wide / 2, y - high / 2]] });
  return [rect(mine.pad.x, mine.pad.y, mine.pad.w, mine.pad.h),
    ...zones().filter((zone) => zone.w === PAD.w)
      .map((zone) => rect(zone.x, zone.y, zone.w, zone.h))];
}

/** @returns the paint: your pitch's boundary and the speed hump's chevrons */
function paint(): Paint[] {
  const mine = myPitch();
  return [box(mine.pad.x, mine.pad.y, mine.pad.w, mine.pad.h),
    { kind: 'box', x: -20, y: SITE.y1, w: 3, h: SITE.widthM - 0.6, lw: 0.2, tone: 0.9 }];
}

/** The puddles: two on the site road's south side. */
const COVERS: Cover[] = [
  { x: 14, y: SITE.y1 - 1.2, w: 4.5, h: 2.6, cover: 'wet', shape: 'ellipse' },
  { x: -40, y: SITE.y1 + 1.4, w: 3.6, h: 2.2, cover: 'wet', shape: 'ellipse' },
];

/** The caravan park. */
export const caravanScene: HomeScene = {
  id: 'caravan', levelId: 'storyhub',
  road: { pts: siteRoad, widthM: SITE.widthM },
  exit: { fromX: EXIT.fromX, y: EXIT.y, widthM: EXIT.widthM },
  floor: PARK_FLOOR,
  zones, paint, covers: COVERS,
  bumps: () => [{ kind: 'table', x: -20, y: SITE.y1, rot: 0, len: 3, wid: SITE.widthM, h: 0.1 }],
  props: parkProps, barriers: kerbs, lamps: lampsOf, bays: neighbourBays, hedge: hedgeBeds,
  plate: { x: 25.4, y: 44.6 },
  house: { get x() { return myPitch().caravan.x; }, get y() { return myPitch().caravan.y; },
    w: STATIC.long, h: STATIC.wide },
  stand: { get noseX() { return myPitch().noseX; }, get y() { return myPitch().y; } },
  view: { get x() { return myPitch().pad.x + LOOK_EAST_M; }, get y() { return myPitch().pad.y; },
    wantW: WANT_M.w, wantH: WANT_M.h },
  yard: homeYard, isRigInRow: true, rack: rackSpots,
  traffic: PASSERS.caravan,
};
