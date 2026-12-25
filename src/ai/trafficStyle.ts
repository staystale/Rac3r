// ai/trafficStyle.ts - THE TRAFFIC'S STYLE: the mix of vehicles and the way they drive, one small
// object on the traffic's context (ai/trafficCtx.ts TrafficCtx.style). DEFAULT_TRAFFIC_STYLE is
// today's traffic exactly (every number below is the constant it replaced); a Story highway run
// hands the traffic another (story/highwayrun.ts), every other mode keeps the default.
// The preset numbers are PROPOSALS for the owner.
import { FIX } from '../core/fixes.ts';
import { DRUNK_MIX } from './trafficQuirk.ts';

/** The weight multipliers by class (1 = as the roster has it); the rig's scales its share, and
 * the caravans' asks for cars towing caravans (ai/trafficTow.ts). */
export interface TrafficMix { van: number; rig: number; bus: number; quick: number;
  caravan: number }

/** How the traffic drives. */
export interface TrafficDriving {
  cruiseKmh: number;   // km/h added to every cruise speed
  fastShare: number; fastKmh: [number, number];   // the share of quicker drivers, and their speed
  headway: number; gap0: number;   // following: gap0 + headway x speed, m (headway in s)
  laneChange: number;   // the chance of a lane change for no reason, per decision
  overtake: number;   // the chance a blocked car goes round on the wrong side
  indicateS: number; latV: number;   // s of indicating before a lane change, m/s sideways
  driftShare: number;   // the share of new cars that weave across their lane (ai/trafficQuirk.ts)
  wobbleShare: number;   // the share that drive hesitantly: uneven speed, late lane decisions
  // how drunk the drunk drivers are: the shares slight, very, asleep (ai/trafficQuirk.ts)
  drunkMix: [number, number, number];
}

/** The traffic's style. */
export interface TrafficStyle { mix: TrafficMix; driving: TrafficDriving }

export const DEFAULT_TRAFFIC_STYLE: TrafficStyle = {
  mix: { van: 1, rig: 1, bus: 1, quick: 1, caravan: 1 },
  driving: { cruiseKmh: 0, fastShare: 0.2, fastKmh: [125, 150], headway: 1.1, gap0: 5,
    laneChange: 0.004, overtake: 0.3, indicateS: 1.3, latV: 0.9,
    driftShare: 0, wobbleShare: 0, drunkMix: DRUNK_MIX },
};

// the vehicles of each class (the rig is a trailer's tractor, dealt by ai/trafficRig.ts)
const VAN_IDS = ['transfit-van', 'transfit-lwb', 'transfit-swb', 'transfit-custom',
  'sprintah-w906'];
const BUS_IDS = ['routemonster', 'skool-bus', 'adl-enviro400'];
const QUICK_IDS = ['lambo-awd', 'muscle-rwd', 'focust-st', 'em3-e46', 'lanced-evo6',
  'civvic-fk8'];

/** A preset: the parts of the default it changes. */
interface Preset { mix?: Partial<TrafficMix>; driving?: Partial<TrafficDriving> }

/** The presets a highway version or the Test setup may name. */
export const TRAFFIC_PRESETS: Record<string, Preset> = {
  Mvan: { mix: { van: 6 } },
  Mrig: { mix: { rig: 2.5 } },
  Mbus: { mix: { bus: 30 } },
  Mcaravan: { mix: { caravan: 8 } },
  Mquick: { mix: { quick: 8 }, driving: { fastShare: 0.35 } },
  Dslow: { driving: { cruiseKmh: -15, fastShare: 0.05, headway: 1.6, overtake: 0.15 } },
  Dfast: { driving: { cruiseKmh: 10, fastShare: 0.4, fastKmh: [135, 165], headway: 0.8,
    gap0: 4 } },
  Dsudden: { driving: { laneChange: 0.02, overtake: 0.5, indicateS: 0.5, latV: 1.4 } },
  Ddrift: { driving: { driftShare: 0.35 } },
  Dwobble: { driving: { wobbleShare: 0.35 } },
};

/** The Test setup's MIX and DRIVING choices: the words and the preset each makes ('' = today's). */
export const MIX_CHOICES: [string, string][] = [['TODAY\'S', ''], ['MORE VANS', 'Mvan'],
  ['MORE LORRIES', 'Mrig'], ['MORE BUSES', 'Mbus'], ['MORE QUICK CARS', 'Mquick']];
