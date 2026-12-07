# rules.md — Engineering Rules for the DSA & System Design Platform

> These rules are **binding** for every human and AI agent touching this repo.
> If a rule conflicts with a request, flag the conflict before writing code.
> Companion file: [`plan.md`](./plan.md) (what to build, in what order).

---

## 0. Prime Directives

1. **Content is data, code is generic.** No problem, pattern, or topic name may ever appear in backend logic. Adding "Binary Search" must require *only* new files under `data/`.
2. **The shell never unmounts.** Navbar, Sidebar, Header and Workbench stay mounted while the user navigates.
3. **Colors come from tokens, never from literals.** One theme system, fully inversive.
4. **Every core module ships with its architecture doc** — same PR, same commit.
5. **Small files.** Break things up before hitting limits, not after.

---

## 1. Hard Limits

| Area | Limit | Action when exceeded |
|---|---|---|
| Backend file (`.py`) | **≤ 350 lines** | Split into sub-routers / services / helpers |
| Frontend file (`.ts/.tsx`) | **≤ 1000 lines** | Split into sub-components / hooks / utils |
| Target (soft) | Backend ≤ 250, Frontend ≤ 400 | Refactor when a file keeps growing |
| Function length (soft) | ≤ 40 lines | Extract helpers |
| Component props (soft) | ≤ 8 | Group into an object or use composition |

Check before every commit: `make lint-lines` (script in `scripts/check_line_limits.py`; fails CI on violation).

---

## 2. Tech Stack (do not substitute without approval)

- **Frontend:** React 18 + Vite, TypeScript (`strict: true`), Tailwind CSS, Zustand, Framer Motion. React Three Fiber only for visuals that genuinely need 3D, and lazy-loaded.
- **Backend:** Python 3.11+, FastAPI, Pydantic v2, `uvicorn`.
- **Content:** Plain files under `data/`. No database for content. (A DB for user progress may be added later as a separate, optional module.)
- **Tooling:** ESLint + Prettier, `ruff` + `black` + `mypy`, `pytest`, `vitest` + React Testing Library, Playwright for e2e.

---

## 3. Repository Layout (authoritative)

```text
root/
├── docs/architecture/{backend,frontend}/   # one .md per core module
├── backend/app/{main.py, api/, core/, services/, models/}
├── frontend/src/{components/{layout,ui,engine}, pages/, store/, styles/, lib/, hooks/}
├── data/{dsa,platform,hld,lld,sql}/...     # raw source of truth
├── scripts/                                # lint-lines, doc-check, content-validate
├── plan.md
└── rules.md
```

- New top-level folders require an update to this file.
- `frontend/src/components/engine/` holds visualizers only. `ui/` holds theme-aware primitives only. `layout/` holds the fixed shell only.

---

## 4. Backend Rules

### 4.1 Architecture
- **Layering:** `api/` (HTTP only) → `services/` (logic) → `core/` (config, security, constants). `models/` holds Pydantic schemas. Routers never touch the filesystem directly.
- **No hardcoded content.** Route handlers and services must not mention `two_pointer`, `container_most_water`, etc.
- **Single route family** for content: `GET /api/content/{path:path}`; plus `GET /api/tree/{path:path}` for navigation. Future types (HLD/LLD/SQL) are new `data/` subtrees, **not** new route code.
- **Registry pattern** for file types: a `FileHandler` registry maps extension → handler (`text`, `json`, `markdown`, `mermaid`, `code`, `binary`, `svg`, `image`). Adding a type = register one handler.

### 4.2 Security (non-negotiable)
- **Path traversal:** resolve every requested path against `DATA_ROOT` with `Path.resolve()`, then assert `is_relative_to(DATA_ROOT)`. Reject `..`, absolute paths, null bytes, and symlinks that escape the root.
- **Extension allowlist:** only serve extensions registered in the handler registry.
- **Size caps:** text files ≤ 1 MB, binary ≤ 20 MB (configurable). Larger binaries stream with `FileResponse`.
- **Binary / zip / bin / dat:** never decoded or executed; returned as metadata + download URL.
- **Code runner (if enabled):** sandboxed (Docker, no network, CPU/memory/time limits, read-only FS). Disabled by default. Never `exec`/`eval` user code in the API process.
- **CORS:** explicit origin allowlist from config, never `*` in production.

### 4.3 Quality
- Full type hints; `mypy --strict` clean on `app/`.
- Pydantic models for **every** response; no raw dicts leaving the API.
- Errors: use typed exceptions → consistent JSON `{ "error": { "code", "message" } }` with correct status codes (404 missing, 400 bad path, 413 too large, 415 unsupported type).
- Caching: in-memory LRU keyed by `(path, mtime)`; invalidate on mtime change. ETag + `Cache-Control` on responses.
- Pure functions for parsing; I/O isolated at the edges so parsers are trivially unit-testable.

