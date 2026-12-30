// The surface art of the ground painter: the table saying how each surface is painted,
// and the painters of its base colour and pattern layers, live or from a cached texture.
import type { ArtLayer, SurfaceArt } from "../types.ts";
import { TEX_PPM, fillTexture, lesserTexture, paintTexture } from "../textures.ts";
import type { GroundCtx } from "./types.ts";
import { BUSH_LOOKS } from "./bushes.ts";
import { FIX } from "../../core/fixes.ts";
import { flightLook, paintFlightLayers } from "./flylook.ts";

// HOW EACH SURFACE IS PAINTED: a base colour, then layers drawn in order. One table — a new
// surface is a row here and a row in lab.ts (SURFACES) and nothing else. Read by drawFloor,
// drawZones, drawTrackRibbon and drawWear, so a surface looks the same wherever it appears. Each
// surface has a SIGNATURE SHAPE so no two are told apart by colour alone:
//   tarmac — fine light aggregate        race tarmac — smooth, dark, long rubber streaks
//   broken — pale, cracked, dark patches dirt — warm brown, pale pebbles
//   mud — dark wet pools + gloss         thick mud — near-black, ridged ruts + gloss
//   gravel — dense round stones          sand — pale yellow, wind ripples
//   grass / short grass — mown stripes   long grass — dark, blade tufts
//   snow — white, blue drift shadows     ice — blue, polish sheen + white cracks
//   wet — dark, puddles, reflections, rain rings

/**
 * Builds the SURFACE_ART table: the base colour and pattern layers of every surface.
 *
 * @returns the table, keyed by surface id
 */
export function makeSurfaceArt(): Record<string, SurfaceArt | null> {
  const SURFACE_ART: Record<string, SurfaceArt | null> = {
    ...makeHardArt(),
    ...makeLooseArt(),
    ...makeSoftArt(),
  };
  addFieldLooks(SURFACE_ART);
  addPuddleLook(SURFACE_ART);
  return SURFACE_ART;
}

/**
 * A sheen layer at 45 degrees, the same way up (its width, spacing and colour as they were).
 * @param layer an art layer
 * @returns the layer, its slope 1 or -1 when it is a sheen
 */
function steepSheen(layer: ArtLayer): ArtLayer {
  const [kind, colour, gap, wid, slope] = layer;
  return kind === 'sheen' ? [kind, colour, gap, wid, Math.sign(slope)] : layer;
}

/**
 * ONE PUDDLE LOOK (owner: "we seem to have two types of puddle - there should only
 * be one"): the wet tarmac's blue blobs (puddles drawn inside the wet look, so a weather puddle
 * held puddles of its own) go, and 'puddle' is the water a puddle shows over its own ground (its
 * sheen and rain rings only: covers.ts tints it by the ground under it). Its base is the wet
 * base (never painted: it only keeps the palette as it was).
 *
 * @param SURFACE_ART the table to change; it must already hold wet
 */
function addPuddleLook(SURFACE_ART: Record<string, SurfaceArt | null>) {
  const wet = SURFACE_ART.wet!;
  const layers = wet.layers.filter((layer) => layer[0] !== 'blobs');
  SURFACE_ART.wet = { ...wet, layers };
  const puddle = layers.filter((layer) => layer[0] !== 'grain');
  // ?steepsheen: the water's sheen lines at 45 degrees (a line this steep moves about a pixel as
  // the picture scales, not four: a long shallow one seemed to slide along a lane as you zoom)
  SURFACE_ART.puddle = { base: wet.base,
    layers: FIX.steepsheen ? puddle.map(steepSheen) : puddle };
}

/**
 * The plank art: boards 0.7 m wide with dark seams, over a worn brown.
 * @param across 0 boards lie across y (the way along y), 1 across x
 * @returns the art
 */
const PLANK_ART = (across: number): SurfaceArt => ({ base: '#8f7048', layers: [
  ['planks', '#3a2a1c', 0.7, 0.07, across], ['grain', '#7a5c38', 0.9, 0.10]] });

/**
 * Returns the art rows of the hard surfaces: lab, tarmac, race tarmac, broken, concrete, wood.
 *
 * @returns the rows
 */
