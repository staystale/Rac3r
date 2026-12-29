// homesoundsources.mjs - the recordings the home sounds are cut from, with title, author, licence
// and page (written to sources.json by tools/homesounds.mjs and, once approved, to CREDITS.md and
// src/creditsdata.ts). Only openly licensed sources: Mixkit's free licence (no credit needed,
// free for projects). Each file sits in its own folder named mixkit-<id>.

const LICENCE = 'Mixkit Sound Effects Free License';
const TERMS = 'https://mixkit.co/license/#sfxFree';
const PAGE = 'https://mixkit.co/free-sound-effects/';

/**
 * One Mixkit entry.
 * @param {number} id Mixkit's sound number
 * @param {string} title its title on the site
 * @param {string} list the category page it is listed on
 * @returns {object} the source row
 */
function mixkit(id, title, list) {
  return { id: 'mixkit-' + id, file: `mixkit-${id}/${id}.mp3`, title, author: 'Mixkit',
    licence: LICENCE, terms: TERMS, page: PAGE + list + '/',
    download: `https://assets.mixkit.co/active_storage/sfx/${id}/${id}-preview.mp3` };
}

/** Every source in use. */
export const SOURCES = [
  mixkit(2472, 'Morning birds', 'bird'),
  mixkit(2464, 'Morning sound in a garden', 'bird'),
  mixkit(2467, 'Morning birds singing', 'bird'),
  mixkit(17, 'Little birds singing in the trees', 'bird'),
  mixkit(1, 'Dog barking twice', 'dog'),
  mixkit(54, 'Medium size angry dog bark', 'dog'),
  mixkit(51, 'Annoyed big dog barking', 'dog'),
  mixkit(1789, 'Summer night crickets loop', 'crickets'),
  mixkit(2475, 'Crickets at night in nature', 'crickets'),
  mixkit(2466, 'Owl in a forest', 'owl'),
  mixkit(2427, 'Breeze through the trees', 'wind'),
  mixkit(2658, 'Wind blowing ambience', 'wind'),
  mixkit(1157, 'Scary graveyard wind', 'horror'),
  mixkit(2931, 'City traffic ambience', 'traffic'),
  mixkit(2981, 'People indoors ambience', 'voices'),
  mixkit(444, 'Restaurant crowd talking ambience', 'restaurant'),
  mixkit(364, 'Big crowd talking loop', 'crowd'),
  mixkit(196, 'Door hard shut', 'doors'),
  mixkit(189, 'Creaky closing wood door', 'doors'),
  mixkit(192, 'Cabinet door closing', 'doors'),
  mixkit(2842, 'Door key in door lock', 'doors'),
  mixkit(1919, 'Mowing the lawn engine hum', 'garden'),
  mixkit(1270, 'Footsteps on stones loop', 'footsteps'),
  mixkit(316, 'Crow shor crowing', 'crow'),
  mixkit(62, 'Wild raven bird calling', 'bird'),
  mixkit(3126, 'Water flowing ambience loop', 'water'),
  mixkit(2518, 'Waterfall flowing water', 'waterfall'),
  mixkit(1554, 'Passing car and urban ambience', 'car'),
];

/** The game's own sounds the demos reuse (no new licence). */
export const OWN_SOUNDS = [
  { id: 'game-engine', what: 'Passing cars: the game\'s own baked engine loops (assets/sound/engine), '
    + 'pitch-bent and faded offline like a Doppler pass' },
];
