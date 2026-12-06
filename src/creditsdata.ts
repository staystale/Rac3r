// creditsdata.ts - THE CREDITS, as data: the one list. menu/credits.ts draws the CREDITS screen
// and tools/creditsmd.mjs writes CREDITS.md from it (verify checks the file matches), so nothing is
// kept by hand twice. ADD a credit for anything taken from someone else: ONE entry in a group
// below ({ what: title and what it is, who: author (site), licence, link: source page,
// licenceUrl?: the licence text }), then run `node tools/creditsmd.mjs`. The © sign is plain here.

/**
 * One credit: what it is (with its title), whose it is (author, and the site it came from), its
 * licence, and a link to the source page. licenceUrl, when given, is the licence's own text (the
 * licence name then links there and the source link is shown beside it).
 */
export interface Credit {
  what: string; who: string; licence: string; link: string; licenceUrl?: string;
}

/** The groups of credits, in the order the screen shows them. */
export const CREDITS: { heading: string; items: Credit[] }[] = [
  {
    heading: 'MAP DATA',
    items: [
      { what: 'Circuit venues: roads, buildings, grandstands, fences, woods',
        who: `© OpenStreetMap contributors`, licence: 'ODbL',
        link: 'https://www.openstreetmap.org/copyright' },
      { what: 'Circuit venues: the heights of the ground',
        who: 'Produced using Copernicus data and information funded by the European Union'
          + ' - EU-DEM layers', licence: 'Copernicus data policy',
        link: 'https://land.copernicus.eu/en/data-policy' },
      { what: 'Circuit venues outside Europe (Snoozuka, Yass Marina, Bathworst): the heights of'
        + ' the ground',
        who: 'Shuttle Radar Topography Mission (SRTM) data courtesy of NASA and the U.S. Geological'
          + ' Survey', licence: 'public domain',
        link: 'https://www.usgs.gov/centers/eros/science/usgs-eros-archive-digital-elevation-'
          + 'shuttle-radar-topography-mission-srtm-1' },
      { what: 'Spikes Peak (the hill climb): the road',
        who: `© OpenStreetMap contributors`, licence: 'ODbL',
        link: 'https://www.openstreetmap.org/copyright' },
      { what: 'Spikes Peak (the hill climb): the heights of the road',
        who: 'USGS 3D Elevation Program (3DEP) data via Open Topo Data', licence: 'public domain',
        link: 'https://www.opentopodata.org/datasets/ned/' },
    ],
  },
  {
    heading: 'CIRCUIT MAPS (TRACED)',
    items: [
      { what: 'Brands Snatch: "Brands Hatch 2003"', who: 'John Chapman',
        licence: 'CC BY-SA 4.0',
        link: 'https://commons.wikimedia.org/wiki/File:Brands_Hatch_2003.svg' },
      { what: 'Knobhill: "Knockhill circuit map"', who: 'Desmodromico (Italian Wikipedia)',
        licence: 'CC BY-SA 3.0',
        link: 'https://commons.wikimedia.org/wiki/File:Knockhill_circuit_map.png' },
      { what: 'Slidden Hill: "Lydden Hill - Rallycross"', who: 'Jorjum', licence: 'CC BY-SA 4.0',
        link: 'https://commons.wikimedia.org/wiki/File:Lydden_Hill_-_Rallycross.svg' },
    ],
  },
  {
    heading: 'FONTS',
    items: [
      { what: 'Silkscreen', who: 'Jason Kottke', licence: 'SIL OFL 1.1',
        link: 'https://openfontlicense.org' },
      { what: 'Press Start 2P', who: 'CodeMan38', licence: 'SIL OFL 1.1',
        link: 'https://openfontlicense.org' },
      { what: 'VT323', who: 'Peter Hull', licence: 'SIL OFL 1.1',
        link: 'https://openfontlicense.org' },
    ],
  },
  {
    heading: 'SOUNDS',
    items: [
      { what: 'Gear change: "Gear 1 - Mustang gear stick"',
        who: 'mincedbeats (freesound.org)', licence: 'CC0 1.0',
        link: 'https://freesound.org/s/630543',
        licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      { what: 'Turbo whine: "Nissan Skyline GT-R - engine and exhaust sound" (YouTube'
        + ' NpqxDM7pejs)',
        who: 'LowFps (YouTube), via Wikimedia Commons', licence: 'CC BY 3.0',
        link: 'https://www.youtube.com/watch?v=NpqxDM7pejs',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Dump valve: "Mitsubishi Lancer Evolution VI - engine and exhaust sound" (YouTube'
        + ' p2UANOqploM)',
        who: 'prone (YouTube), via Wikimedia Commons', licence: 'CC BY 3.0',
        link: 'https://www.youtube.com/watch?v=p2UANOqploM',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Police siren: "Cop Car Siren"',
        who: 'Mike Koenig - SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Cop%20Car%20Siren-SoundBible.com-1231381021.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Road sounds, cornering squeal: "Car tire squeal skid loop"',
        who: 'audible-edge (Tom Haigh), via OpenGameArt', licence: 'CC BY 3.0',
        link: 'https://opengameart.org/content/car-tire-squeal-skid-loop',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Road sounds, braking squeal: "Tires Squealing"',
        who: 'Mike Koenig - SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Tires%20Squealing-SoundBible.com-1814115127.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Road sounds, spin squeal: "Car Spinning Out" (high-passed)',
        who: 'Mike Koenig - SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Car%20Spinning%20Out-SoundBible.com-737522950.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Road sounds, sliding squeal: "Car Loosing Control" (high-passed)',
        who: 'Mike Koenig - SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Car%20Loosing%20Control-SoundBible.com-2135869306.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Road sounds, gravel and grass rolling, bump thumps: gravel, grass, bump_front,'
        + ' bump_rear of the Stunt Rally sounds (the original VDrift sounds). Share-alike: our'
        + ' trimmed copies are CC BY-SA 3.0 too',
        who: 'Stunt Rally / VDrift sounds, various authors (via OpenGameArt)',
        licence: 'CC BY-SA 3.0', link: 'https://opengameart.org/content/stunt-rally-sounds',
        licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
      { what: 'Road sounds, tarmac roll: "sfx100v2_loop_highway" from "100 CC0 SFX #2"',
        who: 'rubberduck (OpenGameArt)', licence: 'CC0 1.0',
        link: 'https://opengameart.org/content/100-cc0-sfx-2',
        licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      { what: 'Rain: "Light rain on pavement" (Mixkit 1251) and "Heavy rain over metal roof"'
        + ' (Mixkit 1265)',
        who: 'Mixkit', licence: 'Mixkit Sound Effects Free License (no credit needed)',
        link: 'https://mixkit.co/free-sound-effects/',
        licenceUrl: 'https://mixkit.co/license/#sfxFree' },
      { what: 'Road sounds, snow crunch (footsteps in snow, cut and looped):'
        + ' "Footsteps on the snow" (Mixkit 539), "Walking In Snow", "Walking on snow sound"',
        who: 'Mixkit; Mike Koenig - SoundBible.com (CC BY 3.0); IgnasD (OpenGameArt, CC0)',
        licence: 'CC BY 3.0 / CC0 / Mixkit Sound Effects Free License',
        link: 'https://soundbible.com/mp3/Walking%20In%20Snow-SoundBible.com-1924542120.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Crowd cheering at a race start and beside rally spectators: "Free Crowd'
        + ' Cheering Sounds" (track 02, strong cheering and soft rhythmic cheering)',
        who: 'Gregor Quendel (OpenGameArt)', licence: 'CC BY 4.0',
        link: 'https://opengameart.org/content/free-crowd-cheering-sounds',
        licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
      { what: 'Wind at speed: "Wind"',
        who: 'Stilgar (SoundBible)', licence: 'Public Domain (declared by SoundBible)',
        link: 'https://soundbible.com/mp3/Wind-SoundBible.com-950807958.mp3',
        licenceUrl: 'https://soundbible.com/royalty-free-licenses.php#publicdomain' },
      { what: 'Crashes: "75 CC0 breaking / falling / hit SFX" (tyre barrier hits, metal hits,'
        + ' breaking glass)',
        who: 'rubberduck (OpenGameArt)', licence: 'CC0 1.0',
        link: 'https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx',
        licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      { what: 'Crashes: "100 CC0 SFX #2" (glass)', who: 'rubberduck (OpenGameArt)',
        licence: 'CC0 1.0', link: 'https://opengameart.org/content/100-cc0-sfx-2',
        licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      { what: 'Crashes: "Crash Collision"', who: 'qubodup (OpenGameArt)', licence: 'CC0 1.0',
        link: 'https://opengameart.org/content/crash-collision',
        licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
      { what: 'Crashes: "Crash Large" (car and truck crash)', who: 'SoundBible.com',
        licence: 'Public Domain (as SoundBible declares it)',
        link: 'https://soundbible.com/mp3/Crash%20Large-SoundBible.com-2049318973.mp3' },
      { what: 'Crashes: "Hubcap Falls Off Car"', who: 'SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Hubcap_Falls_Off_Car-SoundBible.com-959765471.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Crashes: "Plastic Bottle Crush"', who: 'Simon Craggs - SoundBible.com',
        licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Plastic_Bottle_Crush-Simon_Craggs-1401313467.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Crashes: "Window Shattering"', who: 'Mike Koenig - SoundBible.com',
        licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Window%20Shattering-SoundBible.com-1089672572.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Scrape: "Train Wheels Grinding"', who: 'Mike Koenig - SoundBible.com',
        licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Train_Wheels_Grinding-Mike_Koenig-1959887153.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Scrape: "Industrial metal sliding door" (Mixkit sound effect 200)', who: 'Mixkit',
        licence: 'Mixkit Sound Effects Free License',
        link: 'https://assets.mixkit.co/active_storage/sfx/200/200-preview.mp3',
        licenceUrl: 'https://mixkit.co/license/#sfxFree' },
      { what: 'Scrape: "Metal Scrape" (Mixkit sound effect 809)', who: 'Mixkit',
        licence: 'Mixkit Sound Effects Free License',
        link: 'https://assets.mixkit.co/active_storage/sfx/809/809-preview.mp3',
        licenceUrl: 'https://mixkit.co/license/#sfxFree' },
      { what: 'Crashes: "Metal Debris Falling" (small bits of metal falling after a big crash)',
        who: 'Mike Koenig - SoundBible.com', licence: 'CC BY 3.0',
        link: 'https://soundbible.com/mp3/Metal%20Debris%20Falling-SoundBible.com-238218965.mp3',
        licenceUrl: 'https://creativecommons.org/licenses/by/3.0/' },
      { what: 'Crashes: "Coin Drop" (small bits of metal falling after a big crash)',
        who: 'Willem Hunt - SoundBible.com', licence: 'Public Domain (as SoundBible declares it)',
        link: 'https://soundbible.com/mp3/Coin_Drop-Willem_Hunt-569197907.mp3' },
      { what: 'Crashes: "Metal tool falling" (Mixkit sound effect 820)', who: 'Mixkit',
        licence: 'Mixkit Sound Effects Free License',
        link: 'https://assets.mixkit.co/active_storage/sfx/820/820-preview.mp3',
        licenceUrl: 'https://mixkit.co/license/#sfxFree' },
    ],
  },
];
