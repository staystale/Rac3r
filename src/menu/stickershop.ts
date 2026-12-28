// menu/stickershop.ts - THE STICKER EDITOR (?stickers; owner 12-22): STICKERS beside RIMS
// in the paint menu of both garages. A car wears one sticker a spot (BONNET, ROOF, BOOT / WING,
// WINDSCREEN STRIP, DOORS), shown on the lift as you go; TRY keeps it per car in the profile, as
// paint is kept, and it is worn in races. TEST garage: any approved sponsor or maker sticker.
// STORY garage: only those a sponsor deal has given you (story/stickerdeals.ts), none yet.
import { addButton, addElement, addPane, addStepRow } from './widgets.ts';
import { addCarView, addTwoColumns } from './carview.ts';
import { MENU_COL } from './palette.ts';
import { saveProfile } from './profile.ts';
import { autoSave, storyStore } from '../story/store.ts';
import { FIX } from '../core/fixes.ts';
import { dealsLostBy, syncSpots } from '../story/dealends.ts';
import { DEAL_MIN_REP } from '../story/dealdata.ts';
import { storyDay } from '../story/storyday.ts';
import { paintOfOwned, paintedCarOf } from './storycars.ts';
import { unlockedBrands } from '../story/stickerdeals.ts';
import { ROSTER } from '../cars.ts';
import { sponsorImage } from '../sponsors.ts';
import { PROFILES } from '../render/carprofile.ts';
import { STICKER_SPOTS, brandOf, cleanStickers, wearableBrands } from '../stickers.ts';
import { spotsOnCar } from '../liverypicks.ts';
import { trackCanvas } from '../core/memorybudget.ts';
import type { Menu } from '../menu.ts';
import type { SponsorBrand, SponsorTier } from '../sponsors.ts';
import type { CarStickers, StickerSpot } from '../stickers.ts';

// the tiers' words, in the order the filter steps through them (ALL first)
const TIER_NAMES: [SponsorTier | '', string][] = [['', 'ALL'], ['local', 'LOCAL'],
  ['national', 'NATIONAL'], ['big', 'BIG'], ['top', 'TOP'], ['maker', 'CAR MAKERS'],
  ['tyre', 'TYRES']];
// a spot's button: compact, the spot's name over its brand
const SMALL_BUTTON = 'min-width:0;min-height:36px;padding:3px 2px;font-size:11px;margin:0';
// the sticker's picture on the screen, art px (22 x 16 at most) x this
const THUMB_SCALE = 4;

/** A row of the spot list: a spot, or BOTH DOORS (the two doors set together). */
type Pick = { id: StickerSpot | 'both'; name: string };

/**
 * The spots a car has: an open-wheeler has no windscreen and its doors are pods (LEFT POD, RIGHT
 * POD, BOTH PODS); a shortcut sets the same sticker on both.
 * @param carId the car
 * @returns the rows
 */
function spotsOf(carId: string): Pick[] {
  const rows: Pick[] = spotsOnCar(carId).map((spot) => ({ ...spot }));
  // (an open-wheeler's doors are its sidepods)
  if (!PROFILES[carId]?.open) return [...rows, { id: 'both', name: 'BOTH DOORS' }];
  return [...rows.map((spot) => ({ ...spot, name: spot.name.replace('DOOR', 'POD') })),
    { id: 'both', name: 'BOTH PODS' }];
}

/**
 * The STICKERS screen of a garage car.
 * @param menu the menu context
 * @param carId the car
 * @param back the garage again
 */
export function showStickerShop(menu: Menu, carId: string, back: () => void): void {
  const inStory = !!menu.storyCar;
  const brands = inStory ? unlockedBrands(storyStore().save) : wearableBrands();
  const car = ROSTER.find((row) => row.id === carId)!, panel = addPane(menu, true);
  addElement(panel, 'h2', 'STICKERS · ' + car.name);
  if (inStory && !brands.length) {
    const early = FIX.deals && (storyStore().save?.rep ?? 0) < DEAL_MIN_REP;
    addElement(panel, 'div', early ? 'NO STICKERS YET'
      : 'STICKERS COME FROM SPONSOR DEALS. YOU HAVE NONE YET.', 'sub');
    addButton(menu, panel, '◀ BACK', back);
    return;
  }
  addElement(panel, 'div', inStory ? 'ONLY STICKERS FROM YOUR SPONSOR DEALS'
    : 'ANY APPROVED STICKER · ONE A SPOT', 'sub stksub');
  editStickers(menu, { carId, brands, panel, back });
}

/** What the editor works on. */
interface Editor { carId: string; brands: SponsorBrand[]; panel: HTMLElement; back: () => void }

/**
 * Keeps the stickers picked: on the owned car in Story (?storypaint), else on the profile.
 * @param menu the menu context
 * @param carId the model
 * @param worn the stickers to keep
 */
function keepStickers(menu: Menu, carId: string, worn: CarStickers): void {
  const owned = menu.storyCar ? paintedCarOf(carId) : undefined;
  if (owned) {
    owned.paint = { ...paintOfOwned(menu, owned), stickers: { ...worn } };
    if (FIX.deals) syncSpots(storyStore().save!, owned.id, worn, storyDay().day);
    autoSave();
    return;
  }
  menu.profile.livery = menu.profile.livery || {};
  menu.profile.livery[carId] = { ...menu.profile.livery[carId], stickers: { ...worn } };
  saveProfile(menu.profile);
}

/**
 * The editor's body: the lift, the spots, the brand picker, TRY and BACK.
 * @param menu the menu context
 * @param editor the car, the brands it may wear, the pane and where BACK goes
 */
