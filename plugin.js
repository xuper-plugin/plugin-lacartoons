// src/browse/model.js
var TAB_IDS = ["inicio", "categorias"];
var MAX_SLIDES = 6;
var MAX_RAILS = 8;
var MAX_RAIL_ITEMS = 20;
var MAX_SLIDE_TEXT = 160;
var HTTPS = /^https:\/\//;
function cardOf(item) {
  const out = { id: item.id, ref: item.ref, title: item.title, kind: item.kind };
  const poster = item.poster || item.logo;
  if (poster && HTTPS.test(poster)) out.poster = poster;
  if (item.backdrop && HTTPS.test(item.backdrop)) out.backdrop = item.backdrop;
  if (item.rating !== void 0) out.rating = item.rating;
  if (item.year !== void 0) out.year = item.year;
  if (item.ids && item.ids.tmdb) out.ids = { tmdb: item.ids.tmdb };
  if (item.adult === true) out.adult = true;
  return out;
}
function slidesOf(rows) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const row of rows) {
    for (const item of row.items) {
      if (out.length >= MAX_SLIDES) return out;
      if (item.adult === true || seen.has(item.id) || !item.backdrop || !HTTPS.test(item.backdrop)) continue;
      const text = typeof item.overview === "string" ? item.overview.trim() : "";
      if (text === "") continue;
      seen.add(item.id);
      out.push({
        id: item.id,
        ref: item.ref,
        kind: item.kind,
        title: item.title,
        image: item.backdrop,
        text: text.length <= MAX_SLIDE_TEXT ? text : `${text.slice(0, MAX_SLIDE_TEXT - 1).trimEnd()}\u2026`
      });
    }
  }
  return out;
}
function railsOf(rows) {
  return rows.filter((r) => r.items && r.items.length > 0).slice(0, MAX_RAILS).map((r) => ({
    id: r.id,
    title: r.title,
    ...r.ref ? { ref: r.ref } : {},
    items: r.items.slice(0, MAX_RAIL_ITEMS).map(cardOf)
  }));
}
function tabOf(page) {
  const rows = page && Array.isArray(page.rows) ? page.rows : [];
  const rails = railsOf(rows);
  if (rails.length === 0) return null;
  return { slides: slidesOf(rows), rails };
}
function playedKey(ref) {
  const r = String(ref || "");
  return /^https:\/\/[^/]+\/serie\/[^/?#]+$/i.test(r) ? r : "";
}
function recentOf(keys, tabs) {
  if (keys.length === 0) return [];
  const byKey = /* @__PURE__ */ new Map();
  for (const data of tabs) for (const rail2 of data.rails) for (const card of rail2.items) if (!byKey.has(card.ref)) byKey.set(card.ref, card);
  const out = [];
  const used = /* @__PURE__ */ new Set();
  for (const key of keys) {
    const card = byKey.get(key);
    if (card && !used.has(card.id)) {
      used.add(card.id);
      out.push(card);
    }
  }
  return out;
}

// src/browse/words.js
var WORDS = {
  tabHome: ["Inicio", "Home"],
  tabGenres: ["Categor\xEDas", "Categories"],
  brWatch: ["Ver", "Watch"],
  brInfo: ["M\xE1s informaci\xF3n", "More info"],
  brRecent: ["Continuar viendo", "Continue watching"],
  brSearch: ["Buscar", "Search"],
  brSearchHint: ["Buscar en LACartoons", "Search LACartoons"],
  brSearchTitle: ["Buscar", "Search"],
  brSearchedBefore: ["Buscado recientemente", "Recently searched"],
  brNoResults: ["No encontramos nada con esas palabras.", "Nothing matched those words."],
  brSearchFailed: ["No se pudo buscar. Revisa tu conexi\xF3n e int\xE9ntalo de nuevo.", "The search failed. Check your connection and try again."],
  brFailed: ["No se pudo cargar esta secci\xF3n. Revisa tu conexi\xF3n e int\xE9ntalo de nuevo.", "This section could not be loaded. Check your connection and try again."],
  brRetry: ["Reintentar", "Retry"],
  brEmpty: ["A\xFAn no hay nada aqu\xED.", "Nothing here yet."],
  brBack: ["Atr\xE1s", "Back"],
  brClose: ["Cerrar", "Close"],
  brSettings: ["Configuraci\xF3n", "Settings"]
};
var both = (key) => ({ es: WORDS[key][0], en: WORDS[key][1] });
var KEYS = Object.keys(WORDS);

// src/browse/logo.js
var LOGO_ASPECT = "3.33:1";
var LOGO_DATA = "data:image/png;base64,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";

// src/browse/view.js
var TAB_KEYS = { inicio: "tabHome", categorias: "tabGenres" };
var POLL_MS = 1500;
var SEARCH_CAP = 60;
var twin = (key, field = "text", vars) => {
  const w = both(key, vars);
  return { [field]: w.es, [field + "En"]: w.en };
};
var logo = () => ({
  type: "Image",
  key: "logo",
  url: LOGO_DATA,
  aspect: LOGO_ASPECT,
  fit: "contain",
  h: 40,
  alt: "LACartoons",
  altEn: "LACartoons",
  fallback: { type: "Text", text: "LACartoons", textEn: "LACartoons", style: "h4" }
});
var tabBar = (active) => ({ type: "TabBar", key: "tabs", divider: false, value: active, onChanged: "tab", tabs: TAB_IDS.map((id) => ({ value: id, ...twin(TAB_KEYS[id], "label") })) });
var railSkeleton = (n) => ({
  type: "Column",
  key: "skel" + n,
  gap: 8,
  children: [
    { type: "Skeleton", shape: "line", width: 120 },
    { type: "Row", gap: 12, sizes: ["compact"], children: [1, 2, 3].map((i) => ({ type: "Skeleton", shape: "card", key: `sk${n}c${i}`, flex: 1 })) },
    { type: "Row", gap: 12, sizes: ["medium", "expanded"], children: [1, 2, 3, 4, 5, 6].map((i) => ({ type: "Skeleton", shape: "card", key: `sk${n}w${i}`, flex: 1 })) }
  ]
});
var gridSkeleton = () => ({
  type: "Column",
  key: "gridSkeleton",
  gap: 12,
  children: [
    ...[1, 2].map((r) => ({ type: "Row", gap: 12, sizes: ["compact"], key: `gc${r}`, children: [1, 2, 3].map((i) => ({ type: "Skeleton", shape: "card", key: `gc${r}-${i}`, flex: 1 })) })),
    ...[1, 2].map((r) => ({ type: "Row", gap: 12, sizes: ["medium", "expanded"], key: `gw${r}`, children: [1, 2, 3, 4, 5, 6].map((i) => ({ type: "Skeleton", shape: "card", key: `gw${r}-${i}`, flex: 1 })) }))
  ]
});
var heroSkeleton = () => ({ type: "Skeleton", key: "heroSkeleton", shape: "block", height: { compact: 200, expanded: 320 } });
var slideNode = (s) => ({
  type: "heroCard",
  key: "slide-" + s.id,
  h: { compact: 200, expanded: 240 },
  ...s.logo ? { logo: s.logo } : {},
  title: s.title,
  text: s.text,
  image: s.image,
  buttons: [
    {
      type: "ElevatedButton",
      key: "watch-" + s.id,
      ...twin("brWatch", "labelText"),
      icon: "play",
      onPressed: { go: { play: { ref: s.ref, kind: s.kind, id: s.id, title: s.title } } }
    },
    {
      type: "TextButton",
      key: "info-" + s.id,
      ...twin("brInfo", "labelText"),
      onPressed: { go: { title: { ref: s.ref, kind: s.kind, id: s.id, title: s.title } } }
    }
  ]
});
var hero = (slides) => slides.length === 1 ? slideNode(slides[0]) : {
  type: "PageView",
  key: "hero" + slides.length,
  autoPlayMs: 6e3,
  children: slides.map(slideNode)
};
var rail = (r, key, titleOverride, size = "medium") => ({
  type: "titleRail",
  key,
  ...titleOverride || { title: r.title },
  ...r.ref ? { ref: r.ref } : {},
  items: r.items,
  size
});
function browseView({ tab, data, recent, pending, failed, device = "phone" }) {
  const tv = device === "tv";
  const gear = { type: "IconButton", key: "settingsButton", icon: "settings", ...twin("brSettings", "labelText"), ...twin("brSettings", "tooltip"), onPressed: { event: "go", arg: "settings" } };
  const active = TAB_IDS.includes(tab) ? tab : TAB_IDS[0];
  const body = [];
  if (data) {
    if (data.slides.length > 0) body.push(hero(data.slides));
    else if (pending) body.push(heroSkeleton());
    if (recent.length > 0) body.push(rail({ items: recent }, "recent", twin("brRecent", "title"), tv ? "small" : "medium"));
    for (const r of data.rails) body.push(rail(r, "rail-" + String(r.id).replace(/[^A-Za-z0-9_-]/g, "_"), null, tv ? "small" : "medium"));
    if (data.rails.length === 0) body.push({ type: "Text", ...twin("brEmpty", "text"), color: "muted" });
  } else if (failed) {
    body.push({
      type: "MaterialBanner",
      key: "loadFailed",
      role: "error",
      ...twin("brFailed"),
      action: { ...twin("brRetry", "label"), onTap: "retry" }
    });
  } else {
    body.push(heroSkeleton(), railSkeleton(1), railSkeleton(2), railSkeleton(3));
  }
  return {
    type: "Scaffold",
    appBar: {
      type: "AppBar",
      // One bar instead of two (Kino 0.9.81+; an older Kino draws its own bar above and this one under it): the close button where
      // Kino's was and the plugin's logo where its name was (its name when the logo cannot be drawn), with no line under it.
      mergeWithKinoBar: true,
      dense: true,
      divider: false,
      leading: { type: "IconButton", key: "close", icon: "close", ...twin("brClose", "labelText"), ...twin("brClose", "tooltip"), onPressed: { go: { close: true } } },
      // On a TV the search is a button of the bar (a floating one is hard to reach with a remote); elsewhere it floats.
      actions: tv ? [{ type: "IconButton", key: "searchButton", icon: "search", ...twin("brSearch", "labelText"), ...twin("brSearch", "tooltip"), onPressed: "openSearch" }, gear] : [gear],
      title: tv ? { type: "Row", key: "titleRow", gap: 24, crossAxisAlignment: "center", children: [logo(), tabBar(active)] } : logo()
    },
    ...tv ? {} : { floatingActionButton: { type: "FloatingActionButton", key: "searchFab", icon: "search", ...twin("brSearch", "tooltip"), onPressed: "openSearch" } },
    // The tabs stay pinned under the bar; only the rows scroll.
    body: { type: "Column", key: "page", children: [
      // The tabs line up with the bar's buttons and the cards below (a wide window and the TV pad their content by 24).
      ...tv ? [] : [{ type: "Column", key: "tabsRow", padding: { compact: 0, expanded: 24 }, children: [tabBar(active)] }],
      { type: "SingleChildScrollView", key: "browse-" + active, flex: 1, children: [{ type: "Column", padding: { compact: 12, expanded: 24 }, gap: 16, children: body }] }
    ] },
    ...pending ? { every: { ms: POLL_MS, event: "tick" } } : {}
  };
}
function settingsView() {
  return {
    type: "Scaffold",
    appBar: {
      type: "AppBar",
      mergeWithKinoBar: true,
      dense: true,
      divider: false,
      leading: { type: "IconButton", key: "back", icon: "arrow_back", ...twin("brBack", "labelText"), ...twin("brBack", "tooltip"), onPressed: "back" },
      title: logo()
    },
    body: { type: "SingleChildScrollView", key: "settings-page", children: [{ type: "Column", padding: { compact: 12, expanded: 24 }, gap: 16, children: [{ type: "settings", key: "form" }] }] }
  };
}
function searchView({ query, status, items, history = [], device = "phone" }) {
  const tv = device === "tv";
  const searchForm = () => ({
    type: "Form",
    key: "searchForm",
    onSubmitted: "search",
    gap: 8,
    children: tv ? [{ type: "Row", key: "searchRow", gap: 16, crossAxisAlignment: "center", children: [
      { type: "TextField", key: "q", kind: "text", value: query, ...twin("brSearchHint", "labelText"), maxLength: 100, autofocus: true, weight: 1 },
      { type: "ElevatedButton", key: "searchGo", ...twin("brSearch", "labelText"), icon: "search", submit: true }
    ] }] : [
      { type: "TextField", key: "q", kind: "text", value: query, ...twin("brSearchHint", "labelText"), maxLength: 100, autofocus: true },
      { type: "ElevatedButton", key: "searchGo", ...twin("brSearch", "labelText"), icon: "search", submit: true }
    ]
  });
  const body = tv ? [] : [searchForm()];
  if (status === "fail") {
    body.push({ type: "MaterialBanner", key: "searchFailed", role: "error", ...twin("brSearchFailed"), action: { ...twin("brRetry", "label"), onTap: "sretry" } });
  } else if (status === "done" && items) {
    if (items.length === 0) body.push({ type: "Text", ...twin("brNoResults", "text"), color: "muted" });
    else body.push({ type: "titleGrid", key: "results", columns: { compact: 3, expanded: 6 }, items: items.slice(0, SEARCH_CAP) });
  } else if (status !== "idle") {
    body.push(gridSkeleton());
  } else if (history.length > 0) {
    body.push({ type: "Text", ...twin("brSearchedBefore", "text"), style: "h4" });
    body.push({ type: "titleGrid", key: "history", columns: { compact: 3, expanded: 6 }, items: history.slice(0, SEARCH_CAP) });
  }
  return {
    type: "Scaffold",
    appBar: {
      type: "AppBar",
      mergeWithKinoBar: true,
      dense: true,
      divider: false,
      leading: { type: "IconButton", key: "back", icon: "arrow_back", ...twin("brBack", "labelText"), ...twin("brBack", "tooltip"), onPressed: "back" },
      ...tv ? { title: searchForm() } : twin("brSearchTitle", "title")
    },
    body: { type: "SingleChildScrollView", key: "search-page", children: [{ type: "Column", padding: { compact: 12, expanded: 24 }, gap: 16, children: body }] },
    ...status === "loading" ? { every: { ms: 1e3, event: "stick" } } : {}
  };
}

// src/browse/metaCache.js
var KEY = "meta2";
var MAX = 260;
var CALL_MS = 8e3;
var CONCURRENCY = 3;
var HTTPS2 = /^https:\/\//;
function makeMetaCache({ kino: kino2, clock = { now: () => Date.now() } }) {
  const usable = () => {
    try {
      return typeof kino2.meta === "function" && kino2.meta.byTitle === true;
    } catch (_) {
      return false;
    }
  };
  let book = null;
  function read() {
    if (book) return book;
    try {
      const o = JSON.parse(kino2.storage.get(KEY) || "null");
      book = o && typeof o === "object" && !Array.isArray(o) ? o : {};
    } catch (_) {
      book = {};
    }
    return book;
  }
  function write() {
    try {
      const ids = Object.keys(book);
      if (ids.length > MAX) for (const id of ids.slice(0, ids.length - MAX)) delete book[id];
      kino2.storage.set(KEY, JSON.stringify(book));
    } catch (_) {
    }
  }
  function known(id) {
    const e = read()[id];
    if (!e) return {};
    return {
      ...e.t > 0 ? { tmdb: e.t } : {},
      ...e.l && HTTPS2.test(e.l) ? { logo: e.l } : {},
      ...e.b && HTTPS2.test(e.b) && e.o ? { backdrop: e.b, overview: e.o } : {}
    };
  }
  const asked = (id) => Object.hasOwn(read(), id);
  function dress(cards) {
    return cards.map((c) => {
      const k = known(c.id);
      const withId = k.tmdb && !(c.ids && c.ids.tmdb) ? { ...c, ids: { ...c.ids || {}, tmdb: k.tmdb } } : c;
      return k.backdrop && !withId.backdrop ? { ...withId, backdrop: k.backdrop } : withId;
    });
  }
  async function fill(cards, budgetMs) {
    if (!usable()) return 0;
    const b = read();
    const end = clock.now() + budgetMs;
    let asked2 = 0;
    let stop = false;
    const todo = cards.filter((c) => c && typeof c.id === "string" && !Object.hasOwn(b, c.id) && !(c.ids && c.ids.tmdb && c.noLogo));
    let next = 0;
    const worker = async () => {
      while (!stop && next < todo.length) {
        if (clock.now() + CALL_MS > end) return;
        const c = todo[next++];
        const year = c.year !== void 0 ? { year: c.year } : {};
        try {
          const a = await kino2.meta({ type: c.kind === "series" ? "series" : "movie", title: c.title, ...year });
          b[c.id] = {
            t: a && a.ids && Number.isInteger(a.ids.tmdb) ? a.ids.tmdb : 0,
            l: a && typeof a.logo === "string" ? a.logo : "",
            b: a && typeof a.backdrop === "string" ? a.backdrop : "",
            o: a && typeof a.overview === "string" ? a.overview.slice(0, 160) : ""
          };
          asked2++;
        } catch (e) {
          if (e && e.code === "rate_limited") stop = true;
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    if (asked2 > 0) write();
    return asked2;
  }
  return { known, asked, dress, fill, usable };
}

// src/browse/index.js
var TAB_KEY = "browseTab";
var SNAP_PREFIX = "browse1:";
var SNAP_TTL_MS = 7 * 24 * 3600 * 1e3;
var HOME_KEY = "home1";
var SNAP_MAX = 20 * 1024;
var RECENT_KEY = "recent1";
var RECENT_MAX = 12;
var HIST_KEY = "searchHist1";
var HIST_MAX = 24;
var MAX_META_TICKS = 30;
function metaAsk(c) {
  const title = String(c.title).replace(/\s*[([][^)\]]*[)\]]/g, "").replace(/\s+/g, " ").trim() || String(c.title);
  const y = /\((19|20)\d{2}\)/.exec(String(c.title));
  return { id: c.id, title, kind: c.kind, ...y ? { year: parseInt(y[0].slice(1, 5), 10) } : {} };
}
var MAX_LOAD_TRIES = 3;
function makeBrowse({ kino: kino2, loadTab, searchTitles }) {
  const meta = makeMetaCache({ kino: kino2 });
  const slidesFrom = (rails) => {
    const out = [];
    for (const r of rails) for (const c of r.items) {
      if (out.length >= 5) return out;
      const k = meta.known(c.id);
      if (!k.backdrop || c.adult === true || out.some((s) => s.id === c.id)) continue;
      out.push({ id: c.id, ref: c.ref, kind: c.kind, title: c.title, image: k.backdrop, text: k.overview, ...k.logo ? { logo: k.logo } : {} });
    }
    return out;
  };
  const uniform = (items) => items.every((i) => i.backdrop) ? items : items.map(({ backdrop, ...rest }) => rest);
  const enrich = (data) => data ? {
    slides: data.slides.length > 0 ? data.slides.map((s) => {
      const k = meta.known(s.id);
      return k.logo ? { ...s, logo: k.logo } : s;
    }) : slidesFrom(data.rails),
    rails: data.rails.map((r) => ({ ...r, items: uniform(meta.dress(r.items)) }))
  } : data;
  const metaTries = /* @__PURE__ */ new Map();
  const memo = /* @__PURE__ */ new Map();
  const log2 = (...a) => {
    try {
      kino2.log("[animes]", ...a);
    } catch (_) {
    }
  };
  const get2 = (k) => {
    try {
      return kino2.storage.get(k);
    } catch (_) {
      return null;
    }
  };
  const set = (k, v, opts) => {
    try {
      kino2.storage.set(k, v, opts);
    } catch (_) {
    }
  };
  function readSnap(tab) {
    try {
      const o = JSON.parse(get2(SNAP_PREFIX + tab) || "null");
      return o && Date.now() - o.at < SNAP_TTL_MS && o.data && Array.isArray(o.data.rails) ? o.data : null;
    } catch (_) {
      return null;
    }
  }
  function writeSnap(tab, data) {
    for (let per = 10; per >= 3; per -= 2) {
      const slim2 = { slides: data.slides, rails: data.rails.map((r) => ({ ...r, items: r.items.slice(0, per) })) };
      const text = JSON.stringify({ at: Date.now(), data: slim2 });
      if (text.length <= SNAP_MAX) {
        set(SNAP_PREFIX + tab, text, { ttlMs: SNAP_TTL_MS });
        return;
      }
    }
  }
  function homeSeed(tab) {
    if (tab !== "inicio") return null;
    try {
      const o = JSON.parse(get2(HOME_KEY) || "null");
      return o && Array.isArray(o.rows) && o.rows.length ? tabOf({ rows: o.rows.slice(0, 4) }) : null;
    } catch (_) {
      return null;
    }
  }
  const stored = () => {
    const t = get2(TAB_KEY);
    return TAB_IDS.includes(t) ? t : null;
  };
  const remember = (tab) => set(TAB_KEY, tab);
  function dataOf(tab) {
    if (memo.has(tab)) return memo.get(tab).data;
    const snap = readSnap(tab) || homeSeed(tab);
    if (snap) {
      memo.set(tab, { data: snap, whole: false });
      return snap;
    }
    return null;
  }
  const readKeys = () => {
    try {
      const a = JSON.parse(get2(RECENT_KEY) || "[]");
      return Array.isArray(a) ? a.filter((k) => typeof k === "string") : [];
    } catch (_) {
      return [];
    }
  };
  function notePlayed(ref) {
    try {
      const key = playedKey(ref);
      if (key === "") return;
      const keys = readKeys();
      if (keys[0] === key) return;
      set(RECENT_KEY, JSON.stringify([key, ...keys.filter((k) => k !== key)].slice(0, RECENT_MAX)));
    } catch (_) {
    }
  }
  const slim = (c) => ({ id: c.id, ref: c.ref, title: c.title, kind: c.kind, ...c.poster ? { poster: c.poster } : {} });
  function readHistory() {
    try {
      const a = JSON.parse(get2(HIST_KEY) || "[]");
      return Array.isArray(a) ? a.filter((c) => c && typeof c.id === "string" && typeof c.ref === "string" && typeof c.title === "string").slice(0, HIST_MAX) : [];
    } catch (_) {
      return [];
    }
  }
  function rememberFound(cards) {
    try {
      const fresh = cards.filter((c) => c.adult !== true).slice(0, 12).map(slim);
      const ids = new Set(fresh.map((c) => c.id));
      set(HIST_KEY, JSON.stringify([...fresh, ...readHistory().filter((c) => !ids.has(c.id))].slice(0, HIST_MAX)));
    } catch (_) {
    }
  }
  let found = null;
  const tabFromArgs = (route) => {
    const a = route && route.args && typeof route.args === "object" ? route.args : {};
    return TAB_IDS.includes(a.tab) ? a.tab : null;
  };
  function needed(tab, device) {
    const order = [tab, ...TAB_IDS.filter((t) => t !== tab)];
    return order.filter((t, i) => (i === 0 || device !== "tv") && !(memo.get(t) && memo.get(t).whole));
  }
  function view(ctx) {
    const st = ctx.state && typeof ctx.state === "object" ? ctx.state : {};
    if (ctx.route && ctx.route.name === "settings") return settingsView();
    if (ctx.route && ctx.route.name === "search") {
      const query = typeof st.sq === "string" ? st.sq : "";
      const items = found && found.q === query ? found.items : null;
      const status = query === "" ? "idle" : st.sstate === "fail" ? "fail" : items ? "done" : "loading";
      return searchView({ query, status, items, history: query === "" ? readHistory() : [], device: ctx.device });
    }
    const tab = TAB_IDS.includes(st.tab) ? st.tab : tabFromArgs(ctx.route) ?? stored() ?? TAB_IDS[0];
    const data = enrich(dataOf(tab));
    const loaded = TAB_IDS.map((t) => memo.get(t)).filter(Boolean).map((m) => m.data);
    const pending = Array.isArray(st.pending) && st.pending.length > 0;
    return browseView({ tab, data, recent: uniform(meta.dress(recentOf(readKeys(), loaded))), pending, failed: !!(st.failed && st.failed[tab]), device: ctx.device });
  }
  async function load(tab) {
    const page = await loadTab(tab);
    const data = tabOf(page);
    if (data) {
      memo.set(tab, { data, whole: true });
      writeSnap(tab, data);
    }
    return data !== null;
  }
  const loadTries = /* @__PURE__ */ new Map();
  function failLoad(tab, rest, failed) {
    const n = (loadTries.get(tab) || 0) + 1;
    loadTries.set(tab, n);
    if (n < MAX_LOAD_TRIES) rest.push(tab);
    else {
      failed[tab] = true;
      loadTries.delete(tab);
    }
  }
  const events = {
    open({ route, state, device }) {
      const tab = tabFromArgs(route) ?? (TAB_IDS.includes(state.tab) ? state.tab : stored() ?? TAB_IDS[0]);
      for (const t of TAB_IDS) dataOf(t);
      return { state: { tab, pending: needed(tab, device), failed: null } };
    },
    tab({ value, arg, state }) {
      const tab = TAB_IDS.includes(value) ? value : TAB_IDS.includes(arg) ? arg : null;
      if (!tab) return null;
      remember(tab);
      dataOf(tab);
      const failed = { ...state.failed || {} };
      delete failed[tab];
      const pending = [tab, ...Array.isArray(state.pending) ? state.pending.filter((t) => t !== tab) : []];
      return { state: { tab, pending: memo.get(tab) && memo.get(tab).whole ? pending.slice(1) : pending, failed } };
    },
    retry({ state, device }) {
      const tab = TAB_IDS.includes(state.tab) ? state.tab : TAB_IDS[0];
      return { state: { failed: null, pending: [tab, ...needed(tab, device).filter((t) => t !== tab)] } };
    },
    async tick({ state }) {
      const pending = Array.isArray(state.pending) ? state.pending : [];
      if (pending.length === 0) return null;
      const [next, ...rest] = pending;
      const failed = { ...state.failed || {} };
      if (next.startsWith("meta:")) {
        const tabId = next.slice(5);
        const m = memo.get(tabId);
        if (!m) return { state: { pending: rest } };
        const cards = [...m.data.slides, ...m.data.rails.flatMap((r) => r.items.slice(0, 6)), ...m.data.rails.flatMap((r) => r.items.slice(6))];
        const asked = await meta.fill(cards.map(metaAsk), 12e3);
        const made = slidesFrom(m.data.rails);
        if (made.length > m.data.slides.length) {
          m.data = { ...m.data, slides: made.map(({ logo: logo2, ...rest2 }) => rest2) };
          writeSnap(tabId, m.data);
        }
        const tries = (metaTries.get(tabId) || 0) + 1;
        metaTries.set(tabId, tries);
        if (asked > 0 && tries < MAX_META_TICKS && cards.some((c) => !meta.asked(c.id))) return { state: { pending: [next, ...rest] } };
        return { state: { pending: rest } };
      }
      try {
        const ok = await load(next);
        if (!ok) failLoad(next, rest, failed);
        else delete failed[next];
        if (ok && meta.usable()) rest.unshift("meta:" + next);
      } catch (e) {
        log2("browse tab", e && e.code || "error");
        failLoad(next, rest, failed);
      }
      return { state: { pending: rest, failed } };
    },
    // The floating button: straight to the search page, empty and ready for the words.
    openSearch() {
      return { route: { push: "search" }, state: { sq: "", sstate: null } };
    },
    search({ value, route }) {
      const q = value && typeof value.q === "string" ? value.q.trim().slice(0, 100) : "";
      if (q === "") return null;
      const state = { sq: q, sstate: "loading" };
      return route && route.name === "search" ? { state } : { route: { push: "search" }, state };
    },
    // The search page's timer: one search per press, then no timer.
    async stick({ state }) {
      const q = typeof state.sq === "string" ? state.sq : "";
      if (q === "" || state.sstate !== "loading") return null;
      try {
        const out = await searchTitles(q);
        found = { q, items: (Array.isArray(out) ? out : []).slice(0, 60).map(cardOf) };
        rememberFound(found.items);
        return { state: { sstate: "done" } };
      } catch (e) {
        log2("browse search", e && e.code || "error");
        return { state: { sstate: "fail" } };
      }
    },
    sretry({ state }) {
      return typeof state.sq === "string" && state.sq !== "" ? { state: { sstate: "loading" } } : null;
    },
    // The gear: the plugin's settings are a page of their own, one Back away.
    go({ arg }) {
      return arg === "settings" ? { route: { push: "settings" }, state: { fromBrowse: true } } : null;
    },
    back({ state, route }) {
      if (route && route.name === "settings" && !state.fromBrowse) return { close: true };
      return { route: { pop: true }, state: { sq: null, sstate: null } };
    }
  };
  async function event(ev) {
    const handler = Object.hasOwn(events, ev.name) ? events[ev.name] : null;
    return handler ? await handler({ ...ev, state: ev.state || {} }) ?? null : null;
  }
  return { view, event, notePlayed };
}

// src/pageCache.js
var PREFIX = "pc1:";
var INDEX_KEY = "pc1:idx";
var FRESH_MS = 15 * 60 * 1e3;
var STALE_MS = 24 * 3600 * 1e3;
var ENTRY_MAX = 48 * 1024;
var TOTAL_MAX = 160 * 1024;
function makePageCache({ kino: kino2, now = () => Date.now() }) {
  const memo = /* @__PURE__ */ new Map();
  const inflight = /* @__PURE__ */ new Map();
  const getRaw = (k) => {
    try {
      return kino2.storage.get(k);
    } catch (_) {
      return null;
    }
  };
  const setRaw = (k, v) => {
    try {
      kino2.storage.set(k, v);
      return true;
    } catch (_) {
      return false;
    }
  };
  const delRaw = (k) => {
    try {
      kino2.storage.set(k, "");
    } catch (_) {
    }
  };
  function readIndex() {
    try {
      const o = JSON.parse(getRaw(INDEX_KEY) || "[]");
      return Array.isArray(o) ? o.filter((e) => e && typeof e.k === "string") : [];
    } catch (_) {
      return [];
    }
  }
  function readKept(key) {
    try {
      const o = JSON.parse(getRaw(PREFIX + key) || "null");
      return o && typeof o.at === "number" && o.v !== void 0 ? o : null;
    } catch (_) {
      return null;
    }
  }
  function keep(key, entry) {
    const text = JSON.stringify(entry);
    if (text.length > ENTRY_MAX) return;
    let index = readIndex().filter((e) => e.k !== key);
    index.push({ k: key, at: entry.at, n: text.length });
    index.sort((a, b) => a.at - b.at);
    let total = index.reduce((s, e) => s + e.n, 0);
    while (total > TOTAL_MAX && index.length > 1) {
      const gone = index.shift();
      total -= gone.n;
      delRaw(PREFIX + gone.k);
    }
    if (setRaw(PREFIX + key, text)) setRaw(INDEX_KEY, JSON.stringify(index));
  }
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

// src/plugin.js
var BASE = "https://www.lacartoons.com";
var CUBE_BASE = "https://cubeembed.rpmvid.com";
var PAGE_SIZE = 50;
var HOME_SIZE = 20;
var HOME_CATEGORIES = 4;
var REQUEST_TIMEOUT_MS = 15e3;
function log(...args) {
  try {
    kino.log(...args);
  } catch (_) {
  }
}
function absolute(url) {
  return new URL(url, BASE).toString();
}
function decodeHtml(text) {
  return String(text || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
function stripTags(text) {
  return decodeHtml(String(text || "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
function slug(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100) || "serie";
}
function seriesId(url, title) {
  const m = /\/serie\/([^/?#]+)/i.exec(url);
  return "lc-" + (m ? slug(m[1]) : slug(title));
}
async function get(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const r = await kino.fetch(url, { timeoutMs });
  if (!r.ok) {
    if (r.status === 404) {
      throw kino.error("not_found", "La p\xE1gina ya no existe");
    }
    if (r.status === 429) {
      throw kino.error("rate_limited");
    }
    if (r.status === 451) {
      throw kino.error("geo_blocked");
    }
    throw kino.error(
      "unavailable",
      "LACartoons respondi\xF3 " + r.status
    );
  }
  return r.text();
}
var pageCache = makePageCache({ kino });
function frontPage() {
  return pageCache.load("front", async () => {
    const html = await get(BASE + "/");
    return { cards: parseSeriesCards(html).slice(0, HOME_SIZE), cats: parseCategoryLinks(html) };
  });
}
function categoryCards(category) {
  return pageCache.load("cat:" + category.id, async () => parseSeriesCards(await get(category.url)).slice(0, HOME_SIZE));
}
function parseSeriesCards(html) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const re = /a\s+href="(\/serie[^\"]+)"[\s\S]*?src="([^\"]+)"[\s\S]*?nombre-serie">([\s\S]*?)<\/p>[\s\S]*?class="marcador marcador-ano">([\s\S]*?)<\/span>/gi;
  let m;
  while ((m = re.exec(html)) !== null && out.length < 100) {
    const url = absolute(decodeHtml(m[1]));
    const title = stripTags(m[3]);
    const year = stripTags(m[4]);
    const id = seriesId(url, title);
    if (seen.has(id) || !title) {
      continue;
    }
    seen.add(id);
    out.push({
      id,
      ref: url,
      title,
      kind: "series",
      year: year || void 0,
      poster: absolute(decodeHtml(m[2]))
    });
  }
  return out;
}
function parseCategoryLinks(html) {
  const out = [];
  const re = /<button[^>]*type="submit"[^>]*>\s*([^<]+?)\s*<\/button>[\s\S]*?value="([^"]+)"/gi;
  let m;
  while ((m = re.exec(html)) !== null && out.length < 20) {
    const title = stripTags(m[1]);
    const id = String(m[2]).trim();
    if (title && id) {
      out.push({
        id: "cat-" + slug(id),
        title,
        url: BASE + "/?Categoria_id=" + encodeURIComponent(id)
      });
    }
  }
  return out;
}
function pageUrl(page) {
  return page <= 1 ? BASE + "/" : BASE + "/?page=" + page;
}
function pageFromCursor(cursor) {
  const n = cursor ? Number(cursor) : 1;
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : 1;
}
async function search(query) {
  await null;
  const q = String(query && query.q || "").trim();
  if (!q) {
    return [];
  }
  const url = BASE + "/?utf8=%E2%9C%93&Titulo=" + encodeURIComponent(q) + "&button=";
  const html = await get(url);
  return parseSeriesCards(html).slice(0, 100);
}
var HOME_KEY2 = "home1";
var HOME_MAX = 60 * 1024;
async function home() {
  const front = await frontPage();
  const rows = [];
  if (front.cards.length) {
    rows.push({
      id: "catalogo",
      title: "Series",
      ref: "catalogo",
      items: front.cards
    });
  }
  const categoryRows = await Promise.all(
    front.cats.slice(0, HOME_CATEGORIES).map(categoryRow)
  );
  for (const row of categoryRows) {
    if (row) {
      rows.push(row);
    }
  }
  const out = rows.slice(0, 20);
  try {
    const text = JSON.stringify({ at: Date.now(), rows: out });
    if (out.length && text.length <= HOME_MAX) {
      kino.storage.set(HOME_KEY2, text);
    }
  } catch (_) {
  }
  return out;
}
var SCREEN_CATEGORIES = 8;
async function categoryRow(category) {
  try {
    const items = await categoryCards(category);
    return items.length ? { id: category.id, title: category.title, ref: category.url, items } : null;
  } catch (e) {
    log("No se pudo cargar la categor\xEDa", category.title, e && e.message ? e.message : e);
    return null;
  }
}
async function tabPage(tab) {
  const front = await frontPage();
  const categories = front.cats;
  if (tab === "categorias") {
    return { rows: (await Promise.all(categories.slice(3, 3 + SCREEN_CATEGORIES).map(categoryRow))).filter(Boolean) };
  }
  const rows = front.cards.length ? [{ id: "catalogo", title: "Series", ref: "catalogo", items: front.cards }] : [];
  for (const row of await Promise.all(categories.slice(0, 3).map(categoryRow))) if (row) rows.push(row);
  return { rows };
}
async function section({ tab }) {
  const tabs = [{ id: "inicio", label: "Inicio" }, { id: "categorias", label: "Categor\xEDas" }];
  const chosen = tabs.some((x) => x.id === tab) ? tab : tabs[0].id;
  return { tabs, tab: chosen, rows: (await tabPage(chosen)).rows };
}
var browseInstance = null;
var browseScreen = () => browseInstance ?? (browseInstance = makeBrowse({
  kino,
  loadTab: (tab) => tabPage(tab),
  searchTitles: (q) => search({ q })
}));
async function screen(ctx) {
  await null;
  return browseScreen().view(ctx && typeof ctx === "object" ? ctx : {});
}
async function screenEvent(ev) {
  await null;
  return browseScreen().event(ev && typeof ev === "object" ? ev : {});
}
var LAST_EPISODES_KEY = "lastEpisodes";
function rememberEpisodes(seriesRef, episodeRefs) {
  try {
    kino.storage.set(LAST_EPISODES_KEY, JSON.stringify({ series: seriesRef, eps: episodeRefs.slice(0, 400) }));
  } catch (_) {
  }
}
function seriesOfEpisode(ref) {
  try {
    const o = JSON.parse(kino.storage.get(LAST_EPISODES_KEY) || "null");
    return o && Array.isArray(o.eps) && o.eps.includes(ref) ? o.series : "";
  } catch (_) {
    return "";
  }
}
async function browse(ref, cursor) {
  await null;
  const page = pageFromCursor(cursor);
  if (ref === "catalogo") {
    const html2 = await get(pageUrl(page));
    const items2 = parseSeriesCards(html2).slice(0, 100);
    return {
      items: items2,
      next: items2.length >= PAGE_SIZE ? String(page + 1) : void 0
    };
  }
  if (typeof ref !== "string" || !/^https:\/\//i.test(ref)) {
    throw kino.error(
      "not_found",
      "La categor\xEDa ya no existe"
    );
  }
  const url = ref + (ref.includes("?") ? "&page=" : "?page=") + page;
  const html = await get(url);
  const items = parseSeriesCards(html).slice(0, 100);
  return {
    items,
    next: items.length >= PAGE_SIZE ? String(page + 1) : void 0
  };
}
function parseEpisodes(html, seriesUrl) {
  const episodes2 = [];
  const blocks = [];
  const blockRe = /(?:fa\s+fa-chevron-right[^>]*><\/span>\s*)?Temporada\s+(\d+)([\s\S]*?)(?=(?:fa\s+fa-chevron-right[^>]*><\/span>\s*)?Temporada\s+\d+|Series recomendadas|<\/body>|$)/gi;
  let b;
  while ((b = blockRe.exec(html)) !== null) {
    blocks.push({
      season: Number(b[1]),
      html: b[2]
    });
  }
  const addFromBlock = (season, blockHtml) => {
    const re = /href="([^"]*\/serie\/capitulo\/[^\"]+)"[\s\S]*?<span>([^<]*)<\/span>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(blockHtml)) !== null && episodes2.length < 5e3) {
      const url = absolute(decodeHtml(m[1]));
      const cap = stripTags(m[2]);
      const body = stripTags(m[3]);
      const n = /Capitulo\s+(\d+)/i.exec(cap);
      const number = n ? Number(n[1]) : 0;
      if (!number) {
        continue;
      }
      let title = (season + "x" + number + " " + cap + " " + body).replace(/--/g, "").replace(/-/g, "").trim();
      title = title.replace(
        new RegExp(
          "^" + season + "x" + number + "\\s+"
        ),
        ""
      );
      title = title.replace(
        new RegExp(
          "^Capitulo\\s+" + number + "\\s+",
          "i"
        ),
        ""
      ).trim();
      episodes2.push({
        season,
        number,
        ref: url,
        title
      });
    }
  };
  if (blocks.length) {
    for (const block of blocks) {
      addFromBlock(
        block.season,
        block.html
      );
    }
  } else {
    addFromBlock(1, html);
  }
  return {
    episodes: episodes2,
    seriesUrl
  };
}
async function episodes(ref) {
  const html = await get(ref);
  const parsed = parseEpisodes(html, ref);
  if (!parsed.episodes.length) {
    throw kino.error(
      "not_found",
      "No se encontraron episodios"
    );
  }
  const titleMatch = /<h2[^>]*subtitulo-serie-seccion[^>]*>\s*([^<]+)/i.exec(html) || /<h1[^>]*>\s*([^<]+?)\s*<\/h1>/i.exec(html);
  const title = titleMatch ? stripTags(titleMatch[1]) : "LACartoons";
  const posterMatch = /<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i.exec(html) || /<img[^>]+src="([^"]+)"/i.exec(html);
  rememberEpisodes(ref, parsed.episodes.map((e) => e.ref));
  return {
    series: {
      title,
      poster: posterMatch ? absolute(
        decodeHtml(posterMatch[1])
      ) : void 0
    },
    episodes: parsed.episodes
  };
}
function decodeEntities(value) {
  return String(value || "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&#x2F;/gi, "/").replace(/\\u0026/g, "&").replace(/\\\"/g, '"');
}
function metadataFromEmbed(html) {
  const attr = /data-options\s*=\s*(["'])([\s\S]*?)\1/i.exec(html);
  if (attr) {
    try {
      const player = JSON.parse(
        decodeEntities(attr[2])
      );
      const raw = player && player.flashvars && player.flashvars.metadata;
      if (raw) {
        return typeof raw === "string" ? JSON.parse(
          decodeEntities(raw)
        ) : raw;
      }
    } catch (_) {
    }
  }
  const marker = /[&\"]?metadata[&\"]?\s*[:=]\s*["']((?:\\.|[^"'])+)["']/i.exec(
    html
  );
  if (marker) {
    try {
      return JSON.parse(
        decodeEntities(marker[1])
      );
    } catch (_) {
    }
  }
  return null;
}
function firstPlayableVideo(metadata) {
  const videos = metadata && Array.isArray(metadata.videos) ? metadata.videos : [];
  const ranked = videos.slice().sort(
    (a, b) => Number(b.width || 0) - Number(a.width || 0)
  );
  return ranked.find(
    (v) => typeof v.url === "string" && /^https:\/\//i.test(v.url)
  ) || null;
}
async function resolveOkRu(embedUrl) {
  const embedHtml = await get(embedUrl);
  const metadata = metadataFromEmbed(embedHtml);
  if (!metadata) {
    throw kino.error(
      "unavailable",
      "OK.ru no entreg\xF3 los datos del video"
    );
  }
  const hls = metadata.hlsMasterPlaylistUrl || metadata.hlsMasterUrl;
  if (typeof hls === "string" && /^https:\/\//i.test(hls)) {
    return {
      url: hls,
      mime: "application/vnd.apple.mpegurl"
    };
  }
  const video = firstPlayableVideo(metadata);
  if (video) {
    return {
      url: video.url,
      mime: "video/mp4",
      durationMs: Number(
        metadata.movie && metadata.movie.duration
      ) > 0 ? Math.round(
        Number(
          metadata.movie.duration
        ) * 1e3
      ) : void 0
    };
  }
  throw kino.error(
    "unavailable",
    "No se encontr\xF3 una versi\xF3n reproducible"
  );
}
function cubeCrypto() {
  const iv = [
    49,
    50,
    51,
    52,
    53,
    54,
    55,
    56,
    57,
    48,
    111,
    105,
    117,
    121,
    116,
    114
  ].map((x) => String.fromCharCode(x)).join("");
  return {
    key: kino.secret("cubeKey"),
    iv
  };
}
function cubeVideoId(embedUrl) {
  const hash = String(embedUrl).split("#")[1] || "";
  return hash.split(/[/?#&]/)[0].trim();
}
function parseStreamingConfig(data) {
  const raw = data && data.streamingConfig;
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }
  return null;
}
function getAdjustFor(delivery, streamingConfig) {
  if (!delivery || !streamingConfig || !streamingConfig.adjust) {
    return null;
  }
  const wanted = String(delivery).toLowerCase();
  const adjust = streamingConfig.adjust;
  for (const key of Object.keys(adjust)) {
    if (key.toLowerCase() === wanted) {
      const adj = adjust[key];
      if (adj && adj.disabled) return null;
      return adj || null;
    }
  }
  return null;
}
function buildCubeCandidates(data, streamingConfig) {
  const out = [];
  const added = /* @__PURE__ */ new Set();
  const push = (c) => {
    if (!c || added.has(c.name)) return;
    if (typeof c.url !== "string" || !c.url.trim()) return;
    added.add(c.name);
    out.push(c);
  };
  push({
    name: "cfNative",
    delivery: "Cloudflare",
    url: data.cfNative
  });
  if (typeof data.source === "string" && !/^https?:\/\/\d+\.\d+\.\d+\.\d+/i.test(data.source)) {
    push({
      name: "source",
      delivery: null,
      url: data.source
    });
  }
  const byDelivery = {
    Tiktok: [
      {
        name: "hlsVideoTiktok",
        delivery: "Tiktok",
        url: data.hlsVideoTiktok
      }
    ],
    Google: [
      {
        name: "hlsVideoGoogle",
        delivery: "Google",
        url: data.hlsVideoGoogle
      }
    ],
    Cloudflare: [
      {
        name: "cfNative",
        delivery: "Cloudflare",
        url: data.cfNative
      },
      {
        name: "cf",
        delivery: "Cloudflare",
        url: data.cf
      }
    ],
    "In-House": [
      {
        name: "inhouse",
        delivery: "In-House",
        url: data.inhouse
      }
    ]
  };
  const order = streamingConfig && streamingConfig.order || ["Tiktok", "Google", "Cloudflare", "In-House"];
  for (const delivery of order) {
    if (streamingConfig && streamingConfig.adjust) {
      const wanted = String(delivery).toLowerCase();
      let disabled = false;
      for (const key of Object.keys(streamingConfig.adjust)) {
        if (key.toLowerCase() === wanted) {
          disabled = !!streamingConfig.adjust[key].disabled;
          break;
        }
      }
      if (disabled) continue;
    }
    for (const c of byDelivery[delivery] || []) {
      push(c);
    }
  }
  return out;
}
function applyCubeAdjust(rawUrl, adjust) {
  if (!rawUrl) return rawUrl;
  let u;
  try {
    u = new URL(rawUrl, CUBE_BASE);
  } catch (_) {
    return rawUrl;
  }
  if (adjust && adjust.params && typeof adjust.params === "object") {
    for (const k of Object.keys(adjust.params)) {
      u.searchParams.set(k, adjust.params[k]);
    }
  }
  if (adjust && adjust.domain && u.pathname.indexOf("/hls/") !== -1) {
    u.pathname = u.pathname.replace(
      "/hls/",
      "/hlsmod/" + adjust.domain + "/"
    );
  }
  return u.toString();
}
async function resolveCubeEmbed(embedUrl) {
  const id = cubeVideoId(embedUrl);
  if (!id) {
    throw kino.error(
      "not_found",
      "CubeEmbed no tiene ID de video"
    );
  }
  const apiUrl = CUBE_BASE + "/api/v1/video?id=" + encodeURIComponent(id) + "&w=1366&h=768&r=";
  log("[CubeEmbed] Video ID:", id);
  log("[CubeEmbed] API:", apiUrl);
  const response = await kino.fetch(apiUrl, {
    timeoutMs: REQUEST_TIMEOUT_MS,
    headers: {
      Referer: CUBE_BASE + "/",
      Accept: "*/*",
      "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:157.0) Gecko/20100101 Firefox/157.0"
    }
  });
  if (!response.ok) {
    throw kino.error(
      "unavailable",
      "CubeEmbed respondi\xF3 " + response.status
    );
  }
  const hex = String(await response.text()).trim();
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) {
    throw kino.error(
      "unavailable",
      "CubeEmbed devolvi\xF3 datos cifrados inv\xE1lidos"
    );
  }
  if (hex.length % 32 !== 0) {
    throw kino.error(
      "unavailable",
      "Los datos de CubeEmbed no tienen un tama\xF1o AES v\xE1lido"
    );
  }
  log("[CubeEmbed] Bytes cifrados:", hex.length / 2);
  const { key, iv } = cubeCrypto();
  let jsonText;
  try {
    jsonText = kino.crypto.decrypt(
      "aes-128-cbc",
      {
        key,
        iv,
        data: hex,
        inputEncoding: "hex"
      }
    );
  } catch (e) {
    log(
      "[CubeEmbed] Error de descifrado:",
      e && e.message ? e.message : e
    );
    throw kino.error(
      "unavailable",
      "No se pudo descifrar la respuesta de CubeEmbed"
    );
  }
  let data;
  try {
    data = JSON.parse(jsonText);
  } catch (e) {
    throw kino.error(
      "unavailable",
      "CubeEmbed devolvi\xF3 JSON inv\xE1lido"
    );
  }
  log("[CubeEmbed] Descifrado correctamente");
  if (data.title) {
    log("[CubeEmbed] T\xEDtulo:", data.title);
  }
  const streamingConfig = parseStreamingConfig(data);
  if (streamingConfig && streamingConfig.order) {
    log(
      "[CubeEmbed] order:",
      streamingConfig.order.join(",")
    );
  }
  const candidates = buildCubeCandidates(data, streamingConfig);
  if (!candidates.length) {
    throw kino.error(
      "unavailable",
      "CubeEmbed no devolvi\xF3 una fuente reproducible"
    );
  }
  const selected = candidates[0];
  log(
    "[CubeEmbed] Fuente:",
    selected.name,
    selected.delivery ? "(" + selected.delivery + ")" : ""
  );
  const rawUrl = /^https?:\/\//i.test(selected.url) ? selected.url : new URL(selected.url, CUBE_BASE).toString();
  log("[CubeEmbed] M3U8 (cruda):", rawUrl);
  const adjust = selected.delivery ? getAdjustFor(selected.delivery, streamingConfig) : null;
  if (adjust) {
    log(
      "[CubeEmbed] adjust:",
      "domain=" + (adjust.domain || "-"),
      "params=" + (adjust.params ? Object.keys(adjust.params).join(",") : "-")
    );
  }
  const finalUrl = applyCubeAdjust(rawUrl, adjust);
  log("[CubeEmbed] M3U8 (final):", finalUrl);
  return {
    url: finalUrl,
    mime: "application/vnd.apple.mpegurl",
    headers: {
      Referer: CUBE_BASE + "/",
      "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:157.0) Gecko/20100101 Firefox/157.0"
    }
  };
}
function unpackPacker(script) {
  const m = /\}\('([\s\S]*)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/.exec(
    script
  );
  if (!m) {
    return null;
  }
  const payload = m[1];
  const radix = Number(m[2]);
  let count = Number(m[3]);
  const words = m[4].split("|");
  const encode = (n) => (n < radix ? "" : encode(Math.floor(n / radix))) + ((n = n % radix) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
  const dict = {};
  while (count--) {
    const key = encode(count);
    dict[key] = words[count] || key;
  }
  return payload.replace(
    /\b\w+\b/g,
    (w) => Object.prototype.hasOwnProperty.call(dict, w) ? dict[w] : w
  );
}
async function resolveDhtpre(embedUrl) {
  const r = await kino.fetch(embedUrl, {
    timeoutMs: REQUEST_TIMEOUT_MS,
    headers: {
      Referer: BASE + "/",
      "User-Agent": "Mozilla/5.0"
    }
  });
  if (!r.ok) {
    throw kino.error(
      "unavailable",
      "El reproductor respondi\xF3 " + r.status
    );
  }
  const html = await r.text();
  const packed = /eval\(function\(p,a,c,k,e,d\)[\s\S]*?\.split\('\|'\)[^)]*\)\)/.exec(
    html
  );
  const code = packed ? unpackPacker(packed[0]) : html;
  if (!code) {
    throw kino.error(
      "unavailable",
      "No se pudo leer el reproductor"
    );
  }
  const links = {};
  const re = /"(hls\d+)"\s*:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(code)) !== null) {
    links[m[1]] = m[2];
  }
  const chosen = links.hls4 || links.hls3 || links.hls2;
  if (!chosen) {
    throw kino.error(
      "unavailable",
      "El reproductor no tiene una fuente reproducible"
    );
  }
  const origin = new URL(embedUrl).origin;
  const url = new URL(chosen, origin).toString();
  log("[Dhtpre] M3U8:", url.split("?")[0]);
  return {
    url,
    mime: "application/vnd.apple.mpegurl",
    headers: {
      Referer: origin + "/"
    }
  };
}
async function resolveRef(ref) {
  await null;
  if (typeof ref !== "string" || !ref) {
    throw kino.error("not_found");
  }
  const episodeHtml = await get(ref);
  const iframe = /<iframe[^>]+src="([^"]+)"/i.exec(
    episodeHtml
  );
  if (!iframe) {
    throw kino.error(
      "not_found",
      "El episodio no tiene video disponible"
    );
  }
  const embedUrl = absolute(iframe[1]);
  let hostname;
  try {
    hostname = new URL(embedUrl).hostname.toLowerCase();
  } catch (_) {
    throw kino.error(
      "unavailable",
      "La URL del reproductor no es v\xE1lida"
    );
  }
  if (hostname === "cubeembed.rpmvid.com" || hostname.endsWith(".cubeembed.rpmvid.com")) {
    return resolveCubeEmbed(embedUrl);
  }
  if (hostname === "ok.ru" || hostname.endsWith(".ok.ru") || hostname === "odnoklassniki.ru" || hostname.endsWith(".odnoklassniki.ru")) {
    return resolveOkRu(embedUrl);
  }
  if (hostname === "dhtpre.com" || hostname.endsWith(".dhtpre.com")) {
    return resolveDhtpre(embedUrl);
  }
  throw kino.error(
    "unavailable",
    "Proveedor de video no compatible: " + hostname
  );
}
async function resolve(ref) {
  const out = await resolveRef(ref);
  try {
    const series = seriesOfEpisode(ref);
    if (series) browseScreen().notePlayed(series);
  } catch (_) {
  }
  return out;
}
export {
  browse,
  episodes,
  home,
  resolve,
  screen,
  screenEvent,
  search,
  section
};
