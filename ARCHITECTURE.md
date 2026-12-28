# Blood Forge — Technical Architecture

## 1. Overview

Blood Forge splits cleanly into two layers:

1. **Zero-Capability Blood Wasm Engine (`*.blood` → `dist/blood_forge.wasm`)**
   - Compiled from Blood `0.0.21` with `caps: []` (zero OS privileges) and `--target wasm32-unknown-unknown --emit cdylib --opt z`.
   - Zero Wasm host imports (`WebAssembly.Module.imports(module).length === 0`).
   - All structured payloads cross the JS ↔ Wasm boundary as UTF-8 JSON encoded/decoded via Blood's `@derive(std.Json)`.
2. **Self-Contained Static Web App (`dist/`)**
   - Zero build frameworks and zero external CDN scripts.
   - `dist/app.js` loads `dist/blood_forge.wasm`, manages Wasm linear memory allocations (`blood_alloc` / `blood_free`), drives the 24-quest curriculum (`dist/curriculum.js`), renders visual **Boxes in Memory** and step traces, and surfaces live `.blood` source files (`dist/sources.js`).
   - `dist/sync.js` implements pure-`fetch` Supabase auth, token refresh, and guest-to-account progress merging.

---

## 2. Blood Wasm ABI (`main.blood`)

`package.blood` declares:
- `caps: []`
- `ffi.symbols: ["bf_*"]`
- `ld_flags: ["--export-memory"]`

### Exported Functions

| Export | Signature | Purpose |
|---|---|---|
| `bf_version` | `(mut out: [u8]) -> u32` | Returns `EngineInfo` JSON (version, toolchain, `caps`, chapter & quest counts) |
| `bf_profile` | `(inp: [u8], mut out: [u8]) -> u32` | Computes RPG level, rank, next threshold, XP progress %, and 7 badge unlock states (`rpg.blood`) |
| `bf_grade` | `(inp: [u8], mut out: [u8]) -> u32` | Grades a quest submission across Chapters 0–4 and returns pass/fail checks + combo XP (`analyzer.blood` + `interp.blood`) |
| `bf_lint` | `(inp: [u8], mut out: [u8]) -> u32` | Runs static diagnostics for `mode: "blood" \| "mcp" \| "plugin"` (`analyzer.blood`) |
| `bf_run` | `(inp: [u8], mut out: [u8]) -> u32` | Executes Blood code in the Blood-in-Blood mini-interpreter, returning `result_value`, `stdout`, `boxes`, `trace`, and `tests` (`interp.blood`) |

### Memory Marshaling Pattern (JS ↔ Blood Wasm)
- Slices (`[u8]` / `mut [u8]`) lower to `(ptr: u32, len: u32)` on `wasm32`.
- Caller allocates scratch input/output buffers via `exports.blood_alloc(size, 16) >>> 0` and frees them via `exports.blood_free(ptr, size)`.
- Views into `exports.memory.buffer` are recreated after every Wasm call in case `memory.grow` detached the underlying `ArrayBuffer`.

---

## 3. Blood Modules

- **`rpg.blood`** — Pure progression math (`xp_threshold`, `level_for_xp`, `rank_name`, `compute_quest_xp`, `compute_profile`). Computes combo streaks, first-try bonuses, and badge unlocks.
- **`interp.blood`** — Self-contained Blood-in-Blood interpreter supporting `namespace`, `pub fn` / `fn`, `let`, typed numeric literals (`u64`, `i64`), `bool`, `str` with `$var` / `${expr}` interpolation, `if`/`else`, function calls, `println`, `test` / `assert`, live variable box snapshots (`boxes`), and execution step traces (`trace`).
- **`analyzer.blood`** — Static Blood linter (detects `/* */`, `let mut`, `.len` without `()`, `::` paths, bare `Some(...)`, etc.), real `std.json` MCP/Plugin config security auditors, and the 24-quest grading rubric.
- **`main.blood`** — Thin `@export("bf_*")` JSON codec wrappers. Never traps on malformed input; catches `std.json` decode errors and returns structured error JSON.
- **`tests.blood`** — 6 VM unit test suites executed via `blood test --engine vm`.

---

## 4. Persistence & Auth (`dist/sync.js` + Supabase)

- **Guest Mode (default):** Progress is stored locally in `localStorage["blood_forge_state_v1"]` (`xp`, `streak`, `completed`, `drafts`, `attempts`, `hints_used`, `last_quest_id`).
- **Cloud Sync (invite-only):**
  - Auth tokens are stored in `localStorage["blood_forge_auth_v1"]` and refreshed automatically via `/auth/v1/token?grant_type=refresh_token`.
  - On sign-in, local guest progress is merged non-destructively with the cloud row in `public.bloodforge_progress` (union of completed quests, highest XP/streak, merged drafts).
  - Row-level security on `public.bloodforge_progress` restricts all reads/writes to `auth.uid() = user_id` **and** membership in `public.vpages_admins` or `public.vpages_app_access(app_slug = 'blood-forge')`.
