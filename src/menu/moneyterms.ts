// menu/moneyterms.ts - WHAT A LOAN OR A MORTGAGE REALLY COSTS, asked once before it is taken: the
// menu's own question card (milestonecard.ts openCard) with the sums one a line, the warnings in
// red, then the yes and BACK. Nothing is signed until the yes.
import { addButton, addElement } from './widgets.ts';
import { openCard } from './milestonecard.ts';
import { MENU_COL } from './palette.ts';
import { pounds } from './storystrip.ts';
import { MORTGAGE } from '../story/bank.ts';
import type { Offer } from '../story/bank.ts';
import type { Home } from '../story/homes.ts';
import type { StorySave } from '../story/save.ts';
import { brandShort } from '../story/dealwords.ts';
import type { Menu } from '../menu.ts';

/** What the card says and does. */
interface Terms {
  title: string;
  /** the sums: words left, figure right */
  sums: [string, string][];
  /** what it costs you, in red */
  warnings: string[];
  yes: string;
  onYes: () => void;
}

/**
 * Shows the card.
 * @param menu the menu context, its screen already shown
 * @param terms what it says and does
 */
function askTerms(menu: Menu, terms: Terms): void {
  const { layer, card } = openCard(menu, terms.title, []);
  for (const [words, figure] of terms.sums) {
    const row = addElement(card, 'div', '');
    row.style.cssText = 'display:flex;justify-content:space-between;gap:12px;margin:0 0 10px;'
      + 'text-align:left;color:' + MENU_COL.fg;
    addElement(row, 'span', words);
    addElement(row, 'span', figure).style.cssText = 'flex:none;color:' + MENU_COL.gold;
  }
  for (const words of terms.warnings) {
    addElement(card, 'div', words, 'sub').style.color = MENU_COL.bad;
  }
  addElement(card, 'div', 'NO PRIZE, NO PAYMENT. PAY IT OFF ANY TIME.', 'sub');
  addButton(menu, card, terms.yes, () => {
    layer.remove();
    terms.onYes();
  }, 'go');
  addButton(menu, card, '◀ BACK', () => layer.remove());
}

/**
 * The bank's cut of every prize while two debts run, when both do.
 * @param mine this debt's share, percent
 * @param other the other debt's share, percent (0: none held)
 * @param name the other debt's name
 * @returns the warning, none when there is no other debt
 */
const bothWarning = (mine: number, other: number, name: string): string[] => (other > 0
  ? ['WITH YOUR ' + name + ': ' + (mine + other) + '% OF EACH PRIZE.'] : []);

/**
 * Asks before a mortgage is taken.
 * @param menu the menu context
 * @param save the save (read only)
 * @param home the home
 * @param onYes takes it
 */
export function askMortgage(menu: Menu, save: StorySave, home: Home, onYes: () => void): void {
  const rest = home.price - home.deposit, owed = Math.round(rest * MORTGAGE.repay);
  askTerms(menu, { title: home.name + ' MORTGAGE',
    sums: [['YOU PAY NOW', pounds(home.deposit)], ['THEN YOU OWE', pounds(owed)],
      ['BANK TAKES', MORTGAGE.sharePercent + '% OF EACH PRIZE']],
    warnings: ['COSTS ' + pounds(owed - rest) + ' MORE THAN PAYING IN FULL.',
      ...bothWarning(MORTGAGE.sharePercent, save.loan?.share ?? 0, 'LOAN')],
    yes: 'TAKE THE MORTGAGE', onYes });
}

/**
 * Asks before a loan is taken.
 * @param menu the menu context
 * @param save the save (read only)
 * @param offer the term picked
 * @param onYes takes it
 */
export function askLoan(menu: Menu, save: StorySave, offer: Offer, onYes: () => void): void {
  const { term, borrowed, total } = offer;
  askTerms(menu, { title: term.name + ' LOAN',
    sums: [['YOU GET NOW', pounds(borrowed)], ['YOU PAY BACK', pounds(total)],
      ['BANK TAKES', term.share + '% OF EACH PRIZE'],
      ...(offer.sponsor ? [[brandShort(offer.sponsor.brand) + ' DEAL', '-' + offer.sponsor.cut
        + '% INTEREST · +' + offer.sponsor.rise + '% LIMIT'] as [string, string]] : [])],
    warnings: ['COSTS ' + pounds(total - borrowed) + ' MORE THAN YOU BORROW.',
      ...bothWarning(term.share, save.mortgage?.share ?? 0, 'MORTGAGE')],
    yes: 'TAKE THE LOAN', onYes });
}
