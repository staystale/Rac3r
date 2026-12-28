// story/dealsave.ts - THE DEALS IN THE SAVE (?deals): the checker that rebuilds the deals from
// anything (a pasted code, an old save with none): known brands and deal codes only, numbers
// clamped, every list capped, so a pasted code cannot grow it or break a rule (a second live deal
// of a kind). Additive: the save version stays 1. No DOM.
import { DEAL_TYPES, rowOf } from './dealdata.ts';
import type { DealsState, FormRow, LiveDeal, Offer } from './dealoffers.ts';

// the most entries any list in the deals state may hold
const MAX_ENTRIES = 60;
const MAX_FIGURE = 1000000;
const SPOTS = ['bonnet', 'boot', 'windscreen', 'doorL', 'doorR'];

/** @returns a whole number from 0 to the cap, or the fallback */
function whole(value: unknown, fallback = 0, cap = MAX_FIGURE): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(cap, Math.max(0, Math.floor(value))) : fallback;
}

/** @returns a number rounded to hundredths and clamped, or 0 */
const figure = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value)
  ? Math.round(Math.min(MAX_FIGURE, Math.max(0, value)) * 100) / 100 : 0);

/** @returns the common fields of an offer or a live deal, or null when they are not valid */
function dealFields(item: unknown): Omit<Offer, 'expires' | 'length'> | null {
  if (!item || typeof item !== 'object') return null;
  const data = item as Record<string, unknown>;
  const brand = String(data.brand), code = String(data.code);
  if (!rowOf(brand) || !DEAL_TYPES[code] || typeof data.id !== 'string'
    || !/^o[0-9]{1,9}$/.test(data.id)) return null;
  const variant = data.variant === 'low' || data.variant === 'high' ? data.variant : '';
  return { id: data.id, brand, code, param: String(data.param ?? '').slice(0, 12).replace(
    /[^a-z0-9]/g, ''), grade: Math.min(10, Math.max(1, whole(data.grade, 1))), variant,
  value: figure(data.value), second: figure(data.second) };
}

/** @returns the offers from anything */
function toOffers(list: unknown): Offer[] {
  const out: Offer[] = [];
  for (const item of (Array.isArray(list) ? list : []).slice(0, MAX_ENTRIES)) {
    const base = dealFields(item);
    const data = item as Record<string, unknown>;
    if (!base) continue;
    out.push({ ...base, length: whole(data.length, 1, 1000), expires: whole(data.expires) });
  }
  return out;
}

/** @returns the live deals from anything: one a kind, the first kept */
function toLive(list: unknown): LiveDeal[] {
  const out: LiveDeal[] = [];
  for (const item of (Array.isArray(list) ? list : []).slice(0, MAX_ENTRIES)) {
    const base = dealFields(item);
    const row = base ? rowOf(base.brand) : undefined;
    if (!base || !row || out.some((each) => each.kind === row.kind)) continue;
    const data = item as Record<string, unknown>;
    const spot = SPOTS.includes(String(data.spot)) ? String(data.spot) : '';
    out.push({ ...base, kind: row.kind, left: whole(data.left, 0, 1000),
      length: whole(data.length, 1, 1000),
      signedDay: whole(data.signedDay), spot,
      car: spot ? String(data.car ?? '').slice(0, 40).replace(/[^a-z0-9-]/g, '') : '',
      km: whole(data.km), strikes: whole(data.strikes, 0, 9), bonusDue: whole(data.bonusDue),
      earned: whole(data.earned), taken: whole(data.taken, 0, 99) });
  }
  return out;
}

/** @returns the last event forms from anything */
function toForm(list: unknown): FormRow[] {
  return (Array.isArray(list) ? list : []).slice(-10).filter((item) => item
    && typeof item === 'object').map((item) => {
    const data = item as Record<string, unknown>;
    return { kind: String(data.kind ?? '').slice(0, 12).replace(/[^a-z0-9]/g, ''),
      place: whole(data.place, 0, 99), damage: Math.min(1, figure(data.damage)),
      make: String(data.make ?? '').slice(0, 24).replace(/[^a-z0-9-]/g, ''),
      tyre: String(data.tyre ?? '').slice(0, 24).replace(/[^a-z0-9-]/g, ''),
      show: whole(data.show), night: data.night === true, classic: data.classic === true,
      street: data.street === true };
  });
}

