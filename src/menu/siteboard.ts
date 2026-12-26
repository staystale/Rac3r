// menu/siteboard.ts - A PLACE'S OWN SPONSOR BOARD (?buycars): the seven places that have approved
// board art (src/sponsors.ts, assets/sponsors/<id>-board.png) show it in place of their coloured
// name bar and typed name. The picture is the sponsor system's own, loaded once by loadSponsorArt
// (main.ts); a copy of the loaded element is shown, never stretched: whole pixels, 1 art px = 1
// css px. Where the art is not loaded the caller shows today's bar.
import { sponsorImage } from '../sponsors.ts';
import type { Site } from '../story/sitedata.ts';

/**
 * A place's board as a picture element.
 * @param site the place
 * @returns a new element showing its loaded board, or null when it has none (or none loaded)
 */
export function boardOf(site: Site): HTMLImageElement | null {
  const image = site.brand ? sponsorImage(site.brand, 'board') : null;
  if (!image) return null;
  const copy = image.cloneNode() as HTMLImageElement;
  copy.className = 'sboard';
  copy.alt = site.name;
  copy.draggable = false;
  return copy;
}