function makeHardArt(): Record<string, SurfaceArt | null> {
  return {
    lab: null,                                   // the lab surface IS the floor colour already
    tarmac: {
      base: '#3a3c46',
      layers: [
        ['grain', '#5a5d6a', 0.9, 0.09],
        ['grain', '#2b2d35', 1.7, 0.12],
      ],
    },
    racetarmac: {
      base: '#2a2d36',
      layers: [
        ['blobs', 'rgba(16,17,22,0.55)', 3.2, 1.6, 0.10, 0.6, 0.08],
      ],
    },
    // circles (repair patches) removed (requirement: the circles on broken concrete look weird,
    // just keep the cracks)
    broken: {
      base: '#8e9099',
      layers: [
        ['cracks', '#4a4b54', 2.2, 1.7, 0.07],
        ['grain', '#a3a5ad', 1.0, 0.10],
      ],
    },
    // WOOD (bridge decks): boards laid across the way a car goes; 'wood' (the surface's own look)
    // and woodY (boards across y: for a car going along y), woodX (across x: going along x). Only
    // with its switch: every art's colours join the ground palette of every level
    ...(FIX.carstle ? { wood: PLANK_ART(0), woodY: PLANK_ART(0), woodX: PLANK_ART(1) } : {}),
    // pale slabs, faint joints
    concrete: {
      base: '#a9a7a0',
      layers: [
        ['grain', '#bdbbb4', 0.8, 0.10],
        ['cracks', '#8c8a83', 6.0, 3.0, 0.05],
      ],
    },
  };
}

/**
 * Returns the art rows of the loose surfaces: dirt, mud, thick mud, gravel, sand.
 *
 * @returns the rows
 */
function makeLooseArt(): Record<string, SurfaceArt | null> {
  return {
    dirt: {
      base: '#8a6e50',
      layers: [
        ['grain', '#74593d', 0.7, 0.12],
        ['stones', '#b59672', 1.5, 0.06, 0.13],
        ['grain', '#5d4329', 2.2, 0.22],
      ],
    },
    mud: {
      base: '#5a4231',
      layers: [
        ['blobs', '#3f2d20', 2.2, 0.95, 0.70, 0.6, 0.25],
        ['blobs', 'rgba(255,238,215,0.20)', 1.9, 0.30, 0.08, 0.45, 0.25],
        ['grain', '#4a3626', 0.9, 0.12],
      ],
    },
    thickMud: {
      base: '#3a291d',
      layers: [
        ['ripples', '#24180f', 0.9, 0.16, 3.0, 0.20],
        ['blobs', 'rgba(255,238,215,0.30)', 1.3, 0.30, 0.08, 0.6],
      ],
    },
    gravel: {
      base: '#a99c84',
      layers: [
        ['stones', '#d4cab5', 0.75, 0.05, 0.11],
        ['stones', '#7d725d', 0.85, 0.05, 0.10],
      ],
    },
    // sand REDONE (requirement: I don't love how sand looks) — the bold squiggles read as cartoon.
    // Now fine two-tone grains with faint, long, soft wind ripples.
    sand: {
      base: '#e0c994',
      layers: [
        ['ripples', 'rgba(176,146,92,0.30)', 0.85, 0.10, 3.6, 0.07],
        ['grain', '#c9ad74', 0.5, 0.06],
        ['grain', '#f3e5bf', 0.62, 0.06],
      ],
    },
  };
}

/**
 * Returns the art rows of grass and short grass (G1, owner-approved: short grass told apart).
 *
 * @returns the rows
 */
function makeGrassArt(): Record<string, SurfaceArt | null> {
  return {
    grass: {
      base: '#7e9c5e',
      layers: [
        ['stripes', '#89a868', 4],
        ['grain', '#6a8850', 1.2, 0.18],
        // a sparse layer of fine blades
        ['blades', '#668449', 0.9, 0.22, 0.04, 0.3],
      ],
    },
    grassShort: {
      // a pale, yellow-green manicured lawn, bold tight mown stripes, a dry fleck, no blades
      base: '#a8bc70',
      layers: [
        ['stripes', '#bdd08a', 2.5],
        ['grain', '#91a45e', 1.2, 0.14],
        ['grain', '#d2cb90', 0.9, 0.08],
      ],
    },
  };
}

/**
 * Returns the art rows of grass, snow, ice and wet tarmac.
 *
 * @returns the rows
 */
