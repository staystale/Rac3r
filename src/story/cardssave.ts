// story/cardssave.ts - THE OWN CARDS' LISTS IN THE SAVE (?owncards, story/owncards.ts): what the
// home and sponsor cards have told, read safely from anything. It imports only the homes table,
// so the save can read it.
import { LADDER } from './homes.ts';
import { guideIds } from './guides.ts';

/** What the own cards have told: homes, the last offers' ids, guides (none in an old save). */
export interface CardsTold { homes: string[]; offers: string[]; guides?: string[] }

// the most offer ids kept (an offer lives 3 days and at most 4 wait: this is many times that)
export const OFFERS_KEPT = 40;
const OFFER_SHAPE = /^o\d{1,8}$/;

/**
 * The cards-told lists from anything (a save code, an old save).
 * @param value the parsed value
 * @returns the lists, or undefined when there is none
 */
export function toCardsTold(value: unknown): CardsTold | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const homeIds = LADDER.map((each) => each.id);
  const list = (item: unknown): string[] => (Array.isArray(item) ? item.filter(
    (each): each is string => typeof each === 'string') : []);
  const guides = [...new Set(list(data.guides).filter((each) => guideIds().includes(each)))];
  return { homes: [...new Set(list(data.homes).filter((each) => homeIds.includes(each)))],
    offers: [...new Set(list(data.offers).filter((each) => OFFER_SHAPE.test(each)))]
      .slice(-OFFERS_KEPT), ...(Array.isArray(data.guides) ? { guides } : {}) };
}
