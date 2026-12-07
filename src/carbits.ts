// carbits.ts - (owner 11-07: "can worse crashes have a chance to emit more parts like
// exhaust and engine blocks ... they should all be accurate to the vehicle"; "how about things like
// wishbones and suspension struts too? ... size / their sharpness ... how likely they are to cause
// punctures"): each car's own BITS - its exhaust, the panel at each end, where its engine sits and
// what it is - so what a bad crash throws out is that car's. world/debris.ts throws them,
// render/carparts.ts draws them.

import { BATCH7_BITS, BATCH7_DOORS } from './carbits7.ts';
import { BATCH9_BITS, BATCH9_DOORS } from './carbits8.ts';
import { BATCH8_BITS, BATCH8_DOORS } from './carbits9.ts';
import { BATCH10_BITS, BATCH10_DOORS } from './carbits10.ts';
import { BATCH11_BITS, BATCH11_DOORS } from './carbits11.ts';
import { NEXTGEN_BITS, NEXTGEN_DOORS } from './carbits12.ts';

/** What a car has to lose. */
export interface CarBits {
  // the exhaust: how many tailpipes and where (sides = one each side, left = all on the left,
  // centre / quad = in the middle, stack = a vertical stack - the tractor)
  pipes: number; pipesAt: 'sides' | 'left' | 'right' | 'centre' | 'stack';
  front: 'bonnet' | 'none';   // the panel over the front
  rear: 'boot' | 'spoiler' | 'none';   // the boot lid / tailgate, or a wing on it
  // where the engine sits: ahead of the cabin, between the cabin and the rear axle, or behind the
  // rear axle (the 911)
  engine: 'front' | 'mid' | 'rear';
  cyl: number; layout: 'inline' | 'v' | 'flat';   // what it is
  // how the engine lies (along the car or across it) and where the radiator sits: what shows
  // under a lost panel (render/underskin.ts)
  mount: 'long' | 'trans'; radiator: 'front' | 'rear' | 'sides';
  // the wing stands on the boot lid (the 911 GT3 R's swan necks): it goes when the lid goes
  wingOnLid?: boolean;
  // its glass against a car's (1): how much a broken corner's windows throw (world/debris.ts)
  glass?: number;
  // its mirrors where they are not a car's: the shares of its length they sit between, and the
  // thrown mirror's size on its arm, px (render/carparts.ts)
  mirror?: { from: number; until: number; px: [number, number] };
  // an ELECTRIC car (the Tesla): no exhaust and no engine to lose, its frunk under the bonnet
  // (render/underskin.ts), no petrol stations (ai/trafficTrips.ts)
  electric?: boolean;
  // a TOWED body (the Scanyah's trailer): no engine, exhaust or radiator to lose; under a lost
  // panel its load or its floor (render/underskin.ts)
  towed?: boolean;
  // the springs sit inboard (the Atom's coil-overs by the cockpit): none drawn at a crushed
  // corner, and a torn wheel throws its strut only from the top tier (world/debris.ts)
  inboardSprings?: boolean;
}

/** A side panel's drawing: a car's door, the bus's cab door or lower-deck skirt panel, a van's
 * sliding door. */
export type DoorShape = 'door' | 'cab' | 'skirt' | 'sliding' | 'curtain';
/** One side panel at a damage corner: where it spans (shares, 0 tail .. 1 nose), its drawing. */
export interface SidePanel { at: [number, number]; shape: DoorShape }
/** A car's DOORS: each side's, front first, as the shares of its length it spans. */
export interface CarDoors {
  // [from, until], 0 tail .. 1 nose; one a side on a 2-door, two on a 4-door, none on an open car
  doors: [number, number][];
  // a stock car's welded door skin: a steel sheet, no window
  sheet?: boolean;
  // a vehicle whose sides differ (the bus, the vans): each damage corner's own panel, null none
  corners?: (SidePanel | null)[];
  // its bumpers drawn as its own parts, front and rear (the bus: its radiator grille, its
  // platform's staircase panel with the grab pole)
  bumpers?: ['grille', 'staircase'];
  // its bumpers' own material where not the body's paint (step 4): black plastic (the Mk8
  // Transits), grey plastic (the Mk7), black steel (the Defender), steel tube (the trophy truck,
  // the stock car), the tractor's front weight; none - it has none (the Seven)
  bumper?: 'black' | 'grey' | 'steel' | 'tube' | 'weight' | 'underrun' | 'none';
  // none at the front (the trailer's nose: its headboard, no bumper), its rear bumper as above
  frontBumper?: 'none';
  // its mirrors (step 5) where its painter draws them: the share of its length they start at, on
  // the body's edge rows (rim) or just outside them, their colour; none - it has none
  mirrors?: CarMirrors | 'none';
  // step 6, its extras: a spare wheel on the rear door (the Defender: thrown as a loose wheel); a
  // split tailgate (the Range Rover: its glass upper and drop-down lower halves, each its own
  // part); a rear lid where it has none in its bits (the Huracan's engine cover), its span
  spare?: boolean;
  splitTailgate?: boolean;
  rearLid?: [number, number];
  // its rear doors a pair, each its own part (the vans' twin rear doors)
  twinRear?: boolean;
  // its glass with its own parts (the bus's two decks: 8)
  glass?: number;
}

/** A car's mirrors on its sprite. */
export interface CarMirrors { at: number; rim?: boolean; col: 'paint' | 'third' | 'black';
  big?: boolean }

// the mirrors' places (each painter's: render/carsprite.ts cabin - just outside the edge at the
// roof's end, in the paint; carlooks.ts mirrorCaps - the third colour; the new cars' painters -
// on the body's edge rows at the windscreen's foot, the third colour)
const edgePaint = (share: number): CarMirrors => ({ at: share, col: 'paint' });
const rimThird = (share: number): CarMirrors => ({ at: share, rim: true, col: 'third' });

