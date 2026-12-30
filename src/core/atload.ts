// core/atload.ts - THE READERS OF THE SWITCHES (?name=1, ?name=5, ?name=0.3; or NAME=1 for the node
// tools), as the page loads: core/fixes.ts lists the switches.
import { envValue } from './debug.ts';
import { STANDARD } from './standard.ts';

/**
 * A setting's text: the page's ?name=, else NAME= for the node tools, else '1' in a page for a
 * switch that is part of the game (core/standard.ts). ?standard=0 leaves those off too: the tools
 * compare the pictures under the switches that way (tools/renderhash.mjs).
 * @param name the setting
 * @returns the text, or null when absent
 */
function textAtLoad(name: string): string | null {
  const where = (globalThis as { location?: { search?: string } }).location;
  const params = new URLSearchParams((where && where.search) || '');
  const given = params.get(name) ?? envValue(name.toUpperCase());
  const isStandard = !!where && STANDARD.has(name) && params.get('standard') !== '0';
  return given ?? (isStandard ? '1' : null);
}

/**
 * A switch read as this module loads: the circuits are traced as their level modules load,
 * before main.ts copies the settings in. The page's ?name=1, or NAME=1 for the node tools.
 * @param name the switch
 * @returns true when on
 */
export function atLoad(name: string): boolean {
  return textAtLoad(name) === '1';
}

/**
 * A whole number read as the page loads (?name=5, or NAME=5 for the node tools), 0 when absent.
 * @param name the parameter
 * @returns the number, 0 or more
 */
export function numberAtLoad(name: string): number {
  return Math.max(0, Math.floor(Number(textAtLoad(name)) || 0));
}

/**
 * A word read as the page loads (?name=flat, or NAME=flat for the node tools), '' when absent.
 * @param name the parameter
 * @returns the word, lower case
 */
export function wordAtLoad(name: string): string {
  const where = (globalThis as { location?: { search?: string } }).location;
  const text = new URLSearchParams((where && where.search) || '').get(name)
    ?? envValue(name.toUpperCase());
  return /^[a-z]{1,12}$/i.test(text ?? '') ? String(text).toLowerCase() : '';
}

/**
 * A decimal read as the page loads (?name=0.3, or NAME=0.3 for the node tools).
 * @param name the parameter
 * @param fallback the value when it is absent or not a number
 * @returns the number
 */
export function decimalAtLoad(name: string, fallback: number): number {
  const where = (globalThis as { location?: { search?: string } }).location;
  const text = new URLSearchParams((where && where.search) || '').get(name)
    ?? envValue(name.toUpperCase());
  const value = text === null || text === undefined || text === '' ? NaN : Number(text);
  return Number.isFinite(value) ? value : fallback;
}
