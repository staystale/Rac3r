// world/levels/homes/build.ts - THE ONE BUILDER OF EVERY HOME (?story + ?storyhub; docs/specs/
// story-hub.md, home-scenes.md): a HomeScene in, the level out - the game's own renderer draws it
// from above. The level is never in TRACK SELECT (menu/tracks.ts leaves it out) and never raced:
// the hub scene (game/hubscene.ts) parks your vehicle on its stand and holds the camera there.
import { SURFACES } from '../../surfaces.ts';
import { createSubtrack } from '../../subtrack.ts';
import { startLapAt } from '../../lapstart.ts';
import { solidsFromProps } from '../../barriers.ts';
import { prepBumps } from '../../terrain.ts';
import { lineSteps } from '../tcgeo.ts';
import { fieldHedgeBeds, fieldTrees, fieldZones } from '../storyhubdress.ts';
import { FAR_EXIT_X_M, FLOOR_HALF_X_M, FLOOR_HALF_Y_M, PUBLIC } from '../storyhubmap.ts';
import { FIX } from '../../../core/fixes.ts';
import { planLamps } from '../../lampplan.ts';
import { homeLearners } from './traffic.ts';
import { houseNumberNow } from '../../../story/homes.ts';
import type { Level, Lane, Prop, Solid } from '../../types.ts';
import type { HomeScene } from './scene.ts';

/** The level's name. */
export const HOME_NAME = 'HOME';

// the props that are solid blocks (crashes, the AI and the walls read them so)
const SOLID_KINDS = new Set(['static', 'flats', 'binstore', 'house', 'shed', 'greenhouse', 'keep',
  'roundtower', 'stonewall', 'pillar', 'portico', 'fountain']);
// ?carstle: the castle's stone is rock to hit (the rock-heavy crash layer), not the silent block
const STONE_KINDS = new Set(['keep', 'roundtower', 'stonewall']);
// m: a lap's lamp keeps this far from the yard's own
const LAMP_APART_M = 6;

/**
 * The roads other than the home's own: the exit and (not with ?flyfields) the public road.
 * @param scene the home
 * @returns the lanes
 */
function lanes(scene: HomeScene): Lane[] {
  const { fromX, y, widthM } = scene.exit;
  // (one straight piece: the fields are cut back from each of its pieces in turn)
  if (FIX.flyfields) return [{ pts: [[fromX, y], [FAR_EXIT_X_M, y]], width: widthM,
    surface: SURFACES.tarmac }];
  return [
    { pts: lineSteps([fromX, y], [PUBLIC.x, y], 2), width: widthM, surface: SURFACES.tarmac },
    { pts: lineSteps([PUBLIC.x, -PUBLIC.halfM], [PUBLIC.x, PUBLIC.halfM], 4),
      width: PUBLIC.widthM, surface: SURFACES.tarmac },
  ];
}

/**
 * The ground the level lies on: the park and the farmland the older fly lands over, or
 * (?flyfields) the park alone, its edge open to the countryside's fields.
 * @param scene the home
 * @returns the level's floor fields
 */
function ground(scene: HomeScene): Pick<Level, 'bounds' | 'floor' | 'isParkInFields'> {
  if (FIX.flyfields) {
    const { x0, x1, y0, y1 } = scene.floor;
    return { bounds: scene.floor, floor: Math.max(-x0, x1, -y0, y1), isParkInFields: true };
  }
  return {
    bounds: { x0: -FLOOR_HALF_X_M, x1: FLOOR_HALF_X_M, y0: -FLOOR_HALF_Y_M, y1: FLOOR_HALF_Y_M },
    floor: Math.max(FLOOR_HALF_X_M, FLOOR_HALF_Y_M) };
}

/**
 * The scene's number plate when ?houseplate is on: without digits until the menu gives them
 * (game/hubscene.ts setHousePlate).
 * @param scene the home
 * @returns the prop (none when off)
 */
function plateOf(scene: HomeScene): Prop[] {
  const { plate } = scene;
  return FIX.houseplate && plate ? [{ kind: 'houseplate', x: plate.x, y: plate.y,
    label: String(houseNumberNow() || ''), s: plate.dotM ?? 0.3 }] : [];
}