/**
 * A Transit's big black mirrors where its painter draws them: at its windscreen's foot, the
 * same on every wheelbase (counted from the nose: the L2's 0.735).
 * @param lengthM the Transit's length, m
 * @returns its mirrors
 */
const transitMirrors = (lengthM: number): CarMirrors => ({ at: 1 - 0.265 * 5.531 / lengthM,
  col: 'black', big: true });

/**
 * A Transit's side panels: the cab doors behind the front wheels, the sliding door on the
 * nearside (+y) behind the cab; none at the offside rear. The cab and the slide are the same on
 * every wheelbase, so their places are counted from the nose (the L2's shares, EST from its side
 * view: the cab door 0.56-0.74, the slide 0.32-0.555 of its 5.531 m).
 * @param lengthM the Transit's length, m
 * @returns the four corners' panels
 */
/**
 * The Transit Custom's side panels: the cab doors behind the front wheels, the nearside sliding
 * door behind the cab, none at the offside rear (EST from its side view: the cab door 1.35-2.35 m
 * and the slide 2.45-3.55 m back from its nose, on its 4,973 mm).
 * @returns the four corners' panels
 */
function customPanels(): (SidePanel | null)[] {
  const cab: SidePanel = { at: [0.527, 0.729], shape: 'door' };
  return [cab, cab, null, { at: [0.286, 0.507], shape: 'sliding' }];
}

function transitPanels(lengthM: number): (SidePanel | null)[] {
  const fromNose = (share: number) => 1 - (1 - share) * 5.531 / lengthM;
  const cab: SidePanel = { at: [fromNose(0.56), fromNose(0.74)], shape: 'door' };
  return [cab, cab, null, { at: [fromNose(0.32), fromNose(0.555)], shape: 'sliding' }];
}

/**
 * The Sprinter W906 MWB's side panels (5.91 m): the cab doors behind the front wheels (1.3-2.3 m
 * from the nose), the sliding door on the nearside (+y) behind the cab (2.4-3.65 m); none at the
 * offside rear (EST from photos).
 * @returns its panels
 */
function sprintahPanels(): (SidePanel | null)[] {
  const cab: SidePanel = { at: [0.611, 0.78], shape: 'door' };
  return [cab, cab, null, { at: [0.382, 0.594], shape: 'sliding' }];
}

