// menu/eventsponsor.ts - THE SPONSOR OF AN EVENT ON ITS CARD (?deals): the sponsor's small sticker
// picture and its name said once, under the event's name, in the card's own look. The event keeps
// its name. Nothing is shown for an event with no sponsor. No DOM beyond the card.
import { addElement } from './widgets.ts';
import { MENU_COL } from './palette.ts';
import { sponsorImage } from '../sponsors.ts';
import { sponsorOfEvent } from '../story/eventsponsors.ts';
import { brandShort } from '../story/dealwords.ts';
import { storyStore } from '../story/store.ts';
import { OWN_PODIUM_TIMES, OWN_WIN_TIMES } from '../story/dealpay.ts';

/**
 * Adds "SPONSORED BY NAME" with the sponsor's logo under an event's name.
 * @param panel the card's column
 * @param eventId the Story event's id
 */
export function addEventSponsor(panel: HTMLElement, eventId: string): void {
  const sponsor = sponsorOfEvent(eventId);
  if (!sponsor) return;
  const row = addElement(panel, 'div', '', 'sub');
  row.dataset.sponsor = '1';
  row.style.cssText = 'display:flex;align-items:center;gap:10px;margin:2px 0 4px';
  const image = sponsorImage(sponsor.brand, 'sticker');
  if (image) {
    const logo = document.createElement('img');
    logo.src = image.src;
    logo.alt = '';
    logo.style.cssText = 'width:44px;height:32px;image-rendering:pixelated;flex:none';
    row.appendChild(logo);
  }
  const words = addElement(row, 'span', 'SPONSORED BY ' + brandShort(sponsor.brand));
  words.style.color = MENU_COL.gold;
  // (one short line, only for a player whose sticker deal with this sponsor is live)
  const live = storyStore().save?.deals?.live ?? [];
  if (live.some((deal) => deal.code === 'S3' && deal.brand === sponsor.brand)) {
    const pays = addElement(panel, 'div', 'STICKER PAYS X' + OWN_WIN_TIMES + ' WIN · X'
      + OWN_PODIUM_TIMES + ' PODIUM', 'sub');
    pays.style.color = MENU_COL.gold;
  }
}
