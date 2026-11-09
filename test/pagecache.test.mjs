import test from "node:test";
import assert from "node:assert/strict";
import { makePageCache, FRESH_MS, STALE_MS, ENTRY_MAX, TOTAL_MAX } from "../src/pageCache.js";

const kinoOf = () => { const store = new Map(); return { store, storage: { get: (k) => (store.has(k) ? store.get(k) : null), set: (k, v) => { store.set(k, v); } } }; };

test("a page is asked once, also from another sandbox, until it is no longer fresh", async () => {
  const kino = kinoOf(); let t = 1000; let calls = 0;
  const f = async () => { calls++; return { n: calls }; };
  const a = makePageCache({ kino, now: () => t });
  assert.deepEqual(await Promise.all([a.load("front", f), a.load("front", f)]), [{ n: 1 }, { n: 1 }]);
  const b = makePageCache({ kino, now: () => t + FRESH_MS - 1 }); // a new sandbox: memo empty, storage kept
  assert.deepEqual(await b.load("front", f), { n: 1 });
  t += FRESH_MS + 1;
  assert.deepEqual(await a.load("front", f), { n: 2 });
  assert.equal(calls, 2);
});

test("a stale copy is used only when the site fails, and only up to a day", async () => {
  const kino = kinoOf(); let t = 0;
  const c = makePageCache({ kino, now: () => t });
  await c.load("k", async () => "v");
  const down = async () => { throw new Error("down"); };
  t = FRESH_MS + 5;
  assert.equal(await c.load("k", down), "v");
  t = STALE_MS + 5;
  await assert.rejects(() => c.load("k", down));
});

test("entries over the entry cap are not kept; the total stays bounded, oldest out", async () => {
  const kino = kinoOf(); let t = 0;
  const c = makePageCache({ kino, now: () => ++t });
  await c.load("big", async () => "x".repeat(ENTRY_MAX + 10));
  assert.equal(kino.store.has("pc1:big"), false);
  for (let i = 0; i < 12; i++) await c.load("e" + i, async () => "y".repeat(40 * 1024));
  const idx = JSON.parse(kino.store.get("pc1:idx"));
  assert.ok(idx.reduce((s, e) => s + e.n, 0) <= TOTAL_MAX);
  assert.ok(!idx.some((e) => e.k === "e0") && idx.some((e) => e.k === "e11"));
});
