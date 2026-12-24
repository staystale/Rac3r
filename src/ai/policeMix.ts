// ai/policeMix.ts - the police's share by the road's scenery: how often a police car is put on the
// road (ai/trafficPolice.ts) and whether a star sends one after you.
import type { TrafficCtx } from './trafficCtx.ts';

// THE POLICE BY SCENERY (owner 11-21: "too many police on the other levels - countryside nearly
// none, Deaf Valley some, Stockholm the most, at today's level"; the shares passed, and the
// chases a heat sends scaled too): every police chance above and below times its scenery's share
// (the road's theme; none: the countryside)
const COP_MIX: Record<string, number> = { countryside: 0.1, canyon: 0.4, city: 1 };

/**
 * The police's share on this road, by its scenery (COP_MIX).
 * @param ctx the traffic
 * @returns 0..1
 */
export const copMix = (ctx: TrafficCtx): number =>
  COP_MIX[ctx.level?._cfg?.theme ?? 'countryside'] ?? 1;

/**
 * Whether a chaser due to be sent from behind is sent: by its scenery's share (owner 11-21:
 * "scale the heat-sent chases by the same shares"), rolled once for each star.
 * @param ctx the traffic
 * @returns it is
 */
export const copSends = (ctx: TrafficCtx): boolean => ctx.rnd() < copMix(ctx);
