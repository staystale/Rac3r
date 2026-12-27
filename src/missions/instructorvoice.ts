// missions/instructorvoice.ts - THE VOICE LINES of the teacher, the examiner and the instructor
// (?instructor=1). It extends the co-driver's own path (game/codriverreact.ts): the same clip
// loader (audiosfx.ts loadSfxClips, the CAR group), the same player (sfx / stopSfx), with
// the TEACHERS volume and mute of the sound screen (core/codriver.ts). A line's clip is
// assets/instructor/<role>/<id>.mp3,
// the id from the line's text (instructorlines.ts clipIdOf); assets/instructor/manifest.json lists
// the clips that exist, so a line with no clip is silent and no request is made for it. Only the
// SET a mission can use is loaded (instructorlines.ts VoiceSet), as that mission begins.
//
// ONE VOICE: a new line cuts the last one off (the teacher's and the examiner's box waits for the
// clip first, missions/voicehold.ts); words that go with none in their place let the last
// HOLD_MAX_S of their clip be heard; a line whose clip is not ready within STALE_S of its words
// showing, or whose words have gone, is dropped, never said late.
import { sfx, stopSfx, loadSfxClips } from '../audiosfx.ts';
import { CODRIVER, teachGainDb } from '../core/codriver.ts';
import { onAudioReset } from '../audioreset.ts';
import { INSTRUCTOR_LINES, clipIdOf, setOfIdea } from './instructorlines.ts';
import type { VoiceRole, VoiceSet } from './instructorlines.ts';
import { waitsForClip, HOLD_MAX_S } from './voicehold.ts';

/** One clip the manifest lists, and its length, s. */
interface ManifestClip { role: VoiceRole; id: string; durS: number }

const BASE = 'assets/instructor/';
const EVENT_PREFIX = 'instructor-';
// s between tries to load the manifest and clips (the audio is not up yet, or a request failed)
const RETRY_S = 1;
// s after a line shows that its clip may still start (a clip made ready later is dropped)
const STALE_S = 1.5;

/** How far a set's clips have come. */
interface SetLoad { isAsked: boolean; isReady: boolean; nextTryS: number }

const loads = new Map<VoiceSet, SetLoad>();
// the clips on the server, "<role>/<id>", and their lengths, s (null until the manifest is in)
let listed: Map<string, number> | null = null;
// the line on show; endS: when its clip is over (0: none was played)
let current: { text: string; role: VoiceRole; atS: number; isDone: boolean; endS: number } | null
  = null;

// (a new audio context has none of the clips: they load again)
onAudioReset(() => loads.clear());

/** @returns who speaks the lines of a set */
const roleOf = (set: VoiceSet): VoiceRole => (set === 'teacher' || set === 'examiner' ? set
  : 'instructor');

/**
 * The files of a set by their sound event.
 * @param set the set
 * @param clips the clips listed, "<role>/<id>"
 * @returns event -> file under BASE
 */
function filesOf(set: VoiceSet, clips: Map<string, number>): Record<string, string> {
  const role = roleOf(set), files: Record<string, string> = {};
  const wanted = role === 'instructor' ? Object.entries(INSTRUCTOR_LINES)
    .filter(([idea]) => setOfIdea(idea) === set)
    .flatMap(([, texts]) => texts.map((text) => role + '/' + clipIdOf(text)))
    : [...clips.keys()].filter((clip) => clip.startsWith(role + '/'));
  for (const clip of wanted) {
    if (clips.has(clip)) files[EVENT_PREFIX + clip.replace('/', '-')] = clip + '.mp3';
  }
  return files;
}

/** Loads the manifest (once). */
async function listClips(): Promise<Map<string, number>> {
  if (!listed) {
    const reply = await fetch(BASE + 'manifest.json');
    const data = await reply.json() as { clips: ManifestClip[] };
    listed = new Map(data.clips.map((clip) => [clip.role + '/' + clip.id, clip.durS]));
  }
  return listed;
}

/**
 * Loads a set's clips (once; again after a failed try).
 * @param set the set
 * @param nowS the clock, s
 * @returns whether they are in
 */
function ensureLoaded(set: VoiceSet, nowS: number): boolean {
  let load = loads.get(set);
  if (!load) {
    load = { isAsked: false, isReady: false, nextTryS: 0 };
    loads.set(set, load);
  }
  if (load.isAsked || nowS < load.nextTryS) return load.isReady;
  load.nextTryS = nowS + RETRY_S;
  const asked = load;
  listClips().then((clips) => {
    if (asked.isAsked) return;
    const loading = loadSfxClips(BASE, filesOf(set, clips), 0);
    if (!loading) return;
    asked.isAsked = true;
    loading.then(() => { asked.isReady = true; }).catch(() => {});
  }).catch(() => { /* no manifest: stays silent */ });
  return false;
}

/**
 * Plays a line's clip when there is one.
 * @param role who speaks
 * @param text the written line
 * @returns the clip's length, s (0: nothing played)
 */
function play(role: VoiceRole, text: string): number {
  const clipId = clipIdOf(text);
  const durS = listed?.get(role + '/' + clipId) ?? 0;
  if (!durS || CODRIVER.teachMuted) return 0;
  sfx(EVENT_PREFIX + role + '-' + clipId, { gainDb: teachGainDb() });
  return durS;
}

/**
 * How much of the clip on air is still to come.
 * @param nowS the clock, s
 * @returns s, 0 when none is on air
 */
export const voiceLeftS = (nowS = performance.now() / 1000): number =>
  (current && !CODRIVER.teachMuted ? Math.max(0, current.endS - nowS) : 0);

/**
 * Tells the voice what the box shows now (call each frame while a mission runs): a new line cuts
 * the last clip off and plays its own, if it has one.
 * @param set the clips of the mission: the teacher's, the examiner's, or one of the instructor's
 * @param text the line on show, or null for none
 * @param nowS the clock, s
 */
export function voiceLine(set: VoiceSet, text: string | null, nowS: number): void {
  const isReady = ensureLoaded(set, nowS), leftS = voiceLeftS(nowS);
  // (the words have gone and nothing takes their place: the last of the clip is heard)
  if (!text && leftS <= HOLD_MAX_S && waitsForClip(leftS, 0)) return;
  if (!current || current.text !== text) {
    if (current) stopSfx((event) => event.startsWith(EVENT_PREFIX), 0.05);
    current = text ? { text, role: roleOf(set), atS: nowS, isDone: false, endS: 0 } : null;
  }
  if (!current || current.isDone) return;
  if (nowS - current.atS > STALE_S) {
    current.isDone = true;
    return;
  }
  if (!isReady) return;
  current.isDone = true;
  current.endS = nowS + play(current.role, current.text);
}

/** Silences the voice (a run over, the menu). */
export function quietVoice(): void {
  stopSfx((event) => event.startsWith(EVENT_PREFIX), 0.05);
  current = null;
}
