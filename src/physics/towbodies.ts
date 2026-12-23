// physics/towbodies.ts - THE TOWED BODIES (?towing; NOTES "OWNER 12-22 TOWING"): what a car can
// tow on a ball, one row per body, each a trailer body of physics/trailer.ts (the same point
// joint, tyres, tip and load code as the artic's trailer) with its own wheel count, axle place,
// brakes and nose weight. A row gives its real size and mass; the physics figures follow from it
// (towSpec): the centre of gravity is the body's middle, the drawbar's tip is the pin, the axle
// sits behind the middle by the lever that puts the NOSE share of the weight on the ball.
import { CAR_IDS, spec as rowSpec, type Spec } from '../cars.ts';
import { dragOf } from '../realcars.ts';
import { SCANYAH_TRAILER } from '../newcars.ts';
import { PAINT_STOCK } from '../carpaint.ts';

/** How a towed body brakes: none, by its own overrun (push on the coupling), or on the pedal. */
export type TowBrakes = 'none' | 'overrun' | 'ebs';

/** One towed body. */
export interface TowBody {
  id: string; name: string;
  // which look draws it (render/caravansprite.ts, render/cargoroll.ts: the roll profile's key)
  look: string;
  // m: the body's length (without the drawbar), the drawbar to the coupling's tip, the width
  bodyM: number; drawbarM: number; widthM: number;
  // m between the tyres' middles
  trackM: number;
  // kg all up (EST: a touring caravan's real figure: MTPLM 1,000-1,300 kg, 750-950 kg laden for
  // a weekend), the share of it the ball carries (the guides say 5-7 %, a car's ceiling 7 %), the
  // height of the centre of gravity, m
  massKg: number; noseShare: number; cgM: number;
  axles: number; axleSpreadM: number; brakes: TowBrakes;
  // the roof colour and the stripe's
  paint: string; stripe: string;
  // the tyres' cornering stiffness as a multiple of their load, 1/rad (EST: passenger tyres give
  // 8-12; a caravan's are 185/65 R14 and 195/70 R14)
  corneringPerLoad: number;
  // rad the coupling folds to at most before the drawbar meets the car (EST: a caravan's A-frame
  // against the car's rear: 60-70 degrees)
  hitchMaxDeg: number;
  // m the drawn body's middle is ahead of the centre of gravity (the sprite is drawn about its
  // middle, the physics about the centre of gravity)
  drawAheadM: number;
}

