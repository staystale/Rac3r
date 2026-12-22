// ai/trafficStyle.ts - THE TRAFFIC'S STYLE: the mix of vehicles and the way they drive, one small
// object on the traffic's context (ai/trafficCtx.ts TrafficCtx.style). DEFAULT_TRAFFIC_STYLE is
// today's traffic exactly (every number below is the constant it replaced); a Story highway run
// hands the traffic another (story/highwayrun.ts), every other mode keeps the default.
// The preset numbers are PROPOSALS for the owner.

/** The weight multipliers by class (1 = as the roster has it); the rig's scales its share. */
export interface TrafficMix { van: number; rig: number; bus: number; quick: number }

/** How the traffic drives. */
export interface TrafficDriving {
  cruiseKmh: number;   // km/h added to every cruise speed
  fastShare: number; fastKmh: [number, number];   // the share of quicker drivers, and their speed
  headway: number; gap0: number;   // following: gap0 + headway x speed, m (headway in s)
  laneChange: number;   // the chance of a lane change for no reason, per decision
  overtake: number;   // the chance a blocked car goes round on the wrong side
  indicateS: number; latV: number;   // s of indicating before a lane change, m/s sideways
}

/** The traffic's style. */
export interface TrafficStyle { mix: TrafficMix; driving: TrafficDriving }

export const DEFAULT_TRAFFIC_STYLE: TrafficStyle = {
  mix: { van: 1, rig: 1, bus: 1, quick: 1 },
  driving: { cruiseKmh: 0, fastShare: 0.2, fastKmh: [125, 150], headway: 1.1, gap0: 5,
    laneChange: 0.004, overtake: 0.3, indicateS: 1.3, latV: 0.9 },
};

// the vehicles of each class (the rig is a trailer's tractor, dealt by ai/trafficRig.ts)
const VAN_IDS = ['transfit-van', 'transfit-lwb', 'transfit-swb', 'transfit-custom',
  'sprintah-w906'];
const BUS_IDS = ['routemonster', 'skool-bus', 'adl-enviro400'];
const QUICK_IDS = ['lambo-awd', 'muscle-rwd', 'focust-st', 'em3-e46', 'lanced-evo6',
  'civvic-fk8'];

/**
 * A style made from the default with parts changed.
 * @param mix the mix parts to change
 * @param driving the driving parts to change
 * @returns the style
 */
const styleOf = (mix: Partial<TrafficMix>, driving: Partial<TrafficDriving>): TrafficStyle => ({
  mix: { ...DEFAULT_TRAFFIC_STYLE.mix, ...mix },
  driving: { ...DEFAULT_TRAFFIC_STYLE.driving, ...driving },
});

/** The presets a highway version may name. */
export const TRAFFIC_STYLES: Record<string, TrafficStyle> = {
  Mvan: styleOf({ van: 6 }, {}),
  Mrig: styleOf({ rig: 2.5 }, {}),
  Mbus: styleOf({ bus: 30 }, {}),
  Mquick: styleOf({ quick: 8 }, { fastShare: 0.35 }),
  Dslow: styleOf({}, { cruiseKmh: -15, fastShare: 0.05, headway: 1.6, overtake: 0.15 }),
  Dfast: styleOf({}, { cruiseKmh: 10, fastShare: 0.4, fastKmh: [135, 165], headway: 0.8,
    gap0: 4 }),
  Dsudden: styleOf({}, { laneChange: 0.02, overtake: 0.5, indicateS: 0.5, latV: 1.4 }),
};

/**
 * A preset by name.
 * @param name the preset (a key of TRAFFIC_STYLES), or '' for today's traffic
 * @returns the style
 */
export const trafficStyleOf = (name: string): TrafficStyle =>
  TRAFFIC_STYLES[name] ?? DEFAULT_TRAFFIC_STYLE;

/**
 * The weights of a vehicle table with the style's class multipliers applied; the table itself
 * when every multiplier is 1.
 * @param table the vehicles and their weights
 * @param mix the style's mix
 * @returns the table to pick from
 */
export function mixed(table: [string, number][], mix: TrafficMix): [string, number][] {
  if (mix.van === 1 && mix.bus === 1 && mix.quick === 1) return table;
  const times = (vehId: string) => VAN_IDS.includes(vehId) ? mix.van
    : BUS_IDS.includes(vehId) ? mix.bus : QUICK_IDS.includes(vehId) ? mix.quick : 1;
  return table.map(([vehId, weight]) => [vehId, weight * times(vehId)]);
}
