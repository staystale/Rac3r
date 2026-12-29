// homesoundsources.mjs - the recordings the home sounds are cut from, with title, author, licence
// and page (written to sources.json by tools/homesounds.mjs and, once approved, to CREDITS.md and
// src/creditsdata.ts). Only openly licensed sources: Mixkit's free licence (no credit needed, free
// for projects) and CC0 on Freesound (the owl). Each file sits in its own folder, named
// mixkit-<id> or freesound-<id>.

const MIXKIT_TERMS = 'https://mixkit.co/license/#sfxFree';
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
    licence: 'Mixkit Sound Effects Free License', terms: MIXKIT_TERMS, page: PAGE + list + '/',
    download: `https://assets.mixkit.co/active_storage/sfx/${id}/${id}-preview.mp3` };
}

/**
 * One CC0 Freesound entry (its sound page; the file is the site's own preview).
 * @param {number} id Freesound's sound number
 * @param {string} title its title
 * @param {string} user the author's name on the site
 * @returns {object} the source row
 */
function freesound(id, title, user) {
  return { id: 'freesound-' + id, file: `freesound-${id}/${id}.mp3`, title, author: user,
    licence: 'CC0 1.0', terms: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: `https://freesound.org/people/${user}/sounds/${id}/` };
}

/** Every source in use. */
export const SOURCES = [
  mixkit(1221, 'Forest near countryside farm', 'farm'),
  mixkit(1736, 'Campfire night wind', 'ambience'),
  mixkit(2658, 'Wind blowing ambience', 'wind'),
  mixkit(2427, 'Breeze through the trees', 'wind'),
  mixkit(1237, 'Wind in the forest', 'wind'),
  mixkit(2505, 'Urban ambience during the day', 'ambience'),
  mixkit(2932, 'Urban park and traffic', 'city'),
  mixkit(2678, 'Urban city ambience at night', 'city'),
  mixkit(2465, 'Urban ambient sound', 'city'),
  mixkit(371, 'Sub urban ambience and birds', 'traffic'),
  mixkit(2464, 'Morning sound in a garden', 'bird'),
  mixkit(1220, 'Quiet forest ambience', 'ambience'),
  mixkit(1213, 'European forest ambience', 'bird'),
  mixkit(1234, 'Birds in the spring forest', 'ambience'),
  mixkit(2483, 'Scary woods at night', 'scary'),
  mixkit(2472, 'Morning birds', 'bird'),
  mixkit(17, 'Little birds singing in the trees', 'bird'),
  mixkit(2467, 'Morning birds singing', 'bird'),
  mixkit(741, 'Happy puppy barks', 'dog'),
  mixkit(60, 'Horde of barking dogs', 'dog'),
  mixkit(51, 'Annoyed big dog barking', 'dog'),
  mixkit(1, 'Dog barking twice', 'dog'),
  mixkit(54, 'Medium size angry dog bark', 'dog'),
  mixkit(1789, 'Summer night crickets loop', 'crickets'),
  mixkit(2475, 'Crickets at night in nature', 'crickets'),
  mixkit(1788, 'Summer crickets loop', 'crickets'),
  mixkit(3126, 'Water flowing ambience loop', 'water'),
  mixkit(2454, 'River water flowing', 'rivers'),
  mixkit(2452, 'River water flow and surroundings', 'rivers'),
  mixkit(1189, 'Sea waves ambience', 'ambience'),
  mixkit(1318, 'Water pour light stream', 'water'),
  mixkit(2518, 'Waterfall flowing water', 'waterfall'),
  mixkit(2517, 'Waterfall in the woods', 'waterfall'),
  mixkit(444, 'Restaurant crowd talking ambience', 'restaurant'),
  mixkit(2981, 'People indoors ambience', 'voices'),
  mixkit(364, 'Big crowd talking loop', 'crowd'),
  mixkit(196, 'Door hard shut', 'doors'),
  mixkit(189, 'Creaky closing wood door', 'doors'),
  mixkit(192, 'Cabinet door closing', 'doors'),
  mixkit(2842, 'Door key in door lock', 'doors'),
  mixkit(1919, 'Mowing the lawn engine hum', 'garden'),
  mixkit(1270, 'Footsteps on stones loop', 'footsteps'),
  mixkit(316, 'Crow shor crowing', 'crow'),
  mixkit(62, 'Wild raven bird calling', 'bird'),
  mixkit(1157, 'Scary graveyard wind', 'horror'),
  mixkit(2500, 'Creepy tomb ambience', 'ambience'),
  mixkit(634, 'Haunted slow orchestra', 'horror'),
  freesound(655380, 'Tawny Owl', 'faxfaxfax'),
  freesound(745208, 'Tawny owl hooting', 'Patrick_Corra'),
];

/** The game's own sounds the demos reuse (no new licence). */
export const OWN_SOUNDS = [
  { id: 'game-engine', what: 'Passing cars: the game\'s own baked engine loops (assets/sound/engine), '
    + 'Doppler-bent and faded offline' },
  { id: 'game-wind', what: 'assets/sound/crowdwind/wind.wav layered low in the caravan and castle beds' },
  { id: 'game-siren', what: 'assets/sound/rec-siren.wav, the police car\'s siren, passing' },
  { id: 'game-menu', what: 'assets/sound/sfx/menu-tap.wav and an engine idle loop, the loudness reference' },
];