/** The first row: the sample's single-axle touring caravan (art/sample 12-23: 4.85 x 2.14 m). */
export const TOW_BODIES: TowBody[] = [
  { id: 'caravan-single', name: 'TOURING CARAVAN · SINGLE AXLE', look: 'caravan',
    bodyM: 3.95, drawbarM: 0.95,
    widthM: 2.14, trackM: 1.8, massKg: 900, noseShare: 0.065, cgM: 1.15, axles: 1,
    axleSpreadM: 0, brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65,
    drawAheadM: 0.475, paint: '#ece9df', stripe: '#2f7d8c' },
  // a two-horse trailer: 1.7 t laden (EST: about 0.7 t empty, 1.0 t for two horses), tandem axle,
  // overrun brakes, a tall body (centre of gravity 1.3 m), the ball carrying 7 %
  { id: 'horsebox-two', name: 'HORSE BOX · TWO HORSE', look: 'horsebox', bodyM: 3.4,
    drawbarM: 1.1, widthM: 1.95, trackM: 1.7, massKg: 1700, noseShare: 0.07, cgM: 1.3, axles: 2,
    axleSpreadM: 1.1, brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65, drawAheadM: 0.55,
    paint: '#e4e6e8', stripe: '#2c4f7a' },
  // a small open box (cage) trailer: 600 kg laden (EST: about 180 kg empty and 420 kg of load,
  // under the 750 kg a car may pull without trailer brakes), one axle, no brakes, the ball
  // carrying 10 % (the guides say 5-7 % for a caravan, more for a light trailer), a low load
  { id: 'box-trailer', name: 'BOX TRAILER · SMALL, UNBRAKED', look: 'boxtrailer', bodyM: 2.4,
    drawbarM: 1.0, widthM: 1.5, trackM: 1.4, massKg: 600, noseShare: 0.1, cgM: 0.65, axles: 1,
    axleSpreadM: 0, brakes: 'none', corneringPerLoad: 9, hitchMaxDeg: 70, drawAheadM: 0.5,
    paint: '#9aa0a8', stripe: '#9aa0a8' },
  // a 4.5 m boat on its trailer: 1.1 t laden (EST: about 450 kg of boat and outboard on a 250 kg
  // trailer with gear and fuel), one braked axle (overrun), a long drawbar, a high centre of
  // gravity (1.0 m: the hull sits on the bunks)
  { id: 'boat-trailer', name: 'BOAT · 4.5 M ON A TRAILER', look: 'boat', bodyM: 4.5, drawbarM: 1.3,
    widthM: 2.0, trackM: 1.8, massKg: 1100, noseShare: 0.07, cgM: 1.0, axles: 1, axleSpreadM: 0,
    brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65, drawAheadM: 0.65, paint: '#e9edf0',
    stripe: '#2d5f9a' },
  // a tilt-bed car trailer with a small hatchback strapped on: 1.6 t laden (EST: about 500 kg
  // of trailer and 1.1 t of car), tandem axle, overrun brakes, a long drawbar, a low deck with the
  // car's weight on it (centre of gravity 0.85 m)
  { id: 'car-flatbed', name: 'CAR TRAILER · FLATBED WITH A CAR', look: 'carflat', bodyM: 4.6,
    drawbarM: 1.5, widthM: 2.1, trackM: 1.9, massKg: 1600, noseShare: 0.07, cgM: 0.85, axles: 2,
    axleSpreadM: 0.9, brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65, drawAheadM: 0.75,
    paint: '#4a4f58', stripe: '#b83a2e' },
  // a slatted livestock trailer: 2.1 t laden (EST: about 0.8 t empty and 1.3 t of cattle or sheep),
  // tandem axle, overrun brakes, a tall body with a live load (centre of gravity 1.35 m)
  { id: 'livestock-trailer', name: 'LIVESTOCK TRAILER · SLATTED', look: 'livestock', bodyM: 4.2,
    drawbarM: 1.3, widthM: 1.95, trackM: 1.75, massKg: 2100, noseShare: 0.07, cgM: 1.35, axles: 2,
    axleSpreadM: 1.1, brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65, drawAheadM: 0.65,
    paint: '#aeb4bb', stripe: '#3f6b3a' },
  // a builder's tipper trailer: 1.3 t laden (EST: about 450 kg empty and 850 kg of sand and
  // rubble), one braked axle (overrun), a low heavy load (centre of gravity 0.75 m)
  { id: 'tipper-trailer', name: 'TIPPER TRAILER · BUILDER\'S', look: 'tipper', bodyM: 2.4,
    drawbarM: 1.1, widthM: 1.6, trackM: 1.45, massKg: 1300, noseShare: 0.08, cgM: 0.75, axles: 1,
    axleSpreadM: 0, brakes: 'overrun', corneringPerLoad: 9, hitchMaxDeg: 65, drawAheadM: 0.55,
    paint: '#c8892a', stripe: '#3b3b3b' },
];

/**
 * A row by id.
 * @param bodyId the body
 * @returns the row, or undefined
 */
export const towBodyOf = (bodyId: string): TowBody | undefined =>
  TOW_BODIES.find((row) => row.id === bodyId);

/** The towing part of a spec: what physics/trailer.ts and world/wheels.ts read of a towed body. */
export interface TowFields {
  axles: number; spreadM: number; brakes: TowBrakes; hitchMaxDeg: number; drawAheadM: number;
  // the body's own id (its row) and its look
  body: string; look: string;
}

/**
 * The spec a towed body is stepped with (a trailer body: kind 'trailer').
 * @param body the row
 * @returns the spec
 */
