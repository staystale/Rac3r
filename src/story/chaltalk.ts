// story/chaltalk.ts - THE CHALLENGER SPEAKS (?chaltalk; owner 12-28): once a challenge race has
// started, one of its rivals says a line in the box the teacher and the instructor use (its name
// where theirs stands), once, for a reading time. The lines are the game's dry voice; with several
// rivals one speaks for all. A retry gives another line. No DOM, no sound: node tests it
// (tools/challengecheck.mjs).
import { hashOf } from './challenge.ts';

/** What a challenger says: the line for one rival, and for several ("US"). */
interface Say { one: string; many: string }

// the lines (owner's two first), up to about 40 letters
export const SAYS: Say[] = [
  { one: "YOU THINK YOU'RE QUICK? PROVE IT.", many: "YOU THINK YOU'RE QUICK? PROVE IT." },
  { one: "YOU'RE TOO SLOW TO BEAT ME, LOSER.", many: "YOU'RE TOO SLOW TO BEAT US, LOSER." },
  { one: 'NICE CAR. SHAME ABOUT THE DRIVER.', many: 'NICE CAR. SHAME ABOUT THE DRIVER.' },
  { one: 'TRY TO KEEP UP.', many: 'TRY TO KEEP UP.' },
  { one: "I'LL WAIT FOR YOU AT THE FINISH.", many: "WE'LL WAIT FOR YOU AT THE FINISH." },
  { one: 'DID YOUR MUM DROP YOU OFF?', many: 'DID YOUR MUM DROP YOU OFF?' },
  { one: "HOPE YOU BROUGHT A MAP. YOU'LL BE ALONE.",
    many: "HOPE YOU BROUGHT A MAP. YOU'LL BE ALONE." },
  { one: 'LAST ONE HOME BUYS THE CHIPS.', many: 'LAST ONE HOME BUYS THE CHIPS.' },
  { one: "BLINK AND YOU'LL MISS ME.", many: "BLINK AND YOU'LL MISS US." },
  { one: "I'VE BEATEN BETTER. IN A VAN.", many: "WE'VE BEATEN BETTER. IN A VAN." },
];
// for a rematch with a challenger already beaten
export const REMATCH_SAYS: Say[] = [
  { one: 'LUCKY LAST TIME.', many: 'LUCKY LAST TIME.' },
  { one: 'NOT THIS TIME, PAL.', many: 'NOT THIS TIME, PAL.' },
];

// the line each challenge said last (this session), so a retry is never the same twice running
const lastSaid = new Map<string, number>();
// the tries of each challenge this session, so the draw moves on with each
const tries = new Map<string, number>();

/** What is waiting to be said: the speaker's name and the words. */
export interface Talk { name: string; text: string }

/**
 * The line a challenge's race opens with.
 * @param key the challenge's key
 * @param names the rivals' names (the first speaks)
 * @param isRematch the challenger was beaten before
 * @returns the name and the words
 */
export function lineFor(key: string, names: readonly string[], isRematch: boolean): Talk {
  const list = isRematch ? REMATCH_SAYS : SAYS, many = names.length > 1;
  const nth = (tries.get(key) ?? 0) + 1;
  tries.set(key, nth);
  let pick = hashOf(key + '#' + nth) % list.length;
  const last = lastSaid.get(key);
  if (pick === last) pick = (pick + 1) % list.length;
  lastSaid.set(key, pick);
  return { name: names[0] ?? 'RIVAL', text: many ? list[pick].many : list[pick].one };
}

// what the race now starting will say (none: not a challenge), when it was armed and first shown
let waiting: Talk | null = null, armedAtMs = 0, shownAtMs = 0;
// ms: a line armed for a race that never starts is dropped after this; one shown is dropped after
// the box has had its reading time (guideexaminer.ts readingMs, at most 7 s)
const ARMED_MS = 120000, SHOWN_MS = 8000;

/** @param talk what the race now being launched says once it starts (null: nothing) */
export function setTalk(talk: Talk | null): void {
  waiting = talk;
  armedAtMs = performance.now();
  shownAtMs = 0;
}

/**
 * What the challenger says now: from the start (the lights out), for the box's reading time.
 * @param isGo the lights are out (or there are none) and the race is on
 * @returns the name and the words, or null
 */
export function talkNow(isGo: boolean): Talk | null {
  if (!waiting) return null;
  const nowMs = performance.now();
  if (!shownAtMs && nowMs - armedAtMs > ARMED_MS) waiting = null;
  if (!waiting || !isGo) return null;
  if (!shownAtMs) shownAtMs = nowMs;
  if (nowMs - shownAtMs > SHOWN_MS) {
    waiting = null;
    return null;
  }
  return waiting;
}
