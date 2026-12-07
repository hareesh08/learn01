# plan.md — Build Plan: Interactive DSA & System Design Platform

> Read together with [`rules.md`](./rules.md). Rules always win over plan convenience.

## 1. Vision

A single, fixed, beautiful workspace where a learner opens any topic (DSA pattern, LeetCode problem, later HLD / LLD / SQL) and sees:

- **Left:** code (Java / Python / C++) with the *currently executing line highlighted*
- **Right:** a live visualizer (SVG water tank, array pointers, graph…) driven by the same step
- **Bottom:** Play · Step · Back · Auto · Speed slider · input editors
- **Top:** title + overview
- Everything powered by **files in `data/`**, served by a **generic** FastAPI reader.

Success = adding a new problem needs **zero code changes**, only new files in `data/`.

---

## 2. Key Design Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **Precomputed step traces** (`steps/*.json`) instead of running code live | Deterministic, scrubbable (Back/seek), safe, works for Java/C++ without a runtime. Live runner is an optional later phase. |
| D2 | **Marker-based line sync** (`@step:label` comments) | Highlighting survives code edits/formatting; one trace serves all 3 languages. |
| D3 | **Visualizer plugin registry** keyed by `meta.json → visualizer.type` | Shell never knows specific visualizers; new ones are drop-in. |
| D4 | **Playback store = single source of truth** (`currentStep`) | Editor and visualizer can never drift. |
| D5 | **Token-based theming** (CSS variables) | True inversion, contrast-controlled accents, no per-component dark logic. |
| D6 | **File-type handler registry** in backend | Supports html/css/js/py/java/cpp/md/mmd/svg/png/bin/zip without branching mess. |
| D7 | **Tree endpoint + content endpoint** | Sidebar is built from the filesystem; content loads lazily. |
| D8 | **JSON Schema validation for `data/`** | Content authors get fast feedback; CI blocks broken content. |

---

## 3. Phases & Milestones

### Phase 0 — Foundations (½ day)
- Monorepo scaffold, tooling (ruff/black/mypy/pytest, ESLint/Prettier/vitest), `Makefile`.
- `scripts/check_line_limits.py`, `scripts/doc_check.py`.
- CI pipeline: lint → type-check → test → line-limit → doc-check → content-validate.
- **Exit:** `make check` passes on empty skeleton.

### Phase 1 — Data Engine (backend) (1–2 days)
Deliverables: `main.py`, `core/config.py`, `core/security.py`, `models/content.py`, `services/fs_engine.py`, `services/handlers/*`, `services/mermaid_parser.py`, `api/content.py`, `api/tree.py`.
- Safe path resolution; handler registry; LRU+mtime cache; ETag.
- `GET /api/content/{path:path}` returns a **bundle** for folders with `meta.json` and a **single file payload** for file paths.
- `GET /api/tree/{path:path}` returns folder nodes for the sidebar.
- Docs: `fs_engine.md`, `parser.md`, `security.md`.
- **Exit criteria:** all tests in rules §10 pass incl. traversal attacks; sample bundle for `container_most_water` served in < 50 ms (cached) .

### Phase 2 — Theme + Fixed Shell (1–2 days)
Deliverables: `tailwind.config.js`, `styles/tokens.css`, `useThemeStore`, `WorkspaceShell`, `Navbar`, `Sidebar`, `Workbench` slots, resizable panels, router with persistent layout.
- No-flash theme script; contrast CI check.
- **Exit:** navigating between two dummy routes never unmounts the shell (verified by e2e test + React Profiler); theme toggle flips all surfaces, accents stay AA.

### Phase 3 — Playback Engine + Code Panel (1–2 days)
Deliverables: `usePlaybackStore`, `stepEngine.ts` (pure: `next/prev/seek/tick`), `CodePanel` (CodeMirror 6 or Monaco lazy), language tabs, line highlighter via marker map, `ControlsBar` (Play/Step/Back/Auto/Speed/Inputs).
- Keyboard shortcuts per rules §5.5.
- **Exit:** stepping highlights the correct line in all 3 languages from one trace.

### Phase 4 — Visualizer Engine + Water Tank (2 days)
Deliverables: `engine/registry.ts`, `VisualizerProps` contract, `ArrayPointersVisualizer`, `WaterTankVisualizer`, state-to-SVG pure render, Framer Motion transitions, aria-live narration.
- **Exit:** scrub to any step gives identical render; reduced-motion respected; both themes pass visual review.

### Phase 5 — Content: Two Pointer Pattern (2 days)
- `two_pointer/{meta.json, concepts.md, diagrams.mmd, facts/}`.
- Problem `container_most_water` with brute force / optimized / optimal in py/java/cpp + traces + `problem.md`.
- Add one `platform/leetcode/two_sum` to prove the engine is generic.
- Mermaid rendering component (lazy).
- **Exit:** completeness checklist (rules §8.2) fully green; authoring requires no code edits.

