// traffic.js — HIGHWAY TRAFFIC (requirement: dumb, slightly SLOW TRAFFIC, RECYCLED when overtaken
// and off screen - the vehicle randomised and moved to the front, or replaced, whichever is most
// efficient; CRASHABLE cars WITH DAMAGE; NOT racing, just driving; GENTLY AVOIDING; LANE CHANGING;
// traffic in EVERY MODE and a SLIDER in test mode for DENSITY).
//
// Every traffic car is a REAL car (vehicle.ts step, the same clamps, damage, rollover and contacts
// as you and the AI), driven by a dumb LANE DRIVER: pure pursuit on its lane line (+ a small
// sideways lean away from you when you are alongside), a cruise speed of 90-110 km/h (the left lane
// slowest), FOLLOWING whatever is ahead in its path (traffic, you, the AI) at ~1 s, and braking
// hard when the time to a collision gets short. LANE CHANGES: indicate first, then drift across —
// to overtake a slower car (right, else rarely left), back to the left when it is clear (keep
// left), and now and then for no reason. A car TOO DAMAGED stops with its hazards on.
// RECYCLING: a car OUT OF VIEW (main.ts passes the renderer's real screen test) and well behind you
// is REPLACED by a fresh random car (model + colour) ahead, off the top; one far ahead (you
// stopped) comes back from behind. A new car is always placed OFF SCREEN and never near another car
// in that lane. Positions are absolute road distances, so the window moving needs nothing.
// Measured: tools/trafficcheck.mjs.
import { PER_LANE } from "./ai/trafficCtx.ts";
import { DEFAULT_TRAFFIC_STYLE } from "./ai/trafficStyle.ts";
import type { TrafficStyle } from "./ai/trafficStyle.ts";
import type { TrafficCtx } from "./ai/trafficCtx.ts";
import { clearAround, clearSpan, resetTraffic } from "./ai/trafficReset.ts";
import { stepTraffic } from "./ai/trafficStep.ts";
import { clearLoadCars, dropWreck, stepWrecks } from "./ai/trafficDrop.ts";
import { parkBays, parkHome, parkYard, stepParked } from "./ai/trafficParked.ts";
import { startRoam, stepRoam } from "./ai/trafficRoam.ts";
import type { StepArgs } from "./ai/trafficStep.ts";
import type { HighwayLevel } from "./ai/types.ts";
import { clearPolice, ordersOf, putAway } from "./ai/trafficPolice.ts";
import { noteFlash } from "./ai/trafficYield.ts";
import type { AiCar } from "./ai/types.ts";

export { PER_LANE };

/** The highway traffic: the factory makes one context and returns the traffic object. */
export function createTraffic({ rnd = Math.random } = {}) {
  const ctx: TrafficCtx = {
    rnd, style: DEFAULT_TRAFFIC_STYLE, baseStyle: DEFAULT_TRAFFIC_STYLE, list: [], level: null,
    want: 0, placed: 0, recycled: 0, visHits: 0, cars: [], ourSide: [],
  };
  return {
    cars: ctx.cars,
    // what the racers read (not the other carriageway's)
    ourSide: ctx.ourSide,
    // (the style: the mix and the driving of this run's traffic; none = today's)
    reset: (nextLevel: HighwayLevel | null, density: number,
      style: TrafficStyle = DEFAULT_TRAFFIC_STYLE) => {
      ctx.style = ctx.baseStyle = style;
      ctx.lifeMinute = undefined;
      resetTraffic(ctx, nextLevel, density);
    },
    step: (dt: number, args: StepArgs) => {
      stepWrecks(ctx, dt, ctx.level?._hw?.q?.s);
      stepParked(ctx, dt, [args.player, ...(args.others || [])], args.visible);
      // (the roaming learner cars: the traffic's second path type)
      if (ctx.roam) stepRoam(ctx, dt, args.player as never,
        args.visible as ((x: number, y: number) => boolean) | undefined);
      stepTraffic(ctx, dt, args);
    },
    clearAround: (x: number, y: number, radius: number, keepPolice = false) => clearAround(ctx,
      x, y, radius, keepPolice),
    clearSpan: (fromS: number, toS: number) => clearSpan(ctx, fromS, toS),
    // a driverless car put on the road (a transporter's: ai/trafficDrop.ts)
    dropWreck: (pose: Parameters<typeof dropWreck>[1], carId?: string) =>
      dropWreck(ctx, pose, carId),
    clearLoadCars: () => clearLoadCars(ctx),
    // the real cars standing in a level's bays (ai/trafficParked.ts)
    parkBays: (bays: Parameters<typeof parkBays>[1]) => parkBays(ctx, bays),
    // the cars of your home, outside it (?homecars)
    parkHome: (stands: Parameters<typeof parkHome>[1]) => parkHome(ctx, stands),
    // the same cars in a level that is driven (the Carstle's track)
    parkYard: (stands: Parameters<typeof parkYard>[1]) => parkYard(ctx, stands),
    get parked() { return ctx.parked || []; },
    get standing() { return ctx.standing || []; },
    // the roaming learner cars of a level: started once its bays are parked
    startRoam: (level: Parameters<typeof startRoam>[1], share?: number) =>
      startRoam(ctx, level, share),
    roamWorld: () => ctx.roam ?? null,
    get list() { return ctx.list; }, get want() { return ctx.want; },
    // the police's orders (the heats, the suspects), the police chasing a driver gone
    // (its bust; none given: every police car), a traffic driver busted put away
    police: () => ordersOf(ctx),
    clearPolice: (target: object | null = null) => clearPolice(ctx, target),
    putAway: (car: object) => putAway(ctx, car),
    // you flashed your lights (ai/trafficYield.ts)
    noteFlash: (player: AiCar, you: { s: number; off: number }, clock: number) =>
      noteFlash(ctx, player, you, clock),
    stats: () => ({
      live: ctx.cars.length, want: ctx.want, placed: ctx.placed, recycled: ctx.recycled,
      gone: ctx.gone ?? 0, stuckOut: ctx.stuckOut ?? 0, stuckSeen: ctx.stuckSeen ?? 0,
      rigsMade: ctx.rigsMade ?? 0, rigsRefused: ctx.rigsRefused ?? 0,
      visHits: ctx.visHits,
    }),
  };
}
export type Traffic = ReturnType<typeof createTraffic>;
