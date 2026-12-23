// world/edgeground.ts - THE BOX'S EDGE UNDER THE WHEELS: past the floor's edge the kerb (a hump
// you ride over), the grass verge and the gravel run-off, graded deeper toward the fence
// (world/bounds.ts). Not used with ?openedge: the floor runs on into the countryside
// (world/countryground.ts).
import { SURFACES, VERGE_W, TRAP_STEPS, SURFACE_TRAP } from "./surfaces.ts";
import { dampSurface } from "./wet.ts";
import { WEATHER } from "./weather.ts";
import {
  KERB_H, KERB_RIDGE, KERB_RIDGE_L, KERB_W, RUNOFF_W, RUNOFF_ROUGH,
} from "./bounds.ts";
import type { Ground } from "./types.ts";

/**
 * Height noise for a surface, from its own `rough`: two incommensurate frequencies (no sine
 * look), long wavelengths for a 120 Hz sim at 45 m/s.
 * @param x world x, m
 * @param y world y, m
 * @param rough the surface's roughness amplitude, m
 * @returns the height, m
 */
export function roughAt(x: number, y: number, rough: number): number {
  if (!rough) return 0;
  return rough * (Math.sin(x * 0.9) * Math.sin(y * 1.2) + 0.6 * Math.sin(x * 2.1 + y * 1.7));
}

/**
 * The ground in the kerb, the verge or the run-off.
 * @param x world x, m
 * @param y world y, m
 * @param overX m past the floor's x edge (negative inside)
 * @param overY m past the floor's y edge (negative inside)
 * @param over the larger of the two, more than -KERB_W
 * @returns its height and surface
 */
export function boxEdgeGround(x: number, y: number, overX: number, overY: number,
  over: number): Ground {
  // --- THE KERB. A HUMP, not a step: zero at the inner lip, KERB_H at the crest, back to zero at
  // the outer edge. sin^2 so both ends are smooth — a discontinuity here is an infinite ground
  // velocity, and the suspension would answer with an infinite load.
  if (over <= 0) {
    const depth = (over + KERB_W) / KERB_W;
    const hump = Math.sin(Math.PI * depth);
    // ridges run ALONG the edge, so their phase comes from whichever axis is not the dominant one
    const along = overX > overY ? y : x;
    return {
      h: KERB_H * hump * hump + KERB_RIDGE * hump * Math.sin((along / KERB_RIDGE_L) * Math.PI * 2),
      surface: dampSurface(SURFACES.kerb, WEATHER.wetness),
    };
  }

  // --- the grass verge: your one chance to gather it up
  if (over <= VERGE_W) {
    return { h: roughAt(x, y, SURFACES.grass.rough),
      surface: dampSurface(SURFACES.grass, WEATHER.wetness) };
  }

  // --- the gravel trap, graded deeper toward the fence
  const deep = Math.min(1, (over - VERGE_W) / (RUNOFF_W - VERGE_W));
  const band = Math.min(TRAP_STEPS - 1, Math.floor(deep * TRAP_STEPS));
  return { h: roughAt(x, y, RUNOFF_ROUGH),
    surface: dampSurface(SURFACE_TRAP[band], WEATHER.wetness) };
}
