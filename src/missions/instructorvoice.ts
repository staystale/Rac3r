// missions/instructorvoice.ts - THE VOICE LINES of the teacher, the examiner and the instructor
// (?instructor=1). It extends the co-driver's own path (game/codriverreact.ts): the same clip
// loader (audiosfx.ts loadSfxClips, the CAR group), the same player (sfx / stopSfx), with
// the TEACHERS volume and mute of the sound screen (core/codriver.ts). A line's clip is
// assets/instructor/<role>/<id>.mp3,
// the id from the line's text (instructorlines.ts clipIdOf); assets/instructor/manifest.json lists
// the clips that exist, so a line with no clip is silent and no request is made for it.
//
// ONE VOICE: a new line cuts the last one off; a line whose clip is not ready within STALE_S of
// its words showing, or whose words have gone, is dropped, never said late.
import { sfx, stopSfx, loadSfxClips } from '../audiosfx.ts';
import { CODRIVER, teachGainDb } from '../core/codriver.ts';
import { clipIdOf } from './instructorlines.ts';
import type { VoiceRole } from './instructorlines.ts';

/** One clip the manifest lists. */
interface ManifestClip { role: VoiceRole; id: string }

const BASE = 'assets/instructor/';
const EVENT_PREFIX = 'instructor-';
// s between tries to load the manifest and clips (the audio is not up yet, or a request failed)
const RETRY_S = 1;
// s after a line shows that its clip may still start (a clip made ready later is dropped)
const STALE_S = 1.5;

let isLoaded = false;
let isReady = false;
let nextTryS = 0;
const clips = new Set<string>();
let current: { text: string; role: VoiceRole; atS: number; isDone: boolean } | null = null;

/**
 * Loads the manifest and the clips it lists (once; again after a failed try).
 * @param nowS the clock, s
 */
function ensureLoaded(nowS: number): void {
  if (isLoaded || nowS < nextTryS) return;
  nextTryS = nowS + RETRY_S;
  fetch(BASE + 'manifest.json').then((reply) => reply.json())
    .then((data: { clips: ManifestClip[] }) => {
      const files: Record<string, string> = {};
      for (const clip of data.clips) {
        files[EVENT_PREFIX + clip.role + '-' + clip.id] = clip.role + '/' + clip.id + '.mp3';
        clips.add(clip.role + '/' + clip.id);
      }
      if (!data.clips.length) {
        isLoaded = true;
        return;
      }
      const loading = loadSfxClips(BASE, files, 0);
      if (!loading) return;
      isLoaded = true;
      loading.then(() => { isReady = true; }).catch(() => {});
    }).catch(() => { /* no manifest: stays silent */ });
}

/**
 * Plays a line's clip when there is one.
 * @param role who speaks
 * @param text the written line
 */
function play(role: VoiceRole, text: string): void {
  const clipId = clipIdOf(text);
  if (!clips.has(role + '/' + clipId) || CODRIVER.teachMuted) return;
  sfx(EVENT_PREFIX + role + '-' + clipId, { gainDb: teachGainDb() });
}

/**
 * Tells the voice what the box shows now (call each frame while a mission runs): a new line cuts
 * the last clip off and plays its own, if it has one.
 * @param role who speaks (the teacher's lessons, the examiner's test, the instructor)
 * @param text the line on show, or null for none
 * @param nowS the clock, s
 */
export function voiceLine(role: VoiceRole, text: string | null, nowS: number): void {
  ensureLoaded(nowS);
  if (!current || current.text !== text) {
    if (current) stopSfx((event) => event.startsWith(EVENT_PREFIX), 0.05);
    current = text ? { text, role, atS: nowS, isDone: false } : null;
  }
  if (!current || current.isDone || !isReady) return;
  if (nowS - current.atS > STALE_S) {
    current.isDone = true;
    return;
  }
  current.isDone = true;
  play(current.role, current.text);
}

/** Silences the voice (a run over, the menu). */
export function quietVoice(): void {
  stopSfx((event) => event.startsWith(EVENT_PREFIX), 0.05);
  current = null;
}
