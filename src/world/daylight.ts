// The LIGHT LEVEL of the world: how dark it is, 0 (full day) to 1 (the darkest night). The night
// layer (render/light.ts) draws it and the field's headlights follow it (game/sim.ts). The game
// clock sets it (world/clock.ts setSky); the ?night= test tool fixes it instead.

// darkness at and above which the AI and traffic run their headlights, as drivers do at dusk
export const HEADLIGHTS_ON_DARKNESS = 0.35;

/** The light level: darkness 0..1 and the colour of the dark, 'r,g,b'. */
export const DAYLIGHT = { darkness: 0, rgb: '4,8,22' };

// LIGHTNING (?soundtwins, the thunder's twin): two pixel steps of the sky lifting, wall time: a
// strong one, a gap, a weaker one. [from s, until s, level]; the night layer (render/light.ts)
// lets the dark through by the level at night and washes the day white by a little.
const BOLT_STEPS = [[0, 0.09, 1], [0.21, 0.32, 0.7]];
let boltAtMs = -1e9;

/**
 * Starts a lightning flash now.
 * @param nowMs wall clock, ms
 */
export function startLightning(nowMs: number): void {
  boltAtMs = nowMs;
}

/**
 * How strong the lightning is now.
 * @param nowMs wall clock, ms
 * @returns 0 (none) .. 1
 */
export function lightningLevel(nowMs: number): number {
  const since = (nowMs - boltAtMs) / 1000;
  if (since < 0 || since > BOLT_STEPS[BOLT_STEPS.length - 1][1]) return 0;
  for (const [from, until, level] of BOLT_STEPS) {
    if (since >= from && since < until) return level;
  }
  return 0;
}

/**
 * Sets how dark the world is.
 * @param level darkness, 0 (day) to 1 (the darkest night)
 */
export function setDarkness(level: number): void {
  DAYLIGHT.darkness = Math.max(0, Math.min(1, level));
}

/**
 * Sets the sky from the game clock (world/clock.ts): how dark, and the colour of the dark.
 * @param sky darkness 0..1 and the colour, 'r,g,b'
 */
export function setSky(sky: { darkness: number; rgb: string }): void {
  setDarkness(sky.darkness);
  DAYLIGHT.rgb = sky.rgb;
}

/**
 * Whether a driver would have the headlights on in this light.
 * @returns true from dusk on
 */
export function headlightsWanted(): boolean {
  return DAYLIGHT.darkness >= HEADLIGHTS_ON_DARKNESS;
}