export function towSpec(body: TowBody): Spec {
  const out = { ...rowSpec('scanyah-r450'), ...SCANYAH_TRAILER, fullBox: true,
    ...PAINT_STOCK[SCANYAH_TRAILER.id] } as Spec & { tow?: TowFields };
  // the box (len, wid) is the body only: the drawbar is drawn (render/caravansprite.ts) but not a
  // collision edge, and the sprite sits drawAheadM ahead of the centre of gravity
  // the pin (the drawbar's tip) is lf (pinAheadM) ahead of the centre of gravity (the body's
  // middle); the axle is lr (axleBehindM) behind it, set so the ball carries noseShare of the
  // weight: share = lr / (lf + lr)
  const pinAheadM = body.bodyM / 2 + body.drawbarM;
  const axleBehindM = body.noseShare * pinAheadM / (1 - body.noseShare);
  const axleLoadN = body.massKg * 9.81 * (1 - body.noseShare);
  Object.assign(out, { id: 'tow-' + body.id, name: body.name, mass: body.massKg,
    lf: pinAheadM, lr: axleBehindM, len: body.bodyM, wid: body.widthM, trackWidth: body.trackM,
    cg: body.cgM, mu: 0.9, paint: body.paint, trim: body.stripe, cargo: body.look, rideH: 0.45,
    caR: body.corneringPerLoad * axleLoadN, caF: body.corneringPerLoad * axleLoadN,
    dragC: dragOf(0.9, body.widthM * 2.5),
    L: pinAheadM + axleBehindM,
    Izz: body.massKg * (body.bodyM ** 2 + body.widthM ** 2) / 12 * 1.1 });
  out.tow = { axles: body.axles, spreadM: body.axleSpreadM, brakes: body.brakes,
    hitchMaxDeg: body.hitchMaxDeg, drawAheadM: body.drawAheadM, body: body.id, look: body.look };
  return out;
}

/**
 * Whether a trailer body is a towed body on a ball (not an artic's trailer on a fifth wheel).
 * @param trailer the trailer body
 * @returns true for a towed body
 */
export const isTowBody = (trailer: { spec: object }): boolean =>
  !!(trailer.spec as { tow?: TowFields }).tow;

// the tow ball's place behind a car's rear axle: its rear overhang (EST 0.19 of the length: a
// hatchback's is about 0.75 m, an estate's 0.85 m) and the ball's 0.12 m beyond the bumper
const OVERHANG_SHARE = 0.19, BALL_BEYOND_BUMPER_M = 0.12;

/**
 * Where the tow ball sits behind a car's rear axle, m.
 * @param spec the car's spec
 * @returns m
 */
export const towBallBehindAxleM = (spec: { len: number }): number =>
  OVERHANG_SHARE * spec.len + BALL_BEYOND_BUMPER_M;

/**
 * What the overrun brake does with the push on the coupling (the trailer's weight pressing on the
 * car as it slows): a lever that multiplies it. EST: real overrun couplings are rated for about
 * a 3 to 6 ratio from the push to the brake force.
 */
export const OVERRUN_LEVER = 4;

// the road cars a car trailer can carry: a short, narrow one (a hatchback or smaller fits its
// 4.6 x 2.1 m deck with room at the head and tail)
const DECK_CAR_MAX_LEN_M = 3.95, DECK_CAR_MAX_WID_M = 1.78;
let deckCars: string[] | null = null;

/**
 * A roster road car for a car trailer's deck: picked at random, kept by the trailer.
 * @param body the body's row
 * @param rnd the random source
 * @returns the car's id, or undefined (not a car trailer)
 */
export function deckCarFor(body: TowBody, rnd: () => number = Math.random): string | undefined {
  if (body.look !== 'carflat') return undefined;
  deckCars ??= CAR_IDS.filter((carId) => {
    const row = rowSpec(carId);
    return row.cls === 'road' && row.len <= DECK_CAR_MAX_LEN_M && row.wid <= DECK_CAR_MAX_WID_M;
  });
  return deckCars[Math.floor(rnd() * deckCars.length)];
}
