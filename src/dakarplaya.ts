// dakarplaya.ts - A DRIED SALT LAKE'S PALE CRUST (dakar-6): Level.patches (the engine's
// own spots of another ground look, as the oases') laid as big overlapping ellipses on a jittered
// grid over the ground within reach of the route, drawn as the 'playa' look (the concrete texture
// in salt colours: render/ground/art.ts) over the level's own hardpan - the same surface, so the
// grip is the dirt's and no new physics exists. The gaps and edges between the ellipses show the
// desert's own ground, so the crust ends in ragged shores, never a line.
import { SURFACES } from './world/surfaces.ts';
import { FIX } from './core/fixes.ts';
import type { Build } from './dakarlib.ts';

/** the look the patches are drawn with (render/ground/art.ts). */
const PLAYA_ART = 'playa';
/** how much a patch's size varies either way (a share of the theme's size). */
const SIZE_VARY = 0.3;
/** the grid's jitter, a share of its step either way. */
const JITTER_SHARE = 0.5;
/** the route is sampled every this many points when asking how near it is. */
const ROUTE_SAMPLE_EVERY = 4;

/**
 * Lays the playa's patches, when the stage's theme has one.
 * @param build the stage so far (its patches grow)
 */
export function layPlaya(build: Build): void {
  const spec = build.theme.playa;
  if (!spec) return;
  const { rand, route, patches } = build;
  const allX = route.map((point) => point.x), allY = route.map((point) => point.y);
  const west = Math.min(...allX) - spec.reachM, east = Math.max(...allX) + spec.reachM;
  const north = Math.min(...allY) - spec.reachM, south = Math.max(...allY) + spec.reachM;
  // (?saltsplit: a dried lake's bed is the salt lake ground)
  const ground = FIX.saltsplit ? SURFACES.saltlake : SURFACES.salt;
  const sampled = route.filter((point, index) => index % ROUTE_SAMPLE_EVERY === 0);
  for (let gridX = west; gridX < east; gridX += spec.stepM) {
    for (let gridY = north; gridY < south; gridY += spec.stepM) {
      const spotX = gridX + (rand() - 0.5) * spec.stepM * 2 * JITTER_SHARE;
      const spotY = gridY + (rand() - 0.5) * spec.stepM * 2 * JITTER_SHARE;
      const near = sampled.some((point) => Math.hypot(point.x - spotX, point.y - spotY)
        < spec.reachM);
      if (!near) continue;
      patches.push({ x: spotX, y: spotY, w: spec.widthM * (1 + (rand() - 0.5) * 2 * SIZE_VARY),
        h: spec.heightM * (1 + (rand() - 0.5) * 2 * SIZE_VARY), surface: ground,
        rot: rand() * Math.PI, art: PLAYA_ART });
    }
  }
}