### 4.4 Comments
Heavily commented for learning: every module starts with a docstring (purpose, inputs, outputs), every public function has a docstring, and non-obvious lines get a `# why` comment (explain *why*, not *what*).

---

## 5. Frontend Rules

### 5.1 Structure
- Functional components + hooks only. No class components.
- One component per file; filename = component name (`WaterTankVisualizer.tsx`).
- Co-locate: `Component.tsx`, `Component.types.ts`, `useComponent.ts` when logic grows.
- **Visualizers are plugins:** each implements the `VisualizerProps` contract and is registered in `engine/registry.ts` by a string key that matches `visualizer.type` in `meta.json`. The shell never imports a specific visualizer directly.
- Lazy-load visualizers with `React.lazy` + `Suspense`.

### 5.2 State (Zustand)
- Slices: `useThemeStore`, `useWorkspaceStore` (active content, tab, language), `usePlaybackStore` (step index, playing, speed), `useContentStore` (fetched content cache).
- Selectors must be granular (`useStore(s => s.x)`) to avoid re-render storms.
- Playback state is the **single source of truth** for sync: the code editor highlight and the visualizer both derive from `currentStep`; neither owns time.
- No server data duplicated into multiple stores.

### 5.3 Typing
- `strict` TypeScript, no `any` (use `unknown` + narrowing). Shared API types mirror backend Pydantic models; generate them from the OpenAPI schema when possible (`openapi-typescript`).
- Discriminated unions for visualizer configs and step events.

### 5.4 Animation & Performance
- Framer Motion for transitions; respect `prefers-reduced-motion`.
- Visualizer renders must be **pure functions of `(config, step)`** so Step/Back/Seek are deterministic and scrubbable.
- Memoize heavy SVG/Canvas children; avoid state updates at >30 Hz.
- Keep the initial bundle lean: code-split by route and by visualizer; Monaco/CodeMirror lazy-loaded.

### 5.5 Accessibility
- Keyboard: Space = play/pause, ←/→ = step back/forward, `[`/`]` = speed, `T` = toggle theme.
- All controls have `aria-label`s; visualizers expose a text description of the current step (`aria-live="polite"`).
- Contrast ≥ WCAG AA in **both** themes.

---

## 6. Theme & Color System (CRITICAL)

### 6.1 Principle
Base UI is **pure black & white**. Accent colors (**yellow, red, green, blue, purple, orange**) are **indicators only**: pointers, status, highlights, chart marks. Never used as large surface fills or body text.

### 6.2 Implementation
- All colors are CSS variables defined in `styles/tokens.css` under `:root` (light) and `.dark` (dark). Tailwind's `colors` map **references the variables** (e.g. `bg-surface`, `text-fg`, `accent-yellow`).
- **Forbidden:** hex/rgb/hsl literals, Tailwind raw palette classes (`text-yellow-500`, `bg-gray-900`), and `dark:` variants for color in components. Theme switching must happen by swapping variables only.
- Inversion contract:

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#000000` | `#FFFFFF` |
| `--fg` | `#FFFFFF` | `#000000` |
| `--surface` / `--border` / `--muted` | near-black ramp | near-white ramp (mirrored) |
| `--accent-yellow` | bright yellow | **darker amber** |
| `--accent-red/green/blue/purple/orange` | lighter, vivid | **deeper**, contrast-checked |

- Every accent has two paired tokens: `--accent-X` (solid indicator) and `--accent-X-soft` (translucent background tint for highlights).
- Contrast gate: each accent must reach ≥ 4.5:1 against `--bg` in its own theme. `scripts/check_contrast.ts` runs in CI.
- Theme choice: persisted in `localStorage`, defaults to `prefers-color-scheme`, applied via a blocking inline script in `index.html` to **prevent flash of wrong theme**.
- SVG visualizers use `currentColor` and `var(--accent-*)` only.

---

## 7. Fixed Workspace Shell

- Layout: **Header** (title + overview) · **Left** (code editor / live sync) · **Right** (visualizer) · **Bottom** (controls) · **Sidebar** (navigation tree).
- `WorkspaceShell` mounts once at the app root. Routes swap **content inside the Workbench slot** only. Use a single persistent layout route; never remount the shell per page.
- Responsive: ≥1280 px side-by-side panels with resizable splitters; <1024 px stacks panels with tabs; bottom controls remain sticky.
- Panels are driven by `meta.json` (`ui.tabs`, `ui.controls`, `visualizer`), not by per-topic JSX.

---

## 8. Data Layer Rules (`data/`)

### 8.1 Conventions
- Folder and file names: `snake_case`, ASCII only.
- A **problem folder** contains: `problem.md`, `meta.json`, `steps/` (precomputed traces), and solutions named `<approach>.<ext>` where approach ∈ `brute_force | optimized | optimal` and ext ∈ `py | java | cpp`.
- A **pattern folder** contains: `meta.json`, `concepts.md`, `diagrams.mmd`, `facts/` (language-specific), `problems/`.
- Every folder with a `meta.json` must validate against `schemas/*.schema.json`. Run `make content-validate` before commit.
- `meta.json` carries `schema_version`; bumping it requires a migration note in `docs/`.