/** @returns brand and number pairs (done counts, ended days) from anything */
function toPairs(list: unknown, key: 'count' | 'day'): Record<string, unknown>[] {
  return (Array.isArray(list) ? list : []).slice(-MAX_ENTRIES).filter((item) => item
    && typeof item === 'object' && !!rowOf(String((item as Record<string, unknown>).brand)))
    .map((item) => ({ brand: String((item as Record<string, unknown>).brand),
      [key]: whole((item as Record<string, unknown>)[key]) }));
}

/**
 * The deals state from anything.
 * @param value the parsed value
 * @returns the clean state, or undefined when it is not one
 */
export function toDeals(value: unknown): DealsState | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const results = (Array.isArray(data.results) ? data.results : []).slice(-10).filter(
    (item): item is 'ok' | 'broken' => item === 'ok' || item === 'broken');
  return { live: toLive(data.live), offers: toOffers(data.offers),
    done: toPairs(data.done, 'count') as DealsState['done'],
    ended: toEnded(data.ended), results, form: toForm(data.form),
    day: typeof data.day === 'number' && data.day >= -1 ? Math.floor(data.day) : -1,
    rolls: whole(data.rolls), counter: whole(data.counter), seen: toSeen(data.seen),
    news: toNews(data.news), loyalty: toLoyalty(data.loyalty) };
}

/**
 * An owned car's record of pounds paid on a sponsor's discount, from anything.
 * @param data the car's parsed entry
 * @returns the field when it holds any record
 */
export function paidField(data: Record<string, unknown>): { paid?: Record<string, number> } {
  const raw = data.paid;
  if (!raw || typeof raw !== 'object') return {};
  const paid: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>).slice(0, 40)) {
    if (/^(car|bought|[a-z]{3,12}[0-9]{1,2})$/.test(key)) paid[key] = whole(value);
  }
  return Object.keys(paid).length ? { paid } : {};
}

/** @returns the ids of opened offers from anything */
function toSeen(list: unknown): string[] {
  return (Array.isArray(list) ? list : []).filter((item): item is string => typeof item === 'string'
    && /^o[0-9]{1,9}$/.test(item)).slice(-MAX_ENTRIES);
}

/** @returns the sponsors' trust points from anything (an old save has none) */
function toLoyalty(list: unknown): DealsState['loyalty'] {
  return (Array.isArray(list) ? list : []).slice(-MAX_ENTRIES).filter((item) => item
    && typeof item === 'object' && !!rowOf(String((item as Record<string, unknown>).brand)))
    .map((item) => ({ brand: String((item as Record<string, unknown>).brand),
      points: whole((item as Record<string, unknown>).points, 0, 1000) }));
}

/** @returns the news of ended deals from anything */
function toNews(list: unknown): { brand: string; why: string }[] {
  return (Array.isArray(list) ? list : []).slice(-8).filter((item) => item && typeof item
    === 'object' && !!rowOf(String((item as Record<string, unknown>).brand))).map((item) => ({
    brand: String((item as Record<string, unknown>).brand),
    why: String((item as Record<string, unknown>).why ?? '').slice(0, 60).toUpperCase() }));
}

/** @returns the ended deals from anything */
function toEnded(list: unknown): DealsState['ended'] {
  return (Array.isArray(list) ? list : []).slice(-60).filter((item) => item && typeof item
    === 'object' && !!rowOf(String((item as Record<string, unknown>).brand))).map((item) => {
    const data = item as Record<string, unknown>;
    return { brand: String(data.brand), day: whole(data.day),
      grade: Math.min(10, Math.max(1, whole(data.grade, 1))), isBroken: data.isBroken === true };
  });
}
