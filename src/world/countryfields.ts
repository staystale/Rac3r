// world/countryfields.ts - THE FIELDS OF THE COUNTRYSIDE (world/countryside.ts): what fills a
// piece of ground round a level: crop and grass fields (some turned a little, so the patchwork
// is not a grid), split into smaller fields now and then, woods and copses. Mostly greens, a
// little wheat, rarely rapeseed or plough. Each is the highway's own field kind, border and hedge
// (highway/fieldkinds.ts, highway/hedgesquares.ts). Pure: it lays zones, hedge squares and trees
// from a random stream.
import { SURFACES } from './surfaces.ts';
import { FIELD_SURF, HEDGE_W, pickW } from '../highway/fieldkinds.ts';
import { hedgeSquares } from '../highway/hedgesquares.ts';
import type { FieldPlot } from '../highway/hedgesquares.ts';
import { layBiomePiece } from './countrybiomefields.ts';
import type { Biome } from './countrybiome.ts';
import type { Patch, Prop, Surface, Zone } from './types.ts';

/** A rectangle, m. */
export interface Box { x0: number; y0: number; x1: number; y1: number }
/**
 * One cell of the countryside: its zones (painted in this order), hedge squares and trees, and
 * the floor's own ground carried on past its edge (world/countryband.ts, painted first).
 */
export interface CountryCell { zones: Zone[]; bushes: Patch[]; trees: Prop[]; band: Zone[];
  land?: CellLand }
/**
 * ?flyworld: where a cell lies on the land (its world place + this, m), the same wherever the
 * land is laid in the world, and how much of the fly's own crops its fields may show, 0..1.
 */
export interface CellLand { offX: number; offY: number; crops: number }

// the kinds of field and their weights: the greens most, wheat some, rapeseed and plough rare
const KINDS: [string, number][] = [['pasture', 0.3], ['meadow', 0.27], ['grass', 0.25],
  ['wheat', 0.1], ['plough', 0.05], ['rapeseed', 0.03]];
// m the least a field keeps after it is cut back from the floor
export const MIN_FIELD_M = 24;
// m of ground between two fields cut from one piece (their hedges stand in it)
const GAP_M = 8;
// the chance a piece is split in two; the chance a part of a split is split again
const SPLIT_CHANCE = 0.5, SPLIT_AGAIN = 0.3;
// the share a split puts in its first part, from .. to
const SPLIT_FROM = 0.35, SPLIT_TO = 0.65;
// m the shortest side a piece may have to be split
const SPLIT_MIN_M = 2 * MIN_FIELD_M + GAP_M + 20;
// the chance a field is turned; its turn at most, radians; m the least a turned field is wide
const TURN_CHANCE = 0.3, TURN_MAX = 0.55, TURN_MIN_M = 60;
// the chance a piece is a wood (a smaller piece, a copse); m a piece under which it is small
const WOOD_CHANCE = 0.1, COPSE_CHANCE = 0.35, SMALL_M = 60;
// m between a wood's trees (a copse's), and how far a tree may stray from its place
const WOOD_STEP_M = 11, COPSE_STEP_M = 8, STRAY_M = 3.5;
// a wood's trees: the least size and the spread, m; the chance a tree at the very edge is left
// out, and the m inward over which that chance fades
const TREE_MIN_M = 5, TREE_MORE_M = 7, RAGGED_EDGE = 0.6, RAGGED_REACH_M = 14;
// the trees in a hedge: the least and the most to a field
const TREES_MIN = 2, TREES_MORE = 4;
// the hedge's squares are this much bigger and further apart than the highway's: seen from high up
const HEDGE_SCALE = 1.8, HEDGE_THICKNESS = 1.35;

/**
 * The largest piece of a box outside another (the box itself when they are apart).
 * @param box the box
 * @param keep the box to stay out of
 * @param least m the piece's sides keep at least
 * @returns the piece, or null when none is big enough
 */
