// menu/palette.ts - the colours the menu screens write into their own markup and canvases (the
// lift, the pickers, the tyre bars): the logo's (menu/pixelstyle.ts) - ember orange, electric
// blue for better, burnt-brown edges.
import { COL } from '../world/colours.ts';

export const MENU_COL = {
  accent: COL.theme,   // headings, the CLASS picker, slider accents
  good: COL.themeBlue,   // better, the TYPE picker, the start marker
  bad: '#ff3a2a',   // worse
  dim: '#b3a39b',   // side notes
  fg: '#f6eee6',   // plain text, the CAR picker
  well: '#241c23',   // a bar's empty track
  gold: '#ffd23a',   // a price; a score past the top
  pick: COL.theme,   // the outline of the item picked (locked in)
  note: '16px',   // a footnote
  small: '16px',   // side-note size (the pixel small face reads small)
  label: '13px',   // a bar's label
  labelW: '84px',   // a bar's label column
  value: '14px',   // a bar's value
  valueW: '74px',   // a bar's value column
  black: '#000000',   // a pane's outer edge, a hard shadow
  edge: '#3a2018',   // the burnt-brown inner line of a pane
  pane: '#0c0b10',   // a pane's near-black fill
  title: '#ff4a1a',   // a title's ember red
  // a pixel-shaded button (menu/pixelstyle.ts HOT and DULL): light, middle, low, base, and ink
  button: {
    hot: { shades: ['#ffb070', '#ff5a1a', '#c8141c', '#7a0d16'], ink: '#1a0604' },
    dull: { shades: ['#3a2a2c', '#2c2128', '#1a1418', '#120e12'], ink: '#f6eee6' },
  },
  // BARCLUNKS, the Story bank (menu/storybank.ts): a parody bank in blues and greys
  bank: { bar: '#0a2f5c', card: '#142a44', line: '#2b4a6b', text: '#dce8f5', mute: '#8fa6bf',
    blue: '#4f9be0', out: '#e0907e', button: '#1d4d86', buttonEdge: '#0a2f5c' },
  lift: { floor: '#17141b', panel: '#211a20', stripe: '#ff4a1a', arm: '#6e3a1c', post: '#3a2018' },
};
