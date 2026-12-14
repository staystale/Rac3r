// physics/rollfoot.ts - A ROLLED TRAILER'S FOOTPRINT IS WHAT IS DRAWN. A trailer lying
// on its side is drawn by render/rollbody.ts as its real cross-section turned to the roll angle
// (3 m of box on a curtainsider, a deck's 1.25 m on a bare flatbed, the wheels standing off it,
// the load's pieces turned with it), but its collision box stayed the upright 2.55 m wide: an
// invisible wall beside a thin drawn shape. Here the box across is the drawn picture's extent at
// the picture's own roll step (one of 12 a turn, render/rollsection.ts), made from the same
// numbers: the profile and roundness of render/cargoroll.ts, the section's outline, the wheel
// boxes, the pieces on the deck (render/deckpieces.ts). The box is not centred on the trailer: a
// body turned on its roll axis is drawn off to one side, and the footprint sits where it is drawn.
import { TYRE_LOOK } from '../carpaint.ts';
import { realScale } from '../carreal.ts';
import { roadTyreLook } from '../roadrows.ts';
import { FIX } from '../core/fixes.ts';
import { profileOf } from '../render/carprofile.ts';
import { CURTAIN_PROFILE, cargoProfile, cargoRound, hasCargoRoll } from '../render/cargoroll.ts';
import { wheelRows } from '../render/axlerows.ts';
import { pieceAcrossSpan } from '../render/deckpieces.ts';
import { sectionPoint, rollBucket } from '../render/rollsection.ts';
import { SPRITE_PPM } from '../render/shared.ts';
import { rollShapeOf } from './rollshape.ts';
import type { CargoLoad } from './cargoloose.ts';
import type { CarProfile } from '../render/carprofile.ts';
import type { RenderCarSpec } from '../render/types.ts';

/** A body whose footprint may be a rolled trailer's. */
export interface FootBody {
  spec: { id?: string; kind?: string; len: number; wid: number; rideH?: number;
    trackWidth?: number; cargo?: string };
  roll?: { phi?: number } | null;
  load?: CargoLoad;
  wheelOff?: boolean[];
}

/** The footprint across a trailer, m: how far it reaches to its -y and +y sides of its middle. */
export interface Foot { low: number; high: number }

// points round each section's outline (the picture makes ~1.5 a px; this is finer than a px)
const OUTLINE_POINTS = 96;
// the sections measured per profile: its distinct roof heights (the extreme is at a vertex)
const FOOTS = new Map<string, Foot>();

/**
 * The profile a rolled body is drawn from: a trailer's (its cargo's own, else the curtainsider's),
 * or a car's own (render/carprofile.ts profileOf).
 * @param spec the body's spec
 * @returns the profile
 */
function profileOfTrailer(spec: FootBody['spec']): CarProfile {
  if (spec.kind !== 'trailer') return profileOf(spec as unknown as RenderCarSpec);
  return (hasCargoRoll(spec) && cargoProfile(spec.cargo!)) || CURTAIN_PROFILE;
}

/**
 * A tyre as the rolled body draws it: its diameter and width, px (render/cars.ts tyreBox for a
 * car, to its real scale; a trailer's rear tyres by their own measures).
 * @param spec the body's spec
 * @param rear the rear axle
 * @returns the tyre, or null for a look without one
 */
function tyreOf(spec: RenderCarSpec, rear: boolean): { dia: number; wid: number } | null {
  const base = String(spec.id).split('#')[0];
  if (spec.kind === 'trailer') {
    const look = TYRE_LOOK[base];
    return look ? { dia: look.dia * SPRITE_PPM, wid: Math.max(2, Math.round(look.wR * SPRITE_PPM)) }
      : null;
  }
  const look = roadTyreLook(base) || TYRE_LOOK[base] || TYRE_LOOK['hatch-fwd'],
    ppm = SPRITE_PPM * realScale(base, spec.len);
  return { dia: Math.round(look.dia * ppm), wid: Math.max(2, Math.round((rear ? look.wR
    : look.wF) * ppm)) };
}

/**
 * The side picture's height, px (render/carprofile.ts paintSideProfile): the tallest roof, rounded
 * up, and a px; the roll axis is its middle.
 * @param spec the trailer's spec
 * @param profile its profile
 * @returns px
 */
function sideHeightPx(spec: FootBody['spec'], profile: CarProfile): number {
  const scale = spec.len * SPRITE_PPM / profile.len;
  return Math.ceil(Math.max(...profile.roof.map((point) => point[1])) * scale) + 1;
}

