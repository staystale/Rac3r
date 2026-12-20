// audiodecode.ts - THE SOUND FILES PARSED IN SMALL SLICES, in order of need (owner 12-07, iPhone:
// "a huge lag upon pressing the first button"; "that should load when everything else
// loads").
// MEASURED (tools/firsttap.mjs, CPU x4): the first tap made the context and every prefetched
// file was parsed back to back in one go (parseWav is JS: 16-bit to float, one sample at a time)
// - a 662 ms task and 33 frames over 100 ms. Parsing needs no AudioContext, so it is done as the
// files come
// in, during the page's loading (audioprefetch.ts): each file waits its turn (the menu clicks
// first, then your engine, the road, everything else), one at a time, and the work yields to the
// browser (a timer task: a frame can draw between) every SLICE_MS. The first tap only copies the
// ready samples into AudioBuffers. They are made at the file's own rate (the loops' seams meet).
/** A parsed sound: its samples -1..1 and its sample rate, Hz. */
export interface ParsedSound { samples: Float32Array; rate: number }
/** The order of need: lower is decoded first. */
export const DECODE_PRIORITY = { menu: 0, player: 1, road: 2, rest: 3 } as const;
// ms of decoding after which the work gives the browser a turn; samples converted between checks
const SLICE_MS = 4, CHUNK = 8192;

interface Waiter { priority: number; order: number; go: () => void }
const WAITING: Waiter[] = [];
let isBusy = false, ticket = 0, lastYield = 0;

/** A turn for the browser (a frame, a tap, an event). */
function yieldTask(): Promise<void> {
  return new Promise((done) => setTimeout(done, 0));
}

/** Gives the browser a turn when this slice has run its time. */
async function breathe(): Promise<void> {
  if (performance.now() - lastYield < SLICE_MS) return;
  await yieldTask();
  lastYield = performance.now();
}

/**
 * Waits for the decoder: one file at a time, the lowest priority number first, then in order asked.
 * @param priority the file's priority
 */
function takeTurn(priority: number): Promise<void> {
  if (!isBusy) {
    isBusy = true;
    return Promise.resolve();
  }
  return new Promise((resume) => {
    WAITING.push({ priority, order: ticket++, go: () => resume() });
  });
}

/**
 * How many files are being parsed or wait their turn (the loading screen's sounds stage: the CPU
 * work left, not the network's).
 * @returns the count
 */
export function parseBacklog(): number {
  return WAITING.length + (isBusy ? 1 : 0);
}

/** Passes the decoder to the next file waiting. */
function giveTurn(): void {
  if (!WAITING.length) {
    isBusy = false;
    return;
  }
  let best = 0;
  for (let i = 1; i < WAITING.length; i++) {
    const better = WAITING[i].priority < WAITING[best].priority
      || (WAITING[i].priority === WAITING[best].priority && WAITING[i].order < WAITING[best].order);
    if (better) best = i;
  }
  WAITING.splice(best, 1)[0].go();
}

/**
 * An AudioBuffer from parsed samples (a copy: cheap).
 * @param ctx the context
 * @param sound the parsed sound
 * @returns the buffer
 */
export function bufferOfParsed(ctx: BaseAudioContext, sound: ParsedSound): AudioBuffer {
  const buffer = ctx.createBuffer(1, sound.samples.length, sound.rate);
  buffer.copyToChannel(sound.samples as Float32Array<ArrayBuffer>, 0);
  return buffer;
}

/**
 * Parses a 16-bit mono WAV (the bake's: a 44-byte header) in slices.
 * @param bytes the file (only read)
 * @param priority DECODE_PRIORITY: who goes first
 * @returns the samples and the file's own sample rate
 */
export async function parseWavSliced(bytes: ArrayBuffer,
  priority: number = DECODE_PRIORITY.rest): Promise<ParsedSound> {
  await takeTurn(priority);
  try {
    await breathe();
    const rate = new DataView(bytes).getUint32(24, true);
    const count = (bytes.byteLength - 44) >> 1;
    const ints = new Int16Array(bytes, 44, count);
    const samples = new Float32Array(count);
    for (let from = 0; from < count; from += CHUNK) {
      const end = Math.min(count, from + CHUNK);
      for (let i = from; i < end; i++) samples[i] = ints[i] / 32768;
      await breathe();
    }
    return { samples, rate };
  } finally {
    giveTurn();
  }
}
