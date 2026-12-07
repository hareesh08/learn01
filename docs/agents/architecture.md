# architecture.md — System Architecture

> High-level architecture of the DSA & System Design learning platform.
> Companion files: [`rules.md`](./rules.md) (binding rules) · [`plan.md`](./plan.md) (phases & contracts) · [`agents.md`](./agents.md) (agent roles).
> Per-module internals live in `docs/architecture/{backend,frontend}/`.

---

## 1. Goals & Constraints

| Goal | Consequence |
|---|---|
| Add a problem/topic with **zero code changes** | Generic file-system engine; content described by `meta.json` |
| One fixed workspace for DSA, LeetCode, HLD, LLD, SQL | Persistent shell; visualizer plugin registry |
| Code and visual always in sync | Precomputed step traces + single playback clock |
| Fully color-inversive theme | CSS-variable tokens only |
| Content reviewable in Git | **Content is files, never in a database** |
| Simple now, scalable later | **SQLite today → Postgres later** via the same ORM and migrations |
| Small, learnable files | Backend ≤ 350 lines, Frontend ≤ 1000 lines |

---

## 2. Data Ownership (the core principle)

| Data | Store | Why |
|---|---|---|
| Learning content (problems, concepts, code, diagrams, traces, assets) | **Files in `data/`** | Git history, PR review, schema validation, no DB drift |
| User state (progress, bookmarks, notes, preferences, streaks) | **SQLite now → Postgres later** | Per-user, frequently written, needs queries |
| Search index | **SQLite FTS5 (derived, disposable)** | Rebuilt from `data/`; deleted and regenerated at will |
| Theme choice, last-opened item | `localStorage` (client) | Instant, no round trip; synced to DB later if accounts exist |

> **Rule:** the database never stores content. It stores *references* to content (`content_path`) plus user state.

---

## 3. System Context

```mermaid
flowchart LR
    U[Learner / Browser] -->|HTTPS| FE[Frontend<br/>React + Vite SPA]
    FE -->|REST /api| BE[Backend<br/>FastAPI]
    BE -->|read-only| FS[(data/<br/>Files)]
    BE -->|read/write| DB[(SQLite<br/>→ Postgres)]
    BE -.->|optional, Phase 7| RUN[Sandboxed Code Runner<br/>Docker]
    AUTH[Content Authors / AI Agents] -->|PRs| FS
    GEN[scripts/gen_traces] -->|writes traces| FS
```

---

## 4. Backend Architecture

### 4.1 Layers

```mermaid
flowchart TB
    subgraph API[api/ — HTTP only]
        C[content.py] --- T[tree.py] --- P[progress.py] --- S[search.py] --- H[health.py]
    end
    subgraph SVC[services/ — logic]
        FSE[fs_engine.py] --- BB[bundle_builder.py] --- CA[cache.py]
        HD[handlers/*] --- MP[mermaid_parser.py] --- MK[markdown_parser.py]
        PS[progress_service.py] --- SS[search_index.py]
    end
    subgraph DBL[db/ — persistence]
        ENG[engine.py] --- MOD[models.py] --- REPO[repositories/*] --- MIG[alembic/]
    end
    subgraph CORE[core/]
        CFG[config.py] --- SEC[security.py] --- ERR[errors.py]
    end
    API --> SVC
    SVC --> DBL
    SVC --> CORE
    DBL --> CORE
```

Rules: `api/` never touches files or the DB directly; `services/` never builds HTTP responses; only `db/repositories` runs queries.

### 4.2 Folder layout

```text
backend/app/
├── main.py                      # app factory, CORS, lifespan (init DB, build search index)
├── core/{config.py, security.py, errors.py}
├── api/{content.py, tree.py, progress.py, search.py, health.py}
├── models/                      # Pydantic schemas (API contracts)
│   └── {content.py, meta.py, progress.py, errors.py}
├── db/                          # persistence (SQLAlchemy 2.0)
│   ├── engine.py                # engine/session factory from DATABASE_URL
│   ├── base.py                  # DeclarativeBase, naming conventions
│   ├── models.py                # ORM tables
│   └── repositories/{progress_repo.py, bookmark_repo.py, user_repo.py}
├── services/
│   ├── fs_engine.py             # path → handler → payload/bundle
│   ├── bundle_builder.py        # folder + meta.json → content bundle
│   ├── cache.py                 # LRU keyed by (path, mtime)
│   ├── mermaid_parser.py
│   ├── markdown_parser.py
│   ├── search_index.py          # FTS5 build/query (isolated, SQLite-only)
│   ├── progress_service.py
│   └── handlers/{text,code,json_h,binary,image,svg,registry}.py
└── alembic/                     # migrations (works on SQLite & Postgres)
```