/**
 * How far one section (one column of the body) reaches across at a roll angle.
 * @param spec the trailer's spec
 * @param profile its profile
 * @param roofM the column's roof, m up
 * @param angle the roll angle, rad
 * @param reach the span so far (widened in place), px
 */
function sectionReach(spec: FootBody['spec'], profile: CarProfile, roofM: number, angle: number,
  reach: number[]): void {
  const scale = spec.len * SPRITE_PPM / profile.len, clearance = Math.max(1, (spec.rideH ?? 0.13)
    * scale), roof = Math.max(clearance + 2, roofM * scale);
  const floor = -sideHeightPx(spec, profile) / 2,
    round = hasCargoRoll(spec) ? cargoRound(spec.cargo!) : rollShapeOf(spec.id).round;
  const form = { half: Math.round(spec.wid * SPRITE_PPM) / 2, mid: floor + (clearance + roof) / 2,
    semi: (roof - clearance) / 2, power: 2 / (2 + 6 * (1 - round)),
    waist: floor + (profile.waist ? profile.waist * scale : Infinity), roof: floor + roof };
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let i = 0; i < OUTLINE_POINTS; i++) {
    const [across, height] = sectionPoint(i / OUTLINE_POINTS * 2 * Math.PI, form),
      row = across * cos + height * sin;
    reach[0] = Math.min(reach[0], row);
    reach[1] = Math.max(reach[1], row);
  }
}

/**
 * The wheels' boxes standing off the body (render/rollbody.ts wheelBoxes: a tyre's width, from the
 * ground to its diameter up), turned to the roll angle.
 * @param body the trailer
 * @param angle the roll angle, rad
 * @param reach the span so far (widened in place), px
 */
function wheelReach(body: FootBody, angle: number, reach: number[]): void {
  const spec = body.spec as unknown as RenderCarSpec;
  const track = (spec.trackWidth || 1.5) * SPRITE_PPM, cos = Math.cos(angle),
    sin = Math.sin(angle);
  const heightMax = sideHeightPx(body.spec, profileOfTrailer(body.spec));
  for (const [, out, , corner] of wheelRows(spec, 0)) {
    if (body.wheelOff?.[corner]) continue;
    const tyre = tyreOf(spec, corner > 1);
    if (!tyre) return;
    const dia = tyre.dia, half = tyre.wid / 2;
    for (const side of [-1, 1]) for (const rise of [0, dia]) {
      const row = (out * track / 2 + side * half) * cos + (rise - heightMax / 2) * sin;
      reach[0] = Math.min(reach[0], row);
      reach[1] = Math.max(reach[1], row);
    }
  }
}

/**
 * The body and wheels' span at a roll step, kept per trailer look (cargo, width, step, wheels).
 * @param body the trailer
 * @param bucket the roll step, 0..11
 * @param angle the step's angle, rad
 * @returns the span across, m
 */
function bodyFoot(body: FootBody, bucket: number, angle: number): Foot {
  const key = `${body.spec.cargo || ''}|${body.spec.id}|${body.spec.wid}|${bucket}|`
    + `${body.wheelOff ? body.wheelOff.join() : ''}`;
  const kept = FOOTS.get(key);
  if (kept) return kept;
  const profile = profileOfTrailer(body.spec), reach = [Infinity, -Infinity];
  for (const roofM of new Set(profile.roof.map((point) => point[1])))
    sectionReach(body.spec, profile, roofM, angle, reach);
  wheelReach(body, angle, reach);
  const foot = { low: reach[0] / SPRITE_PPM, high: reach[1] / SPRITE_PPM };
  FOOTS.set(key, foot);
  return foot;
}

/**
 * A trailer's footprint across it (a car's too with ?rolledcar) while it is rolled or tipping
 * over: what its rolled picture covers. Null for anything else, a body on its wheels and a
 * picture still upright (under half a step of 30 degrees), which keep their box.
 * @param body the body
 * @returns the span across, m (the y of its own frame), or null
 */
export function rolledFoot(body: FootBody): Foot | null {
  if (!body.roll?.phi || (body.spec.kind !== 'trailer' && !FIX.rolledcar)) return null;
  const { bucket, angle } = rollBucket(body.roll.phi);
  if (bucket === 0) return null;
  const lean = Math.atan2(Math.sin(body.roll.phi), Math.cos(body.roll.phi));
  let { low, high } = bodyFoot(body, bucket, angle);
  for (const piece of body.load?.pieces ?? []) {
    const span = piece.aboard ? pieceAcrossSpan(piece, lean) : null;
    if (!span) continue;
    low = Math.min(low, span.low);
    high = Math.max(high, span.high);
  }
  return { low, high };
}
