// Debug / tuning switches in one place: tools set globalThis.__X and env vars.
// the global's key for each switch name, made once (the AI reads switches many times a step)
const KEYS = new Map<string, string>();

/**
 * A tuning switch's value: what a tool set as globalThis.__NAME.
 * @param name the switch's name (without the two underscores)
 * @returns its value, or undefined
 */
export function debugValue(name: string): unknown {
  let key = KEYS.get(name);
  if (key === undefined) {
    key = "__" + name;
    KEYS.set(name, key);
  }
  return (globalThis as Record<string, unknown>)[key];
}

export function envValue(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc && proc.env ? proc.env[name] : undefined;
}