### 4.3 Content engine (generic file-system reader)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as api/content.py
    participant ENG as fs_engine
    participant SEC as security.safe_resolve
    participant CACHE as cache
    participant FS as data/
    FE->>API: GET /api/content/dsa/patterns/two_pointer/problems/container_most_water
    API->>ENG: get(path)
    ENG->>SEC: safe_resolve(path)
    SEC-->>ENG: absolute path inside DATA_ROOT
    ENG->>CACHE: lookup(path, mtime)
    alt hit
        CACHE-->>ENG: bundle
    else miss
        ENG->>FS: read meta.json, .md, .mmd, code, traces
        ENG->>ENG: handler registry per extension
        ENG->>CACHE: store
    end
    ENG-->>API: ContentBundle
    API-->>FE: JSON (+ ETag)
```

**Handler registry:** extension → handler (`text`, `code`, `json`, `markdown`, `mermaid`, `svg`, `image`, `binary`). Supported: html, css, scss, js, ts, py, java, cpp, bin, dat, zip, minified js, md, mermaid, svg, png. New type = register one handler.

**Future content types (HLD/LLD/SQL):** new subtree under `data/` + `kind` in `meta.json` + JSON schema. **No new routes.**

### 4.4 User-data layer (SQLite now, Postgres later)

#### Tables (initial)

```mermaid
erDiagram
    USERS ||--o{ PROGRESS : has
    USERS ||--o{ BOOKMARKS : has
    USERS ||--o{ NOTES : writes
    USERS ||--o{ ACTIVITY : logs
    USERS {
        string id PK "uuid, string for portability"
        string display_name
        datetime created_at
    }
    PROGRESS {
        string id PK
        string user_id FK
        string content_path "e.g. dsa/patterns/two_pointer/problems/container_most_water"
        string status "not_started|in_progress|done"
        string last_approach "brute_force|optimized|optimal"
        string last_language "python|java|cpp"
        int last_step
        datetime updated_at
    }
    BOOKMARKS {
        string id PK
        string user_id FK
        string content_path
        datetime created_at
    }
    NOTES {
        string id PK
        string user_id FK
        string content_path
        text body
        datetime updated_at
    }
    ACTIVITY {
        string id PK
        string user_id FK
        string event "opened|completed|step_played"
        string content_path
        datetime created_at
    }
```

Until real accounts exist, a single **local default user** (or an anonymous client-generated UUID) is used. The schema already carries `user_id`, so adding auth later is additive.

#### Portability rules (so Postgres is a config change, not a rewrite)

1. **One ORM:** SQLAlchemy 2.0 typed models. No raw SQL outside `repositories/` and `search_index.py`.
2. **Migrations via Alembic only.** Never create tables with `create_all()` outside tests. Use `render_as_batch=True` for SQLite `ALTER` limits; it is harmless on Postgres.
3. **Portable types:** string UUIDs (`String(36)`), `DateTime(timezone=True)` stored as UTC, JSON via SQLAlchemy `JSON` (not SQLite JSON1 functions in queries).
4. **Explicit naming conventions** for constraints/indexes (set in `db/base.py`) so migrations match across engines.
5. **Always declare** foreign keys, indexes, and `ON DELETE` behavior; enable `PRAGMA foreign_keys=ON` on SQLite connect.
6. **No SQLite-only SQL** in repositories. FTS5 lives only in `services/search_index.py` behind a `SearchBackend` interface.
7. **Config-driven URL:** `DATABASE_URL` (e.g. `sqlite:///./var/app.db` → `postgresql+psycopg://user:pass@db:5432/app`).
8. **Sessions per request** via FastAPI dependency; no global sessions.

#### SQLite configuration (dev & single-server)
- WAL mode (`PRAGMA journal_mode=WAL`), `busy_timeout`, `synchronous=NORMAL`.
- DB file under `var/` (git-ignored, mounted as a Docker volume).
- Run a **single backend worker** while on SQLite (or low concurrency); writes are serialized.

#### Search backend abstraction

```python
class SearchBackend(Protocol):
    def rebuild(self, root: Path) -> None: ...
    def query(self, q: str, limit: int = 20) -> list[SearchHit]: ...
```
- Now: `SqliteFtsBackend` (FTS5, rebuilt from `data/` on startup/mtime change).
- Later: `PostgresSearchBackend` (`tsvector` + GIN, optionally `pg_trgm`).
- Selected by config; API and frontend unchanged.

---

## 5. Frontend Architecture

### 5.1 Shell that never unmounts

```mermaid
flowchart TB
    ROOT[App + Router] --> SHELL[WorkspaceShell — mounted once]
    SHELL --> NAV[Navbar]
    SHELL --> SIDE[Sidebar — from /api/tree]
    SHELL --> HEAD[Header: title + overview]
    SHELL --> WB[Workbench slot]
    WB --> CODE[CodePanel — left]
    WB --> VIS[Visualizer — right, via registry]
    WB --> CTRL[ControlsBar — bottom]
    ROUTES[Route content] -. swaps only inside .-> WB
```

### 5.2 State & sync

```mermaid
flowchart LR
    API[(REST API)] --> CS[useContentStore]
    CS --> WS[useWorkspaceStore<br/>approach, language, tab]
    CS --> PB[usePlaybackStore<br/>currentStep, playing, speed]
    PB --> CODE[CodePanel<br/>highlight via marker map]
    PB --> VIS[Visualizer<br/>pure render of step state]
    TH[useThemeStore] --> ALL[Tokens via CSS variables]
    PB -. debounced .-> PRG[useProgressStore] --> API
```

- **Single clock:** `usePlaybackStore.currentStep` drives both code highlight and visualizer; neither owns timers.
- **Progress sync:** `useProgressStore` writes to `/api/progress` (debounced); falls back to `localStorage` if the API is unreachable.

### 5.3 Visualizer plugin registry
`meta.json → visualizer.type` → `engine/registry.ts` → lazy component. Contract: `VisualizerProps<TConfig, TState>`, pure render, no timers.

### 5.4 Theme system
Tokens in `styles/tokens.css` (`:root` light, `.dark` dark); Tailwind colors reference variables. Base is black/white; accents (yellow, red, green, blue, purple, orange) are indicators only, with darker variants in light mode. No-flash inline script in `index.html`.

---

## 6. Content Model & Sync Pipeline

```mermaid
flowchart LR
    A[Author writes solution<br/>py/java/cpp with @step markers] --> B[scripts/gen_traces]
    B --> C[steps/*.json]
    C --> V[content-validate<br/>JSON Schema]
    A --> V
    V --> D[data/ committed to Git]
    D --> E[Backend serves bundle]
    E --> F[Frontend maps marker → line per language]
```

- Markers (`@step:move_left`) map one trace to three languages.
- Traces describe `state`, `highlight`, and `narration` per step; visualizers are pure functions of that state.

---

## 7. API Surface

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Liveness |
| `GET /api/tree/{path}` | Sidebar navigation from the filesystem |
| `GET /api/content/{path:path}` | Folder bundle (with `meta.json`) or single file payload |
| `GET /api/search?q=` | Full-text search (FTS5 now, Postgres later) |
| `GET /api/progress` · `PUT /api/progress/{content_path}` | User progress |
| `GET/POST/DELETE /api/bookmarks` | Bookmarks |
| `GET/PUT /api/notes/{content_path}` | Notes |

Errors use one shape: `{ "error": { "code", "message" } }` with codes `PATH_FORBIDDEN | NOT_FOUND | TOO_LARGE | UNSUPPORTED | VALIDATION`.
OpenAPI schema is the source for generated frontend types.

---

## 8. Security Architecture

- `safe_resolve()`: resolve against `DATA_ROOT`, `is_relative_to` check, reject `..`, absolute paths, null bytes, escaping symlinks.
- Extension allowlist, size caps (text ≤ 1 MB, binary ≤ 20 MB), binaries never decoded or executed.
- User-data endpoints validate `content_path` against the real content tree (no arbitrary strings stored as paths).
- Raw HTML/JS content rendered only inside a **sandboxed iframe** (`sandbox` without `allow-same-origin`).
- CORS allowlist; no wildcard in production.
- Code runner (optional) fully isolated: Docker, no network, CPU/memory/time limits, read-only FS.

---

## 9. Deployment Topology

### Now (SQLite)

```mermaid
flowchart LR
    B[Browser] --> N[Nginx / static host<br/>serves frontend build]
    N -->|/api| API[FastAPI<br/>single worker]
    API --> V1[(volume: data/ — read-only)]
    API --> V2[(volume: var/app.db — SQLite WAL)]
```

`docker-compose`: `frontend` (static) + `backend` with two volumes: `data/` (ro) and `var/` (rw).

### Later (Postgres)

```mermaid
flowchart LR
    B[Browser] --> N[Nginx / CDN]
    N -->|/api| API1[FastAPI x N workers]
    API1 --> V1[(data/ — ro)]
    API1 --> PG[(Postgres)]
```

`docker-compose` adds a `db: postgres` service with a volume and healthcheck; backend gets the new `DATABASE_URL`. Multiple workers become safe.

---

## 10. Migration Path: SQLite → Postgres

**When to move:** multiple backend workers/instances, real multi-user accounts with concurrent writes, managed hosting/backups needed, or write contention (`database is locked`) appears.

**Steps**
1. Add `postgres` service and `psycopg` dependency; set `DATABASE_URL`.
2. Run `alembic upgrade head` against Postgres (migrations are engine-neutral by design).
3. Export SQLite data → import to Postgres (`scripts/migrate_sqlite_to_pg.py`: read via ORM, write via ORM, batch by table, preserve UUIDs).
4. Switch `SEARCH_BACKEND=postgres`; build `tsvector` indexes.
5. Run the full test suite against Postgres (CI matrix: SQLite **and** Postgres).
6. Cut over, keep the SQLite file as a backup for one release.

**Compatibility checklist before cutover**
- [ ] No raw SQL outside repositories / search module
- [ ] All timestamps UTC and timezone-aware
- [ ] Constraint/index names explicit
- [ ] Booleans, JSON, and enums mapped via SQLAlchemy types
- [ ] Tests green on both engines

---

## 11. Quality & Governance

CI gates: `ruff` · `black` · `mypy --strict` · `eslint` · `tsc` · `pytest` (backend, **both DB engines once Postgres is added**) · `vitest` · Playwright · line limits (350/1000) · `doc_check` · `content-validate` · contrast check.

Every core module (including `db/engine.py`, `db/models.py`, repositories, `search_index.py`) must ship a `docs/architecture/` file using the template in `rules.md` §9.

---

## 12. Architecture Decision Records (summary)

| ID | Decision | Status | Rationale |
|---|---|---|---|
| ADR-1 | Content as files, not DB | Accepted | Git, review, validation, portability |
| ADR-2 | Precomputed step traces | Accepted | Deterministic, scrubbable, safe, multi-language |
| ADR-3 | Marker-based line sync | Accepted | Survives reformatting; one trace for 3 languages |
| ADR-4 | Visualizer plugin registry | Accepted | Shell stays generic; drop-in visualizers |
| ADR-5 | CSS-variable token theming | Accepted | True inversion, controlled contrast |
| ADR-6 | **SQLite now for user data** | Accepted | Zero-ops, single-file, fits current scale |
| ADR-7 | **SQLAlchemy 2.0 + Alembic, `DATABASE_URL`-driven** | Accepted | Makes Postgres a config + data-copy change |
| ADR-8 | Search behind `SearchBackend` interface | Accepted | FTS5 now, Postgres FTS later without API change |
| ADR-9 | **Postgres later** | Planned | Trigger: multi-worker, multi-user, managed hosting |
| ADR-10 | Live code runner optional | Deferred | Security cost; traces cover learning needs |

---

## 13. Follow-ups to Apply to Other Docs

- `rules.md` §2: add DB layer (SQLAlchemy 2.0, Alembic, SQLite → Postgres) and a rule that the DB never stores content (§4.5 below the security section is a good home for the portability rules in §4.4 above).
- `plan.md`: insert **Phase 5b — User Data Layer** (db models, Alembic, progress/bookmarks/notes API, `useProgressStore`, `SearchBackend`), replacing the localStorage-only progress item in Phase 8.
- `agents.md`: extend the **Backend** agent scope to `backend/app/db/` and `backend/alembic/`, or add a dedicated **Data** agent.
