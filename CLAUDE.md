# CLAUDE.md — Blood Forge Contributor & Multi-Agent Guide

> **Audience:** Claude (Claude Code / Claude chat sessions), Antigravity, and human contributors working on **Blood Forge** (`https://darthdan.vpages.site/blood-forge/`).

---

## 1. Multi-Agent Sync Protocol (Read First!)

Blood Forge is part of Dan's `darthdan.vpages.site` suite backed by a **shared Supabase project** (`htkbjbfjipbrzidnafrs`). Both **Claude** and **Antigravity** deploy to this ecosystem.

1. **Before deploying changes** to `blood-forge` or touching Supabase:
   - Read `ARCHITECTURE.md` and `CHANGELOG.md` from the private vPages project **`agent-handoff`** (via the vPages MCP `read_file` tool).
2. **After deploying changes:**
   - Prepend a concise dated entry tagged **`[Claude]`** (or `[Antigravity]`) to `CHANGELOG.md` in `agent-handoff`.
   - Update `ARCHITECTURE.md` in `agent-handoff` if you changed tables, RLS policies, Wasm exports, or curriculum counts.
   - Publish to `agent-handoff` using `mode: "patch"` and **never** change its visibility from `private`.
3. **Never write secrets** (`service_role` keys, passwords, private tokens) into this repository or `agent-handoff`.

---

## 2. Build, Test & Release Gate

All Blood source files live at the repository root (`*.blood`). All browser-served static assets live in `dist/`.

```bash
# 1. Typecheck & ownership check
blood check

# 2. Run unit tests in Blood's VM (expected: 6/6 passed, 0 failed)
blood test --engine vm

# 3. Soundness & style lint gate (expected: 0 lint findings)
blood lint

# 4. Compile zero-capability WebAssembly module
blood build blood_forge \
  --target wasm32-unknown-unknown \
  --emit cdylib \
  --opt z \
  -o dist/blood_forge.wasm

# 5. Regenerate the in-app Blood Source Inspector bundle (REQUIRED after any *.blood edit!)
node build_sources.mjs
```

### Verify Wasm Zero-Import Contract
Before shipping, confirm `dist/blood_forge.wasm` has **zero imports** and exports all 5 `bf_*` entry points:
```bash
node -e '
const fs = require("fs");
const m = new WebAssembly.Module(fs.readFileSync("dist/blood_forge.wasm"));
console.log("imports:", WebAssembly.Module.imports(m));
console.log("exports:", WebAssembly.Module.exports(m).map(x => x.name));
'
```
Expected: `imports: []` and exports including `memory`, `blood_alloc`, `blood_free`, `bf_version`, `bf_profile`, `bf_grade`, `bf_lint`, `bf_run`.

---

## 3. Blood `0.0.21` Syntax & Pitfalls Cheat Sheet

Blood is **not** Rust or TypeScript. Keep these rules in mind when editing `.blood` files (run `blood guide` or `blood guide std` if installed locally):

| Write this in Blood | Do NOT write |
|---|---|
| `pub fn` / `priv fn` | bare new items |
| `let x: u64 = 0u64`; `x = x + 1u64` | `let mut` |
| `f(mut x)`, `f(move x)` at **call sites** | `f(x)` for `mut`/`move` params |
| `//` and `///` comments only | `/* ... */` (rejected by compiler) |
| `.Some(x)`, `.None`, `.Ok(x)`, `.Err(e)` | `Option.Some { value: x }` or bare `Some(x)` |
| `s.len()`, `v.len()`, `m.len()` | `s.len` |
| `fn f(x: T) -> U needs { S } fails { E }` | `needs`/`fails` before `-> U` |
| `try { f()? } catch { E => ... }` or `f() ?? fb` | `catch { _ => () }` |
| `std.text`, `std.json`, `std.u64.MAX` | `std::...` (`::` is invalid) |
| `"hi $name (${u.age + 1})"` | `"$u.age"` or `+` on `str` |
| `caps: []` in `package.blood` | requesting OS capabilities in Wasm engine |

---

## 4. How to Contribute Common Changes

