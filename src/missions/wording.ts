// missions/wording.ts - WHICH WORDING OF A LINE IS SAID: the one rule for the teacher, the
// examiner and the instructor. A cue holds one wording or several; the pick is random, never the
// one the same cue used last (a retry hears another), and not one of the last few said when there
// is a choice. No game imports: the node tools run it.

/** The words of a cue: one wording, or several that mean the same. */
export type Wordings = string | readonly string[];

// the last wordings said, of any cue, that a pick keeps away from
const RECENT_COUNT = 3;

/** What one voice remembers from run to run. */
export interface WordMemory {
  recent: string[];
  lastOf: Map<string, string>;   // a cue (its first wording) -> the wording it used last
}

/** @returns a memory with nothing said yet */
export const newWordMemory = (): WordMemory => ({ recent: [], lastOf: new Map() });

/** @returns every wording of a cue, as a list */
export const allWordings = (words: Wordings): readonly string[] =>
  (typeof words === 'string' ? [words] : words);

/**
 * Picks the wording to say now and remembers it.
 * @param words the cue's wordings
 * @param memory what this voice said before (changed)
 * @param random a 0..1 source (the sounds' own, never the sim's; a seeded one in the checks)
 * @returns the wording
 */
export function pickWording(words: Wordings, memory: WordMemory, random: () => number): string {
  const all = allWordings(words), last = memory.lastOf.get(all[0]);
  const others = all.filter((text) => text !== last);
  const fresh = others.filter((text) => !memory.recent.includes(text));
  const from = fresh.length ? fresh : others.length ? others : all;
  const text = from[Math.floor(random() * from.length) % from.length];
  memory.lastOf.set(all[0], text);
  memory.recent.push(text);
  if (memory.recent.length > RECENT_COUNT) memory.recent.shift();
  return text;
}