### Phase 6 — Content Types Beyond DSA (1–2 days)
- Add `hld/`, `lld/`, `sql/` sample folders + schemas (`kind` field) and one visualizer each (e.g. `DiagramViewer`, `SchemaViewer`, `QueryPlanViewer`) **without touching backend routes**.
- Raw-file viewers: html/css/js sandbox iframe (`sandbox` attr, no same-origin), svg, png, zip/bin metadata.
- **Exit:** a new content type goes live by only adding files + registering a visualizer.

### Phase 7 — Optional Live Code Runner (2–3 days)
- Docker-sandboxed runner service (`services/runner/`), disabled by default, feature-flagged.
- Languages: Python first, then Java/C++. Time/mem/net limits.
- **Exit:** adversarial tests (fork bomb, infinite loop, network, file read) all contained.

### Phase 8 — Polish, Performance, Release (1–2 days)
- Bundle budget (initial JS < 250 KB gz), Lighthouse ≥ 90, a11y audit, empty/error/loading states, search (client-side index from `/api/tree`), progress tracking via localStorage.
- Dockerfiles + `docker-compose` (frontend, backend, mounted `data/`).
- **Exit:** tagged v1.0, README, contributor guide for content authors.

**Total estimate:** ~2 weeks solo, parallelizable (backend P1 ∥ frontend P2).

---

## 4. Dependency Order

```text
P0 ─► P1 (backend)  ─┐
 └──► P2 (shell/theme) ─► P3 (playback+code) ─► P4 (visualizers) ─► P5 (content) ─► P6 ─► P8
                                                                  P1 ─────────────────┘
                                                                  P7 optional, after P5
```

---

## 5. Contracts (design once, reuse everywhere)

### 5.1 Problem `meta.json` (schema_version 1)

```json
{
  "schema_version": 1,
  "kind": "problem",
  "id": "container_most_water",
  "title": "Container With Most Water",
  "subtitle": "Interactive Graphical Studio · Two Pointers",
  "difficulty": "medium",
  "tags": ["two_pointer", "greedy", "array"],
  "approaches": [
    {
      "id": "brute_force",
      "label": "Brute Force",
      "complexity": { "time": "O(n²)", "space": "O(1)" },
      "files": { "python": "brute_force.py", "java": "brute_force.java", "cpp": "brute_force.cpp" },
      "trace": "steps/brute_force.json"
    },
    { "id": "optimized", "label": "Optimized", "complexity": { "time": "O(n)", "space": "O(1)" }, "files": {}, "trace": "steps/optimized.json" },
    { "id": "optimal",   "label": "Optimal",   "complexity": { "time": "O(n)", "space": "O(1)" }, "files": {}, "trace": "steps/optimal.json" }
  ],
  "docs": { "problem": "problem.md", "concepts": "../../concepts.md", "diagrams": "../../diagrams.mmd" },
  "visualizer": {
    "type": "water_tank",
    "config": { "maxBars": 20, "showArea": true, "pointerLabels": ["L", "R"] }
  },
  "ui": {
    "tabs": ["problem", "approaches", "facts", "diagram"],
    "defaultLanguage": "python",
    "controls": {
      "speed": { "min": 0.25, "max": 4, "step": 0.25, "default": 1 },
      "inputs": [
        { "id": "height", "type": "int_array", "label": "Heights", "default": [1,8,6,2,5,4,8,3,7], "maxLen": 20 }
      ]
    }
  }
}
```

### 5.2 Pattern `meta.json` (abbreviated)
`kind: "pattern"`, `title`, `summary`, `order`, `children: "problems/"`, `ui.tabs: ["concepts","diagram","problems","facts"]`.

### 5.3 Step trace (`steps/optimal.json`)