export const DRIVING_CHOICES: [string, string][] = [['TODAY\'S', ''],
  ['SLOW AND STEADY', 'Dslow'], ['FAST', 'Dfast'], ['SUDDEN LANE CHANGES', 'Dsudden'],
  ['DRUNK DRIVERS', 'Ddrift'], ['HESITANT', 'Dwobble']];

// the plain words for each preset: who is on the road and how they drive
const PRESET_WORDS: Record<string, string> = { Mvan: 'LOTS OF VANS', Mrig: 'LOTS OF LORRIES',
  Mbus: 'LOTS OF BUSES', Mquick: 'QUICK CARS', Mcaravan: 'LOTS OF CARAVANS',
  Dslow: 'SLOW AND STEADY', Dfast: 'FAST', Dsudden: 'SUDDEN LANE CHANGES',
  Ddrift: 'DRUNK DRIVERS', Dwobble: 'HESITANT' };

/**
 * The drivers of a style in plain words, for a panel.
 * @param names the presets joined by '+' ('' = today's traffic)
 * @returns the words, e.g. "DRUNK DRIVERS" or "LOTS OF VANS · FAST"; "NORMAL" for today's
 */
export function driversWords(names: string): string {
  const words = names.split('+').map((name) => PRESET_WORDS[name]).filter(Boolean);
  return words.length ? words.join(' · ') : 'NORMAL';
}

/**
 * A style from presets.
 * @param names the presets' names joined by '+' ('' = today's traffic); later ones win
 * @returns the style
 */
export function trafficStyleOf(names: string): TrafficStyle {
  const parts = names.split('+').map((name) => TRAFFIC_PRESETS[name]).filter(Boolean);
  if (!parts.length) return DEFAULT_TRAFFIC_STYLE;
  return parts.reduce((style: TrafficStyle, part) => ({
    mix: { ...style.mix, ...part.mix }, driving: { ...style.driving, ...part.driving } }),
  DEFAULT_TRAFFIC_STYLE);
}

// ?stylemix: a class a style asks for (its multiplier at least FOCUS_MIX; the hour's and the
// season's shifts stay under it) is dealt as this share of the new vehicles. PROPOSALS for the
// owner: about a third, so a LOTS OF BUSES road shows several buses at once
const FOCUS_MIX = 2;
export const STYLE_SHARE: TrafficMix = { van: 0.35, rig: 0.35, bus: 0.35, quick: 0.35,
  caravan: 0.35 };

/**
 * The share of new vehicles a style deals a class, when it asks for the class by name.
 * @param mix the style's mix
 * @param cls the class
 * @returns 0..1, or null when the class is only weighted (or ?stylemix is off)
 */
export function styleShare(mix: TrafficMix, cls: keyof TrafficMix): number | null {
  return FIX.stylemix && mix[cls] >= FOCUS_MIX ? STYLE_SHARE[cls] : null;
}

/**
 * The weights of a vehicle table with the style's class multipliers applied; the table itself
 * when every multiplier is 1. With ?stylemix a class the style asks for by name is scaled to its
 * STYLE_SHARE of the table's weight instead.
 * @param table the vehicles and their weights
 * @param mix the style's mix
 * @returns the table to pick from
 */
export function mixed(table: [string, number][], mix: TrafficMix): [string, number][] {
  if (mix.van === 1 && mix.bus === 1 && mix.quick === 1) return table;
  const classOf = (vehId: string): 'van' | 'bus' | 'quick' | null => VAN_IDS.includes(vehId)
    ? 'van' : BUS_IDS.includes(vehId) ? 'bus' : QUICK_IDS.includes(vehId) ? 'quick' : null;
  const total = (cls: string) => table.reduce(
    (sum, [vehId, weight]) => sum + (classOf(vehId) === cls ? weight : 0), 0);
  const all = table.reduce((sum, [, weight]) => sum + weight, 0);
  const times = (vehId: string) => {
    const cls = classOf(vehId);
    if (!cls) return 1;
    const share = styleShare(mix, cls), own = total(cls);
    if (share === null || own <= 0 || own >= all) return mix[cls];
    return share * (all - own) / ((1 - share) * own);
  };
  return table.map(([vehId, weight]) => [vehId, weight * times(vehId)]);
}
