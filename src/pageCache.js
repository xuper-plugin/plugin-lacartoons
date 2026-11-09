// A small, bounded cache of the parsed pages home(), section() and the browse screen share (the front page and its categories), so
// each is asked of the site once. kept in kino.storage under its own prefix; a memo covers this sandbox.

const PREFIX = "pc1:";
const INDEX_KEY = "pc1:idx";
export const FRESH_MS = 15 * 60 * 1000; // younger than this: used without asking the site
export const STALE_MS = 24 * 3600 * 1000; // older than FRESH_MS and younger than this: used only if the site fails
export const ENTRY_MAX = 48 * 1024;
export const TOTAL_MAX = 160 * 1024;

export function makePageCache({ kino, now = () => Date.now() }) {
  const memo = new Map(); // key -> { at, v }
  const inflight = new Map(); // key -> Promise

  const getRaw = (k) => { try { return kino.storage.get(k); } catch (_) { return null; } };
  const setRaw = (k, v) => { try { kino.storage.set(k, v); return true; } catch (_) { return false; } };
  const delRaw = (k) => { try { kino.storage.set(k, ""); } catch (_) { /* stays */ } };

  function readIndex() {
    try {
      const o = JSON.parse(getRaw(INDEX_KEY) || "[]");
      return Array.isArray(o) ? o.filter((e) => e && typeof e.k === "string") : [];
    } catch (_) { return []; }
  }

  function readKept(key) {
    try {
      const o = JSON.parse(getRaw(PREFIX + key) || "null");
      return o && typeof o.at === "number" && o.v !== undefined ? o : null;
    } catch (_) { return null; }
  }

  function keep(key, entry) {
    const text = JSON.stringify(entry);
    if (text.length > ENTRY_MAX) return;
    let index = readIndex().filter((e) => e.k !== key);
    index.push({ k: key, at: entry.at, n: text.length });
    // The oldest go until the total fits.
    index.sort((a, b) => a.at - b.at);
    let total = index.reduce((s, e) => s + e.n, 0);
    while (total > TOTAL_MAX && index.length > 1) {
      const gone = index.shift();
      total -= gone.n;
      delRaw(PREFIX + gone.k);
    }
    if (setRaw(PREFIX + key, text)) setRaw(INDEX_KEY, JSON.stringify(index));
  }

  /** The value for [key]: fresh copy, else [fetcher()] (one call at a time per key), else a copy up to a day old if the site fails. */
  async function load(key, fetcher) {
    const t = now();
    let have = memo.get(key) || readKept(key);
    if (have && !memo.has(key)) memo.set(key, have);
    if (have && t - have.at < FRESH_MS) return have.v;
    if (inflight.has(key)) return inflight.get(key);
    const p = (async () => {
      try {
        const v = await fetcher();
        const entry = { at: now(), v };
        memo.set(key, entry);
        keep(key, entry);
        return v;
      } catch (e) {
        if (have && t - have.at < STALE_MS) return have.v;
        throw e;
      } finally {
        inflight.delete(key);
      }
    })();
    inflight.set(key, p);
    return p;
  }

  return { load };
}