### 8.2 Learning-content completeness (per problem)
A problem is **not done** unless it has:
1. Brute force: code in **Java, Python, C++** + visual explanation steps.
2. Optimized (medium): code in all three + visual steps.
3. Optimal: code in all three + visual steps.
4. Complexity table (time/space) for each approach.
5. Facts & knowledge: language-specific (Python collections, Java Map/List, C++ `std::vector` etc.), concept facts, and a "when to use which data structure" section.
6. A configured visualizer in `meta.json`.

### 8.3 Code-to-visual sync
- Each solution file marks sync points with a trailing marker comment, e.g. `# @step:move_left` / `// @step:move_left`.
- Traces in `steps/<approach>.json` reference those labels so the highlighted line is computed per language from the marker map, **not** hard-coded line numbers.

---

## 9. Documentation Rules (STRICT)

For **every** backend service/parser/router and **every** non-trivial frontend component or utility, create `docs/architecture/{backend|frontend}/<ModuleName>.md` using this **exact** template:

```markdown
# Module: [Module Name]
**Location:** `[file path]`
**Type:** [Backend Service / Frontend Component / Parser / etc.]

## 1. What is this module?
## 2. How is it coded? (Architecture & Logic)
## 3. Where is it used?
## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):**
- **Downstream (Imported by):**
## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `[path]` (Reason: [why])
## 6. Example Usage
```

Rules:
- Doc and code change **in the same commit**. A code change that alters imports, props, schemas or behavior must update Sections 2–5.
- Cross-link consumer docs with relative links.
- `scripts/doc_check.py` fails CI when: a module lacks a doc, a doc's `Location` path doesn't exist, or a template section is missing.
- Keep each doc ≤ 200 lines.

---

## 10. Testing Rules

| Layer | Tool | Minimum |
|---|---|---|
| Backend parsers/services | pytest | 90% line coverage on `services/` |
| API | pytest + httpx | happy path, 404, traversal attempt, oversize, unsupported ext |
| Frontend logic (stores, step engine) | vitest | all reducers/selectors |
| Visualizers | vitest + RTL snapshot | each renders for steps 0, mid, last |
| E2E | Playwright | open problem → play → step back → switch language → toggle theme |
| Content | `content-validate` | every `meta.json` + trace schema-valid |

Path-traversal tests (`../../etc/passwd`, encoded `%2e%2e`, absolute paths, symlink escape) are **mandatory**.

---

## 11. Git, Commits & Review

- Conventional Commits: `feat(engine): ...`, `fix(shell): ...`, `docs(arch): ...`, `content(two_pointer): ...`.
- One logical change per PR. PR checklist (Definition of Done below) must be ticked.
- No `console.log`, `print` debugging, commented-out code, or TODOs without an issue reference.

---

## 12. Definition of Done (checklist for every task)

- [ ] Within line limits (`make lint-lines` passes)
- [ ] Strictly typed; `mypy`/`tsc --noEmit` clean; no `any`
- [ ] No hardcoded colors; works in **both** themes
- [ ] No hardcoded content names in backend/shell
- [ ] Heavily commented (why, not what)
- [ ] Architecture `.md` created/updated using the exact template
- [ ] Tests added/updated and passing
- [ ] `content-validate` passes (if `data/` touched)
- [ ] Keyboard + aria support for any new interactive control
- [ ] Impact analysis (Section 5 of docs) lists real downstream files

---

## 13. AI-Agent Operating Protocol

1. **Read first:** `rules.md`, `plan.md`, and the `docs/architecture/` file of every module you will touch.
2. **State the plan** in ≤10 lines (files to create/modify, docs to update) before coding.
3. **Smallest change** that satisfies the task; don't refactor unrelated files.
4. **Never invent** APIs, props or schema fields: read the Pydantic model / TS type / JSON schema.
5. **When adding a visualizer:** add component → register in `engine/registry.ts` → extend `visualizer` union in schema → add doc → add sample `meta.json` + trace → add tests.
6. **When adding a content type (HLD/LLD/SQL):** add `data/<type>/`, a JSON schema, and a `meta.json` `kind`. **Do not** add new routes.
7. **Report** at the end: files changed, docs updated, tests run, known gaps.
8. **If a rule must be broken**, stop and ask; never silently violate.

---

## 14. Forbidden List

- Hardcoding problem/pattern names in logic
- Raw color values or Tailwind palette colors in components
- `any`, `@ts-ignore` (without justification comment), `# type: ignore` (same)
- Remounting the shell on navigation
- Executing untrusted code in the API process
- Serving files outside `DATA_ROOT`
- Files over the line limits
- Code changes without matching architecture doc updates
