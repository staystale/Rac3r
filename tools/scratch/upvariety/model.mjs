// upvariety/model.mjs - the PROPOSED level -> mods path, built OVER the game's own levelMods (src/carlevels.ts), so every
// number not changed by the proposal is the game's. prof null = today's rules (all ceilings 10).
import { levelMods, levelsOf, stockLevels, rallyLevels, hasRallyBox } from '../../../src/carlevels.ts';
import { profileOf } from './profiles.mjs';
const RACE_BUILDS = { 'saxo-vtr': 'saxo-kit', 'cleo-rs200': 'cleo-cup', 'fiester-mk7': 'rx-super', 'civvic-fk8': 'civvic-btcc' };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** The road car's race-build ENGINE level (an anchor the climb passes through), or null. */
export function anchorLevel(id) {
  const rally = rallyLevels(id);
  if (rally) return rally.engine;
  const b = RACE_BUILDS[id];
  return b ? stockLevels(b).engine : null;
}
/** The profile of a car, ceilings raised to its race build (a BUILD car reaches its build by design). */
export function profFor(id) {
  const p = profileOf(id); if (!p) return null;
  const b = rallyLevels(id) || (RACE_BUILDS[id] ? stockLevels(RACE_BUILDS[id]) : null);
  if (!b) return { ...p, build: false };
  return { ...p, build: true, eng: Math.max(p.eng, b.engine), body: Math.max(p.body, b.body), susp: Math.max(p.susp, b.suspension), dt: Math.max(p.dt, b.drivetrain) };
}
/** Ceilings of a car under a profile (today: 10 each). */
export const ceilings = (prof) => prof ? { engine: prof.eng, body: prof.body, suspension: prof.susp, drivetrain: prof.dt, quality: 10 }
  : { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 };
/** Levels wanted, clamped to the ceilings (never lowered below what is asked if under the ceiling). */
export function fit(id, want, prof) {
  const c = ceilings(prof), stock = stockLevels(id), out = {};
  for (const s of Object.keys(c)) out[s] = Math.min(want[s] ?? stock[s], Math.max(c[s], stock[s]));
  return out;
}
/** mods at levels; prof null = today. */
export function modsAt(id, lv, prof) {
  const today = levelMods(id, levelsOf(id, lv));
  if (!prof) return today;
  const stock = stockLevels(id);
  const out = { ...today };
  // ENGINE
  const hi = Math.max(prof.eng, stock.engine);
  // the Fiester RX is an engine SWAP (454 kW at level 9): its power path stays as the game has it
  if (id !== 'fiester-mk7' && lv.engine > stock.engine && hi > stock.engine) {
    const L = Math.min(lv.engine, hi), aL = anchorLevel(id);
    if (aL && aL > stock.engine && aL <= hi) {
      const aP = levelMods(id, levelsOf(id, { engine: aL })).power;
      if (L <= aL || hi === aL) out.power = levelMods(id, levelsOf(id, { engine: L })).power;
      else { const pMax = Math.max(prof.pwr, aP * 1.04 ** (hi - aL)); out.power = aP * (pMax / aP) ** ((L - aL) / (hi - aL)); }
    } else out.power = prof.pwr ** ((L - stock.engine) / (hi - stock.engine));
  }
  const base = String(id).split('#')[0];
  out.topLimit = lv.engine > stock.engine ? Infinity : 1;
  if (out.power > 1) out.finalDrive = hasRallyBox(base, lv.drivetrain) ? today.finalDrive : out.power ** (-1 / 3);
  // BODY weight: a stripped shell, the profile's share by bodyMax (rally mass floor kept where today's applies)
  const rally = rallyLevels(id);
  if (!(rally && lv.body >= rally.body)) {
    const bHi = Math.max(prof.body, stock.body);
    out.mass = lv.body > stock.body && bHi > stock.body ? 1 - prof.strip * (Math.min(lv.body, bHi) - stock.body) / (bHi - stock.body) : today.mass;
  }
  // SUSPENSION grip: the share of the ladder's gain (today 0.5)
  if (lv.suspension > stock.suspension) { out.gripLat = 1 + (prof.share / 0.5) * (today.gripLat - 1); out.gripLong = out.gripLat; }
  return out;
}