/**
 * What ?carstle adds to a home whose road is a track: its kerbs on the road, the lap line, the
 * dressing, and when it is driven the gate across the lane out and the car's grid.
 * @param scene the home
 * @param isDriven the driven level
 * @returns the road and the extra props, barriers, boards, cones and spawn
 */
function trackParts(scene: HomeScene, isDriven: boolean) {
  const { track } = scene;
  const made = createSubtrack(scene.road.pts(), scene.road.widthM, track?.sectors ?? [],
    track?.dress.kerbs ?? [], true);
  const road = track ? startLapAt(made, track.lapLine[0], track.lapLine[1]) : made;
  road.noLines = true;
  const shut = isDriven ? track : undefined;
  return { road, props: [...(shut ? shut.gatePosts : []), ...(track ? [track.dress.gantry] : [])],
    barriers: shut ? shut.gateBarriers : [], boards: track?.dress.boards ?? [],
    cones: track?.dress.cones ?? [],
    spawn: shut ? shut.grid : { x: scene.stand.noseX - 3, y: scene.stand.y, heading: 0 } };
}

/**
 * The props' solids: the solid kinds as plain blocks, and with ?carstle the castle's stone as
 * rock (so a hit has the rock sound).
 * @param props the level's props
 * @returns the solids
 */
function solidsOf(props: Prop[]): Solid[] {
  const asBlock = (prop: Prop): Prop => (SOLID_KINDS.has(prop.kind) ? { ...prop, kind: 'block' }
    : prop);
  if (!FIX.carstle) return solidsFromProps(props.map(asBlock));
  const stone = props.filter((prop) => STONE_KINDS.has(prop.kind));
  return [...solidsFromProps(props.filter((prop) => !STONE_KINDS.has(prop.kind)).map(asBlock)),
    ...solidsFromProps(stone.map(asBlock)).map((solid): Solid => ({ ...solid, kind: 'rock' }))];
}

/**
 * The track's lamps: the yard's own, and the lap's (world/lampplan.ts, the circuits' plan) where
 * the track says a lamp may stand.
 * @param level the level (its own lamps are the yard's)
 * @param lampOk whether a lamp may stand at a place
 * @returns all the lamps
 */
function withLapLamps(level: Level, lampOk: (atX: number, atY: number) => boolean): Prop[] {
  const own = level.lamps || [];
  const lap = planLamps({ ...level, lamps: [] }).filter((lamp) => lampOk(lamp.x, lamp.y)
    && own.every((mine) => Math.hypot(mine.x - lamp.x, mine.y - lamp.y) > LAMP_APART_M));
  return [...own, ...lap];
}

/**
 * Builds a home's level (on first use: world/load.ts buildLevel).
 * @param scene the home
 * @param isDriven ?carstle: the level the track is driven on: the lane out shut by its gate, the
 *   car on the grid behind the lap line (the same scene, drawn the same)
 * @returns the level
 */
export function buildHomeLevel(scene: HomeScene, isDriven = false): Level {
  const parts = trackParts(scene, isDriven);
  const props = [...scene.props(), ...plateOf(scene), ...parts.props,
    ...(FIX.flyfields ? [] : fieldTrees())];
  const level: Level = {
    id: isDriven ? scene.levelId + '-track' : scene.levelId, name: isDriven ? 'THE CARSTLE'
      : HOME_NAME, base: SURFACES.grassShort, subtrack: parts.road,
    lanes: lanes(scene), zones: [...scene.zones(), ...(FIX.flyfields ? [] : fieldZones())],
    bumps: prepBumps(scene.bumps()),
    paint: scene.paint(), boards: parts.boards, seams: false, cones: parts.cones, props,
    covers: scene.covers,
    solids: solidsOf(props),
    barriers: [...scene.barriers(), ...parts.barriers], lamps: scene.lamps(), bays: scene.bays(),
    bushes: { every: 0, band: [0, 0], clear: 0, treeShare: 0,
      beds: [...scene.hedge(), ...(FIX.flyfields ? [] : fieldHedgeBeds())] },
    spawn: parts.spawn,
    ...ground(scene),
    ...(FIX.homepass && scene.traffic ? { learners: homeLearners(scene.traffic) } : {}),
  };
  if (FIX.carstle && scene.track) level.lamps = withLapLamps(level, scene.track.lampOk);
  return level;
}
