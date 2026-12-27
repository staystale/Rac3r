// story/ranks.ts - THE PLAYER'S RANK (?ranks; owner 12-27): a name for how much rep you have, shown
// beside the REP on the home strip. By rep alone, so it can also fall. The words are the ones the
// rivals' skill levels use, weakest first. Pure: no save, no DOM.

/** The ranks, lowest first: the rep each begins at. THE OWNER'S FIGURES. */
export const RANKS: { name: string; rep: number }[] = [
  { name: 'NOBODY', rep: 0 }, { name: 'ROOKIE', rep: 150 }, { name: 'AMATEUR', rep: 400 },
  { name: 'SEMI-PRO', rep: 700 }, { name: 'PRO', rep: 900 }, { name: 'VETERAN', rep: 1100 },
  { name: 'EXPERT', rep: 1350 },
];

/**
 * @param rep the player's rep (below nought: a nobody)
 * @returns the rank's name
 */
export const rankOf = (rep: number): string =>
  (RANKS.filter((rank) => rep >= rank.rep).pop() ?? RANKS[0]).name;
