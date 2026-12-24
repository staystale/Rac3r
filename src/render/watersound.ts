// render/watersound.ts - THE SOUND OF WATER SPLASHES (owner picks 12-08). The visual
// is render/watersplash.ts; this puts its sounds on the same frames:
//  - PUDDLE: one splash (puddle-1 or -2 at random) per wheel the moment it enters standing liquid
//    at a speed that throws spray, louder the faster (SPEED_DB down at the spray's slowest), by the
//    distance law for another car's;
//  - CRAWL: your wheels in water at a walking pace (under the bow wave's speed): the crawl-5 loop,
//    by how many wheels are in and a hump over the speed;
//  - FORD (owner 12-08, "sounds probably B4"): a wade (two wheels in, held 0.25 s) at speed:
//    the ford bed (audiowaterbed.ts) swelling as you go in, the entry splashes of the wheels, a run
//    of lower splashes about every RUN_GAP_S while two wheels stay in, and an exit splash as the
//    last wheel leaves a ford you had waded for FORD_MIN_S.
// The liquid's colour already shows what it is; milk, fuel and oil use the same sounds.
import { emitWater } from './watersplash.ts';
import type { WaterPuff } from './watersplash.ts';
import type { RenderWheel } from './types.ts';
import type { ParticleCtx } from './particles.ts';
import { isTrailerBody } from '../world/wheels.ts';
import { setWaterBed, sfx, sfxRandom } from '../audiosfx.ts';

// m/s: the bow wave's speed (watersplash.ts SLOW_MPS)
const SLOW_MPS = 5.5;
// dB a puddle splash is quieter at the slowest spray than at full speed
const SPEED_DB = 12;
// the crawl: its level rises from CRAWL_FROM_MPS to full at CRAWL_FULL_MPS and falls to nothing by
// CRAWL_OFF_MPS
const CRAWL_FROM_MPS = 0.8, CRAWL_FULL_MPS = 2.5, CRAWL_OFF_MPS = 7;
// s of two wheels in (or held) before the run's first splash
const RUN_FROM_S = 0.15;
// s: the gap of the run's lower splashes (+-25 %); dB under the entry for the run (4 to 8), and the
// exit's; s a wade must last for its exit splash
const RUN_GAP_S = 0.5, RUN_DB = [4, 8], EXIT_DB = 3, FORD_MIN_S = 0.4;
// the bed swells from SWELL_FROM x to SWELL_TOP x over SWELL_UP_S, then settles to 1 x by
// SWELL_END_S
const SWELL_FROM = 0.75, SWELL_TOP = 1.25, SWELL_UP_S = 1.5, SWELL_END_S = 3;
let wadeS = 0, fordedS = 0, runClock = 0, wasIn = 0;

/**
 * The ford bed's swell over the time in the water.
 * @param inS s since three wheels were in
 * @returns the factor on the bed's level
 */
function swellOf(inS: number): number {
  if (inS < SWELL_UP_S) return SWELL_FROM + (SWELL_TOP - SWELL_FROM) * inS / SWELL_UP_S;
  return Math.max(1, SWELL_TOP - (SWELL_TOP - 1) * (inS - SWELL_UP_S) / (SWELL_END_S - SWELL_UP_S));
}

/** A value held between 0 and 1. */
const unit = (value: number) => Math.min(1, Math.max(0, value));

/**
 * This frame's water splashes and their sounds for one car.
 * @param put emits a puff into the pool
 * @param ctx the particle context (the camera is the listener; aiThrowing: another car's)
 * @param car the car
 * @param car.x world x
 * @param car.y world y
 * @param car.vx velocity x, m/s
 * @param car.vy velocity y, m/s
 * @param car.heading rad
 * @param car.spec its spec (a trailer's says so)
 * @param wheels its four wheels
 * @param wallDt wall-clock frame time, s
 */
export function emitWaterAndSound(put: WaterPuff, ctx: ParticleCtx,
  car: Parameters<typeof emitWater>[1] & { spec: object },
  wheels: RenderWheel[],
  wallDt: number): void {
  const cam = ctx.cam, isOther = ctx.state.aiThrowing;
  const distM = Math.hypot(car.x - cam.x, car.y - cam.y);
  const wheelsIn = emitWater(put, car, wheels, wallDt, (full: number) => {
    sfx('puddle', { variant: Math.floor(sfxRandom() * 2), distM: isOther ? distM : 0,
      gainDb: -SPEED_DB * (1 - full) });
  });
  // (the wade is your car's own: its trailer splashes, but shares none of the wade's state)
  if (isOther || isTrailerBody(car)) return;
  const speed = Math.hypot(car.vx, car.vy);
  wadeS = wheelsIn >= 2 ? wadeS + wallDt : 0;
  fordedS = Math.max(fordedS, wadeS);
  const share = wheelsIn / 4;
  const fast = unit((speed - SLOW_MPS) / (12 - SLOW_MPS));
  // (the run: lower splashes while three wheels stay in, by the speed and the wheels in)
  runClock -= wallDt;
  if (wheelsIn >= 2 && wadeS > RUN_FROM_S && speed >= SLOW_MPS && runClock <= 0) {
    runClock = RUN_GAP_S * (0.75 + 0.5 * sfxRandom());
    sfx('fordrun', { variant: Math.floor(sfxRandom() * 2), distM: 0, gainDb: -(RUN_DB[0]
      + (RUN_DB[1] - RUN_DB[0]) * sfxRandom()) - SPEED_DB * (1 - fast) + 20 * Math.log10(share) });
  }
  // (the exit: as the last wheel leaves a ford you had waded)
  if (wasIn > 0 && wheelsIn === 0 && fordedS >= FORD_MIN_S) {
    sfx('fordexit', { variant: 1, distM: 0, gainDb: -EXIT_DB - SPEED_DB * (1 - fast) });
  }
  if (wheelsIn === 0) fordedS = 0;
  wasIn = wheelsIn;
  const crawl = unit((speed - CRAWL_FROM_MPS) / (CRAWL_FULL_MPS - CRAWL_FROM_MPS))
    * unit((CRAWL_OFF_MPS - speed) / (CRAWL_OFF_MPS - CRAWL_FULL_MPS));
  setWaterBed('crawl', share * crawl);
  setWaterBed('ford', wheelsIn >= 2 && wadeS > RUN_FROM_S && speed >= SLOW_MPS
    ? share * unit((speed - 4) / 4) * swellOf(wadeS) : 0);
}
