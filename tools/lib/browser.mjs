// browser.mjs — shared helpers for the browser check tools: start the static server, launch the browser.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../../", import.meta.url));

async function answers(url) {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

export async function startServer() {
  const port = process.env.CHECK_PORT || "8090";
  const url = `http://localhost:${port}`;
  // a server already on the port (a stale one left by another run) would be tested instead of this
  // checkout: refuse it
  if (await answers(url + "/")) throw new Error(`port ${port} is already serving: stop that server first`);
  const child = spawn(process.execPath, ["serve.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: port },
    stdio: "ignore",
  });
  const stop = () => {
    if (child.exitCode === null && !child.killed) child.kill();
  };
  const t0 = Date.now();
  while (!(await answers(url + "/"))) {
    if (Date.now() - t0 > 10000 || child.exitCode !== null) {
      stop();
      throw new Error(`server did not answer on ${url} within 10 s`);
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return { url, stop };
}

/** Extra page-link settings from the RAC3R_QUERY environment variable ("skip=world,ground"), as "&..." or "". */
export function extraQuery() {
  // (a comma stands for & in the value: a cmd.exe line cannot carry one)
  const extra = (process.env.RAC3R_QUERY || "").replace(/^[?&]+/, "").replace(/,/g, "&");
  return extra ? "&" + extra : "";
}

export function launchBrowser(options = {}) {
  return chromium.launch({ channel: process.env.CHECK_BROWSER ?? "msedge", ...options });
}

// ms between checks while waiting for the game. A timed poll, not Playwright's default
// animation-frame poll: the determinism script replaces requestAnimationFrame, and Edge 155
// never runs the default poll under it (measured: 8 s timeout vs ready in under 1 s).
const READY_POLL_MS = 50;
// ms to wait for the game before a retry (a cold start under automation takes 1-3 s; on the shared
// PC with the other slot busy a load took 30-190 s on 12-20, so 30 s failed whole check runs)
const READY_TIMEOUT_MS = 120000;

/**
 * Open the game and wait until it is running. index.html starts the game with a dynamic
 * import(), so the page's load event fires before window.__game exists: never read the game
 * after goto alone.
 * @param {import('playwright').Page} page the page
 * @param {string} url the full game link
 * @param {string} [ready] a page-side expression that must be truthy too, e.g. "window.__rt"
 * @returns {Promise<void>}
 */
export async function gotoGame(page, url, ready = "true") {
  const waitReady = () => page.waitForFunction(`window.__game && (${ready})`, null, {
    polling: READY_POLL_MS,
    timeout: READY_TIMEOUT_MS,
  });
  await page.goto(url);
  try {
    await waitReady();
  } catch {
    // (one reload: a load starved by a busy machine usually comes up the second time)
    await page.reload();
    await waitReady();
  }
}
