// physics/limiter.ts - SPEED LIMITERS (owner 11-23: "yes, limited where real cars have
// them. Remove them when they're upgraded, potentially"): a road car whose maker limits its top
// speed electronically has the engine's torque faded out over 1 % of it round that speed, as its
// rev limiter is (physics/loads.ts) - not a wall: a downhill or a tow still runs past it. The limit
// x the car's mods.topLimit (1: as built; an upgrade lifts it - Infinity removes it).
// Sourced (tools/lib/realfigures.mjs): the BMWs' and Volvo's and the Focus ST's 250 km/h, the
// Tesla Model 3 Long Range's 233 (its makers' published, limited tops).

/** km/h a car's maker limits it to, by roster id (no entry: no limiter). */
export const LIMITERS: Record<string, number> = {
  'em3-e46': 250,       // BMW M3 E46: 250 km/h limited
  'hatch-rwd': 250,     // BMW M135i F20: 250 km/h limited
  'estate-4x4': 250,    // Volvo V70 R: 250 km/h limited
  'focust-st': 250,     // Ford Focus ST Mk4: 250 km/h limited
  'tesla-m3': 233,      // Tesla Model 3 Long Range AWD: 233 km/h (145 mph) limited
  'suzooki-capuchino': 137,   // Suzuki Cappuccino (UK): 85 mph governed (What Car 1994)
  'honder-beet': 135,   // Honda Beat: 135 km/h limited (the kei cars' agreement)
  'volvoh-fh460': 90,   // Volvo FH: the EU 90 km/h lorry limiter (Directive 92/6/EEC)
  'adl-enviro400': 100,   // the UK coach limiter; the bus operators set their own (EST)
  'nissun-350zed': 250,   // Nissan 350Z (UK): 250 km/h limited
  'toyoter-soopra': 250,   // Toyota Supra Mk4 TT (UK): 250 km/h limited
  'bmv-em5': 250,   // BMW M5 E39: 250 km/h limited
  'kamass-4326': 90,   // kamass-4326: governed (EST)
  // Toyota Hilux 2.8 D-4D: 175 km/h (109 mph, auto-data; EST that it is a limiter)
  'toyoter-hylux': 175,
  'smurt-roadstar': 175,   // Smart Roadster: 175 km/h limited
  'ordi-arrs4avant': 250,   // Audi RS 4 Avant B5: 250 km/h electronically limited (Wikipedia)
};

// the share of the limit over which the torque fades to nothing (centred on the limit: a car held
// to it settles there, within a km/h)
const FADE_SHARE = 0.01;

/**
 * The share of its torque a limited car's engine may give at a road speed: 1 below its limit's
 * fade, 0 at the limit (no limiter: 1).
 * @param car the car (its spec's id, its mods' topLimit)
 * @param car.spec its spec
 * @param car.spec.id its roster id (an AI car's '#n' stripped)
 * @param car.mods its mods
 * @param car.mods.topLimit the limit's multiplier
 * @param speedMs its speed, m/s
 * @returns 0..1
 */
export function limiterCut(car: { spec: { id: string }; mods: { topLimit?: number } },
  speedMs: number): number {
  const kph = LIMITERS[String(car.spec.id).split('#')[0]];
  if (!kph) return 1;
  const limitMs = kph / 3.6 * (car.mods.topLimit ?? 1);
  // (an upgrade's Infinity takes the limiter off: Infinity / Infinity below would be NaN)
  if (!Number.isFinite(limitMs)) return 1;
  const top = limitMs * (1 + FADE_SHARE / 2);
  return Math.max(0, Math.min(1, (top - speedMs) / (limitMs * FADE_SHARE)));
}
