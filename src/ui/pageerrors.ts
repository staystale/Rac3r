// ui/pageerrors.ts - THE PAGE'S ERRORS IN THE PHONE REPORT (?report=1 only; ui/report.ts): every
// uncaught error and unhandled rejection, kept once per distinct message with how many times it
// came, its stack (trimmed), the level it came on and when (ms since the page opened, the first
// and the last time). A throw every frame (the highway freeze of 11-29: the picture stopped while
// the page lived on) is one entry counting up, never a flood: at most MAX_KINDS messages are kept,
// the rest only counted. Nothing runs per frame: the work is in the error events.

// distinct messages kept; the stack's lines and characters kept; the message's characters
const MAX_KINDS = 20, STACK_LINES = 6, STACK_CHARS = 600, MESSAGE_CHARS = 300;

/** One distinct error: its message, stack, level, count and first / last time (ms). */
export interface PageError {
  message: string; stack: string; level: string; count: number; firstMs: number; lastMs: number;
  kind: 'error' | 'rejection';
}

const KINDS = new Map<string, PageError>();
// the messages that came since the last post (sent with it); the errors past MAX_KINDS
const fresh = new Set<string>();
let overflow = 0;

/**
 * An error's stack, trimmed to its first lines.
 * @param error what was thrown
 * @returns the stack, or ''
 */
function stackOf(error: unknown): string {
  const stack = error instanceof Error && typeof error.stack === 'string' ? error.stack : '';
  return stack.split('\n').slice(0, STACK_LINES).join('\n').slice(0, STACK_CHARS);
}

/**
 * Counts one error.
 * @param kind an uncaught error or an unhandled rejection
 * @param message its message
 * @param error what was thrown (for the stack)
 * @param level the level now
 * @returns true when its message is new
 */
function noteError(kind: PageError['kind'], message: string, error: unknown,
  level: string): boolean {
  const key = message.slice(0, MESSAGE_CHARS), now = Math.round(performance.now());
  const known = KINDS.get(key);
  if (known) {
    known.count++;
    known.lastMs = now;
    fresh.add(key);
    return false;
  }
  if (KINDS.size >= MAX_KINDS) {
    overflow++;
    return false;
  }
  KINDS.set(key, { message: key, stack: stackOf(error), level, count: 1, firstMs: now,
    lastMs: now, kind });
  fresh.add(key);
  return true;
}

/**
 * Starts listening for the page's errors (once, with the report).
 * @param level the level id now
 * @param onNew called when a message not seen before comes (the report posts it at once: after a
 *   throw every frame no frame is recorded to carry it)
 */
export function watchPageErrors(level: () => string, onNew: () => void): void {
  addEventListener('error', (event: ErrorEvent) => {
    if (noteError('error', event.message || String(event.error), event.error, level())) onNew();
  });
  addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason as unknown;
    const message = reason instanceof Error ? reason.message : String(reason);
    if (noteError('rejection', message, reason, level())) onNew();
  });
}

/**
 * The errors that came since the last post, each with its count so far (and how many past the
 * kept kinds were only counted), or undefined when none came.
 * @returns the post's errors
 */
export function takePageErrors(): { kinds: PageError[]; overflow: number } | undefined {
  if (!fresh.size) return undefined;
  const kinds = [...fresh].map((key) => ({ ...KINDS.get(key)! }));
  fresh.clear();
  return { kinds, overflow };
}

/**
 * Whether errors wait to be posted.
 * @returns some do
 */
export const hasPageErrors = (): boolean => fresh.size > 0;