export function outsidePiece(box: Box, keep: Box, least: number): Box | null {
  const isApart = box.x1 <= keep.x0 || box.x0 >= keep.x1 || box.y1 <= keep.y0
    || box.y0 >= keep.y1;
  if (isApart) return box;
  const pieces: Box[] = [
    { ...box, x1: Math.min(box.x1, keep.x0) }, { ...box, x0: Math.max(box.x0, keep.x1) },
    { ...box, y1: Math.min(box.y1, keep.y0) }, { ...box, y0: Math.max(box.y0, keep.y1) }];
  let best: Box | null = null, bestArea = 0;
  for (const piece of pieces) {
    const wide = piece.x1 - piece.x0, high = piece.y1 - piece.y0;
    if (wide >= least && high >= least && wide * high > bestArea) {
      best = piece;
      bestArea = wide * high;
    }
  }
  return best;
}

/**
 * The largest piece of a box outside every one of some boxes (the box itself when it is clear).
 * @param box the box
 * @param keeps the boxes to stay out of
 * @param least m the piece's sides keep at least
 * @returns the piece, or null when none is big enough
 */
export function outsideAll(box: Box, keeps: Box[], least: number): Box | null {
  let piece: Box | null = box;
  for (const keep of keeps) {
    if (!piece) return null;
    const isApart = piece.x1 <= keep.x0 || piece.x0 >= keep.x1 || piece.y1 <= keep.y0
      || piece.y0 >= keep.y1;
    if (!isApart) piece = outsidePiece(piece, keep, least);
  }
  return piece;
}

/**
 * All of a box outside some boxes, as rectangles (beside each of them, above it and below it).
 * @param box the box
 * @param keeps the boxes to stay out of
 * @param least m a rectangle's sides are at least (smaller ones are left out)
 * @param gap m between two rectangles that would touch
 * @returns the rectangles
 */
export function outsideParts(box: Box, keeps: Box[], least: number, gap: number): Box[] {
  let parts = [box];
  for (const keep of keeps) {
    parts = parts.flatMap((part) => {
      const isApart = part.x1 <= keep.x0 || part.x0 >= keep.x1 || part.y1 <= keep.y0
        || part.y0 >= keep.y1;
      if (isApart) return [part];
      const middle = { ...part, x0: part.x0 < keep.x0 ? keep.x0 + gap : part.x0,
        x1: part.x1 > keep.x1 ? keep.x1 - gap : part.x1 };
      return [{ ...part, x1: keep.x0 }, { ...part, x0: keep.x1 }, { ...middle, y1: keep.y0 },
        { ...middle, y0: keep.y1 }]
        .filter((piece) => piece.x1 - piece.x0 >= least && piece.y1 - piece.y0 >= least);
    });
  }
  return parts;
}

/**
 * A box as a zone.
 * @param box the box
 * @param surface its surface
 * @param art its look (null: the surface's own)
 * @returns the zone
 */
export const zoneOf = (box: Box, surface: Surface, art: string | null): Zone => ({
  x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2, w: box.x1 - box.x0, h: box.y1 - box.y0,
  surface, art });

/** A field as it is laid: its middle, its length and depth, and how far it is turned. */
interface Field { x: number; y: number; len: number; depth: number; turn: number }

/**
 * A point of a field by its own axes.
 * @param field the field
 * @param along m along its length from the middle
 * @param across m across it from the middle
 * @returns world x, y
 */
const pointOf = (field: Field, along: number, across: number): [number, number] => {
  const cosTurn = Math.cos(field.turn), sinTurn = Math.sin(field.turn);
  return [field.x + cosTurn * along - sinTurn * across,
    field.y + sinTurn * along + cosTurn * across];
};

/**
 * The zones of a field: its border (long grass, hedgerow look) then its crop over it.
 * @param field the field
 * @param surface the crop's surface
 * @param art the crop's look
 * @returns the zones
 */
