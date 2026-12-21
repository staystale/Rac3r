// story/store.ts - THE STORY STORE ON THE DEVICE (?story): one in-memory copy of the store, read
// from localStorage on first use and written at once on every change (the auto-save).
import { FIX } from '../core/fixes.ts';
import { emptyStore, gateOf, readStore, recordMissionPass, writeStore } from './save.ts';
import type { Gate, StorySave, StoryStore } from './save.ts';

let held: StoryStore | null = null;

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
  writeStore(device(), store);
}

/** Writes the store as it is (after the save was changed in place). */
export function autoSave(): void {
  writeStore(device(), storyStore());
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

/**
 * A mission was passed (?story, with a Story save): it is written down, and the driving test
 * earns the driving licence.
 * @param missionId the mission
 * @returns the licence was earned just now
 */
export function recordPass(missionId: string): boolean {
  const save = FIX.story ? storyStore().save : null;
  if (!save) return false;
  const isEarned = recordMissionPass(save, missionId);
  autoSave();
  return isEarned;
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

/** Forgets the in-memory copy (tests). */
export function dropHeld(): void {
  held = emptyStore();
}
