// menu/tyreactions.ts - WHAT THE TYRE SCREEN'S ACTION BUTTON SAYS AND DOES (?tyrescreens). Every
// money rule is the old screens' own (story/tyrebuy.ts, story/spum.ts, menu/tyrerack.ts buyState):
// this file only asks them. Test's TRY is the garage's own (a new set, wear 0).
import { ROSTER, tyreFits, tyreOf } from '../cars.ts';
import { storyDay } from '../story/storyday.ts';
import { ownedOfModel } from '../story/upgradebuy.ts';
import { boughtToday, buyPartWorn, partWornPay, todaysStock } from '../story/spum.ts';
import { buyFromShop, fitFromRack, setValue, tyreSellBonus } from '../story/tyrebuy.ts';
import { saveProfile } from './profile.ts';
import { buyState } from './tyrerack.ts';
import { onTheCar } from './tyredata.ts';
import { tyreSetOf } from './storycars.ts';
import { pounds } from './storystrip.ts';
import type { TyreEntry, TyreMode } from './tyredata.ts';
import type { Menu } from '../menu.ts';
import type { StorySave } from '../story/save.ts';

/** What an action asks about: the screen's list, its car and the Story save (none: Test). */
export interface ActionContext {
  menu: Menu; save: StorySave | null; mode: TyreMode; carId: string;
}

/** A button's words and whether it is greyed. */
export interface ButtonView { words: string; locked: boolean }

// a set with less wear than this counts as new (the garage's ON THE CAR line)
const NEW_SET_WEAR = 0.02;

/** @returns the rack row's two buttons: FIT (or NO FIT) and SELL (or WORN OUT) */
function rackButtons(context: ActionContext, entry: TyreEntry): ButtonView[] {
  const car = ROSTER.find((row) => row.id === context.carId)!;
  const fits = tyreFits(tyreOf(entry.tyre), car);
  const set = context.save?.rack?.[entry.rackIndex!] ?? { tyre: entry.tyre, wear: entry.wear };
  const value = setValue(set, context.save ? tyreSellBonus(context.save) : 0);
  return [{ words: fits ? 'FIT ✓' : 'NO FIT', locked: !fits },
    { words: value > 0 ? `SELL ${pounds(value)}` : 'WORN OUT', locked: value <= 0 }];
}

/** @returns Test's TRY button, worded as the garage's own was */
function testButton(context: ActionContext, entry: TyreEntry): ButtonView {
  const fitted = onTheCar(context.carId, null, tyreSetOf(context.menu, context.carId));
  const worn = Math.max(0, ...fitted.wear);
  return { words: fitted.tyre !== entry.tyre ? 'TRY ✓' : worn > NEW_SET_WEAR ? 'NEW SET ✓'
    : 'ON THE CAR ✓', locked: false };
}

/** @returns the button for one of SPUM's sets today */
function usedButton(context: ActionContext, entry: TyreEntry): ButtonView {
  const car = ROSTER.find((row) => row.id === context.carId)!, save = context.save!;
  const offer = todaysStock(storyDay().seed)[entry.place!];
  const isSold = boughtToday(save, storyDay()).includes(entry.place!);
  const fits = tyreFits(tyreOf(entry.tyre), car), price = partWornPay(save, offer).price;
  const isTooDear = price > save.money;
  return { words: isSold ? 'SOLD' : !fits ? 'NO FIT' : isTooDear ? 'TOO DEAR'
    : `BUY ${pounds(price)}`, locked: isSold || !fits || isTooDear };
}

/** @returns the shop's buy button (buyState's own lock, in shorter words) */
function shopButton(context: ActionContext, entry: TyreEntry): ButtonView {
  const state = buyState(context.save!, ownedOfModel(context.save!, context.carId)!, entry.tyre);
  const words = state.locked && state.words.includes('TOO DEAR') ? 'TOO DEAR'
    : state.words.replace(' ▶', '');
  return { words, locked: state.locked };
}

/**
 * The action buttons for the tyre looked at.
 * @param context the screen's list, car and save
 * @param entry the tyre or set looked at (none: a greyed dash)
 * @returns the main button, and a second one (SELL) in the rack
 */
export function actionButtons(context: ActionContext, entry: TyreEntry | undefined):
  ButtonView[] {
  if (!entry) return [{ words: '-', locked: true }];
  if (context.mode === 'rack') return rackButtons(context, entry);
  if (context.mode === 'test') return [testButton(context, entry)];
  return [context.mode === 'used' ? usedButton(context, entry) : shopButton(context, entry)];
}

/**
 * Does the main action.
 * @param context the screen's list, car and save
 * @param entry the tyre or set looked at
 * @returns true when something changed (the caller saves and repaints Story's; Test saved)
 */
export function runAction(context: ActionContext, entry: TyreEntry): boolean {
  const { menu, carId } = context;
  if (context.mode === 'test') {
    menu.profile.tyres = menu.profile.tyres || {};
    menu.profile.tyres[carId] = entry.tyre;
    // TYRE WEAR: fitting is a NEW set - the only way to fresh tyres
    menu.profile.tyreWear = menu.profile.tyreWear || {};
    menu.profile.tyreWear[carId] = [0, 0, 0, 0];
    saveProfile(menu.profile);
    return true;
  }
  const save = context.save!;
  const result = context.mode === 'rack' ? fitFromRack(save, carId, entry.rackIndex!)
    : context.mode === 'used' ? buyPartWorn(save, carId, storyDay(), entry.place!)
      : buyFromShop(save, carId, entry.tyre);
  return result !== null && result !== false;
}