function fieldZones(field: Field, surface: Surface, art: string | null): Zone[] {
  const turned = field.turn ? { rot: field.turn } : {};
  const border: Zone = { x: field.x, y: field.y, w: field.len + 2 * HEDGE_W,
    h: field.depth + 2 * HEDGE_W, surface: SURFACES.grassLong, art: 'hedgerow', ...turned };
  return [border, { x: field.x, y: field.y, w: field.len, h: field.depth, surface, art,
    ...turned }];
}

/**
 * Trees standing in a field's hedge, at random places along its four sides.
 * @param field the field
 * @param rnd the random stream
 * @returns the trees
 */
function hedgeTrees(field: Field, rnd: () => number): Prop[] {
  const trees: Prop[] = [];
  const edgeAt = HEDGE_W / 2;
  for (let count = TREES_MIN + Math.floor(rnd() * TREES_MORE); count > 0; count--) {
    const alongLen = (rnd() - 0.5) * field.len, alongDepth = (rnd() - 0.5) * field.depth;
    const edge = Math.floor(rnd() * 4), farLen = field.len / 2 + edgeAt;
    const farDepth = field.depth / 2 + edgeAt;
    const spots: [number, number][] = [[alongLen, -farDepth], [alongLen, farDepth],
      [-farLen, alongDepth], [farLen, alongDepth]];
    const [x, y] = pointOf(field, spots[edge][0], spots[edge][1]);
    trees.push({ kind: 'tree', x, y, s: 6 + rnd() * 3, seed: Math.floor(rnd() * 1000) });
  }
  return trees;
}

/**
 * Lays a crop or grass field: zones, hedge and hedge trees.
 * @param field the field
 * @param rnd the random stream
 * @param cell the cell (added to)
 */
function layCrop(field: Field, rnd: () => number, cell: CountryCell): void {
  const kind = pickW(rnd, KINDS);
  const [physics, art] = kind === 'grass' ? ['grass', null] : FIELD_SURF[kind];
  cell.zones.push(...fieldZones(field, (SURFACES as Record<string, Surface>)[physics], art));
  const own = hedgeTrees(field, rnd);
  cell.trees.push(...own);
  const plot: FieldPlot = { centre: { x: field.x, y: field.y }, axisX: Math.cos(field.turn),
    axisY: Math.sin(field.turn), nx: -Math.sin(field.turn), ny: Math.cos(field.turn), side: 1,
    fieldLen: field.len, depth: field.depth, fieldId: Math.floor(rnd() * 1e9), dist: 0 };
  cell.bushes.push(...hedgeSquares(plot, own, HEDGE_SCALE, HEDGE_THICKNESS));
}

/** What a wood is on and made of: its floor and the fields of a tree prop it adds. */
export interface WoodLook { surface: Surface; art: string | null; tree: Partial<Prop> }
// the UK's wood: long grass in the hedgerow look
const GREEN_WOOD: WoodLook = { surface: SURFACES.grassLong, art: 'hedgerow', tree: {} };

/**
 * Lays a wood (or a copse): a floor under trees on a loose grid, the trees of mixed sizes,
 * fewer toward the edge so the edge is ragged.
 * @param box the ground
 * @param step m between the trees
 * @param rnd the random stream
 * @param cell the cell (added to)
 * @param look the floor and the trees' own fields
 */
export function layWood(box: Box, step: number, rnd: () => number, cell: CountryCell,
  look: WoodLook = GREEN_WOOD): void {
  cell.zones.push(zoneOf(box, look.surface, look.art));
  for (let x = box.x0 + step / 2; x < box.x1; x += step) {
    for (let y = box.y0 + step / 2; y < box.y1; y += step) {
      const edge = Math.min(x - box.x0, box.x1 - x, y - box.y0, box.y1 - y);
      if (rnd() < RAGGED_EDGE - edge / RAGGED_REACH_M) continue;
      cell.trees.push({ kind: 'tree', x: x + (rnd() - 0.5) * 2 * STRAY_M,
        y: y + (rnd() - 0.5) * 2 * STRAY_M, s: TREE_MIN_M + rnd() * TREE_MORE_M,
        seed: Math.floor(rnd() * 1000), ...look.tree });
    }
  }
}

