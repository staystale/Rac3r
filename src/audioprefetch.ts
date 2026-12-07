// audioprefetch.ts - THE MENU RACE'S SOUNDS, FETCHED BEFORE THE FIRST TAP (owner 12-06: "menu
// sound is there, but upon first loading, it seems to not play immediately"). A browser lets no
// sound PLAY before a tap, but fetching needs no gesture, so as the menu shows its race the files
// it needs start coming in, in the order it needs them, as bytes (audiosamples.ts fetchBytes, the
// one cache): the manifest, the demo car's engine, the road sounds (the rain first), the engines
// of other cars in the field. The first tap makes the context and decodes them from memory. Low
// priority, so the page's own loading goes first.
import { fetchManifest, prefetchSound } from './audiosamples.ts';
import type { SoundManifest } from './audiosamples.ts';
import { SOUND_BASE, engineLevelOf } from './audionew.ts';
import { roadFilesInOrder } from './audioroad.ts';
import { isMoreSounds, sfxFilesOf } from './audiosfx.ts';
import { familyOfCar, variantFor } from './enginefamily.ts';

// at most this many other engine banks (each about 0.54 MB): the commonest in the field first; the
// nearest few cars are heard, the rest load at the tap as before
export const PREFETCH_AI_BANKS = 3;

/** A car as the prefetch reads it. */
interface SoundCar { spec: { id: string; cyl?: number }; levels?: { engine?: number } | null }

/**
 * The files of one engine bank (a family's variant: its loops, one-shots and turbo).
 * @param man the manifest
 * @param famId the family
 * @param varId the variant
 * @returns the files under assets/sound/
 */
export function bankFiles(man: SoundManifest, famId: string, varId: string): string[] {
  const variant = man.families[famId]?.variants[varId];
  if (!variant) return [];
  const shots = variant.shots ?? man.shots;
  return [...variant.files.on, ...variant.files.off, ...shots.gear, ...shots.blowoff, ...shots.pops,
    man.turbo[varId].file];
}

/**
 * The engine banks the field uses, the commonest first (the player's car excluded).
 * @param cars the other cars
 * @param skip the key of the player's bank
 * @returns [family, variant] pairs
 */
function fieldBanks(cars: SoundCar[], skip: string): [string, string][] {
  const counts = new Map<string, number>();
  for (const car of cars) {
    const family = familyOfCar(car.spec.id, car.spec.cyl);
    const key = family + ' ' + variantFor(family, engineLevelOf(car));
    if (key !== skip) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((one, two) => two[1] - one[1]).slice(0, PREFETCH_AI_BANKS)
    .map(([key]) => key.split(' ') as [string, string]);
}

/**
 * Starts fetching the menu race's sounds, in order: the manifest, the demo car's engine, the road
 * (the rain first), then the field's engines. Nothing is decoded here (there is no context yet).
 * @param player the camera car of the menu race
 * @param field the other cars of the race
 * @returns when the last file is in (never rejects)
 */
export async function prefetchMenuSounds(player: SoundCar, field: SoundCar[]): Promise<void> {
  try {
    const man = await fetchManifest(SOUND_BASE, true);
    // the menu family's clicks (?moresounds=1) come first: the very first taps are heard
    if (isMoreSounds()) {
      const sfx = Object.entries(await sfxFilesOf()).filter(([name]) => name.startsWith('menu-'));
      await prefetchSound(SOUND_BASE, sfx.map(([, rel]) => rel));
    }
    const family = familyOfCar(player.spec.id, player.spec.cyl);
    const variant = variantFor(family, engineLevelOf(player));
    await prefetchSound(SOUND_BASE, bankFiles(man, family, variant));
    await prefetchSound(SOUND_BASE, roadFilesInOrder(man));
    for (const [fam, vari] of fieldBanks(field, family + ' ' + variant)) {
      await prefetchSound(SOUND_BASE, bankFiles(man, fam, vari));
    }
  } catch { /* the sounds load at the first tap, as before */ }
}