// the shares a car's doors span (EST from the cars' side views: the front door from the
// windscreen's foot back, a 4-door's rear door to the rear wheel's arch, a 2-door's one long door)
const FOUR_DOORS: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO_DOORS: [number, number][] = [[0.4, 0.68]];
// each car's doors (the vans and the bus; the single-seaters and the buggy have
// their own open parts)
export const CAR_DOORS: Record<string, CarDoors> = {
  'hatch-fwd': { doors: FOUR_DOORS, mirrors: { at: 0.585, col: 'third' } },   // Golf: 5-door
  'hatch-rwd': { doors: FOUR_DOORS, mirrors: { at: 0.525, col: 'third' } },   // M135i F20: 5-door
  'saloon-rwd': { doors: FOUR_DOORS, mirrors: edgePaint(0.575) },
  'wrz-awd': { doors: FOUR_DOORS, mirrors: edgePaint(0.575) },
  'estate-4x4': { doors: FOUR_DOORS, mirrors: edgePaint(0.585) },
  'ordi-a4': { doors: FOUR_DOORS, mirrors: { at: 0.665, rim: true, col: 'black' } },   // A4 Avant
  'muscle-rwd': { doors: [[0.38, 0.66]], mirrors: edgePaint(0.485) },   // Chevelle: coupe door
  'rally-4x4': { doors: [[0.4, 0.66]], mirrors: edgePaint(0.555) },
  naffcar: { doors: [[0.36, 0.64]], sheet: true, mirrors: edgePaint(0.565) },
  // Fastrac: the cab's door (EST, both sides), its front weight
  tractor: { doors: [[0.38, 0.56]], bumper: 'weight' },
  'mini-fwd': { doors: [[0.4, 0.66]], mirrors: edgePaint(0.645) },
  'lambo-awd': { doors: [[0.44, 0.68]], mirrors: edgePaint(0.48), rearLid: [0.08, 0.42] },
  'mikra-r1': { doors: TWO_DOORS, mirrors: edgePaint(0.605) },
  'kit-2l': { doors: TWO_DOORS, mirrors: edgePaint(0.555) },
  'rx-super': { doors: TWO_DOORS, mirrors: edgePaint(0.525) },
  'banger-f2': { doors: [[0.36, 0.62]], sheet: true, bumper: 'tube', mirrors: edgePaint(0.605) },
  'drift-s13': { doors: TWO_DOORS, mirrors: edgePaint(0.555) },
  'porch-gt3r': { doors: [[0.44, 0.7]], mirrors: rimThird(0.57) },
  'bmv-m4gt3': { doors: [[0.38, 0.64]], mirrors: rimThird(0.625) },
  // the Seven: no doors, no bumpers, its little mirrors on the screen's frame (not thrown)
  'seven-420r': { doors: [], bumper: 'none', mirrors: 'none' },
  'effing-tt': { doors: [[0.42, 0.62]], bumper: 'tube', mirrors: 'none' },
  'civvic-btcc': { doors: FOUR_DOORS, mirrors: rimThird(0.625) },
  'toyoter-corolla': { doors: FOUR_DOORS, mirrors: rimThird(0.625) },   // Corolla: the 5-door
  'bmv-e36peak': { doors: [[0.38, 0.64]], mirrors: rimThird(0.6) },   // E36 Peak: the coupe
  'defunder-110': { doors: [[0.47, 0.62], [0.32, 0.47]], bumper: 'steel',
    mirrors: { at: 0.655, col: 'third' }, spare: true },
  'focust-st': { doors: FOUR_DOORS, mirrors: rimThird(0.635) },
  'cleo-cup': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  'cleo-rs200': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  ts010: { doors: [[0.46, 0.62]], mirrors: 'none' },   // the canopy's small doors
  'rebelion-r13': { doors: [[0.48, 0.66]], mirrors: 'none' },   // R13: the canopy's doors
  'saxo-kit': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  'strange-l322': { doors: FOUR_DOORS, mirrors: { at: 0.62, col: 'third' }, splitTailgate: true },
  'saxo-vtr': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  'seat-ibiza': { doors: FOUR_DOORS, mirrors: rimThird(0.645) },   // Ibiza: the 5-door
  'tesla-m3': { doors: FOUR_DOORS, mirrors: rimThird(0.655) },
  // Fiester Mk7: the 5-door, the Zetec's body-coloured mirrors on the rim
  'fiester-mk7': { doors: FOUR_DOORS, mirrors: { at: 0.645, rim: true, col: 'paint' } },
  // Coarsa C: the 5-door, the SXi's body-coloured mirrors on the rim
  'coarsa-c': { doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'paint' } },
  // Pollo 6R: the 5-door, the S's black mirrors on the rim
  'pollo-6r': { doors: FOUR_DOORS, mirrors: { at: 0.645, rim: true, col: 'black' } },
  // Ashtray J: the 5-door, the body-coloured mirrors on the rim
  'ashtray-j': { doors: FOUR_DOORS, mirrors: { at: 0.65, rim: true, col: 'paint' } },
  // Cashcow J11: the 5-door crossover, the body-coloured mirrors on the rim
  'cashcow-j11': { doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'paint' } },
  // Yawris XP90: the 5-door, the black mirrors on the rim
  'yawris-xp90': { doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } },
  // Pugoat 106: the 3-door's two long doors, the black mirrors on the rim
  'pugoat-106': { doors: TWO_DOORS, mirrors: { at: 0.635, rim: true, col: 'black' } },
  // Sportsage QL: the 5-door SUV, the body-coloured mirrors on the rim
  'sportsage-ql': { doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'paint' } },
  // Octayevia Mk3 Estate: the 5-door estate, the body-coloured mirrors on the rim
  'octayevia-mk3': { doors: FOUR_DOORS, mirrors: { at: 0.665, rim: true, col: 'paint' } },
  // Sprinter W906 MWB: the cab doors 1.3-2.3 m from the nose, the nearside slide 2.4-3.65 m
  // (EST from photos), the twin rear doors, the big black mirrors on their arms
  'sprintah-w906': { doors: [], corners: sprintahPanels(), twinRear: true, bumper: 'black',
    mirrors: { at: 0.75, col: 'black', big: true } },
  // MX-Fiver NA: the roadster's two long doors, the small black mirrors on the doors
  'mxfiver-na': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'black' } },
  // Em3 E46: the coupe's two long doors, the body-coloured M mirrors on the rim
  'em3-e46': { doors: TWO_DOORS, mirrors: { at: 0.62, rim: true, col: 'paint' } },
  // Lanced Evo VI: the saloon's four doors, the black mirrors on the rim
  'lanced-evo6': { doors: FOUR_DOORS, mirrors: { at: 0.63, rim: true, col: 'black' } },
  // Civvic Type Arr FK8: the five-door's four doors, the black mirrors on the rim
  'civvic-fk8': { doors: FOUR_DOORS, mirrors: { at: 0.62, rim: true, col: 'black' } },
  // Truenoh AE86: the liftback's two long doors, the small black mirrors on the doors
  'truenoh-ae86': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'black' } },
  // Vaxhaul Novice: the three-door's two doors, the small black mirrors
  'novice-gte': { doors: TWO_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } },
  // Gulf GTEye Mk2: the three-door's two doors, the black mirrors
  'gulf-mk2': { doors: TWO_DOORS, mirrors: { at: 0.63, rim: true, col: 'black' } },
  // Escourt RS2000: the two-door saloon's doors, the small chrome-rimmed mirrors
  'escourt-rs2000': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'black' } },
  // Silica GT-Fore: the liftback's two long doors, the mirrors in the paint
  'silica-st205': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'paint' } },
  // Sierrah RS Cossie: the three-door's two long doors, the black mirrors
  'sierrah-cossie': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'black' } },
  // Pugoat 205 GTEye: the three-door's two doors, the small black mirrors
  'pugoat-205': { doors: TWO_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } },
  // Cinq GT Turbo: the three-door's two doors, the black mirrors
  'cinq-gtturbo': { doors: TWO_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } },
  // car batch 3 (rally): the Puma's, the Megane coupe's, the Coupe's and the 037's two doors, the
  // Fabia's and the Delta's five-door bodies; their mirrors in the paint
  'sixcento-kit': { doors: TWO_DOORS, mirrors: { at: 0.66, rim: true, col: 'paint' } },
  'sharade-gtti': { doors: TWO_DOORS, mirrors: { at: 0.63, rim: true, col: 'paint' } },
  'adumb-r2': { doors: TWO_DOORS, mirrors: { at: 0.63, rim: true, col: 'paint' } },
  'pugoat-208r4': { doors: FOUR_DOORS, mirrors: { at: 0.63, rim: true, col: 'paint' } },
  'swiff-s1600': { doors: TWO_DOORS, mirrors: { at: 0.62, rim: true, col: 'paint' } },
  'pumah-s1600': { doors: TWO_DOORS, mirrors: { at: 0.61, rim: true, col: 'paint' } },
  'meggarn-maxi': { doors: TWO_DOORS, mirrors: { at: 0.59, rim: true, col: 'paint' } },
  'coupay-kit': { doors: TWO_DOORS, mirrors: { at: 0.6, rim: true, col: 'paint' } },
  'flabia-r5': { doors: FOUR_DOORS, mirrors: { at: 0.62, rim: true, col: 'paint' } },
  'delta-integrale': { doors: FOUR_DOORS, mirrors: { at: 0.62, rim: true, col: 'paint' } },
  'lunchia-037': { doors: [[0.42, 0.62]], mirrors: { at: 0.68, rim: true, col: 'paint' } },
  // step 2: the Transits - two cab doors, the nearside slide, the twin rear doors
  'transfit-van': { doors: [], corners: transitPanels(5.531), twinRear: true, bumper: 'black',
    mirrors: transitMirrors(5.531) },
  'transfit-lwb': { doors: [], corners: transitPanels(5.981), twinRear: true, bumper: 'black',
    mirrors: transitMirrors(5.981) },
  'transfit-custom': { doors: [], corners: customPanels(), twinRear: true, bumper: 'black',
    mirrors: { at: 0.695, col: 'black', big: true } },
  'transfit-swb': { doors: [], corners: transitPanels(4.863), twinRear: true, bumper: 'grey',
    mirrors: transitMirrors(4.863) },
  // the Routemaster (no passenger doors: the open rear platform): the driver's cab door on the
  // offside (-y) front, the lower deck's riveted side panels elsewhere (EST places), its radiator
  // grille and staircase panel for bumpers, the glass of its two decks
  // the school bus: the folding entrance door on its right (-y) front, side skirt panels, the
  // rear emergency door as its rear lid, black steel bumpers, the big black mirrors, two decks'
  // worth of glass (its long rows of windows: EST, as the Routemaster's)
  // the Scanyah tractor: a cab door a side, black steel bumper, the big black mirrors at the cab
  'scanyah-r450': { doors: [[0.68, 0.86]], bumper: 'steel',
    mirrors: { at: 0.87, col: 'black', big: true } },
  // its trailer (a curtainsider): a section of curtain each side ahead of and behind the middle
  // (~3.1 m each, between the posts: EST), the twin rear doors, the under-run bar at the back and
  // no bumper at the nose, no mirrors, no glass
  'scanyah-trailer': { doors: [], corners: [{ at: [0.53, 0.76], shape: 'curtain' },
    { at: [0.53, 0.76], shape: 'curtain' }, { at: [0.2, 0.43], shape: 'curtain' },
    { at: [0.2, 0.43], shape: 'curtain' }], rearLid: [0, 0.025], twinRear: true,
  bumper: 'underrun', frontBumper: 'none', mirrors: 'none' },
  'skool-bus': { doors: [], corners: [{ at: [0.8, 0.875], shape: 'door' },
    { at: [0.55, 0.8], shape: 'skirt' }, { at: [0.25, 0.5], shape: 'skirt' },
    { at: [0.25, 0.5], shape: 'skirt' }], bumper: 'steel', rearLid: [0.002, 0.03],
  mirrors: { at: 0.885, col: 'black', big: true }, glass: 8 },
  routemonster: { doors: [], corners: [{ at: [0.72, 0.8], shape: 'cab' },
    { at: [0.52, 0.72], shape: 'skirt' }, { at: [0.3, 0.5], shape: 'skirt' },
    { at: [0.3, 0.5], shape: 'skirt' }], bumpers: ['grille', 'staircase'], glass: 8 },
  // CAR BATCH 4 (RALLYCROSS, newcars5.ts): the three-doors' two doors, the Kalina's and the
  // saloons' four; the mirrors at the screen's foot (the third colour on the race cars' composite
  // shells, the road cars' black)
  'ordi-s1rx': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  'citrone-ds3rx': { doors: TWO_DOORS, mirrors: rimThird(0.645) },
  'volvoh-c30rx': { doors: TWO_DOORS, mirrors: rimThird(0.635) },
  'olsbugs-rxlite': { doors: TWO_DOORS, mirrors: rimThird(0.605) },
  'citrone-c2s16': { doors: TWO_DOORS, mirrors: rimThird(0.675) },
  'larder-kalina': { doors: FOUR_DOORS, mirrors: rimThird(0.655) },
  'fyat-puntos16': { doors: TWO_DOORS, mirrors: rimThird(0.665) },
  'volvoh-240folk': { doors: FOUR_DOORS, mirrors: { at: 0.645, rim: true, col: 'black' } },
  'sarb-900folk': { doors: TWO_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  'volvoh-740folk': { doors: FOUR_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  // CAR BATCH 5 (newcars6.ts): the 2CV's, the five-doors' and the saloons' four doors, the
  // rest two; the mirrors at the screen's foot (body-colour on the Jazz, Ceed and Mazda3)
  'citrone-2cv': { doors: FOUR_DOORS, mirrors: { at: 0.635, rim: true, col: 'black' } },
  'fyat-126': { doors: TWO_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  'trabunt-601': { doors: TWO_DOORS, mirrors: { at: 0.645, rim: true, col: 'black' } },
  'fjord-kar': { doors: TWO_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  'honder-jass': { doors: FOUR_DOORS, mirrors: edgePaint(0.735) },
  'darcia-sandyro': { doors: FOUR_DOORS, mirrors: { at: 0.675, rim: true, col: 'black' } },
  'kiya-seed': { doors: FOUR_DOORS, mirrors: edgePaint(0.675) },
  'madza-free': { doors: FOUR_DOORS, mirrors: edgePaint(0.655) },
  'suzooki-capuchino': { doors: TWO_DOORS, mirrors: { at: 0.475, rim: true, col: 'black' } },
  'honder-beet': { doors: TWO_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  'dyehatsu-copenn': { doors: TWO_DOORS, mirrors: edgePaint(0.575) },
  'suzooki-jimminy': { doors: TWO_DOORS, mirrors: { at: 0.655, rim: true, col: 'black' } },
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { doors: FOUR_DOORS, mirrors: edgePaint(0.625) },
  'fjord-mondayo': { doors: FOUR_DOORS, mirrors: { at: 0.62, rim: true, col: 'black' } },
  'toyoter-emarrtoo': { doors: TWO_DOORS, mirrors: { at: 0.605, rim: true, col: 'black' } },
  'aerial-atomm': { doors: [], bumper: 'none', mirrors: 'none' },
  'volvoh-fh460': { doors: [[0.68, 0.86]], bumper: 'steel',
    mirrors: { at: 0.87, col: 'black', big: true } },
  'volvoh-850t5r': { doors: FOUR_DOORS, mirrors: edgePaint(0.62) },
  'pugoat-406est': { doors: FOUR_DOORS, mirrors: edgePaint(0.63) },
  'darcia-loggan': { doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } },
  'nissun-jook': { doors: FOUR_DOORS, mirrors: edgePaint(0.62) },
  'adl-enviro400': { doors: [], corners: [{ at: [0.8, 0.9], shape: 'door' },
    { at: [0.55, 0.8], shape: 'skirt' }, { at: [0.25, 0.5], shape: 'skirt' },
    { at: [0.25, 0.5], shape: 'skirt' }], bumper: 'black', rearLid: [0.002, 0.03],
    mirrors: { at: 0.9, col: 'black', big: true }, glass: 8 },
  // CAR BATCH 6 PART B (newcars8.ts): the coupes' one long door, the saloons' and the Showgun's
  // four, the mirrors at the screen's foot
  'fjord-mustung': { doors: [[0.38, 0.66]], mirrors: { at: 0.58, rim: true, col: 'black' } },
  'doge-chargah': { doors: [[0.38, 0.66]], mirrors: { at: 0.62, rim: true, col: 'black' } },
  'nissun-350zed': { doors: TWO_DOORS, mirrors: edgePaint(0.6) },
  'toyoter-soopra': { doors: TWO_DOORS, mirrors: edgePaint(0.62) },
  'mitsubushy-showgun': { doors: FOUR_DOORS, mirrors: { at: 0.7, rim: true, col: 'black' } },
  'ordi-arr8': { doors: [[0.44, 0.68]], mirrors: edgePaint(0.62), rearLid: [0.06, 0.4] },
  'nissun-gtarr': { doors: TWO_DOORS, mirrors: edgePaint(0.62) },
  'bmv-em5': { doors: FOUR_DOORS, mirrors: edgePaint(0.64) },
  'honder-ess2000': { doors: [[0.4, 0.66]], mirrors: edgePaint(0.56) },
  'smurt-roadstar': { doors: [[0.4, 0.66]], mirrors: edgePaint(0.56) },
  ...BATCH7_DOORS,
  ...BATCH9_DOORS, ...BATCH8_DOORS, ...BATCH10_DOORS, ...BATCH11_DOORS, ...NEXTGEN_DOORS,
};

// the cars whose REAR WINGS are bolted on and come off - the race cars' composite
// panels and arches, the Defender's aluminium body, the Seven's cycle wings, the trophy truck's
// fibreglass, the tractor's mudguards; every other closed car's are welded quarter panels (they
// crush, not fly off); the single-seaters and the buggy keep their own open parts
const BOLTED_REAR_WINGS = new Set(['scanyah-trailer', 'porch-gt3r', 'bmv-m4gt3', 'civvic-btcc',
  'toyoter-corolla',
  'cleo-cup', 'saxo-kit', 'kit-2l', 'rx-super', 'rally-4x4', 'drift-s13', 'naffcar', 'ts010',
  'rebelion-r13', 'defunder-110', 'seven-420r', 'effing-tt', 'tractor', 'bmv-e36peak',
  // car batch 3's bolt-on arches and composite panels (the Delta's are steel: welded)
  'pumah-s1600', 'meggarn-maxi', 'coupay-kit', 'flabia-r5', 'lunchia-037', 'sixcento-kit',
  'adumb-r2', 'pugoat-208r4', 'swiff-s1600',
  // car batch 4's (the RX cars' composite panels and flares; the folkrace cars' are steel)
  'ordi-s1rx', 'citrone-ds3rx', 'volvoh-c30rx', 'olsbugs-rxlite', 'citrone-c2s16', 'larder-kalina',
  'fyat-puntos16',
  // car batch 6's: the Atom's frame has no panels
  'aerial-atomm']);

/**
 * whether a car's rear wing is a welded quarter panel (not thrown: it crushes).
 * @param carId the car
 * @returns welded
 */
export const isRearWingWelded = (carId: string) => !!CAR_DOORS[String(carId).split('#')[0]]
  && !BOLTED_REAR_WINGS.has(String(carId).split('#')[0]);

/**
 * a car's own row (its doors and parts), or none.
 * @param carId the car
 * @returns its row
 */
export const doorsOf = (carId: string): CarDoors | undefined =>
  CAR_DOORS[String(carId).split('#')[0]];

/**
 * the drawing of the side panel at a damage corner.
 * @param carId the car
 * @param corner the damage corner
 * @returns its shape, or 'sheet' (a stock car's skin)
 */
export function doorShape(carId: string, corner: number): DoorShape | 'sheet' {
  const row = doorsOf(carId);
  if (row?.corners) return row.corners[corner]?.shape ?? 'door';
  return row?.sheet ? 'sheet' : 'door';
}

/**
 * the door at a damage corner - the front corners a car's front door, the rear its
 * rear door; null where it has none there (a 2-door's rear corner: a side hit dents it and breaks
 * glass, nothing comes off); undefined for a car with no row (its parts as before).
 * @param carId the car
 * @param corner the damage corner (0, 1 front)
 * @returns the door's [from, until] shares, null, or undefined
 */
export function doorAt(carId: string, corner: number): [number, number] | null | undefined {
  const row = CAR_DOORS[String(carId).split('#')[0]];
  if (!row) return undefined;
  if (row.corners) return row.corners[corner]?.at ?? null;
  return row.doors[corner < 2 ? 0 : 1] ?? null;
}

/**
 * Whether a car has no such part to lose: an electric car's exhaust or engine.
 * @param bits the car's bits
 * @param kind the part
 * @returns it has none
 */
export const hasNo = (bits: CarBits, kind: string) => (!!bits.electric || !!bits.towed)
  && (kind === 'exhaust' || kind === 'engine');

// (the radiators: the Sport quattro S1 E2 carried its radiator at the back, as World RX supercars
// do (EST for the Fiesta RX); the autograss buggy's transverse four and rear radiator EST; the
// F1 / F2 in the sidepods; the Huracan's at the front, ahead of its mid V10)
export const CAR_BITS: Record<string, CarBits> = {
  // Golf GTI Mk7: one tailpipe each side, the tailgate, the transverse 2.0 four
  'hatch-fwd': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // M135i: twin pipes on the left, the tailgate, the straight six
  'hatch-rwd': { pipes: 2, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  // E46 330i: twin on the left, the boot lid, the straight six
  'saloon-rwd': { pipes: 2, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  // GD WRX: one fat pipe, the boot WING, the flat four
  'wrz-awd': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'flat', mount: 'long', radiator: 'front' },
  // V70 R: one each side, the tailgate, the five
  // A4 Avant 2.0 TDI: one pipe on the left (EST), the bonnet, the tailgate, the TDI four along the
  // front, the radiator in the nose
  'ordi-a4': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'estate-4x4': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 5, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Chevelle SS 454: dual exhaust, the boot lid, the big-block V8
  'muscle-rwd': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  // Sport quattro S1 E2: one pipe, the rear WING, the five
  'rally-4x4': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 5, layout: 'inline', mount: 'long', radiator: 'rear' },
  // F1 2022: the one central pipe, no bonnet (its wings come off as parts), the V6 behind the
  // driver
  'track-rwd': { pipes: 1, pipesAt: 'centre', front: 'none', rear: 'none', engine: 'mid',
    cyl: 6, layout: 'v', mount: 'long', radiator: 'sides' },
  'f2-rwd': { pipes: 1, pipesAt: 'centre', front: 'none', rear: 'none', engine: 'mid', cyl: 6,
    layout: 'v', mount: 'long', radiator: 'sides' },
  // Next Gen: side pipes on the right, the spoiler, the V8
  naffcar: { pipes: 2, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  // Fastrac: the vertical stack, the bonnet, the straight six
  tractor: { pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none', engine: 'front', cyl: 6,
    layout: 'inline', mount: 'long', radiator: 'front' },
  // Mini Cooper S: one pipe, the boot lid, the A-series four
  'mini-fwd': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Huracan: four in the middle, the front lid, the V10 behind the seats
  'lambo-awd': { pipes: 4, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
    cyl: 10, layout: 'v', mount: 'long', radiator: 'front' },
  // Micra R1: one pipe, the tailgate, the three
  'mikra-r1': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 3, layout: 'inline', mount: 'trans', radiator: 'front' },
  // 306 Maxi: one pipe, the tailgate, the four
  'kit-2l': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 4,
    layout: 'inline', mount: 'trans', radiator: 'front' },
  // Fiesta RX: one pipe, the big WING, the four
  'rx-super': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'rear' },
  // BriSCA F2: one pipe, the boot lid, a four
  'banger-f2': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // the autograss buggy: one pipe, no panels, the four behind the driver
  'grass-special': { pipes: 1, pipesAt: 'right', front: 'none', rear: 'none', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'rear' },
  // Silvia S13: one pipe, the DUCKTAIL on the boot, the SR20 four
  'drift-s13': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // 911 GT3 R: twin pipes in the middle, the front lid over the central radiator, the engine lid
  // with the swan-neck wing on it, the flat six behind the rear axle
  'porch-gt3r': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'rear',
    cyl: 6, layout: 'flat', mount: 'long', radiator: 'front', wingOnLid: true },
  // M4 GT3: a pipe out of each side ahead of the rear wheels (EST), the boot lid with the wing on
  // it, the straight six along the front
  'bmv-m4gt3': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front', wingOnLid: true },
  // Seven 420R: the side exhaust (EST on the right), the louvred bonnet, no boot lid, the Duratec
  // four lengthways behind the radiator in the nose cone
  'seven-420r': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Transit FWD: one pipe under the back (EST on the left), the bonnet, the rear doors, the
  // EcoBlue four across the front
  'transfit-van': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // F-150 Trophy Truck: a pipe out each side of the bed (EST), the bonnet, an open bed (no lid),
  // the V8 set back behind the front axle, the radiators in the bed
  'effing-tt': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'rear' },
  // Civic Type R BTCC: the side exit on the left (EST), the bonnet, the tailgate with the wing on
  // it, the 2.0 turbo four across the front, the radiator in the nose
  'civvic-btcc': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front', wingOnLid: true },
  // E36 Peak: twin side exits ahead of the rear wheels (EST), the bonnet, the boot lid with the
  // wing on it, the twin-turbo V8 along the front, the radiator in the nose
  'bmv-e36peak': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front', wingOnLid: true },
  // Corolla BTCC: the side exit on the left (EST), the bonnet, the hatch with the wing on it, the
  // 2.0 turbo four across the front, the radiator in the nose
  'toyoter-corolla': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front', wingOnLid: true },
  // Defender 110: one pipe out on the left behind the rear wheel (EST), the bonnet, the side-hung
  // rear door, the Puma four along the front, the radiator in the nose
  'defunder-110': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Focus ST Mk4: one tailpipe each side, the tailgate, the 2.3 four across the front
  'focust-st': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Clio Cup V: one pipe (EST: left of centre), the tailgate with the wing on it, the 1.3 four
  // across the front, the radiator in the nose
  'cleo-cup': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Clio 200 Cup: twin pipes in the middle of the diffuser, the tailgate, the F4R across the
  // front, the radiator in the nose
  // Transit L3 RWD: one pipe on the left (as the L2), the bonnet, the rear doors, the 2.0 along
  // the car (RWD), the radiator in the nose
  // Transit Mk7 SWB FWD: one pipe on the left, the bonnet, the rear doors, the 2.2 across the
  // front, the radiator in the nose
  // Transit Custom: one pipe on the left (EST), the bonnet, the twin rear doors, the EcoBlue four
  // across the front, the radiator in the nose
  'transfit-custom': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'transfit-swb': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'transfit-lwb': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Routemaster: one pipe (EST: left), the bonnet, no boot (the open rear platform), the AV590
  // six along the front, the radiator in the nose; its glass two decks of windows (~5 x a car's),
  // its big mirrors on their arms at the cab's front corners
  // school bus: one pipe on the left ahead of the rear wheels (EST), the bonnet of its dog nose,
  // the rear emergency door, the B6.7 six along the front, the radiator in the nose
  // Scanyah: a stack behind the cab (EST: the R's vertical pipe option), the cab's front flap,
  // no rear panel, the DC13 six along the frame under the cab, the radiator at the front
  'scanyah-r450': { pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  // its trailer: no engine, no pipes, no front panel; its twin rear doors (carbits CAR_DOORS)
  'scanyah-trailer': { pipes: 0, pipesAt: 'centre', front: 'none', rear: 'boot', engine: 'front',
    cyl: 0, layout: 'inline', mount: 'long', radiator: 'front', towed: true },
  'skool-bus': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  routemonster: { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front', glass: 5,
    mirror: { from: 0.9, until: 0.97, px: [8, 4] } },
  // Saxo Kit Car: the side pipe on the right (EST, as the 306 Maxi's), the tailgate, the 1.6 four
  // across the front, the radiator in the nose
  'saxo-kit': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Range Rover L322 4.4: a pipe each side (EST), the bonnet, the split tailgate, the V8 along
  // the front, the radiator in the nose
  'strange-l322': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  // Truenoh AE86: one pipe on the right, the bonnet, the liftback's tailgate, the 4A-GE along the
  // front (RWD)
  'truenoh-ae86': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Vaxhaul Novice: one pipe on the left (EST), the tailgate, the 1.6 across the front (FWD)
  'novice-gte': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Gulf GTEye Mk2: one pipe on the left, the tailgate, the 1.8 across the front (FWD)
  'gulf-mk2': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Escourt RS2000: one pipe on the right (EST), the boot lid, the Pinto along the front (RWD)
  'escourt-rs2000': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Silica GT-Fore: one big pipe on the right, the bonnet with its vents, the liftback, the 3S-GTE
  // across the front (AWD)
  'silica-st205': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Sierrah RS Cossie: one pipe on the right, the vented bonnet, the tailgate under its wing, the
  // YB along the front (RWD)
  'sierrah-cossie': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Pugoat 205 GTEye: one pipe on the left, the tailgate, the XU9 across the front (FWD)
  'pugoat-205': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Cinq GT Turbo: one pipe on the right (EST), the tailgate, the turbo 1.4 across the front (FWD)
  // car batch 3 (rally): one side or tail pipe each, the four across the front (the 037's along
  // the car behind the seats, under its rear clamshell); the Fabia's and the Delta's tailgates
  'sixcento-kit': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'sharade-gtti': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 3, layout: 'inline', mount: 'trans', radiator: 'front' },
  'adumb-r2': { pipes: 1, pipesAt: 'centre', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'pugoat-208r4': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 3, layout: 'inline', mount: 'trans', radiator: 'front' },
  'swiff-s1600': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'pumah-s1600': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'meggarn-maxi': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'coupay-kit': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'flabia-r5': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'delta-integrale': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'lunchia-037': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'spoiler', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'cinq-gtturbo': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Civvic Type Arr: the triple centre pipes, the bonnet with its scoop, the tailgate under its
  // wing, the K20C1 across the front
  'civvic-fk8': { pipes: 3, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Lanced Evo VI: the one big pipe on the right, the vented bonnet, the boot lid under its wing,
  // the 4G63T across the front
  'lanced-evo6': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Em3 S54: the quad pipes (two each side), the bonnet with its power dome, the boot lid, the
  // straight six along the front (RWD)
  'em3-e46': { pipes: 4, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  // MX-Fiver 1.6: one pipe on the right (the NA's), the bonnet, the boot lid, the B6 along the
  // front (RWD)
  'mxfiver-na': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Sprintah 313 CDI: one pipe under the back (EST on the left), the bonnet, the twin rear doors,
  // the OM651 four along the front (RWD)
  'sprintah-w906': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // Octayevia 1.6 TDI: one pipe on the left (EST), the tailgate, the TDI four across the front
  'octayevia-mk3': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Sportsage 1.6 GDi: one pipe on the left (EST), the tailgate, the 1.6 across the front
  'sportsage-ql': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Pugoat 106 1.1: one pipe on the left (EST), the tailgate, the 1.1 across the front
  'pugoat-106': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Yawris 1.0: one pipe on the left (EST), the tailgate, the 1.0 three across the front
  'yawris-xp90': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 3, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Cashcow 1.5 dCi: one pipe on the left (EST), the tailgate, the diesel across the front
  'cashcow-j11': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Ashtray 1.6: one pipe on the left (EST), the tailgate, the 1.6 across the front
  'ashtray-j': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Pollo 1.2: one pipe on the left (EST), the tailgate, the 1.2 three across the front
  'pollo-6r': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 3, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Coarsa 1.2: one pipe on the left (EST), the tailgate, the 1.2 across the front
  'coarsa-c': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Fiester 1.25: one pipe on the left (EST), the tailgate, the 1.25 across the front
  'fiester-mk7': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Ibiza 1.4: one pipe on the left (EST), the tailgate, the 1.4 across the front
  'seat-ibiza': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Saxo VTR: one tailpipe on the left (EST), the tailgate, the 1.6 across the front
  'saxo-vtr': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // Model 3: no pipes, the frunk under the bonnet (the front motor under it), the radiator in the
  // nose; the rear motor under the boot floor
  'tesla-m3': { pipes: 0, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 0, layout: 'inline', mount: 'trans', radiator: 'front', electric: true },
  'cleo-rs200': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // TS010: twin pipes in the diffuser (EST), the front clip, the rear clamshell with the wing on
  // it, the V10 behind the driver, the radiators in the sidepods
  ts010: { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
    cyl: 10, layout: 'v', mount: 'long', radiator: 'sides', wingOnLid: true },
  // R13: twin pipes high in the tail (EST), the front clip, the engine cover with the wing on its
  // pylon, the V8 behind the driver, the radiators in the sidepods
  'rebelion-r13': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'mid',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'sides', wingOnLid: true },
  // CAR BATCH 4 (the RX rules: the exhaust out at the rear): the RX Supercars' 2.0 turbo four
  // across the front, its radiators in the back (their boot), one pipe, the wing on the tailgate
  'ordi-s1rx': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'rear' },
  'citrone-ds3rx': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'rear' },
  'volvoh-c30rx': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'rear' },
  // the RX Lite: the Duratec 2.4 along the car behind the driver, its radiator in the back
  'olsbugs-rxlite': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'mid', cyl: 4, layout: 'inline', mount: 'long', radiator: 'rear' },
  // the Super 1600s: the 1.6 four across the front, the radiator ahead of it, the roof spoiler
  // (EST: the C2's pipe in the middle of the tail, the others' at the right)
  'citrone-c2s16': { pipes: 1, pipesAt: 'centre', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'larder-kalina': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  'fyat-puntos16': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },
  // the folkrace cars: the road car's engine along the front (the 240 / 740's redblock, the
  // 900's B-engine turned round), one pipe, the boot / hatch
  'volvoh-240folk': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'sarb-900folk': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'volvoh-740folk': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  // CAR BATCH 5 (research-batch5.md; the exhaust's side EST): the 2CV's air-cooled flat twin
  // along the front, the 126's twin in the tail (its lid the engine's), the Trabant's two-stroke
  // twin across the front, the kei triples (the Beat's behind the seats), the Jimny's four along
  'citrone-2cv': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 2, layout: 'flat', mount: 'long',
    radiator: 'front' },
  'fyat-126': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'rear', cyl: 2, layout: 'inline', mount: 'long',
    radiator: 'rear' },
  'trabunt-601': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 2, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'fjord-kar': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'honder-jass': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'darcia-sandyro': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'kiya-seed': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'madza-free': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'suzooki-capuchino': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 3, layout: 'inline', mount: 'long',
    radiator: 'front' },
  'honder-beet': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'mid', cyl: 3, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'dyehatsu-copenn': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'suzooki-jimminy': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'long',
    radiator: 'front' },
  // CAR BATCH 6 (newcars7.ts)
  'vaxhaul-cavaleer': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'fjord-mondayo': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'toyoter-emarrtoo': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'mid', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'aerial-atomm': { pipes: 1, pipesAt: 'right', front: 'none', rear: 'none', engine: 'mid',
    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front', inboardSprings: true },
  'volvoh-fh460': { pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none', engine: 'front',
    cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  'volvoh-850t5r': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 5, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'pugoat-406est': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'darcia-loggan': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'nissun-jook': { pipes: 1, pipesAt: 'right', front: 'bonnet',
    rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans',
    radiator: 'front' },
  'adl-enviro400': { pipes: 1, pipesAt: 'left', front: 'bonnet', rear: 'boot', engine: 'rear',
    cyl: 6, layout: 'inline', mount: 'trans', radiator: 'rear', glass: 5,
    mirror: { from: 0.9, until: 0.97, px: [8, 4] } },
  // CAR BATCH 6 PART B (newcars8.ts; the exhaust's side EST): the muscle cars' dual exhausts and
  // big-blocks, the fast sixes (the Supra's wing on its lid), the R8's V10 behind the seats, the
  // M5's quad pipes, the S2000's four, the Roadster's three behind the seats
  'fjord-mustung': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'doge-chargah': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'nissun-350zed': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 6, layout: 'v', mount: 'long', radiator: 'front' },
  'toyoter-soopra': { pipes: 2, pipesAt: 'sides', front: 'bonnet', rear: 'spoiler',
    engine: 'front', cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' },
  'mitsubushy-showgun': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'ordi-arr8': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',
    cyl: 10, layout: 'v', mount: 'long', radiator: 'front' },
  'nissun-gtarr': { pipes: 4, pipesAt: 'centre', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 6, layout: 'v', mount: 'long', radiator: 'front' },
  'bmv-em5': { pipes: 4, pipesAt: 'sides', front: 'bonnet', rear: 'boot', engine: 'front',
    cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },
  'honder-ess2000': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot',
    engine: 'front', cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' },
  'smurt-roadstar': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot',
    engine: 'mid', cyl: 3, layout: 'inline', mount: 'trans', radiator: 'sides' },
  ...BATCH7_BITS,
  ...BATCH9_BITS, ...BATCH8_BITS, ...BATCH10_BITS, ...BATCH11_BITS, ...NEXTGEN_BITS,
};

/**
 * A car's bits (any car not listed: a front-engined four with a bonnet and a boot).
 * @param carId the car (an AI's "id#n" too)
 * @returns its bits
 */
export function bitsOf(carId: string): CarBits {
  return CAR_BITS[String(carId).split('#')[0]] || CAR_BITS['hatch-fwd'];
}
