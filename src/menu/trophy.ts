// menu/trophy.ts - THE CUP ON A STORY EVENT (?storyevents): a podium finish shows as a small pixel
// cup, gold, silver or bronze, on the event's row and card. Drawn here, one art pixel at a time.
// With ?trophyset the event's own trophy replaces it (menu/trophyset.ts): the small cup with its
// number beside YOUR BEST (the small gem when the diamond is the best), the event's big trophy on
// its row.
import { FIX } from '../core/fixes.ts';
import { artKeyFor, makeGemIcon, makeTrophyCanvas } from './trophyset.ts';
import { diamondKeyOf } from '../story/diamond.ts';
import { storyStore } from '../story/store.ts';
import type { StoryEvent } from '../story/events.ts';

// the cup, a letter a pixel: k the outline, m the metal, h its light side, d its dark side,
// b the base, a space nothing
const CUP = [
  ' kkkkkkkkkk ',
  'kkhhmmmmddkk',
  'k khmmmmdk k',
  'k khmmmmdk k',
  'kkkhmmmmdkkk',
  ' kkhmmmmdkk ',
  '  khmmmddk  ',
  '   khmmdk   ',
  '    kmdk    ',
  '    kmdk    ',
  '   kbbbbk   ',
  '  kbbbbbbk  ',
  '  kkkkkkkk  '];
// by place: the metal, its light side, its dark side
const METALS: Record<number, [string, string, string]> = {
  1: ['#ffc928', '#fff0a0', '#c07c10'], 2: ['#c4ccd8', '#ffffff', '#7c8698'],
  3: ['#d08444', '#f4b880', '#8c4c20'] };
const OUTLINE = '#1a1218', BASE = '#4a3440';

/**
 * Puts a podium's cup at the end of a row or a value; any other place adds nothing.
 * @param parent the row's button, or a fact's value
 * @param place the finish, 1-based (0 = none)
 * @param scale screen pixels an art pixel
 */
export function addTrophy(parent: HTMLElement, place: number, scale: number): void {
  const metal = METALS[place];
  if (!metal) return;
  const canvas = document.createElement('canvas');
  canvas.width = CUP[0].length;
  canvas.height = CUP.length;
  canvas.style.cssText = `width:${canvas.width * scale}px;height:${canvas.height * scale}px;`
    + 'image-rendering:pixelated;flex:none;vertical-align:middle;margin-left:8px';
  const ctx = canvas.getContext('2d');
  const inks: Record<string, string> = { k: OUTLINE, b: BASE, m: metal[0], h: metal[1],
    d: metal[2] };
  CUP.forEach((line, row) => [...line].forEach((mark, column) => {
    if (!ctx || !inks[mark]) return;
    ctx.fillStyle = inks[mark];
    ctx.fillRect(column, row, 1, 1);
  }));
  parent.appendChild(canvas);
}

// the new trophies' scale: screen pixels to an art pixel (the big one is about 70 px high)
const SET_SCALE = 2;

/**
 * Puts an event's podium trophy at the end of a row or a value: with ?trophyset its own trophy
 * ('big' on a list row, 'cup' the small cup beside YOUR BEST), else the old cup.
 * @param parent the row's button, or a fact's value
 * @param place the finish, 1-based (0 = none)
 * @param event the event
 * @param form 'big' for an event row, 'cup' for the card's YOUR BEST
 */
export function addEventTrophy(parent: HTMLElement, place: number, event: StoryEvent,
  form: 'big' | 'cup'): void {
  if (!FIX.trophyset) {
    addTrophy(parent, place, form === 'cup' ? 2 : 4);
    return;
  }
  const isDiamond = form === 'cup' && !!storyStore().save?.diamonds?.includes(diamondKeyOf(event));
  if (!isDiamond && (place < 1 || place > 3)) return;
  const key = form === 'cup' ? 'cup.' + place : artKeyFor(event.id, event.kind, place);
  const canvas = isDiamond ? makeGemIcon(true, SET_SCALE) : makeTrophyCanvas(key, place, SET_SCALE);
  if (!canvas) return;
  canvas.style.marginLeft = '8px';
  canvas.style.display = 'inline-block';
  canvas.style.verticalAlign = 'middle';
  parent.appendChild(canvas);
}