```json
{
  "schema_version": 1,
  "input": { "height": [1,8,6,2,5,4,8,3,7] },
  "steps": [
    { "marker": "init",       "state": { "l": 0, "r": 8, "best": 0 }, "narration": "Start with pointers at both ends." },
    { "marker": "calc_area",  "state": { "l": 0, "r": 8, "area": 8, "best": 8 }, "highlight": { "bars": [0, 8], "tone": "green" } },
    { "marker": "move_left",  "state": { "l": 1, "r": 8, "best": 8 }, "narration": "Left bar is shorter, so move it." }
  ]
}
```
Steps are generated by a script in `scripts/gen_traces/` (so authors don't hand-write JSON) and validated by schema.

### 5.4 Content API

| Endpoint | Returns |
|---|---|
| `GET /api/tree/{path}` | `[{ name, path, kind, title, children_count }]` |
| `GET /api/content/{path}` (folder w/ meta) | `{ kind, meta, files: { markdown: {...}, mermaid: {...}, code: {...}, traces: {...} } }` |
| `GET /api/content/{path}` (file) | `{ type, mime, encoding, content \| download_url, size, etag }` |
| `GET /api/health` | `{ status }` |

Errors: `{ "error": { "code": "PATH_FORBIDDEN|NOT_FOUND|TOO_LARGE|UNSUPPORTED", "message": "..." } }`.

### 5.5 Visualizer contract

```ts
export interface VisualizerProps<TConfig, TState> {
  config: TConfig;            // from meta.json → visualizer.config
  state: TState;              // from trace.steps[currentStep].state
  highlight?: StepHighlight;  // optional emphasis
  narration?: string;         // for aria-live
}
// Rule: render is a pure function of props. No internal timers.
```

---

## 6. Backend Module Map (each ≤ 350 lines, each with a doc)

```text
app/
├── main.py                    # app factory, CORS, router mounting
├── core/{config.py, security.py, errors.py}
├── api/{content.py, tree.py, health.py}
├── models/{content.py, meta.py, errors.py}
└── services/
    ├── fs_engine.py           # orchestrates read → handler → bundle
    ├── cache.py               # LRU + mtime
    ├── bundle_builder.py      # folder + meta.json → bundle
    ├── mermaid_parser.py      # validates/splits .mmd into diagrams
    ├── markdown_parser.py     # front-matter + sections
    └── handlers/{text,code,json_h,binary,image,svg,registry}.py
```

## 7. Frontend Module Map (each ≤ 1000 lines, target ≤ 400)

```text
src/
├── components/
│   ├── layout/{WorkspaceShell, Navbar, Sidebar, Header, Workbench, ResizableSplit}.tsx
│   ├── ui/{Button, Slider, Tabs, Toggle, Tooltip, Badge}.tsx
│   └── engine/{registry.ts, WaterTankVisualizer, ArrayPointersVisualizer, MermaidView, CodePanel, ControlsBar}.tsx
├── store/{theme, workspace, playback, content}.ts
├── lib/{api.ts, stepEngine.ts, markerMap.ts}
├── hooks/{useHotkeys, useContent, usePlayback}.ts
├── pages/{Home, ContentPage, NotFound}.tsx
└── styles/{tokens.css, index.css}
```

---

## 8. Quality Gates (CI, every PR)

1. `ruff`, `black --check`, `mypy --strict`
2. `eslint`, `prettier --check`, `tsc --noEmit`
3. `pytest` (cov ≥ 90% services) · `vitest` · Playwright smoke
4. `check_line_limits.py` (350/1000)
5. `doc_check.py` (module ↔ doc mapping + template sections)
6. `content-validate` (JSON Schema for all `meta.json` + traces)
7. `check_contrast` (accent tokens AA in both themes)

---

## 9. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Path traversal / arbitrary file read | Central `safe_resolve()`, allowlist, mandatory attack tests |
| Code/visual desync | Single `currentStep`, marker-based mapping, trace schema validation |
| Trace authoring burden | Generator scripts + schema + examples; authors write algorithm once in Python |
| Theme contrast regressions | Token-only rule + CI contrast check |
| Bundle bloat (Monaco/Three.js) | Lazy-load, route/visualizer splitting, budgets in CI |
| Docs rot | `doc_check.py` + same-commit rule |
| Scope creep (runner, 3D) | Phase 7 and R3F explicitly optional |

---

## 9b. Content Authoring Checklist (for each new problem)

1. Create `problems/<id>/` with `problem.md`, `meta.json`.
2. Write 3 approaches × 3 languages with `@step:` markers.
3. Generate traces: `python scripts/gen_traces/run.py <problem_path>`.
4. Add facts (language-specific) + "when to use which DS".
5. `make content-validate` → green.
6. Open in the UI: play, step back, switch language, toggle theme.

---

## 10. Reference Data Tree (first slice)

```text
data/
├── dsa/patterns/two_pointer/
│   ├── meta.json
│   ├── concepts.md
│   ├── diagrams.mmd
│   ├── facts/{python.md, java.md, cpp.md, when_to_use.md}
│   └── problems/container_most_water/
│       ├── problem.md
│       ├── meta.json
│       ├── brute_force.{py,java,cpp}
│       ├── optimized.{py,java,cpp}
│       ├── optimal.{py,java,cpp}
│       └── steps/{brute_force,optimized,optimal}.json
└── platform/leetcode/two_sum/{problem.md, meta.json, ...}
```

---

## 11. Suggested Prompt Sequence for Your Coding Agent

1. "Read `rules.md` and `plan.md`. Execute **Phase 0** only. Report files + docs created."
2. "Execute **Phase 1**: backend data engine + docs + tests."
3. "Execute **Phase 2**: tokens, tailwind config, `WorkspaceShell` + docs."
4. "Execute **Phase 3**: playback store, `CodePanel`, `ControlsBar` + docs."
5. "Execute **Phase 4**: visualizer registry + `WaterTankVisualizer` + docs."
6. "Execute **Phase 5**: author `container_most_water` content + traces."
7. Continue through Phases 6–8, one phase per session; always finish with the Definition of Done checklist from `rules.md` §12.
