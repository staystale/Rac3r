// render/watersound.ts - THE SOUND OF WATER SPLASHES (?watersplash; owner picks 12-08). The visual
// is render/watersplash.ts; this puts its sounds on the same frames:
//  - PUDDLE: one splash (puddle-1 or -2 at random) per wheel the moment it enters standing liquid
//    at a speed that throws spray, louder the faster (SPEED_DB down at the spray's slowest), by the
//    distance law for another car's;
//  - CRAWL: your wheels in water at a walking pace (under the bow wave's speed): the crawl-5 loop,
//    by how many wheels are in and a hump over the speed;
//  - FORD: a long wade (three wheels in for WADE_S) at speed: the ford bed (audiowaterbed.ts: the
//    crawl loop alone until the owner picks the ford sound).
// The liquid's colour already shows what it is; milk, fuel and oil use the same sounds.
import { emitWater } from './watersplash.ts';
import type { WaterPuff } from './watersplash.ts';
import type { RenderWheel } from './types.ts';
import type { ParticleCtx } from './particles.ts';
import { setWaterBed, sfx, sfxRandom } from '../audiosfx.ts';

// m/s: the bow wave's speed (watersplash.ts SLOW_MPS)
const SLOW_MPS = 5.5;
// dB a puddle splash is quieter at the slowest spray than at full speed
const SPEED_DB = 12;
// the crawl: its level rises from CRAWL_FROM_MPS to full at CRAWL_FULL_MPS and falls to nothing by
// CRAWL_OFF_MPS
const CRAWL_FROM_MPS = 0.8, CRAWL_FULL_MPS = 2.5, CRAWL_OFF_MPS = 7;
// s of three wheels in water before a wade at speed is a ford
const WADE_S = 1.2;
let wadeS = 0;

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
 * @param wheels its four wheels
 * @param wallDt wall-clock frame time, s
 */
export function emitWaterAndSound(put: WaterPuff, ctx: ParticleCtx,
  car: { x: number; y: number; vx: number; vy: number; heading: number }, wheels: RenderWheel[],
  wallDt: number): void {
  const cam = ctx.cam, isOther = ctx.state.aiThrowing;
  const distM = Math.hypot(car.x - cam.x, car.y - cam.y);
  const wheelsIn = emitWater(put, car, wheels, wallDt, (full: number) => {
    sfx('puddle', { variant: Math.floor(sfxRandom() * 2), distM: isOther ? distM : 0,
      gainDb: -SPEED_DB * (1 - full) });
  });
  if (isOther) return;
  const speed = Math.hypot(car.vx, car.vy);
  wadeS = wheelsIn >= 3 ? wadeS + wallDt : 0;
  const share = wheelsIn / 4;
  const crawl = unit((speed - CRAWL_FROM_MPS) / (CRAWL_FULL_MPS - CRAWL_FROM_MPS))
    * unit((CRAWL_OFF_MPS - speed) / (CRAWL_OFF_MPS - CRAWL_FULL_MPS));
  setWaterBed('crawl', share * crawl);
  setWaterBed('ford', wadeS > WADE_S && speed >= SLOW_MPS ? share * unit((speed - 4) / 4) : 0);
}
