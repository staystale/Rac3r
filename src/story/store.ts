// story/store.ts - THE STORY STORE ON THE DEVICE (?story): one in-memory copy of the store, read
// from localStorage on first use and written at once on every change (the auto-save).
import { FIX } from '../core/fixes.ts';
import { CLOCK, DAY_S } from '../world/clock.ts';
import { STORE_KEY, emptyStore, gateOf, readStore, recordMissionPass, writeStore }
  from './save.ts';
import { earnArds } from './ards.ts';
import { earnAdvanced } from './advanced.ts';
import { bindOwnedHome, bindOwnedTrack } from './homes.ts';
import type { Gate, LicenceCard, StorySave, StoryStore } from './save.ts';

let held: StoryStore | null = null;
// (the homes table reads your home from the save through here)
bindOwnedHome(() => held?.save?.home);
bindOwnedTrack(() => held?.save?.carstleTrack);

const device = (): Storage | null => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};

/** @returns the store (read from the device the first time) */
export function storyStore(): StoryStore {
  if (!held) held = readStore(device());
  return held;
}

/**
 * Sets the save (null: none) and writes it.
 * @param save the new save
 */
export function setSave(save: StorySave | null): void {
  const store = storyStore();
  store.save = save;
  autoSave();
}

// what is told when the store is written (the home's tyre stacks follow the rack: game/hubrack.ts)
const watchers = new Set<() => void>();

/**
 * Asks to be told after every write of the store.
 * @param watcher called after each write; adding the same one again changes nothing
 */
export function watchStore(watcher: () => void): void {
  watchers.add(watcher);
}

/** Writes the store as it is (after the save was changed in place). */
export function autoSave(): void {
  writeStore(device(), storyStore());
  watchers.forEach((watcher) => watcher());
}

/** The player left Story for the main menu: the Test mode gate opens (the Test Centre only). */
export function markBackedOut(): void {
  const store = storyStore();
  if (store.backedOut) return;
  store.backedOut = true;
  autoSave();
}

/** The player started the Test Centre missions in Story. */
export function markTried(): void {
  const save = storyStore().save;
  if (!save || save.tried) return;
  save.tried = true;
  autoSave();
}

/** @returns the game day now (whole days of the global clock; 0 while the clock is off) */
export function gameDay(): number {
  return Math.floor(CLOCK.globalS / DAY_S);
}

/**
 * A mission was passed (?story, with a Story save): it is written down, and the driving test
 * earns the driving licence, the third ARDS circuit the ARDS licence.
 * @param missionId the mission
 * @returns a licence was earned just now
 */
export function recordPass(missionId: string): boolean {
  const save = FIX.story ? storyStore().save : null;
  if (!save) return false;
  const isEarned = recordMissionPass(save, missionId, FIX.licacc ? gameDay() : null);
  const isArds = earnArds(save, missionId);
  const isAdvanced = FIX.advlicence && earnAdvanced(save, missionId);
  autoSave();
  return isEarned || isArds || isAdvanced;
}

/**
 * The Story save's view of the Test Centre (null: ?story off or no save, so nothing is ticked).
 * @returns the mission ids passed and whether the driving licence is held
 */
export function missionProgress(): { done: string[]; hasLicence: boolean } | null {
  const save = FIX.story ? storyStore().save : null;
  return save ? { done: save.done, hasLicence: save.licences.includes('driving') } : null;
}

/** @returns what the main menu does with TEST MODE ('open' with ?story off) */
export function testGate(): Gate {
  return FIX.story ? gateOf(true, storyStore()) : 'open';
}

/**
 * ?resultskept: whether the pending record the DEVICE holds now is another one or none (another tab
 * settled these results). With no storage nothing else could have.
 * @param pendingId the pending record this copy holds
 * @returns true when the device no longer holds that record
 */
export function isPendingGone(pendingId: string): boolean {
  const storage = device();
  if (!storage) return false;
  try {
    const raw = JSON.parse(storage.getItem(STORE_KEY) || 'null');
    return raw?.save?.pending?.id !== pendingId;
  } catch {
    return false;
  }
}

/** Reads the store from the device again (what another tab wrote replaces the held copy). */
export function reloadStore(): void {
  held = readStore(device());
}

/** Forgets the in-memory copy (tests). */
export function dropHeld(): void {
  held = emptyStore();
}

/**
 * The driving licence's card (?licacc): the save's, or (a licence held from before the switch) a
 * fresh one dated today and kept.
 * @returns the card, or null (?licacc off, no save, or no driving licence)
 */
export function licenceCard(): LicenceCard | null {
  const save = FIX.licacc ? storyStore().save : null;
  if (!save || !save.licences.includes('driving')) return null;
  if (!save.card) {
    save.card = { helmet: 0, visor: 0, day: gameDay() };
    autoSave();
  }
  return save.card;
}

/**
 * Keeps the helmet and visor picks on the licence card.
 * @param helmet index into the colour table
 * @param visor index into the colour table
 */
export function setCardColours(helmet: number, visor: number): void {
  const card = licenceCard();
  if (!card) return;
  card.helmet = helmet;
  card.visor = visor;
  autoSave();
}