### A. Adding or Editing a Quest
1. Add/update the quest definition in **`dist/curriculum.js`** (inside `window.BLOOD_CURRICULUM.chapters`).
2. Add/update the matching `quest_id` grading branch in **`analyzer.blood`** (`grade_quest`).
3. If the total number of quests changes from `24`:
   - Update `total_quests` in **`rpg.blood`** (`compute_profile`).
   - Update `quests: 24u64` in **`main.blood`** (`bf_version`).
   - Update the assertion in **`tests.blood`**.
4. Add a unit test in **`tests.blood`** exercising the new `quest_id` against `grade_quest`.
5. Rebuild `dist/blood_forge.wasm` and run `node build_sources.mjs`.

### B. Extending the Blood-in-Blood Interpreter (`interp.blood`)
- `interp.blood` implements a self-contained Blood tokenizer, recursive-descent parser, evaluator, step tracer, and **Boxes in Memory** inspector (`eval_blood_code` / `bf_run`).
- Keep execution strictly bounded (loop/recursion step limits) so user typos in the browser playground can never hang the tab.
- Add regression tests in **`tests.blood`** and run `blood test --engine vm`.

### C. Adding Linter or MCP/Plugin Audit Rules (`analyzer.blood`)
- `lint_blood_code`: checks Blood source syntax & common Rust/JS transfer mistakes.
- `audit_mcp_json`: parses real JSON via `std.json` and checks for Streamable HTTP (`/mcp` vs legacy `/sse`), secret leaks (`sk-`, `ghp_`, `xoxb-`, hardcoded Bearer tokens), and schema structure.
- `audit_plugin_json`: validates plugin metadata names, descriptions, and allowed keys.

### D. Frontend Changes (`dist/index.html`, `dist/styles.css`, `dist/app.js`, `dist/sync.js`)
- **Zero external CDN scripts:** Everything runs self-contained with pure `fetch` in `dist/sync.js` (no `@supabase/supabase-js` CDN script tags).
- **Local storage keys:**
  - Guest progress: `blood_forge_state_v1`
  - Auth session: `blood_forge_auth_v1`
- **Preserve invite-only UX:** Do **not** add a public Sign Up tab in `dist/index.html` or `dist/app.js`. Guest mode is open to everyone; cloud sync accounts are provisioned by Dan via private `user-admin`.

---

## 5. Shared Supabase & Security Conventions

- **Project Ref:** `htkbjbfjipbrzidnafrs` (`https://htkbjbfjipbrzidnafrs.supabase.co`)
- **Frontend Key:** Modern publishable key (`sb_publishable_...`) in `dist/sync.js` — safe for public browser code because access is enforced in Postgres RLS.
- **Table:** `public.bloodforge_progress`
  - Columns: `user_id uuid PK -> auth.users`, `xp`, `streak`, `completed`, `drafts`, `attempts`, `hints_used`, `last_quest_id`, `updated_at`
- **RLS Isolation Rule:** Because `crowder-forums` allows public self-signup on the same Supabase project, **Postgres RLS** (not UI) enforces invite-only access via:
  ```sql
  (select auth.uid()) = user_id
  and (
    exists (select 1 from public.vpages_admins a where a.user_id = (select auth.uid()))
    or exists (
      select 1 from public.vpages_app_access m
      where m.user_id = (select auth.uid()) and m.app_slug = 'blood-forge'
    )
  )
  ```

---

## 6. Deploying to vPages (`darthdan.vpages.site/blood-forge/`)

1. Run the full build & test gate (`blood check && blood test --engine vm && blood lint`, rebuild `dist/blood_forge.wasm`, run `node build_sources.mjs`).
2. Test locally (`python3 -m http.server 8080 --directory dist`) and verify in a browser with zero console errors.
3. Publish all files in `dist/` (`index.html`, `styles.css`, `app.js`, `curriculum.js`, `sync.js`, `sources.js`, `blood_forge.wasm`) to vPages project **`blood-forge`** using the vPages MCP:
   - Upload `dist/blood_forge.wasm` via `create_upload` + `curl -sS -T dist/blood_forge.wasm "<url>"` and pass `upload_id` (do not paste raw binary into tool args).
   - Leave `visibility` empty on updates so public visibility is preserved.
4. Update `CHANGELOG.md` (and `ARCHITECTURE.md` if needed) in private vPages project **`agent-handoff`** with `mode: "patch"`.
5. Commit and push your changes to `https://github.com/mrdarthdan/blood-forge`.