function makeSoftArt(): Record<string, SurfaceArt | null> {
  return {
    ...makeGrassArt(),
    grassLong: {
      base: '#4d6b33',
      layers: [
        ['blades', '#6f904a', 0.5, 0.42, 0.07],
        ['blades', '#3a5226', 0.62, 0.48, 0.07],
      ],
    },
    // (field looks: added below SURFACE_ART - the grass / long grass / mud textures recoloured,
    // highway.ts FIELD_SURF)
    snow: {
      base: '#f3f7fb',
      layers: [
        ['blobs', 'rgba(140,170,210,0.20)', 3.0, 1.9, 0.5, 0.6, 0.15],
        ['grain', '#ffffff', 0.9, 0.12],
      ],
    },
    packedSnow: {
      base: '#c4cfda',
      layers: [
        ['blobs', 'rgba(96,118,150,0.22)', 2.6, 1.3, 0.4, 0.6, 0.15],
        ['grain', '#e9eff5', 0.8, 0.14],
        ['grain', '#9fb0c2', 1.6, 0.10],
      ],
    },
    ice: {
      base: '#b9daee',
      layers: [
        ['sheen', 'rgba(255,255,255,0.32)', 4.5, 0.55, 0.5],
        ['cracks', 'rgba(255,255,255,0.80)', 3.6, 1.7, 0.05],
      ],
    },
    // wet tarmac REDONE (requirement: I don't love how wet tarmac looks) — the blue blobs read as
    // paint. Real wet asphalt is DARKER tarmac with its aggregate still showing, broad soft
    // reflections and dark glossy standing water in the low spots. + BLUE-ISH PUDDLES (user,
    // "wet tarmac isn't clear enough, maybe needs blue-ish puddles")
    wet: {
      base: '#2c3039',
      layers: [
        ['grain', '#454a57', 0.9, 0.08],
        ['blobs', 'rgba(86,120,176,0.55)', 4.2, 1.6, 0.8, 0.55, 0.2],
        ['sheen', 'rgba(205,218,238,0.10)', 6.0, 1.6, -0.35],
        ['sheen', 'rgba(230,238,250,0.16)', 6.0, 0.18, -0.35],
        ['rings', 'rgba(200,220,250,0.35)', 4.6, 0.35, 0.03, 0.4],
      ],
    },
  };
}

/**
 * Adds the field looks: existing textures with only their colours swapped.
 *
 * @param SURFACE_ART the table to extend; it must already hold grass, grassLong and mud
 */
function addFieldLooks(SURFACE_ART: Record<string, SurfaceArt | null>) {
  // FIELD LOOKS (highway.ts fields, zone.art; the zone DRIVES as its own surface). User,
  // "jsut reuse mud and grass or long grass textures for field, and maybe colour them"
  // - so each is an existing texture with only its COLOURS swapped (same layers). SURFACE_ART[id]!
  // is set for the ids below; the cast: slice(2) of an ArtLayer is all numbers
  const recolour = (artId: string, base: string, cols: string[]): SurfaceArt => ({
    base,
    layers: SURFACE_ART[artId]!.layers.map(
      (layer, idx): ArtLayer => [layer[0], cols[idx] || layer[1], ...layer.slice(2) as number[]]
    ),
  });
  // Deaf Valley's red rock as ground (highway/canyon.ts rockGround): stones, grain, faint strata
  SURFACE_ART.redrock = {
    base: '#a8643f',
    layers: [
      ['ripples', 'rgba(112,58,36,0.34)', 0.9, 0.12, 4.2, 0.10],
      ['stones', '#c98456', 0.75, 0.05, 0.11],
      ['stones', '#84492f', 0.85, 0.05, 0.10],
      ['grain', '#93533a', 0.55, 0.07],
    ],
  };
  // GETAWAY STOCKHOLM's water's bed (highway/citywater.ts): sand to the tyres, seen through the
  // water deep blue-grey (owner 11-21: sand under the water - it must still read as water). Its
  // colours are in the ground's palette (render/tilesPalette.ts) on every level
  SURFACE_ART.seabed = recolour('sand', '#3b5866', ['#466573', '#304b58', '#52707d']);
  // a dried salt lake's crust (world/levels dakar-6): the concrete texture, its
  // cracks the salt polygons, in pale salt colours
  SURFACE_ART.playa = recolour('concrete', '#e8e4d6', ['#f4f1e8', '#c9c3b0']);
  // the salt lake ground is that cracked look; the salt crust shares it, or (?saltsplit) is its
  // own: whiter, a fine salty grain on the sand texture
  SURFACE_ART.saltlake = SURFACE_ART.playa;
  SURFACE_ART.salt = FIX.saltsplit ? recolour('sand', '#f2f1ea', ['#fbfbf6', '#dcdad0', '#e9e6dc'])
    : SURFACE_ART.playa;
  // long grass, ripe gold
  SURFACE_ART.wheat = recolour('grassLong', '#bf9f4e', ['#dcc074', '#9c7f38']);
  // long grass, yellow flower over green
  SURFACE_ART.rapeseed = recolour('grassLong', '#c9b02a', ['#ecd84a', '#8f9a2e']);
  // grass, a fresher green than the verge
  SURFACE_ART.pastureG = recolour('grass', '#86a35c', ['#92b068', '#6f8c4c']);
  // mud, a lighter turned-earth brown
  SURFACE_ART.plough = recolour(
    'mud', '#6a4c34', ['#4e3624', 'rgba(255,238,215,0.14)', '#5a412c']
  );
  // a ploughed field dried out (world/fieldblocks.ts): the same turned earth, paler
  // and dustier
  SURFACE_ART.ploughDry = recolour(
    'mud', '#a88b66', ['#8a6e4f', 'rgba(255,246,230,0.26)', '#97795a']
  );
  // the long-grass BORDER round each field, darker
  SURFACE_ART.hedgerow = recolour('grassLong', '#3c5a28', ['#5a7c3a', '#2c4220']);
  // a speedway's shale: dirt in a dark red-grey (a look only: the road drives as dirt)
  SURFACE_ART.shale = recolour('dirt', '#5f4a47', ['#4a3836', '#83655c', '#382927']);
  addBushLooks(SURFACE_ART);
}