function editStickers(menu: Menu, editor: Editor): void {
  const { carId, brands, panel } = editor, spots = spotsOf(carId);
  const shared = (menu.profile.livery || {})[carId] || {};
  const owned = menu.storyCar ? paintedCarOf(carId) : undefined;   // (?storypaint: its own)
  const saved = owned ? { ...shared, ...paintOfOwned(menu, owned) } : shared;
  const worn: CarStickers = cleanStickers(owned ? paintOfOwned(menu, owned).stickers
    : saved.stickers);
  const state: { spot: Pick['id']; tier: number } = { spot: spots[0].id, tier: 0 };
  // (the spots a pick sets: BOTH DOORS is the two doors)
  const targets = (): StickerSpot[] => (state.spot === 'both' ? ['doorL', 'doorR']
    : [state.spot]);
  const brandAt = (pick: Pick['id']): string | undefined => (pick === 'both'
    ? (worn.doorL === worn.doorR ? worn.doorL : undefined) : worn[pick]);
  // (two columns on a wide screen, as the paint shop: the car and its swatch left, the choices
  // and the buttons right; one stack on a tall one)
  const { body, left, right } = addTwoColumns(panel);
  body.classList.add('stk');
  const view = addCarView(menu, left, carId);
  const spotRow = addElement(right, 'div', '');
  spotRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:6px';
  const spotButtons = spots.map((spot) => addButton(menu, spotRow, spot.name, () => {
    state.spot = spot.id;
    refresh();
  }));
  spotButtons.forEach((button) => { button.style.cssText = SMALL_BUTTON; });
  const box = addElement(right, 'div', '', 'picker');
  const tierValue = addStepRow(menu, box, 'TYPE', MENU_COL.good, () => stepTier(-1),
    () => stepTier(1));
  const brandValue = addStepRow(menu, box, 'BRAND', MENU_COL.accent, () => stepBrand(-1),
    () => stepBrand(1));
  const thumb = trackCanvas(document.createElement('canvas'));
  thumb.style.cssText = 'image-rendering:pixelated;align-self:center;margin:6px auto;'
    + 'background:#23262e;border:2px solid #000';
  thumb.classList.add('o3');
  left.appendChild(thumb);
  const inTier = () => brands.filter((brand) => !TIER_NAMES[state.tier][0]
    || brand.tier === TIER_NAMES[state.tier][0]);
  // (the spot's sticker; NONE first, then the tier's brands)
  const options = (): (SponsorBrand | null)[] => [null, ...inTier()];
  const current = (): number => Math.max(0, options().findIndex(
    (brand) => (brand ? brand.id : undefined) === brandAt(state.spot)));
  function stepBrand(step: number): void {
    const list = options(), next = (current() + step + list.length) % list.length;
    for (const spot of targets()) {
      if (list[next]) worn[spot] = list[next]!.id;
      else delete worn[spot];
    }
    refresh();
  }
  function stepTier(step: number): void {
    state.tier = (state.tier + step + TIER_NAMES.length) % TIER_NAMES.length;
    refresh();
  }
  function refresh(): void {
    spotButtons.forEach((button, index) => {
      const mixed = spots[index].id === 'both' && worn.doorL !== worn.doorR;
      const brand = brandOf(brandAt(spots[index].id) || '');
      button.style.outline = spots[index].id === state.spot ? '3px solid ' + MENU_COL.pick : 'none';
      button.innerHTML = spots[index].name + `<br><span style="font-size:9px;color:#9fdc8a">${
        mixed ? 'DIFFERENT' : brand ? brand.name : '&nbsp;'}</span>`;
    });
    tierValue.textContent = TIER_NAMES[state.tier][1];
    const brand = brandOf(brandAt(state.spot) || '');
    brandValue.textContent = brand ? brand.name : worn.doorL !== worn.doorR && state.spot === 'both'
      ? 'DIFFERENT' : 'NONE';
    drawThumb(thumb, brand ? sponsorImage(brand.id, 'sticker') : null);
    view.show({ ...saved, stickers: { ...worn }, num: 0 });
  }
  const buttonRow = addElement(right, 'div', '', 'row o4');
  addButton(menu, buttonRow, 'CLEAR ALL', () => {
    for (const spot of STICKER_SPOTS) delete worn[spot.id];
    refresh();
  });
  addTryButton(menu, buttonRow, { carId, worn, back: editor.back });
  addButton(menu, buttonRow, '◀ BACK', editor.back);
  refresh();
}

/**
 * The sticker's own picture, enlarged without smoothing.
 * @param canvas the picture's canvas
 * @param image the sticker, or null (none: an empty box)
 */
function drawThumb(canvas: HTMLCanvasElement, image: HTMLImageElement | null): void {
  const wide = image ? image.naturalWidth : 22, high = image ? image.naturalHeight : 16;
  canvas.width = wide * THUMB_SCALE;
  canvas.height = high * THUMB_SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  if (image) ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
}

/**
 * TRY: keeps the stickers. A sticker painted over a live deal's spot ends that deal: the first tap
 * says so, the second does it.
 * @param menu the menu context
 * @param row the buttons' row
 * @param pick the car, the stickers to keep and where BACK goes
 */
function addTryButton(menu: Menu, row: HTMLElement, pick: { carId: string; worn: CarStickers;
  back: () => void }): void {
  let isWarned = false;
  const button = addButton(menu, row, 'TRY ✓', () => {
    const ends = FIX.deals ? dealsLostBy(storyStore().save, pick.carId, pick.worn) : [];
    if (ends.length && !isWarned) {
      isWarned = true;
      button.textContent = 'TAP AGAIN · ENDS ' + ends.join(' + ');
      return;
    }
    keepStickers(menu, pick.carId, pick.worn);
    pick.back();
  }, 'go');
}
