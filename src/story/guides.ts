// story/guides.ts - THE ONE-TIME HOW-TO CARDS OF THE HOMES (?homegarage, story/owncards.ts): what a
// home has that needs a word the first time you own one, as data. A guide is told once, on a card
// of its own at the hub, and kept in the save (save.cards.guides). Another is one more row here.
// Pure data, no imports: the save reads it.

/** One how-to card: its id (kept in the save), its two lines and the homes that have the thing. */
export interface Guide { id: string; title: string; line: string; homes: string[] }

/** Every guide, in the order they are told. */
export const GUIDES: readonly Guide[] = [
  { id: 'garage', title: 'YOUR GARAGE', line: 'TAP IT FOR YOUR TYRES',
    homes: ['detached', 'mansion', 'carstle'] },
];

/** @returns the ids of every guide */
export const guideIds = (): string[] => GUIDES.map((guide) => guide.id);
