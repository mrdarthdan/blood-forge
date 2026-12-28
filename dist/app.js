(() => {
  const STORAGE_KEY = "blood_forge_state_v1";
  const ALL_QUESTS = window.BLOOD_CURRICULUM.chapters.flatMap((c) => c.quests);

  const RELIC_ICONS = {
    flame: "🔥",
    sparkles: "✨",
    scroll: "📜",
    shield: "🛡️",
    eye: "👁️",
    plug: "🔌",
    crown: "👑",
  };

  const GLOSSARY_TERMS = [
    { term: "let", desc: "Creates a labeled box (variable) to store a value. In Blood, `let` boxes can be updated later without writing `mut`.", ex: 'let score: u64 = 10u64\nscore = score + 5u64' },
    { term: "fn", desc: "Defines a function — a reusable recipe with a name, inputs in `(...)`, an output after `->`, and steps in `{ ... }`.", ex: 'pub fn double(n: u64) -> u64 { n * 2u64 }' },
    { term: "-> Type", desc: "The return arrow: promises what kind of value a function hands back when it finishes.", ex: 'fn greet(name: str) -> str' },
    { term: "pub / priv", desc: "`pub` (public) lets other files call a function or read a struct. `priv` keeps it hidden inside its own package.", ex: 'pub fn hello() -> str { "hi" }' },
    { term: "u64 / i64", desc: "Whole numbers! `u64` is unsigned (0 and positive only, e.g. `42u64`). `i64` is signed (allows negatives like `-4i64`).", ex: 'let lives: u64 = 3u64' },
    { term: "str", desc: "A string of text wrapped in double quotes. Put `$var` inside quotes to drop a variable's value into the sentence.", ex: 'let msg = "Hello, $name!"' },
    { term: "bool", desc: "A yes/no value: strictly `true` or `false`. Comparisons like `hp > 0u64` produce a `bool`.", ex: 'let ready: bool = true' },
    { term: "if / else", desc: "Lets your code choose between two paths based on a `true`/`false` condition. In Blood, it produces a value directly.", ex: 'if hp > 0u64 { "Alive" } else { "Defeated" }' },
    { term: "namespace", desc: "Labels the group/folder a `.blood` file belongs to so names from different files don't collide.", ex: 'namespace day_zero' },
    { term: "// (comment)", desc: "A human-only note. Blood completely ignores everything after `//` on that line. (No `/* */` in Blood!)", ex: '// This line is just a note for humans' },
    { term: "test / assert", desc: "An automated proofreader built right into Blood. `assert` fails the test loudly if a condition is false.", ex: 'test "math" { assert double(3u64) == 6u64 }' },
    { term: "struct", desc: "A custom bundle of named fields — like a form or character sheet grouping related values together.", ex: 'pub struct Hero { name: str, hp: u64 }' },
    { term: "enum & match", desc: "An `enum` is a value that can be one of several listed variants (like `.Some(v)` or `.None`). `match` handles every case.", ex: 'match opt { .Some(v) => v, .None => 0u64 }' },
    { term: "mut (at call site)", desc: "Exclusive write borrow: you lend a box to a function and explicitly allow it to change what's inside.", ex: 'bump(mut score)' },
    { term: "move (at call site)", desc: "Hands ownership of a value to a function permanently — the old variable can't be used afterward.", ex: 'close_quiet(move fd)' },
    { term: "view", desc: "A temporary read-only peek at data without copying it (fast, zero allocation).", ex: 'headers.get_view("content-type")' },
    { term: "needs { ... }", desc: "Blood's capability list: declares what OS powers (like Files `std.sys.Fs` or Network `std.sys.Net`) a function uses.", ex: 'fn load(p: str) -> str needs { std.sys.Fs }' },
    { term: "fails { ... } & ?", desc: "Declares what errors a function can fail with. `?` passes an error upward; `??` substitutes a fallback default.", ex: 'std.sys.Fs.read_text(p)?' },
    { term: "defer & linear", desc: "`linear` values (like open files) MUST be closed. `defer` schedules cleanup to run automatically when leaving the function.", ex: 'defer std.sys.Fs.close_quiet(move fd)' },
    { term: "caps: []", desc: "In `package.blood`, limits what OS capabilities a package is allowed to use. `[]` means zero OS access — ultra safe!", ex: 'caps: []' },
    { term: "Wasm (WebAssembly)", desc: "A compact, sandboxed binary format browsers can run at near-native speed. Blood compiles directly to `.wasm`!", ex: 'blood build --target wasm32-unknown-unknown' },
    { term: "MCP (Model Context Protocol)", desc: "A standard way for AI assistants to connect to external tools (like publishing to vPages) via a remote URL or local CLI.", ex: '{ "mcpServers": { "vpages": { "url": "https://vpages.site/mcp" } } }' },
  ];

  const SANDBOX_PRESETS = {
    "run-boxes": {
      mode: "run",
      filename: "boxes_and_math.blood",
      call: "play()",
      code: `namespace playground\n\npub fn play() -> u64 {\n    let hero = "Dan"\n    let xp: u64 = 25u64\n    xp = xp + 15u64\n    xp = xp * 2u64\n    println("Hero $hero now has $xp XP!")\n    xp\n}`,
    },
    "run-funcs": {
      mode: "run",
      filename: "functions_live.blood",
      call: 'hero_banner("Dan", 6u64)',
      code: `namespace playground\n\npub fn title_for(level: u64) -> str {\n    if level >= 5u64 { "Veteran" } else { "Rookie" }\n}\n\npub fn hero_banner(name: str, level: u64) -> str {\n    let title = title_for(level)\n    let msg = "$name · $title (Lv.$level)"\n    println(msg)\n    msg\n}\n\ntest "banner" {\n    assert hero_banner("Dan", 6u64) == "Dan · Veteran (Lv.6)"\n}`,
    },
    "blood-bad": {
      mode: "blood",
      filename: "broken.blood",
      code: `namespace demo\n\n/* Block comments aren't valid in Blood */\npub fn bad_example(items: Vec<str>) -> u64 {\n    let mut n = items.len\n    let x = Some(n)\n    std::sys::Stdio::println("hi")\n    n\n}`,
    },
    "blood-good": {
      mode: "blood",
      filename: "clean.blood",
      code: `namespace demo\n\npub fn good_example(items: Vec<str>) -> u64 {\n    let n: u64 = items.len()\n    let opt: Option<u64> = .Some(n)\n    match opt {\n        .Some(v) => v,\n        .None => 0u64,\n    }\n}`,
    },
    "mcp-vpages": {
      mode: "mcp",
      filename: "mcp_config.json",
      code: JSON.stringify(
        { mcpServers: { vpages: { url: "https://vpages.site/mcp" } } },
        null,
        2
      ),
    },
    "mcp-leaky": {
      mode: "mcp",
      filename: "mcp_config.json",
      code: JSON.stringify(
        {
          mcpServers: {
            legacy_api: {
              url: "http://example.com/sse",
              apiKey: "sk-live-987654321",
            },
          },
        },
        null,
        2
      ),
    },
    "plugin-vpages": {
      mode: "plugin",
      filename: "plugin.json",
      code: JSON.stringify(
        {
          name: "vpages",
          displayName: "vPages",
          description:
            "Publish and manage interactive web apps and pages on vPages (vpages.site) via MCP.",
          homepage: "https://vpages.site",
        },
        null,
        2
      ),
    },
    "plugin-bad": {
      mode: "plugin",
      filename: "plugin.json",
      code: JSON.stringify(
        {
          name: "Bad Plugin Name!",
          description: "short",
          mcpServers: { vpages: { url: "https://vpages.site/mcp" } },
        },
        null,
        2
      ),
    },
  };

  // --- Blood Wasm Engine Bridge ---
  const wasm = {
    ready: false,
    exports: null,
    info: null,
    calls: 0,
    enc: new TextEncoder(),
    dec: new TextDecoder(),

    async init() {
      const pill = document.getElementById("wasm-pill");
      const text = document.getElementById("wasm-status-text");
      try {
        const resp = await fetch("./blood_forge.wasm");
        if (!resp.ok) throw new Error(`HTTP ${resp.status} loading blood_forge.wasm`);
        const bytes = await resp.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(bytes, {});
        this.exports = instance.exports;
        if (this.exports.__wasm_call_ctors) this.exports.__wasm_call_ctors();
        this.ready = true;
        this.info = this.callOutOnly("bf_version");
        pill.classList.remove("loading");
        pill.classList.add("ready");
        text.textContent = `WASM LIVE · blood ${this.info.blood_toolchain} · caps: []`;
      } catch (err) {
        console.error("Blood Wasm init failed:", err);
        pill.classList.remove("loading");
        pill.classList.add("error");
        text.textContent = `Wasm load error: ${err.message}`;
      }
    },

    callOutOnly(fnName) {
      if (!this.ready) throw new Error("Blood Wasm engine is still loading.");
      const e = this.exports;
      const cap = 65536;
      const outPtr = e.blood_alloc(cap, 16) >>> 0;
      if (!outPtr) throw new Error("blood_alloc failed");
      try {
        const n = e[fnName](outPtr, cap) >>> 0;
        this.calls += 1;
        const txt = this.dec.decode(new Uint8Array(e.memory.buffer, outPtr, n));
        return JSON.parse(txt);
      } finally {
        e.blood_free(outPtr, cap);
      }
    },

    callJson(fnName, payload) {
      if (!this.ready) throw new Error("Blood Wasm engine is still loading.");
      const e = this.exports;
      const inp = this.enc.encode(JSON.stringify(payload));
      const cap = 65536;
      const inPtr = e.blood_alloc(Math.max(inp.length, 1), 16) >>> 0;
      const outPtr = e.blood_alloc(cap, 16) >>> 0;
      if (!inPtr || !outPtr) throw new Error("blood_alloc failed");
      try {
        new Uint8Array(e.memory.buffer, inPtr, inp.length).set(inp);
        const n = e[fnName](inPtr, inp.length, outPtr, cap) >>> 0;
        this.calls += 1;
        const txt = this.dec.decode(new Uint8Array(e.memory.buffer, outPtr, n));
        return JSON.parse(txt);
      } finally {
        e.blood_free(inPtr, Math.max(inp.length, 1));
        e.blood_free(outPtr, cap);
      }
    },
  };

  // --- Persistent User State ---
  function defaultState() {
    return {
      xp: 0,
      streak: 0,
      completed: {},
      drafts: {},
      lastQuestId: "c0-q1",
      attempts: {},
      hintsUsed: {},
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let currentQuestId = state.lastQuestId || "c0-q1";
  let currentProfile = null;
  let currentAuditLines = new Set();
  let currentDrillChoice = "";
  let currentSandboxMode = "run";
  let currentSourceFile = "package.blood";
  let syncTimer = null;
  let lastSyncedAt = null;
  let syncState = "local"; // local | syncing | synced | error

  function updateAccountUi() {
    const sync = window.BLOOD_SYNC;
    const pill = document.getElementById("btn-account");
    const label = document.getElementById("account-label");
    const footerNote = document.getElementById("footer-sync-note");
    const signedOutEl = document.getElementById("auth-signed-out");
    const signedInEl = document.getElementById("auth-signed-in");

    if (!sync || !sync.isSignedIn()) {
      pill.className = "account-pill";
      label.textContent = "☁️ Sign In";
      signedOutEl.classList.remove("hidden");
      signedInEl.classList.add("hidden");
      if (footerNote) {
        footerNote.innerHTML =
          'Progress saves locally (click <strong>☁️ Sign In</strong> above for permanent Postgres cloud sync). Every check, interpreter run, and JSON/MCP audit executes inside real <strong>Blood 0.0.21 WebAssembly</strong> with <code>caps: []</code>.';
      }
      return;
    }

    const sess = sync.getSession();
    const email = (sess && sess.user && sess.user.email) || "Signed In";
    const shortName = email.includes("@") ? email.split("@")[0] : email;
    pill.className = `account-pill ${syncState === "syncing" ? "syncing" : syncState === "error" ? "error" : "synced"}`;
    label.textContent =
      syncState === "syncing" ? `Syncing…` : `☁️ ${shortName}`;

    signedOutEl.classList.add("hidden");
    signedInEl.classList.remove("hidden");
    document.getElementById("signed-in-email").textContent = email;
    const statusText =
      syncState === "syncing"
        ? "Syncing to Postgres…"
        : syncState === "error"
        ? "Sync pending (offline/retry)"
        : lastSyncedAt
        ? `Synced (${new Date(lastSyncedAt).toLocaleTimeString()})`
        : "Synced to Supabase Postgres";
    document.getElementById("signed-in-sync-status").textContent = statusText;

    if (footerNote) {
      footerNote.innerHTML =
        `☁️ Cloud sync active for <strong>${escapeHtml(email)}</strong> (Supabase Postgres + RLS). Every check, interpreter run, and JSON/MCP audit executes inside real <strong>Blood 0.0.21 WebAssembly</strong> with <code>caps: []</code>.`;
    }
  }

  async function pushCloudNow() {
    const sync = window.BLOOD_SYNC;
    if (!sync || !sync.isSignedIn()) return;
    syncState = "syncing";
    updateAccountUi();
    try {
      lastSyncedAt = await sync.saveProgress(state);
      syncState = "synced";
    } catch (err) {
      console.warn("Cloud save failed:", err);
      syncState = "error";
    }
    updateAccountUi();
  }

  function scheduleCloudSync(immediate = false) {
    const sync = window.BLOOD_SYNC;
    if (!sync || !sync.isSignedIn()) return;
    if (syncTimer) clearTimeout(syncTimer);
    if (immediate) {
      pushCloudNow();
    } else {
      syncState = "syncing";
      updateAccountUi();
      syncTimer = setTimeout(() => pushCloudNow(), 850);
    }
  }

  async function pullAndMergeCloud(showFeedback = false) {
    const sync = window.BLOOD_SYNC;
    if (!sync || !sync.isSignedIn()) return;
    syncState = "syncing";
    updateAccountUi();
    try {
      const cloud = await sync.fetchProgress();
      state = sync.mergeProgress(state, cloud);
      currentQuestId = state.lastQuestId || "c0-q1";
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {}
      lastSyncedAt = await sync.saveProgress(state);
      syncState = "synced";
      renderMap();
      refreshProfile();
      if (document.getElementById("view-workbench").classList.contains("active")) {
        openQuest(currentQuestId, false);
      }
      if (showFeedback) {
        showToast("☁️ Synced with Supabase Postgres!", "xp");
      }
    } catch (err) {
      console.warn("Cloud sync failed:", err);
      syncState = "error";
      if (showFeedback) {
        showToast(`Cloud sync error: ${err.message}`);
      }
    }
    updateAccountUi();
  }

  function saveState(immediateCloud = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Could not persist progress:", e);
    }
    scheduleCloudSync(immediateCloud);
  }

  function getQuest(id) {
    return ALL_QUESTS.find((q) => q.id === id) || ALL_QUESTS[0];
  }

  function getNextUnfinishedQuest() {
    return ALL_QUESTS.find((q) => !state.completed[q.id]) || ALL_QUESTS[0];
  }

  function showToast(msg, kind = "xp") {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- Profile Sync via Blood Wasm ---
  function refreshProfile(prevLevel = null) {
    if (!wasm.ready) return;
    const completedIds = Object.keys(state.completed);
    let bossCount = 0;
    let auditCount = 0;
    let mcpCount = 0;
    for (const id of completedIds) {
      const q = getQuest(id);
      if (!q) continue;
      if (q.boss) bossCount += 1;
      if (q.chapter === 3) auditCount += 1;
      if (q.chapter === 4) mcpCount += 1;
    }

    currentProfile = wasm.callJson("bf_profile", {
      xp: state.xp,
      streak: state.streak,
      completed_ids: completedIds,
      boss_count: bossCount,
      audit_count: auditCount,
      mcp_count: mcpCount,
    });

    document.getElementById("hud-streak").textContent = String(currentProfile.streak);
    document.getElementById("hud-rank").textContent =
      `Lv. ${currentProfile.level} · ${currentProfile.rank}`;
    document.getElementById("hud-xp").textContent =
      `${currentProfile.xp_in_level} / ${currentProfile.xp_for_next} XP`;
    document.getElementById("hud-xp-fill").style.width = `${currentProfile.progress_pct}%`;

    document.getElementById("map-quests-count").textContent =
      `${currentProfile.completed_count} / ${currentProfile.total_quests}`;
    document.getElementById("map-total-xp").textContent = `${currentProfile.xp}`;
    document.getElementById("map-wasm-calls").textContent = String(wasm.calls);

    renderRelics(currentProfile.badges);

    if (prevLevel !== null && currentProfile.level > prevLevel) {
      showToast(
        `🎉 LEVEL UP! Level ${currentProfile.level} — ${currentProfile.rank}!`,
        "level"
      );
    }
  }

  function renderRelics(badges) {
    const grid = document.getElementById("relics-grid");
    grid.innerHTML = badges
      .map(
        (b) => `
      <div class="relic ${b.unlocked ? "unlocked" : ""}" title="${escapeHtml(b.desc)}">
        <span>${RELIC_ICONS[b.icon] || "⭐"}</span>
        <span>${escapeHtml(b.name)}</span>
      </div>`
      )
      .join("");
  }

  // --- Navigation ---
  function switchView(viewName) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");
    document.querySelectorAll(".nav-tab[data-view]").forEach((t) => {
      t.classList.toggle("active", t.dataset.view === viewName);
    });
    if (viewName === "map") {
      renderMap();
      refreshProfile();
    } else if (viewName === "workbench") {
      openQuest(currentQuestId, false);
    } else if (viewName === "source") {
      renderSourceView();
    }
  }

  // --- Quest Map ---
  function renderMap() {
    const nextQ = getNextUnfinishedQuest();
    const completedCount = Object.keys(state.completed).length;

    const resumeBtn = document.getElementById("btn-resume-quest");
    const heroTitle = document.getElementById("hero-title");
    const heroEyebrow = document.getElementById("hero-eyebrow");

    if (completedCount === 0) {
      heroEyebrow.textContent = "⚡ 2–4 MIN BITE-SIZED QUESTS · AUTO-SAVED";
      heroTitle.textContent = "Forge Your Blood, Auditing & MCP Skills";
      resumeBtn.textContent = `▶ Start Quest 1: ${nextQ.title} (${nextQ.minutes} min)`;
    } else if (completedCount >= ALL_QUESTS.length) {
      heroEyebrow.textContent = "👑 CAMPAIGN COMPLETE · BLOOD ARCHMAGE";
      heroTitle.textContent = `All ${ALL_QUESTS.length} Quests Conquered!`;
      resumeBtn.textContent = "⚔️ Revisit Workbench";
    } else {
      heroEyebrow.textContent = `⚡ PICK RIGHT BACK UP · ${completedCount}/${ALL_QUESTS.length} COMPLETE`;
      heroTitle.textContent = `Up Next: ${nextQ.title}`;
      resumeBtn.textContent = `▶ Resume (${nextQ.minutes} min · +${nextQ.xp} XP)`;
    }

    const container = document.getElementById("chapters-grid");
    container.innerHTML = window.BLOOD_CURRICULUM.chapters
      .map((ch) => {
        const chDone = ch.quests.filter((q) => state.completed[q.id]).length;
        const itemsHtml = ch.quests
          .map((q) => {
            const done = !!state.completed[q.id];
            const isNext = nextQ && nextQ.id === q.id && completedCount < ALL_QUESTS.length;
            const typeTag = q.boss
              ? '<span class="tag tag-boss">BOSS</span>'
              : q.type === "audit"
              ? '<span class="tag tag-audit">AUDIT</span>'
              : q.type === "drill"
              ? '<span class="tag tag-drill">DRILL</span>'
              : '<span class="tag tag-code">CODE</span>';
            const draftBadge =
              !done && state.drafts[q.id] ? '<span class="tag tag-drill">DRAFT SAVED</span>' : "";
            return `
            <button class="quest-item ${done ? "done" : ""} ${q.boss ? "boss" : ""} ${isNext ? "next-up" : ""}" data-quest-id="${q.id}">
              <div class="quest-left">
                <span class="quest-check">${done ? "✓" : q.boss ? "⚔" : "•"}</span>
                <div>
                  <span class="quest-name">${escapeHtml(q.title)}</span>
                  <div class="quest-sub">${typeTag} ${draftBadge}</div>
                </div>
              </div>
              <div class="quest-right">
                <span class="pill-time">${q.minutes}m</span>
                <span class="pill-xp">+${q.xp} XP</span>
              </div>
            </button>`;
          })
          .join("");

        return `
        <div class="chapter-card ${ch.num === 0 ? "chapter-zero" : ""}">
          <div class="chapter-head">
            <div>
              <div class="chapter-kicker">${ch.num === 0 ? "Chapter 0 · True Beginner Primer" : `Chapter ${ch.num}`}</div>
              <h2>${escapeHtml(ch.title)}</h2>
              <p class="chapter-desc">${escapeHtml(ch.subtitle)}</p>
            </div>
            <span class="chapter-prog">${chDone} / ${ch.quests.length}</span>
          </div>
          <div class="quest-list">${itemsHtml}</div>
        </div>`;
      })
      .join("");

    container.querySelectorAll(".quest-item").forEach((btn) => {
      btn.addEventListener("click", () => openQuest(btn.dataset.questId, true));
    });
  }

  // --- Workbench ---
  function updateGutter() {
    const editor = document.getElementById("code-editor");
    const gutter = document.getElementById("code-gutter");
    const count = Math.max(editor.value.split("\n").length, 1);
    let out = "";
    for (let i = 1; i <= count; i++) out += i + (i < count ? "\n" : "");
    gutter.textContent = out;
  }

  function openQuest(questId, doSwitch = true) {
    const q = getQuest(questId);
    currentQuestId = q.id;
    state.lastQuestId = q.id;
    saveState();

    if (doSwitch) {
      document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
      document.getElementById("view-workbench").classList.add("active");
      document.querySelectorAll(".nav-tab[data-view]").forEach((t) => {
        t.classList.toggle("active", t.dataset.view === "workbench");
      });
    }

    const idx = ALL_QUESTS.findIndex((x) => x.id === q.id);
    document.getElementById("wb-chapter-tag").textContent = `Chapter ${q.chapter}`;
    document.getElementById("wb-quest-title").textContent = q.title;
    document.getElementById("wb-time").textContent = `${q.minutes} min`;
    document.getElementById("wb-xp-reward").textContent = `+${q.xp} XP`;
    document.getElementById("wb-prev").disabled = idx <= 0;
    document.getElementById("wb-next").disabled = idx >= ALL_QUESTS.length - 1;

    const banner = document.getElementById("wb-type-banner");
    banner.className = "quest-type-banner";
    if (q.boss) {
      banner.classList.add("boss");
      banner.textContent = "⚔️ CHAPTER BOSS CHALLENGE";
    } else if (q.type === "audit") {
      banner.classList.add("audit");
      banner.textContent = "🛡️ CODE AUDIT · CLICK BUGGY LINES";
    } else if (q.type === "drill") {
      banner.textContent = "⚡ QUICK COMPILER DRILL";
    } else {
      banner.textContent = "🩸 BLOOD CODE FORGE";
    }

    document.getElementById("wb-lesson-html").innerHTML = q.briefing;
    renderLiveExamples(q);

    const runBar = document.getElementById("wb-run-bar");
    const callInput = document.getElementById("wb-call-input");
    const liveOutPanel = document.getElementById("live-output-panel");
    if (q.runnable) {
      runBar.classList.remove("hidden");
      callInput.value = q.defaultCall || "";
      liveOutPanel.classList.add("hidden");
    } else {
      runBar.classList.add("hidden");
      liveOutPanel.classList.add("hidden");
    }

    const hintBox = document.getElementById("wb-hint-box");
    hintBox.textContent = q.hint;
    hintBox.classList.add("hidden");

    const whyBox = document.getElementById("wb-why-box");
    document.getElementById("wb-why-text").textContent = q.why;
    whyBox.classList.toggle("hidden", !state.completed[q.id]);

    document.getElementById("btn-next-quest-cta").classList.toggle(
      "hidden",
      !state.completed[q.id] || idx >= ALL_QUESTS.length - 1
    );

    // Toggle forge modes
    document.getElementById("mode-code").classList.add("hidden");
    document.getElementById("mode-audit").classList.add("hidden");
    document.getElementById("mode-drill").classList.add("hidden");

    if (q.type === "code") {
      document.getElementById("mode-code").classList.remove("hidden");
      document.getElementById("code-filename").textContent = q.filename;
      const editor = document.getElementById("code-editor");
      editor.value = state.drafts[q.id] !== undefined ? state.drafts[q.id] : q.starter;
      updateGutter();
    } else if (q.type === "audit") {
      document.getElementById("mode-audit").classList.remove("hidden");
      document.getElementById("audit-filename").textContent = q.filename;
      const savedLines = Array.isArray(state.drafts[q.id]) ? state.drafts[q.id] : [];
      currentAuditLines = new Set(savedLines);
      renderAuditLines(q);
    } else if (q.type === "drill") {
      document.getElementById("mode-drill").classList.remove("hidden");
      document.getElementById("drill-filename").textContent = q.filename;
      document.getElementById("drill-code").textContent = q.drillCode;
      currentDrillChoice = typeof state.drafts[q.id] === "string" ? state.drafts[q.id] : "";
      renderDrillOptions(q);
    }

    // Reset console
    const badge = document.getElementById("console-badge");
    badge.className = "console-badge";
    badge.textContent = state.completed[q.id] ? "COMPLETED" : "READY";
    if (state.completed[q.id]) badge.classList.add("pass");
    document.getElementById("console-body").innerHTML = state.completed[q.id]
      ? '<div class="console-summary pass">✓ Quest already completed! You can re-run or experiment anytime.</div>'
      : '<div class="console-muted">Click <strong>Run Blood Wasm Check</strong> (or press Ctrl+Enter) to grade your solution inside <code>blood_forge.wasm</code>.</div>';
    document.getElementById("wasm-timing").textContent = "";
  }

  function renderAuditLines(q) {
    const wrap = document.getElementById("audit-lines");
    wrap.innerHTML = q.auditLines
      .map((line, i) => {
        const lno = i + 1;
        const flagged = currentAuditLines.has(lno);
        return `
        <div class="audit-line ${flagged ? "flagged" : ""}" data-lno="${lno}">
          <span class="audit-lno">${lno}</span>
          <span class="audit-flag-icon">${flagged ? "🚩" : ""}</span>
          <span class="audit-text">${escapeHtml(line || " ")}</span>
        </div>`;
      })
      .join("");
    document.getElementById("audit-selection-count").textContent =
      `${currentAuditLines.size} line(s) flagged — click to toggle`;

    wrap.querySelectorAll(".audit-line").forEach((el) => {
      el.addEventListener("click", () => {
        const n = Number(el.dataset.lno);
        if (currentAuditLines.has(n)) currentAuditLines.delete(n);
        else currentAuditLines.add(n);
        state.drafts[q.id] = Array.from(currentAuditLines).sort((a, b) => a - b);
        saveState();
        renderAuditLines(q);
      });
    });
  }

  function renderDrillOptions(q) {
    const wrap = document.getElementById("drill-options");
    wrap.innerHTML = q.options
      .map(
        (opt) => `
      <button class="drill-opt ${currentDrillChoice === opt.id ? "selected" : ""}" data-choice="${opt.id}">
        <span class="drill-letter">${opt.id.toUpperCase()}</span>
        <span>${escapeHtml(opt.label)}</span>
      </button>`
      )
      .join("");
    wrap.querySelectorAll(".drill-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentDrillChoice = btn.dataset.choice;
        state.drafts[q.id] = currentDrillChoice;
        saveState();
        renderDrillOptions(q);
      });
    });
  }

  function renderRunResultHtml(res) {
    if (!res) return "";
    let parts = [];
    if (res.error) {
      parts.push(`<div class="console-summary fail">⚠️ ${escapeHtml(res.error)}</div>`);
    } else {
      parts.push(`
        <div class="live-result-banner">
          <span>${escapeHtml(res.ran_label || "Result")} =&gt; <span class="live-result-val">${escapeHtml(res.result_value)}</span></span>
          <span class="type-chip">type: ${escapeHtml(res.result_type)}</span>
        </div>`);
    }

    if (res.stdout && res.stdout.length) {
      parts.push(`
        <div>
          <div class="output-section-label">🖨️ Printed Output</div>
          <div class="stdout-box">${res.stdout.map((l) => escapeHtml(l)).join("<br>")}</div>
        </div>`);
    }

    if (res.boxes && res.boxes.length) {
      parts.push(`
        <div>
          <div class="output-section-label">📦 Boxes in Memory (Variables)</div>
          <div class="boxes-grid">
            ${res.boxes
              .map(
                (b) => `
              <div class="mem-box">
                <div class="mem-box-head">
                  <span class="mem-box-name">${escapeHtml(b.name)}</span>
                  <span class="type-chip">${escapeHtml(b.ty)}</span>
                </div>
                <div class="mem-box-val">${escapeHtml(b.value)}</div>
              </div>`
              )
              .join("")}
          </div>
        </div>`);
    }

    if (res.tests && res.tests.length) {
      parts.push(`
        <div>
          <div class="output-section-label">🧪 Inline Tests Executed</div>
          ${res.tests
            .map(
              (t) => `
            <div class="check-row">
              <span>${t.passed ? "✅" : "❌"}</span>
              <div>
                <div>test "${escapeHtml(t.name)}"</div>
                <small>${escapeHtml(t.detail)}</small>
              </div>
            </div>`
            )
            .join("")}
        </div>`);
    }

    if (res.trace && res.trace.length) {
      parts.push(`
        <div>
          <div class="output-section-label">👣 Step-by-Step Execution Trace</div>
          <div class="trace-list">${res.trace
            .map((step, i) => `<div>${i + 1}. ${escapeHtml(step)}</div>`)
            .join("")}</div>
        </div>`);
    }

    return parts.join("");
  }

  function renderLiveExamples(q) {
    const wrap = document.getElementById("wb-examples");
    if (!q.examples || !q.examples.length) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML = q.examples
      .map(
        (ex, i) => `
      <div class="example-card" data-ex-idx="${i}">
        <div class="example-head">
          <span>▶ Live Example: ${escapeHtml(ex.title)}</span>
          <button class="btn btn-xs btn-cyan btn-run-example" data-ex-idx="${i}">▶ Run Example</button>
        </div>
        <pre class="example-code">${escapeHtml(ex.code)}</pre>
        <div class="example-out hidden" id="ex-out-${i}"></div>
      </div>`
      )
      .join("");

    wrap.querySelectorAll(".btn-run-example").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!wasm.ready) return;
        const idx = Number(btn.dataset.exIdx);
        const ex = q.examples[idx];
        const res = wasm.callJson("bf_run", { code: ex.code, call_expr: ex.call || "" });
        refreshProfile();
        const outEl = document.getElementById(`ex-out-${idx}`);
        outEl.classList.remove("hidden");
        outEl.innerHTML = renderRunResultHtml(res);
      });
    });
  }

  function runLiveWorkbench() {
    const q = getQuest(currentQuestId);
    if (!wasm.ready || !q.runnable) return;
    const code = document.getElementById("code-editor").value;
    const callExpr = document.getElementById("wb-call-input").value.trim() || q.defaultCall || "";
    const t0 = performance.now();
    const res = wasm.callJson("bf_run", { code, call_expr: callExpr });
    const dt = (performance.now() - t0).toFixed(2);
    refreshProfile();

    const panel = document.getElementById("live-output-panel");
    const badge = document.getElementById("live-output-badge");
    panel.classList.remove("hidden");
    badge.className = `console-badge ${res.ok ? "pass" : "fail"}`;
    badge.textContent = res.ok ? `RAN OK (${dt} ms)` : `ERROR (${dt} ms)`;
    document.getElementById("live-output-title").textContent =
      `▶ Live Output — ${callExpr || "auto"} (blood_forge.wasm)`;
    document.getElementById("live-output-body").innerHTML = renderRunResultHtml(res);
  }

  function runCurrentQuestCheck() {
    const q = getQuest(currentQuestId);
    if (!wasm.ready) {
      showToast("Wait a second — blood_forge.wasm is still loading…");
      return;
    }
    if (q.runnable) {
      runLiveWorkbench();
    }

    const attemptsBefore = state.attempts[q.id] || 0;
    const firstTry = attemptsBefore === 0;
    const usedHint = !!state.hintsUsed[q.id];

    const code = q.type === "code" ? document.getElementById("code-editor").value : "";
    const selectedLines = q.type === "audit" ? Array.from(currentAuditLines) : [];
    const choice = q.type === "drill" ? currentDrillChoice : "";

    const t0 = performance.now();
    const res = wasm.callJson("bf_grade", {
      quest_id: q.id,
      code,
      selected_lines: selectedLines,
      choice,
      streak: state.streak,
      first_try: firstTry,
      used_hint: usedHint,
    });
    const dt = (performance.now() - t0).toFixed(2);
    document.getElementById("wasm-timing").textContent =
      `blood_forge.wasm · bf_grade() in ${dt} ms`;

    state.attempts[q.id] = attemptsBefore + 1;

    const badge = document.getElementById("console-badge");
    badge.className = `console-badge ${res.passed ? "pass" : "fail"}`;
    badge.textContent = res.passed
      ? `PASS (${res.score}/${res.max_score})`
      : `FAIL (${res.score}/${res.max_score})`;

    let html = `<div class="console-summary ${res.passed ? "pass" : "fail"}">${escapeHtml(res.summary)}</div>`;

    if (res.checks && res.checks.length) {
      html += res.checks
        .map(
          (c) => `
        <div class="check-row">
          <span>${c.ok ? "✅" : "❌"}</span>
          <div>
            <div>${escapeHtml(c.label)}</div>
            ${!c.ok ? `<small>${escapeHtml(c.detail)}</small>` : ""}
          </div>
        </div>`
        )
        .join("");
    }

    if (res.diagnostics && res.diagnostics.length) {
      html += renderDiagnosticsHtml(res.diagnostics);
    }

    document.getElementById("console-body").innerHTML = html;

    if (res.passed) {
      const prevLevel = currentProfile ? currentProfile.level : 1;
      const alreadyDone = !!state.completed[q.id];
      if (!alreadyDone) {
        state.completed[q.id] = {
          at: new Date().toISOString(),
          xp: res.xp_awarded,
        };
        state.xp += res.xp_awarded;
        state.streak = firstTry ? state.streak + 1 : 1;
        saveState(true);
        const bonusTxt = res.combo_bonus > 0 ? ` (+${res.combo_bonus} combo!)` : "";
        showToast(`+${res.xp_awarded} XP${bonusTxt} — ${q.title}`, "xp");
        refreshProfile(prevLevel);
      } else {
        refreshProfile();
      }
      document.getElementById("wb-why-box").classList.remove("hidden");
      const idx = ALL_QUESTS.findIndex((x) => x.id === q.id);
      if (idx < ALL_QUESTS.length - 1) {
        document.getElementById("btn-next-quest-cta").classList.remove("hidden");
      }
    } else {
      if (!state.completed[q.id]) {
        state.streak = 0;
        saveState();
        refreshProfile();
      }
    }
  }

  function renderDiagnosticsHtml(diags) {
    return diags
      .map(
        (d) => `
      <div class="diag-card ${d.severity === "warning" ? "warning" : ""}">
        <div class="diag-head">[${escapeHtml(d.severity.toUpperCase())}] ${escapeHtml(d.code)} · line ${d.line}</div>
        <div>${escapeHtml(d.message)}</div>
        <div class="diag-fix">💡 Fix: ${escapeHtml(d.fix)}</div>
      </div>`
      )
      .join("");
  }

  // --- Live Auditor & Runner Sandbox ---
  function runSandboxAudit() {
    if (!wasm.ready) return;
    const code = document.getElementById("sandbox-editor").value;
    const t0 = performance.now();
    const badge = document.getElementById("sandbox-badge");
    const out = document.getElementById("sandbox-output");

    if (currentSandboxMode === "run") {
      const callExpr = document.getElementById("sandbox-call-input").value.trim();
      const res = wasm.callJson("bf_run", { code, call_expr: callExpr });
      const dt = (performance.now() - t0).toFixed(2);
      refreshProfile();
      badge.className = `console-badge ${res.ok ? "pass" : "fail"}`;
      badge.textContent = res.ok ? `RAN OK (${dt} ms)` : `ERROR (${dt} ms)`;
      out.innerHTML = renderRunResultHtml(res);
      return;
    }

    const res = wasm.callJson("bf_lint", { code, mode: currentSandboxMode });
    const dt = (performance.now() - t0).toFixed(2);
    refreshProfile();

    badge.className = "console-badge";
    if (res.ok && res.diagnostics.length === 0) {
      badge.classList.add("pass");
      badge.textContent = `CLEAN (${dt} ms)`;
    } else if (res.ok) {
      badge.classList.add("warn");
      badge.textContent = `WARNINGS (${dt} ms)`;
    } else {
      badge.classList.add("fail");
      badge.textContent = `ISSUES FOUND (${dt} ms)`;
    }

    out.innerHTML =
      `<div class="console-summary ${res.ok ? "pass" : "fail"}">${escapeHtml(res.summary)}</div>` +
      (res.diagnostics.length
        ? renderDiagnosticsHtml(res.diagnostics)
        : '<div class="console-muted">Zero diagnostics returned by <code>blood_forge.wasm</code>.</div>');
  }

  function updateSandboxModeUi() {
    const isRun = currentSandboxMode === "run";
    document.getElementById("sandbox-call-bar").classList.toggle("hidden", !isRun);
    document.getElementById("btn-run-sandbox").textContent = isRun
      ? "▶ Run in Blood Wasm"
      : "⚡ Run Audit in Blood Wasm";
    document.getElementById("sandbox-filename").textContent =
      currentSandboxMode === "mcp"
        ? "mcp_config.json"
        : currentSandboxMode === "plugin"
        ? "plugin.json"
        : isRun
        ? "playground.blood"
        : "snippet.blood";
  }

  function loadSandboxPreset(key) {
    const p = SANDBOX_PRESETS[key];
    if (!p) return;
    currentSandboxMode = p.mode;
    document.querySelectorAll(".mode-chip[data-audit-mode]").forEach((c) => {
      c.classList.toggle("active", c.dataset.auditMode === p.mode);
    });
    updateSandboxModeUi();
    document.getElementById("sandbox-filename").textContent = p.filename;
    document.getElementById("sandbox-call-input").value = p.call || "";
    document.getElementById("sandbox-editor").value = p.code;
    runSandboxAudit();
  }

  // --- Audit This App's Real Blood Source ---
  const SOURCE_NOTES = {
    "package.blood":
      "Audit checkpoint #1: Notice `caps: []` (zero host OS privileges) and `ffi.symbols: [\"bf_*\"]` (explicit whitelist of exported Wasm functions).",
    "rpg.blood":
      "Pure Blood progression engine: uses `@derive(std.Json)`, stateful `loop (lvl: u64 = 1)` for level curves, and `AttemptFlags` (fixed after `blood lint` warned about 2 boolean flags!).",
    "interp.blood":
      "A real Blood-in-Blood mini-interpreter compiled right into `blood_forge.wasm`! Tokenizes, parses, and executes Blood boxes, math, string interpolation, function calls, `if/else`, and `test`/`assert` blocks live in your browser.",
    "analyzer.blood":
      "Real Blood static linter + `std.json.decode<std.json.Value>` MCP/Plugin JSON auditor + all 16 quest graders. Zero `unsafe`, explicit `move` parameters.",
    "main.blood":
      "Clean Wasm FFI boundary: 4 `@export(\"bf_*\")` functions passing UTF-8 JSON through `[u8]` / `mut [u8]` slices with zero raw pointers.",
    "tests.blood":
      "Unit test suite executed via `blood test --engine vm` covering RPG leveling, Blood linting, MCP secret detection, and quest grading.",
  };

  function renderSourceView() {
    const files = window.BLOOD_APP_SOURCES || {};
    const names = Object.keys(files);
    if (!names.length) return;
    if (!files[currentSourceFile]) currentSourceFile = names[0];

    const tabs = document.getElementById("source-file-tabs");
    tabs.innerHTML = names
      .map(
        (name) =>
          `<button class="mode-chip ${name === currentSourceFile ? "active" : ""}" data-src="${name}">${escapeHtml(name)}</button>`
      )
      .join("");
    tabs.querySelectorAll(".mode-chip").forEach((b) => {
      b.addEventListener("click", () => {
        currentSourceFile = b.dataset.src;
        renderSourceView();
      });
    });

    document.getElementById("source-meta-bar").textContent =
      SOURCE_NOTES[currentSourceFile] || "";

    const raw = files[currentSourceFile] || "";
    const numbered = raw
      .split("\n")
      .map((line, i) => `${String(i + 1).padStart(3, " ")} | ${line}`)
      .join("\n");
    document.getElementById("source-viewer").textContent = numbered;
  }

  function renderGlossary(filter = "") {
    const q = filter.trim().toLowerCase();
    const list = document.getElementById("glossary-list");
    const matches = GLOSSARY_TERMS.filter(
      (g) =>
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.desc.toLowerCase().includes(q) ||
        g.ex.toLowerCase().includes(q)
    );
    list.innerHTML = matches.length
      ? matches
          .map(
            (g) => `
        <div class="gloss-item">
          <div class="gloss-term">${escapeHtml(g.term)}</div>
          <div class="gloss-desc">${escapeHtml(g.desc)}</div>
          <pre class="gloss-ex">${escapeHtml(g.ex)}</pre>
        </div>`
          )
          .join("")
      : '<div class="console-muted">No matching glossary terms found.</div>';
  }

  function openGlossary() {
    const modal = document.getElementById("glossary-modal");
    modal.classList.remove("hidden");
    const input = document.getElementById("glossary-search");
    input.value = "";
    renderGlossary("");
    setTimeout(() => input.focus(), 30);
  }

  function closeGlossary() {
    document.getElementById("glossary-modal").classList.add("hidden");
  }

  // --- Wire Event Listeners ---
  function bindEvents() {
    document.getElementById("btn-home").addEventListener("click", () => switchView("map"));
    document.querySelectorAll(".nav-tab[data-view]").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    document.getElementById("btn-open-glossary").addEventListener("click", openGlossary);
    document.getElementById("btn-close-glossary").addEventListener("click", closeGlossary);
    document.getElementById("glossary-modal").addEventListener("click", (ev) => {
      if (ev.target.id === "glossary-modal") closeGlossary();
    });
    document.getElementById("glossary-search").addEventListener("input", (ev) => {
      renderGlossary(ev.target.value);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        closeGlossary();
        closeAccountModal();
      }
    });

    // Account & Cloud Sync modal (invite-only sign-in)
    function openAccountModal() {
      updateAccountUi();
      const msg = document.getElementById("auth-msg");
      msg.classList.add("hidden");
      document.getElementById("account-modal").classList.remove("hidden");
    }
    function closeAccountModal() {
      document.getElementById("account-modal").classList.add("hidden");
    }

    document.getElementById("btn-account").addEventListener("click", openAccountModal);
    document.getElementById("btn-close-account").addEventListener("click", closeAccountModal);
    document.getElementById("account-modal").addEventListener("click", (ev) => {
      if (ev.target.id === "account-modal") closeAccountModal();
    });

    document.getElementById("auth-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;
      const msgEl = document.getElementById("auth-msg");
      const submitBtn = document.getElementById("btn-auth-submit");
      msgEl.classList.add("hidden");
      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in…";
      try {
        await window.BLOOD_SYNC.signIn(email, password);
        const allowed = await window.BLOOD_SYNC.hasAppAccess("blood-forge");
        if (!allowed) {
          await window.BLOOD_SYNC.signOut();
          msgEl.className = "auth-msg err";
          msgEl.textContent =
            "This account does not have Blood Forge access yet. Ask Dan to grant 'blood-forge' access in User Admin.";
          msgEl.classList.remove("hidden");
          return;
        }
        document.getElementById("auth-password").value = "";
        await pullAndMergeCloud(true);
        closeAccountModal();
      } catch (err) {
        msgEl.className = "auth-msg err";
        msgEl.textContent = err.message || "Sign-in failed.";
        msgEl.classList.remove("hidden");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In & Sync Progress";
      }
    });

    document.getElementById("btn-sync-now").addEventListener("click", () => {
      pullAndMergeCloud(true);
    });

    document.getElementById("btn-sign-out").addEventListener("click", async () => {
      await window.BLOOD_SYNC.signOut();
      syncState = "local";
      lastSyncedAt = null;
      updateAccountUi();
      closeAccountModal();
      showToast("Signed out — local cache kept on this browser.");
    });

    document.getElementById("btn-resume-quest").addEventListener("click", () => {
      openQuest(getNextUnfinishedQuest().id, true);
    });
    document.getElementById("btn-open-sandbox").addEventListener("click", () => {
      switchView("sandbox");
      loadSandboxPreset("mcp-vpages");
    });

    document.getElementById("wb-back-map").addEventListener("click", () => switchView("map"));
    document.getElementById("wb-prev").addEventListener("click", () => {
      const idx = ALL_QUESTS.findIndex((q) => q.id === currentQuestId);
      if (idx > 0) openQuest(ALL_QUESTS[idx - 1].id, false);
    });
    document.getElementById("wb-next").addEventListener("click", () => {
      const idx = ALL_QUESTS.findIndex((q) => q.id === currentQuestId);
      if (idx < ALL_QUESTS.length - 1) openQuest(ALL_QUESTS[idx + 1].id, false);
    });
    document.getElementById("btn-next-quest-cta").addEventListener("click", () => {
      const idx = ALL_QUESTS.findIndex((q) => q.id === currentQuestId);
      if (idx < ALL_QUESTS.length - 1) openQuest(ALL_QUESTS[idx + 1].id, false);
    });

    const editor = document.getElementById("code-editor");
    editor.addEventListener("input", () => {
      updateGutter();
      state.drafts[currentQuestId] = editor.value;
      saveState();
    });
    editor.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
        ev.preventDefault();
        runCurrentQuestCheck();
      } else if (ev.key === "Tab") {
        ev.preventDefault();
        const s = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + "    " + editor.value.slice(end);
        editor.selectionStart = editor.selectionEnd = s + 4;
        updateGutter();
      }
    });

    document.getElementById("btn-run-check").addEventListener("click", runCurrentQuestCheck);
    document.getElementById("btn-run-live").addEventListener("click", runLiveWorkbench);
    document.getElementById("wb-call-input").addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") {
        ev.preventDefault();
        runLiveWorkbench();
      }
    });

    document.getElementById("btn-toggle-hint").addEventListener("click", () => {
      const box = document.getElementById("wb-hint-box");
      box.classList.toggle("hidden");
      if (!box.classList.contains("hidden")) {
        state.hintsUsed[currentQuestId] = true;
        saveState();
      }
    });

    document.getElementById("btn-show-solution").addEventListener("click", () => {
      const q = getQuest(currentQuestId);
      state.hintsUsed[q.id] = true;
      if (q.type === "code") {
        editor.value = q.solution;
        state.drafts[q.id] = q.solution;
        updateGutter();
      } else if (q.type === "audit") {
        currentAuditLines = new Set(q.solutionLines);
        state.drafts[q.id] = [...q.solutionLines];
        renderAuditLines(q);
      } else if (q.type === "drill") {
        currentDrillChoice = q.solutionChoice;
        state.drafts[q.id] = q.solutionChoice;
        renderDrillOptions(q);
      }
      saveState();
      showToast("Solution loaded — click Run Blood Wasm Check to inspect it!");
    });

    document.getElementById("btn-reset-code").addEventListener("click", () => {
      const q = getQuest(currentQuestId);
      delete state.drafts[q.id];
      saveState();
      openQuest(q.id, false);
    });

    // Sandbox
    document.querySelectorAll(".mode-chip[data-audit-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSandboxMode = btn.dataset.auditMode;
        document.querySelectorAll(".mode-chip[data-audit-mode]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        updateSandboxModeUi();
      });
    });
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => loadSandboxPreset(btn.dataset.preset));
    });
    document.getElementById("btn-run-sandbox").addEventListener("click", runSandboxAudit);

    // Export / Import / Reset
    document.getElementById("btn-export-save").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "blood-forge-progress.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported blood-forge-progress.json");
    });

    const fileInp = document.getElementById("import-file-input");
    document.getElementById("btn-import-save").addEventListener("click", () => fileInp.click());
    fileInp.addEventListener("change", async () => {
      const f = fileInp.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        state = { ...defaultState(), ...parsed };
        saveState();
        refreshProfile();
        renderMap();
        showToast("Progress imported!");
      } catch {
        showToast("Invalid progress JSON file.");
      }
      fileInp.value = "";
    });

    document.getElementById("btn-reset-save").addEventListener("click", () => {
      if (!confirm("Reset all Blood Forge progress, XP, and saved drafts?")) return;
      state = defaultState();
      saveState(true);
      refreshProfile();
      renderMap();
      showToast("Progress reset.");
    });
  }

  // --- Boot ---
  async function boot() {
    bindEvents();
    updateAccountUi();
    renderMap();
    await wasm.init();
    refreshProfile();
    loadSandboxPreset("run-boxes");
    if (window.BLOOD_SYNC && window.BLOOD_SYNC.isSignedIn()) {
      await pullAndMergeCloud(false);
    }
  }

  boot();
})();
