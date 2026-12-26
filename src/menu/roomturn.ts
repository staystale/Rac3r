// menu/roomturn.ts - A SCREEN THAT IS BUILT FOR ONE SHAPE OF SCREEN (?trophyhome): the trophy room
// and the ACCOLADES grid are laid out in pixels for the screen's size when they open; when the
// phone is turned they are built again. The listener goes the first time the screen is no longer
// on the page.

/**
 * Builds a screen again whenever the window changes size, until it has left the page.
 * @param screen an element of the screen (it is gone from the page when another screen opens)
 * @param again builds the screen again
 */
export function rebuildOnTurn(screen: HTMLElement, again: () => void): void {
  const turned = (): void => {
    if (!screen.isConnected) {
      removeEventListener('resize', turned);
      return;
    }
    removeEventListener('resize', turned);
    again();
  };
  addEventListener('resize', turned);
}
