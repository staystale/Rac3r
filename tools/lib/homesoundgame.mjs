// homesoundgame.mjs - writes the home sounds for the game: assets/sound/home/*.mp3 (mono,
// 22.05 kHz, 48 kbps: ambient beds and one-shots, no stereo needed, the player places each play)
// and homes.json, the table audiohomes.ts plays (src/audiohomeplan.ts HomesData). Only the pools
// and takes the game's table uses; the game's own wind.wav is a pool of its own (three pitches).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { GAME_RATE, RATE, mp3Bytes, resample } from './homesoundlib.mjs';
import { KINDS, MASTER_DB, RANDOM, gameTable } from './homesoundhomes.mjs';

// kbps of the game's mp3 files
const KBPS = 48;

/**
 * Writes the files and the table.
 * @param {object} stuff {pools, takes}
 * @param {string} dir the assets/sound/home folder
 * @returns {Promise<object>} sizes: files, bytes, per home and period
 */
export async function writeGame(stuff, dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const table = gameTable(), sizes = {}, kinds = {}, pools = {}, takes = {};
  const usedPools = new Set(), usedKinds = new Set();
  for (const entry of Object.values(table)) {
    for (const set of [entry.day, entry.night]) {
      for (const bed of set.beds) usedPools.add(bed.pool);
      for (const kind of Object.keys(set.shots)) usedKinds.add(kind);
    }
  }
  const put = async (name, sig) => {
    const bytes = await mp3Bytes(resample(sig, RATE, GAME_RATE), KBPS, null, GAME_RATE);
    writeFileSync(`${dir}/${name}.mp3`, bytes);
    sizes[`home/${name}.mp3`] = bytes.length;
    return `home/${name}.mp3`;
  };
  for (const name of usedPools) {
    if (name === 'game-wind') {
      pools[name] = [{ file: 'crowdwind/wind.wav', rate: 1, lowpass: 2500 },
        { file: 'crowdwind/wind.wav', rate: 0.97, lowpass: 2000 },
        { file: 'crowdwind/wind.wav', rate: 1.03, lowpass: 2800 }];
      continue;
    }
    pools[name] = [];
    for (const [idx, clip] of stuff.pools[name].entries()) {
      pools[name].push({ file: await put(`${name}-${idx + 1}`, clip) });
    }
  }
  for (const kind of usedKinds) {
    kinds[kind] = KINDS[kind];
    for (const group of KINDS[kind].groups) {
      for (const take of group) if (!takes[take]) takes[take] = await put(take, stuff.takes[take]);
    }
  }
  const data = { masterDb: MASTER_DB, pitch: RANDOM.pitch, spreadDb: RANDOM.spreadDb,
    clusterGapS: RANDOM.clusterGapS, kinds, pools, takes, homes: table };
  writeFileSync(`${dir}/homes.json`, JSON.stringify(data));
  sizes['home/homes.json'] = JSON.stringify(data).length;
  const perHome = {};
  for (const [home, entry] of Object.entries(table)) {
    perHome[home] = {};
    for (const when of ['day', 'night']) {
      const files = new Set();
      for (const bed of entry[when].beds) for (const clip of pools[bed.pool]) files.add(clip.file);
      for (const kind of Object.keys(entry[when].shots)) {
        for (const group of KINDS[kind].groups) for (const take of group) files.add(takes[take]);
      }
      let bytes = 0;
      for (const file of files) bytes += sizes[file] ?? 0;
      perHome[home][when] = { files: files.size, kb: Math.round(bytes / 1024) };
    }
  }
  return { totalKb: Math.round(Object.values(sizes).reduce((sum, val) => sum + val, 0) / 1024),
    files: Object.keys(sizes).length, perHome };
}