/** Chooses the biome of a piece (null: the UK's green fields). */
export type BiomePick = (piece: Box, rnd: () => number) => Biome | null;

/**
 * Lays one piece that is not split: a biome's land, a wood, a copse, or a field (turned now and
 * then).
 * @param piece the ground
 * @param rnd the random stream
 * @param cell the cell (added to)
 * @param pick the biome of the piece, or none (green)
 */
function layLeaf(piece: Box, rnd: () => number, cell: CountryCell, pick: BiomePick | null): void {
  const biome = pick ? pick(piece, rnd) : null;
  if (biome) {
    layBiomePiece(piece, biome, rnd, cell);
    return;
  }
  const wide = piece.x1 - piece.x0, high = piece.y1 - piece.y0, least = Math.min(wide, high);
  const isSmall = least < SMALL_M;
  if (rnd() < (isSmall ? COPSE_CHANCE : WOOD_CHANCE)) {
    layWood(piece, isSmall ? COPSE_STEP_M : WOOD_STEP_M, rnd, cell);
    return;
  }
  const middle = { x: (piece.x0 + piece.x1) / 2, y: (piece.y0 + piece.y1) / 2 };
  if (least >= TURN_MIN_M && rnd() < TURN_CHANCE) {
    const turn = (rnd() < 0.5 ? -1 : 1) * (0.12 + rnd() * (TURN_MAX - 0.12));
    // (the largest turned rectangle of the piece's shape that stays inside it)
    const cosTurn = Math.cos(turn), sinTurn = Math.abs(Math.sin(turn));
    const share = 0.95 * Math.min(wide / (wide * cosTurn + high * sinTurn),
      high / (wide * sinTurn + high * cosTurn));
    layCrop({ ...middle, len: wide * share, depth: high * share, turn }, rnd, cell);
    return;
  }
  layCrop({ ...middle, len: wide, depth: high, turn: 0 }, rnd, cell);
}

/**
 * Fills a piece of ground: split in two now and then (the parts may split again), each part cut
 * back from the floor and laid as a field, a wood or a copse.
 * @param piece the ground
 * @param keep the boxes to stay out of
 * @param rnd the random stream
 * @param cell the cell (added to)
 * @param pick the biome of a piece, or none (green)
 * @param chance the chance this piece is split
 */
export function layPiece(piece: Box, keep: Box[], rnd: () => number, cell: CountryCell,
  pick: BiomePick | null = null, chance = SPLIT_CHANCE): void {
  const wide = piece.x1 - piece.x0, high = piece.y1 - piece.y0;
  if (Math.max(wide, high) >= SPLIT_MIN_M && rnd() < chance) {
    const isAcross = wide >= high, share = SPLIT_FROM + rnd() * (SPLIT_TO - SPLIT_FROM);
    const cut = isAcross ? piece.x0 + wide * share : piece.y0 + high * share;
    const first = isAcross ? { ...piece, x1: cut - GAP_M / 2 } : { ...piece, y1: cut - GAP_M / 2 };
    const second = isAcross ? { ...piece, x0: cut + GAP_M / 2 } : { ...piece, y0: cut + GAP_M / 2 };
    layPiece(first, keep, rnd, cell, pick, SPLIT_AGAIN);
    layPiece(second, keep, rnd, cell, pick, SPLIT_AGAIN);
    return;
  }
  const left = outsideAll(piece, keep, MIN_FIELD_M);
  if (left) layLeaf(left, rnd, cell, pick);
}
