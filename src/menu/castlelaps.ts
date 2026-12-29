// menu/castlelaps.ts - THE CASTLE LAP TIMES in the trophy cabinet (?carstle, ?trophyset): a shelf
// of its own with one plaque - your best clean lap on your castle track, the car that did it and
// the track's name - for the owner of the Carstle only; before a clean lap, a few dim words. The
// plaque is drawn in the cabinet's own colours (the shelf, the plank, the small type, the gold).
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { PLANK_CSS, SHELF_CSS, SMALL_TEXT } from './trophycabinet.ts';
import { fmtTime } from '../hud/widgets.ts';
import { ROSTER } from '../cars.ts';
import { TRACKS } from '../world/levels/homes/carstletracks.ts';
import { FIX } from '../core/fixes.ts';
import type { CarstleTrackKey } from '../world/levels/homes/carstletracks.ts';
import type { StorySave } from '../story/save.ts';

// the plaque: a dark panel with a brass edge, as the plank is brown
const PLAQUE_CSS = 'flex:none;width:228px;display:flex;flex-direction:column;align-items:center;'
  + 'gap:4px;padding:8px 6px;margin-bottom:6px;text-align:center;background:#1a1410;'
  + 'border:2px solid #000;box-shadow:inset 0 0 0 2px #7a5868,inset 0 0 0 4px #2a1c24';

/**
 * Adds the castle lap times shelf to the cabinet (nothing unless the save holds the Carstle).
 * @param box the cabinet's box
 * @param save the Story save
 */
export function addCastleLaps(box: HTMLElement, save: StorySave): void {
  if (!FIX.carstle || save.home !== 'carstle' || !save.carstleTrack) return;
  const title = addElement(box, 'div', 'CASTLE LAP TIMES');
  title.style.cssText = 'font-size:13px;color:' + MENU_COL.accent;
  const row = addElement(box, 'div', '');
  row.style.cssText = SHELF_CSS;
  const plaque = addElement(row, 'div', '');
  plaque.style.cssText = PLAQUE_CSS;
  const best = save.carstleBest;
  addElement(plaque, 'div', TRACKS[save.carstleTrack as CarstleTrackKey].name).style.cssText
    = SMALL_TEXT;
  if (!best) {
    addElement(plaque, 'div', 'NO CLEAN LAP YET').style.cssText = SMALL_TEXT + ';color:#7a6d68';
    addElement(box, 'div', '').style.cssText = PLANK_CSS;
    return;
  }
  addElement(plaque, 'div', fmtTime(best.timeS)).style.cssText = 'font-size:26px;color:'
    + MENU_COL.gold;
  const car = ROSTER.find((entry) => entry.id === best.carId);
  addElement(plaque, 'div', (car?.name ?? best.carId).toUpperCase()).style.cssText = SMALL_TEXT
    + ';color:#a89890';
  addElement(box, 'div', '').style.cssText = PLANK_CSS;
}