/**
 * The BUSH looks (ground/bushes.ts BUSH_LOOKS: one kind per clump): square leaf clumps, lit
 * leaves and specks in greens of their own (their colours are in the tiles' palette,
 * tilesPalette.ts). Their shape and volume: ground/bushes.ts.
 *
 * @param SURFACE_ART the table to extend
 */
function addBushLooks(SURFACE_ART: Record<string, SurfaceArt | null>) {
  for (const [kind, look] of Object.entries(BUSH_LOOKS)) {
    SURFACE_ART[kind] = {
      base: look.base,
      layers: [
        ['blobs', look.clumps, 0.8, 0.34, 0.30, 0.9],
        ['blobs', look.lit, 0.7, 0.15, 0.13, 0.55],
        ['grain', look.fleck, 0.5, 0.07],
      ],
    };
  }
}

/**
 * Paints one surface's pattern layers over a region. The caller has set any clip and
 * translated to the world origin; the caller fills the base colour, since it knows the
 * shape.
 *
 * @param groundCtx the shared ground painter context
 * @param artId the SURFACE_ART key
 * @param minX west edge in world metres
 * @param minY north edge in world metres
 * @param maxX east edge in world metres
 * @param maxY south edge in world metres
 */
export function paintLayers(
  groundCtx: GroundCtx, artId: string, minX: number, minY: number, maxX: number,
  maxY: number
) {
  const { view, SURFACE_ART, PPMz } = groundCtx;
  if (view.noPatterns) {
    // (?flylook: a fly sheet's field is laid with its kind's pattern)
    if (flightLook.isOn && flightLook.zone) paintFlightLayers(groundCtx, [minX, minY, maxX, maxY]);
    return;
  }
  const art = SURFACE_ART[artId];
  if (!art) return;
  const full = surfaceTexture(groundCtx, artId, art), ppm = PPMz();
  fillTexture(view.ctx, flightLook.isOn ? lesserTexture(full, ppm) : full, ppm,
    [minX, minY, maxX, maxY]);
}

/** One surface laid in the traced path: what to fill it with and how its texture is placed. */
export interface SurfaceFill {
  /** the base colour filled first */
  base: string;
  /** the SURFACE_ART key of the pattern layers */
  layersId: string;
  /** [minX, minY, maxX, maxY] in world metres: the part the texture is painted over */
  box: number[];
  /** steps the transform back to the screen's frame once the path is clipped (a rotated zone) */
  frame?: () => void;
  /** wraps the layers (a bush's lit top and shaded side; a puddle's water); gets the painter */
  around?: (paint: () => void) => void;
}

