// namefilter.ts - THE NAME CHECK (?names): what the player may call themselves. Length 1-14,
// letters, digits and spaces only, and nothing rude: the text is folded (lower case, spaces, dots,
// dashes and underscores gone, leetspeak undone, repeated letters collapsed) and matched against
// the safety list (nameblock.ts). A word inside an innocent one (Scunthorpe, Hancock) passes.
import { BLOCK_ANYWHERE, BLOCK_WHOLE, INNOCENT } from './nameblock.ts';

/** Longest name, in letters. */
export const NAME_MAX = 14;

/** What the check said: the cleaned name, or why not. */
export type NameVerdict = { ok: true; name: string } | { ok: false; why: NameWhy };
/** Why a name was turned down. */
export type NameWhy = 'empty' | 'long' | 'chars' | 'rude';

/** What the menu shows for each reason (it never says which word). */
export const NAME_WHY_TEXT: Record<NameWhy, string> = {
  empty: 'TYPE A NAME',
  long: 'TOO LONG · ' + NAME_MAX + ' MAX',
  chars: 'LETTERS, NUMBERS AND SPACES ONLY',
  rude: 'THAT NAME IS NOT ALLOWED',
};

const LEET: Record<string, string> = { '0': 'o', '3': 'e', '4': 'a', '5': 's', '7': 't',
  '@': 'a', '$': 's', '!': 'i', '|': 'i', '+': 't' };

/** The same letters with every run of one letter cut to a single letter. */
function collapse(text: string): string {
  return text.replace(/(.)\1+/g, '$1');
}

/** The same letters with every run longer than two cut to two. */
function capTwo(text: string): string {
  return text.replace(/(.)\1{2,}/g, '$1$1');
}

/** The letters, a digit or symbol undone (a 1 is an i or an l: the two readings). */
function unleet(text: string, one: string): string {
  return text.replace(/[03457@$!|+]|1/g, (sym) => sym === '1' ? one : LEET[sym] ?? sym);
}

/** The text without its accents, lower case. */
function fold(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Whether a block word sits in the text, outside any innocent word. */
function hasBlocked(text: string): boolean {
  let plain = text, flat = collapse(text);
  for (const word of INNOCENT) {
    plain = plain.split(word).join('|');
    flat = flat.split(collapse(word)).join('|');
  }
  return BLOCK_ANYWHERE.some((word) => plain.includes(word)
    || (collapse(word).length > 2 && flat.includes(collapse(word))));
}

/** The words of the name: its pieces, each run of one-letter pieces joined (a s s -> ass). */
function pieces(text: string): string[] {
  const out: string[] = [];
  for (const piece of text.split(/[^a-z0-9]+/)) if (piece) out.push(piece);
  return out;
}

/** Whether a whole-word block word is the name or any run of its words joined. */
function hasBlockedWord(words: string[]): boolean {
  for (let from = 0; from < words.length; from++) {
    let joined = '';
    for (let last = from; last < Math.min(words.length, from + 5); last++) {
      joined += words[last];
      const forms = [capTwo(joined), collapse(joined)];
      if (BLOCK_WHOLE.some((word) => forms[0] === word
        || (forms[1] === word && collapse(word) === word))) return true;
    }
  }
  return false;
}

/**
 * Whether the text holds a swear word, slur or hateful word, however it is spaced, dotted,
 * repeated or spelled with digits and symbols.
 * @param text any text
 * @returns true when it is rude
 */
export function isRude(text: string): boolean {
  const base = fold(text);
  for (const one of ['i', 'l']) {
    const mapped = unleet(base, one);
    if (hasBlockedWord(pieces(mapped))) return true;
    if (hasBlocked(mapped.replace(/[^a-z0-9]/g, ''))) return true;
  }
  return hasBlocked(base.replace(/[^a-z0-9]/g, ''));
}

/**
 * Checks a name the player typed.
 * @param raw the typed text
 * @returns the cleaned name (spaces trimmed and joined), or why it was turned down
 */
export function checkName(raw: string): NameVerdict {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (!name) return { ok: false, why: 'empty' };
  if (name.length > NAME_MAX) return { ok: false, why: 'long' };
  if (isRude(name)) return { ok: false, why: 'rude' };
  if (!/^[A-Za-z0-9 ]+$/.test(name)) return { ok: false, why: 'chars' };
  return { ok: true, name };
}
