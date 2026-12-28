// story/eventmix.ts - THE DRIVER MIX OF AN EVENT (?eventmix; owner 12-24: "driver behaviour set per
// event, on top of the difficulty and still a career gradient"). An event's mix (story/events.ts:
// a base kind and some drivers of other kinds) is dealt to its field: each driver gets a KIND, a
// small table of offsets on the field's own dials (ai/tune.ts KindDials) - the career ramp still
// sets the field's centre. Which slots hold which kind is drawn from the event's deal seed (event,
// season, round), so a retry meets the same field.
import type { KindDials } from '../ai/tune.ts';
import type { DriverKind, DriverMix } from './events.ts';
import { isManner } from './packstyle.ts';

// each kind's offsets on the dials, as the dials' own units (0..1); LOCALS are the neutral kind.
// Aggression and risk make a driver dive for gaps and lean on you (ai/racecraft.ts attacks,
// ai/driverTraffic.ts gap sizes); none of the dials makes a driver run into a car ahead on a
// straight
export const KIND_DIALS: Record<DriverKind, KindDials> = {
  AMATEURS: { skill: -0.1, risk: -0.05, aggression: -0.05, defence: -0.1, mistakes: 0.08 },
  LOCALS: {},
  AGGRESSIVE: { aggression: 0.25, risk: 0.08, defence: 0.05, mistakes: 0.02 },
  DIRTY: { skill: -0.03, aggression: 0.35, risk: 0.1, defence: 0.15, mistakes: 0.05 },
  PROS: { skill: 0.12, risk: 0.05, aggression: 0.05, defence: 0.1, mistakes: -0.08 },
  HOTHEADS: { skill: -0.05, aggression: 0.3, risk: 0.2, defence: -0.05, mistakes: 0.1 },
  VETERANS: { skill: 0.08, risk: -0.03, aggression: -0.05, defence: 0.2, mistakes: -0.08 },
};

/**
 * Each driver's kind: the mix's extras in slots drawn from the seed, the rest the base kind.
 * @param driverMix the event's mix
 * @param count the field's size
 * @param seed the deal's seed (event, season, round)
 * @returns the kind of each driver, by place in the field
 */
export function kindsOfField(driverMix: DriverMix, count: number, seed: number): DriverKind[] {
  const kinds: DriverKind[] = Array(count).fill(driverMix.base);
  // (a seeded shuffle of the places: a small linear generator)
  let state = (Math.floor(seed) * 48271 + 7) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const places = Array.from({ length: count }, (unused, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [places[i], places[swap]] = [places[swap], places[i]];
  }
  let next = 0;
  for (const [kind, many] of driverMix.extra) {
    // (?packstyle: the single rough drivers are the event's style now)
    if (isManner(kind)) continue;
    for (let done = 0; done < many && next < count; done++) kinds[places[next++]] = kind;
  }
  return kinds;
}

/**
 * The per-driver dial offsets of an event's field (AiTune.kinds).
 * @param driverMix the event's mix
 * @param count the field's size
 * @param seed the deal's seed
 * @returns the offsets by place, null for a driver of the neutral kind
 */
export function kindDialsOfField(driverMix: DriverMix, count: number, seed: number):
(KindDials | null)[] {
  return kindsOfField(driverMix, count, seed).map((kind) => (
    Object.keys(KIND_DIALS[kind]).length && !isManner(kind) ? KIND_DIALS[kind] : null));
}
