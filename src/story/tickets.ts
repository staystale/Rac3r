// story/tickets.ts - THE POLICE TICKETS KEPT (?ticketlog): every fine a Story run is charged, a
// speed camera's or a bust's, newest first, the last 10. One entry point: story/storyrun.ts
// noteStoryFine puts the ticket on the run's ledger, ACCEPT (story/runcosts.ts acceptRun) moves it
// into the save with the money, so a run started over or left has no ticket either. Each is kept
// as one short text (it is in the save code):
//   <c or b><mph or stars>.<pounds>.<game day>.<reasons, a letter each>.<the run's name>
// No DOM: node tests it (tools/ticketcheck.mjs).

/** One ticket: what for, how fast (mph) or how many stars, the fine, the day and the run. */
export interface Ticket {
  kind: 'camera' | 'bust'; figure: number; fine: number; day: number;
  why: string[];   // the offences (ai/policeHeat.ts) that led to a bust, first to last
  run: string;
}

// the most tickets kept: the oldest goes first
export const TICKETS_KEPT = 10;
// the longest a run's name may be, and the letters it may hold (it is written into the menu)
const RUN_MAX = 32, RUN_JUNK = /[^A-Z0-9 ',!-]/g;
// the largest figure, pounds and day a ticket may hold
const FIGURE_MAX = 999, FINE_MAX = 99999999, DAY_MAX = 9999999;
const SHAPE = /^([cb])(\d{1,3})\.(\d{1,8})\.(\d{1,7})\.([a-z]{0,8})\.([A-Z0-9 ',!-]{0,32})$/;

/** Every offence the heat knows (ai/policeHeat.ts): its letter in the save and its words. */
export const OFFENCES: Record<string, { letter: string; words: string }> = {
  camera: { letter: 'c', words: 'CAUGHT ON CAMERA' },
  speeding: { letter: 's', words: 'SPEEDING' },
  flash: { letter: 'f', words: 'FLASHED YOUR LIGHTS' },
  lane: { letter: 'l', words: 'DID NOT INDICATE' },
  weaving: { letter: 'w', words: 'WEAVING' },
  crash: { letter: 'h', words: 'HIT A CAR' },
  pileup: { letter: 'p', words: 'CAUSED A PILE-UP' },
};

const clampWhole = (value: number, top: number): number => Math.max(0,
  Math.min(top, Math.round(value) || 0));

/**
 * A ticket as the save keeps it.
 * @param ticket the ticket
 * @returns the short text
 */
export function packTicket(ticket: Ticket): string {
  const letters = [...new Set(ticket.why)].map((kind) => OFFENCES[kind]?.letter ?? '').join('');
  return (ticket.kind === 'bust' ? 'b' : 'c') + [clampWhole(ticket.figure, FIGURE_MAX),
    clampWhole(ticket.fine, FINE_MAX), clampWhole(ticket.day, DAY_MAX), letters,
    ticket.run.toUpperCase().replace(RUN_JUNK, '').slice(0, RUN_MAX)].join('.');
}

/**
 * A ticket from the save's text.
 * @param text the text
 * @returns the ticket, or null when it is not one
 */
export function readTicket(text: string): Ticket | null {
  const parts = SHAPE.exec(text);
  if (!parts) return null;
  const [, kind, figure, fine, day, letters, run] = parts;
  return { kind: kind === 'b' ? 'bust' : 'camera', figure: +figure, fine: +fine, day: +day,
    why: [...letters].flatMap((letter) => Object.keys(OFFENCES)
      .filter((each) => OFFENCES[each].letter === letter)), run };
}

/**
 * The save's tickets with a run's added: the newest first, the oldest past TICKETS_KEPT dropped.
 * @param kept the save's, newest first (none yet: undefined)
 * @param given the run's, in the order they were given
 * @returns the list to keep
 */
export const addTickets = (kept: string[] | undefined, given: string[]): string[] =>
  [...[...given].reverse(), ...kept ?? []].slice(0, TICKETS_KEPT);

/**
 * The save's tickets from anything (an old save has none): a field to spread, junk dropped.
 * @param value the parsed list
 * @returns the field
 */
export function ticketsField(value: unknown): { tickets?: string[] } {
  const tickets = (Array.isArray(value) ? value : []).filter((each): each is string =>
    typeof each === 'string' && SHAPE.test(each)).slice(0, TICKETS_KEPT);
  return tickets.length ? { tickets } : {};
}

/**
 * What a ticket was for.
 * @param ticket the ticket
 * @returns e.g. "SPEED CAMERA 112 MPH" or "BUSTED 3 STARS"
 */
export const ticketTitle = (ticket: Ticket): string => (ticket.kind === 'camera'
  ? 'SPEED CAMERA ' + ticket.figure + ' MPH'
  : 'BUSTED ' + ticket.figure + (ticket.figure === 1 ? ' STAR' : ' STARS'));

/** @returns why the police stopped you, in plain words ('' for a camera's ticket) */
export const ticketReasons = (ticket: Ticket): string => ticket.why.map((kind) =>
  OFFENCES[kind].words).join(', ');
