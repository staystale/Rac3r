// world/levels/storyhub.ts - THE STORY HUB: your home, a real little level the game's own renderer
// draws from above (?story + ?storyhub; docs/specs/story-hub.md). The first home is a static
// caravan on a cheap holiday park: rows of neighbours' caravans, a site road round them, an exit
// road to the public road, and YOUR pitch with room for any vehicle you can buy (an artic and its
// trailer: story/homes.ts). It is never in TRACK SELECT
// (menu/tracks.ts leaves it out) and never raced: the hub
// scene (story/hubscene.ts) parks your current vehicle on the pitch and holds the camera there.
import { SURFACES } from '../surfaces.ts';
import { createSubtrack } from '../subtrack.ts';
import { solidsFromProps } from '../barriers.ts';
import { prepBumps } from '../terrain.ts';
import { lineSteps } from './tcgeo.ts';
import { fieldHedgeBeds, fieldTrees, fieldZones, hedgeBeds, neighbourBays, parkLamps, parkProps }
  from './storyhubdress.ts';
import { FAR_EXIT_X_M, FLOOR_HALF_X_M, FLOOR_HALF_Y_M, PARK_FLOOR, EXIT, PUBLIC,
  SITE, ISLAND_Y, myPitch, siteRoad, southRowX, northRowX, islandRowX } from './storyhubmap.ts';
import { FIX } from '../../core/fixes.ts';
import type { Level, Lane, Paint, Zone, Cover, Barrier } from '../types.ts';

/** The level's name. */
export const STORY_HUB_NAME = 'HOME';

// a pitch's hardstanding: the concrete pad under a neighbour's static (w x h m)
const PAD = { w: 14, h: 7.5 };
// the kerb lines' colour (a pale pavement grey, as the Test Centre's)
const KERB_COLOUR = '#c4c7cc';

/** A painted box (centre and size, m): a pitch's marked edge. */
const box = (x: number, y: number, width: number, height: number): Paint =>
  ({ kind: 'box', x, y, w: width, h: height, lw: 0.14, tone: 0.8 });

/** The roads other than the site road: the exit and (not with ?flyfields) the public road. */
function lanes(): Lane[] {
  // (one straight piece: the fields are cut back from each of its pieces in turn)
  if (FIX.flyfields) return [{ pts: [[EXIT.fromX, EXIT.y], [FAR_EXIT_X_M, EXIT.y]],
    width: EXIT.widthM, surface: SURFACES.tarmac }];
  return [
    { pts: lineSteps([EXIT.fromX, EXIT.y], [PUBLIC.x, EXIT.y], 2), width: EXIT.widthM,
      surface: SURFACES.tarmac },
    { pts: lineSteps([PUBLIC.x, -PUBLIC.halfM], [PUBLIC.x, PUBLIC.halfM], 4),
      width: PUBLIC.widthM, surface: SURFACES.tarmac },
  ];
}

/** The zones: every neighbour's gravel pad and yours (concrete, its whole length). */
function zones(): Zone[] {
  const mine = myPitch();
  const pad = (x: number, y: number): Zone => ({ x, y, w: PAD.w, h: PAD.h,
    surface: SURFACES.concrete });
  return [
    ...southRowX().map((x) => pad(x, mine.caravan.y)),
    ...northRowX().map((x) => pad(x, SITE.y0 - (mine.caravan.y - SITE.y1))),
    ...islandRowX().flatMap((x) => [pad(x, ISLAND_Y.north), pad(x, ISLAND_Y.south)]),
    { x: mine.pad.x, y: mine.pad.y, w: mine.pad.w, h: mine.pad.h, surface: SURFACES.concrete },
    ...(FIX.flyfields ? [] : fieldZones()),
  ];
}

/**
 * The ground the level lies on: the park and the farmland the older fly lands over, or
 * (?flyfields) the park alone, its edge open to the countryside's fields.
 * @returns the level's floor fields
 */
function ground(): Pick<Level, 'bounds' | 'floor' | 'isParkInFields'> {
  if (FIX.flyfields) {
    const { x0, x1, y0, y1 } = PARK_FLOOR;
    return { bounds: PARK_FLOOR, floor: Math.max(-x0, x1, -y0, y1), isParkInFields: true };
  }
  return {
    bounds: { x0: -FLOOR_HALF_X_M, x1: FLOOR_HALF_X_M, y0: -FLOOR_HALF_Y_M, y1: FLOOR_HALF_Y_M },
    floor: Math.max(FLOOR_HALF_X_M, FLOOR_HALF_Y_M) };
}

/** The kerbs: a pale kerb line round every pitch's hardstanding and yours. */
function kerbs(): Barrier[] {
  const mine = myPitch();
  const rect = (x: number, y: number, wide: number, high: number): Barrier => ({ kind: 'line',
    col: KERB_COLOUR, pts: [[x - wide / 2, y - high / 2], [x + wide / 2, y - high / 2],
      [x + wide / 2, y + high / 2], [x - wide / 2, y + high / 2], [x - wide / 2, y - high / 2]] });
  return [rect(mine.pad.x, mine.pad.y, mine.pad.w, mine.pad.h),
    ...zones().filter((zone) => zone.w === PAD.w)
      .map((zone) => rect(zone.x, zone.y, zone.w, zone.h))];
}

/** The paint: your pitch's boundary and the speed hump's chevrons. */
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

/**
 * Builds the hub level (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildStoryHub(): Level {
  const road = createSubtrack(siteRoad(), SITE.widthM, [], [], true);
  road.noLines = true;
  const mine = myPitch();
  const props = [...parkProps(), ...(FIX.flyfields ? [] : fieldTrees())];
  return {
    id: 'storyhub', name: STORY_HUB_NAME, base: SURFACES.grassShort, subtrack: road,
    lanes: lanes(), zones: zones(), bumps: prepBumps([{ kind: 'table', x: -20, y: SITE.y1,
      rot: 0, len: 3, wid: SITE.widthM, h: 0.1 }]),
    paint: paint(), boards: [], seams: false, cones: [], props, covers: COVERS,
    // (a static is a solid block: crashes, the AI and the walls read it so)
    solids: solidsFromProps(props.map((prop) => (prop.kind === 'static' ? { ...prop, kind: 'block' }
      : prop))), barriers: kerbs(), lamps: parkLamps(), bays: neighbourBays(),
    bushes: { every: 0, band: [0, 0], clear: 0, treeShare: 0,
      beds: [...hedgeBeds(), ...(FIX.flyfields ? [] : fieldHedgeBeds())] },
    spawn: { x: mine.noseX - 3, y: mine.y, heading: 0 },
    ...ground(),
  };
}
