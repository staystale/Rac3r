// story/savecode.ts - THE SAVE CODE of a Story save (story/save.ts): the text to copy out and paste
// back, with a copy of the player's name and race number. A pasted code is never trusted: its check
// is read first, then migrate() and sanitise() rebuild every field. Pure: no DOM; node tests it
// (tools/storysavecheck.mjs). docs/specs/story-stage1.md.
import { checkName } from '../namefilter.ts';
import { SAVE_VERSION, migrate, sanitise } from './save.ts';
import type { StorySave } from './save.ts';

// characters: the longest code taken (checked before any decoding)
export const CODE_MAX = 120000;
// a code's head: R3SB<version> - the payload in BASE32 (capitals and digits only: a phone that
// copies the code in capitals, or a player who types it, cannot break it); the older R3S<version>
// codes (base64url, case matters) are still read
const PREFIX = 'R3SB' + SAVE_VERSION + '-';

/**
 * FNV-1a, 32 bits, as 8 hex digits: catches a cut or mistyped paste (not a secret).
 * @param text the text
 * @returns the check
 */
export function checkOf(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

// Crockford's base32 alphabet (no I, L, O or U: read as 1, 1, 0 and V when pasted)
const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const BASE32_LOOKALIKE: Record<string, string> = { I: '1', L: '1', O: '0', U: 'V' };

/** @returns the text's UTF-8 bytes as base32 (capitals and digits) */
const toBase32 = (text: string): string => {
  let bits = 0, count = 0, out = '';
  for (const byte of new TextEncoder().encode(text)) {
    bits = (bits << 8) | byte;
    count += 8;
    while (count >= 5) {
      count -= 5;
      out += BASE32[(bits >> count) & 31];
    }
    bits &= (1 << count) - 1;
  }
  return count > 0 ? out + BASE32[(bits << (5 - count)) & 31] : out;
};

/** @returns the text of a base32 payload, any case (throws on a letter that is not base32) */
const fromBase32 = (text: string): string => {
  let bits = 0, count = 0;
  const bytes: number[] = [];
  for (const raw of text.toUpperCase()) {
    const value = BASE32.indexOf(BASE32_LOOKALIKE[raw] ?? raw);
    if (value < 0) throw new Error('not base32');
    bits = (bits << 5) | value;
    count += 5;
    if (count >= 8) {
      count -= 8;
      bytes.push((bits >> count) & 255);
    }
    bits &= (1 << count) - 1;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes));
};

const fromBase64Url = (text: string): string => {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
};

/** The player's identity a code carries a copy of (the profile keeps the real ones). */
export interface Identity { name?: string; raceNum?: number }

/**
 * The identity in a parsed code: the name through the name filter again (a code can be edited by
 * hand, so a refused name never gets in), the number a whole 1-99.
 * @param raw the parsed code
 * @returns the identity
 */
function identityOf(raw: unknown): Identity {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const verdict = typeof data.name === 'string' ? checkName(data.name) : null;
  const num = typeof data.num === 'number' ? Math.floor(data.num) : 0;
  return { name: verdict && verdict.ok ? verdict.name : undefined,
    raceNum: num >= 1 && num <= 99 ? num : undefined };
}

/**
 * The save code of a save.
 * @param save the save
 * @param identity the player's name and race number (a copy goes in the code)
 * @returns the code: R3SB1-payload-check, capitals and digits only
 */
export function encodeSave(save: StorySave, identity: Identity = {}): string {
  const body = { ...(sanitise(save) ?? save), name: identity.name, num: identity.raceNum };
  const payload = toBase32(JSON.stringify(body));
  return PREFIX + payload + '-' + checkOf(payload).toUpperCase();
}

/** Why a code was turned down. */
export type CodeWhy = 'empty' | 'long' | 'prefix' | 'chars' | 'check' | 'json' | 'shape'
  | 'old' | 'newer';
/** What the menu says for each reason. */
export const CODE_WHY_TEXT: Record<CodeWhy, string> = {
  empty: 'PASTE A CODE FIRST',
  long: 'THAT CODE IS TOO LONG',
  prefix: 'NOT A RAC3R SAVE CODE',
  chars: 'THE CODE HAS WRONG CHARACTERS',
  check: 'THE CODE IS CUT OR MISTYPED',
  json: 'THE CODE CANNOT BE READ',
  shape: 'THE CODE IS NOT A SAVE',
  old: 'THAT CODE IS TOO OLD TO READ',
  newer: 'THAT CODE IS FROM A NEWER GAME',
};

/**
 * Reads an R3SB (base32) code, already in capitals. Never throws.
 * @param code the code
 * @returns the save, or why not
 */
function decodeBase32Code(code: string):
  { save: StorySave; identity: Identity } | { why: CodeWhy } {
  const parts = code.split('-');
  if (!/^R3SB\d{1,3}$/.test(parts[0])) return { why: 'prefix' };
  if (parts.length !== 3) return { why: 'check' };
  const [, payload, check] = parts;
  if (checkOf(payload) !== check.toLowerCase()) return { why: 'check' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase32(payload));
  } catch {
    return { why: 'json' };
  }
  const found = migrate(parsed);
  return 'save' in found ? { save: found.save, identity: identityOf(parsed) } : found;
}

/**
 * Reads a pasted code. Never throws; the text is never trusted past sanitise().
 * @param text what was pasted
 * @returns the save, or why not
 */
export function decodeSave(text: string):
  { save: StorySave; identity: Identity } | { why: CodeWhy } {
  const code = String(text ?? '').replace(/\s+/g, '');
  if (!code) return { why: 'empty' };
  if (code.length > CODE_MAX) return { why: 'long' };
  if (!code.toUpperCase().startsWith('R3S')) return { why: 'prefix' };
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return { why: 'chars' };
  if (/^R3SB/i.test(code)) return decodeBase32Code(code.toUpperCase());
  const parts = code.split('-');
  // (a base64url payload can hold '-', so the check is the last part and the head the first)
  const head = parts[0], check = parts[parts.length - 1];
  const payload = parts.slice(1, -1).join('-');
  if (!/^R3S\d{1,3}$/.test(head)) return { why: 'prefix' };
  if (parts.length < 3) return { why: 'check' };
  if (checkOf(payload) !== check) return { why: 'check' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(fromBase64Url(payload));
  } catch {
    return { why: 'json' };
  }
  const found = migrate(parsed);
  return 'save' in found ? { save: found.save, identity: identityOf(parsed) } : found;
}