/**
 * Paints a surface's pattern layers clipped to the traced path: the ONE tail of every surface fill
 * (zone, lane, ribbon span, patch, wear, cover). The path is traced by the caller (its shape);
 * the layers are drawn over the box in the surface's own texture; the canvas state is as it was.
 *
 * @param groundCtx the shared ground painter context
 * @param fill the layers, their box and the hooks
 */
export function clipLayers(groundCtx: GroundCtx, fill: Omit<SurfaceFill, 'base'>) {
  const { view, toScreenX, toScreenY } = groundCtx, [minX, minY, maxX, maxY] = fill.box;
  view.ctx.save();
  view.ctx.clip();
  if (fill.frame) fill.frame();
  view.ctx.translate(toScreenX(0), toScreenY(0));
  if (fill.around) fill.around(() => paintLayers(groundCtx, fill.layersId, minX, minY, maxX, maxY));
  else paintLayers(groundCtx, fill.layersId, minX, minY, maxX, maxY);
  view.ctx.restore();
}

/**
 * Paints a surface in the traced path: its base colour, then its texture (clipLayers); the fill
 * style is as it was after.
 *
 * @param groundCtx the shared ground painter context
 * @param fill the base, the layers, their box and the hooks
 */
export function fillSurface(groundCtx: GroundCtx, fill: SurfaceFill) {
  const ctx = groundCtx.view.ctx;
  ctx.save();
  ctx.fillStyle = fill.base;
  ctx.fill();
  clipLayers(groundCtx, fill);
  ctx.restore();
}

// the texture cache key of each surface and blade-end style, built once (looked up every frame)
const TEXTURE_KEYS = new Map<string, string>();

/**
 * The texture cache key of a surface.
 *
 * @param name the SURFACE_ART key
 * @returns the key
 */
function textureKey(name: string) {
  let key = TEXTURE_KEYS.get(name);
  if (!key) {
    key = `${name}|false`;
    TEXTURE_KEYS.set(name, key);
  }
  return key;
}

/**
 * The pre-painted repeating texture of a surface (textures.ts), painted on first use.
 *
 * @param groundCtx the shared ground painter context
 * @param name the SURFACE_ART key
 * @param art the surface art
 * @returns the texture canvas
 */
export function surfaceTexture(groundCtx: GroundCtx, name: string, art: SurfaceArt) {
  return groundCtx.textures.get(textureKey(name),
    (gfx, period) => paintTexture(gfx, period, TEX_PPM, art.layers, groundCtx.bladeMasks));
}

/**
 * Paints now every texture with grass blades (long grass and its recolours: wheat, rapeseed,
 * hedgerow, sharing one set of blade masks). The heaviest texture: MEASURED 111-119 ms on the
 * owner's phone, and the ground tiles behind the menu reached it before the idle warm-up did, so
 * one menu frame took ~125 ms. Called while the loading screen is up (main.ts).
 *
 * @param groundCtx the shared ground painter context
 */
export function warmBladeTextures(groundCtx: GroundCtx) {
  for (const [name, art] of Object.entries(groundCtx.SURFACE_ART)) {
    if (!art || groundCtx.textures.has(textureKey(name))) continue;
    if (!art.layers.some((layer) => layer[0] === 'blades')) continue;
    surfaceTexture(groundCtx, name, art).getContext('2d')!.getImageData(0, 0, 1, 1);
  }
}

/**
 * Paints the next surface texture not painted yet (and makes the browser really paint it: canvas
 * drawing is deferred until read). Called in small slices while the game is idle, so the first
 * frames of a level (the fly-in) do not paint them: MEASURED ~0.8 s at CPU x4 in one frame.
 *
 * @param groundCtx the shared ground painter context
 * @returns true while textures are left to paint
 */
export function warmNextTexture(groundCtx: GroundCtx) {
  for (const [name, art] of Object.entries(groundCtx.SURFACE_ART)) {
    if (!art || groundCtx.textures.has(textureKey(name))) continue;
    surfaceTexture(groundCtx, name, art).getContext('2d')!.getImageData(0, 0, 1, 1);
    return true;
  }
  return false;
}

/**
 * Returns the base colour of a surface.
 *
 * @param groundCtx the shared ground painter context
 * @param artId the SURFACE_ART key
 * @param fallback the colour when the surface has no art
 * @returns the colour
 */
export function artBase(groundCtx: GroundCtx, artId: string, fallback: string) {
  const { SURFACE_ART } = groundCtx;
  return SURFACE_ART[artId] ? SURFACE_ART[artId]!.base : fallback;
}
