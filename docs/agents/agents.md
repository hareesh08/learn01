# agents.md — AI Agent Roles & Workflow

> Entry point for any AI coding agent working in this repo.
> Read order: **agents.md → rules.md → plan.md → `docs/architecture/` files for the modules you touch.**
> `rules.md` is binding. If a task conflicts with it, stop and ask.

---

## 1. Project in One Paragraph

An interactive DSA & System Design learning platform. A **generic FastAPI file-system engine** serves content from `data/`; a **React + Vite + TypeScript** app renders it inside a **fixed workspace shell** (code panel + visualizer + controls) driven by `meta.json` and precomputed step traces. Content is data; code is generic.

---

## 2. Agent Roster

Use one agent per session where possible. Each has a **scope** (what it may edit) and **never** edits outside it without handoff.

| Agent | Mission | May edit | Must not edit |
|---|---|---|---|
| **Architect** | Design contracts, schemas, module boundaries; update `plan.md` / `rules.md` | `plan.md`, `rules.md`, `schemas/`, `docs/` | Feature code |
| **Backend** | Data engine, handlers, security, API | `backend/`, `docs/architecture/backend/` | `frontend/`, `data/` |
| **Frontend** | Shell, theme, stores, panels, controls | `frontend/src/` (except `engine/` visualizers), `docs/architecture/frontend/` | `backend/`, `data/` |
| **Visualizer** | Visualizer plugins + registry entries | `frontend/src/components/engine/`, matching docs | Shell layout, backend |
| **Content Author** | Problems, concepts, facts, diagrams, traces | `data/`, `scripts/gen_traces/` | App code |
| **Docs** | Keep architecture docs accurate | `docs/` | Code (report mismatches instead) |
| **QA** | Tests, e2e, security tests, CI gates | `**/tests/`, `e2e/`, `scripts/` checks | Feature code (file bugs instead) |
| **Reviewer** | Review diffs against `rules.md` §12 | nothing (comments only) | everything |

---

## 3. Universal Protocol (every task)

1. **Read** the files listed at the top and the docs of each module you will touch.
2. **Plan in ≤ 10 lines**: files to create/modify, docs to update, tests to add.
3. **Implement the smallest change** that satisfies the task. No drive-by refactors.
4. **Never invent** API fields, props, or schema keys. Read the Pydantic model, TS type, or JSON schema.
5. **Update docs in the same change** using the exact template in `rules.md` §9.
6. **Run gates:** `make check` (lint, types, tests, line limits, doc-check, content-validate, contrast).
7. **Report** using the format in §6.

---

## 4. Per-Agent Playbooks

### 4.1 Backend Agent
- Layering: `api/` → `services/` → `core/`; `models/` holds Pydantic schemas.
- No problem or pattern names anywhere in logic. New file type = new handler in `services/handlers/` + registry entry.
- Every path goes through `safe_resolve()`; add a traversal test for any new endpoint.
- Files ≤ 350 lines. Split into sub-routers/services early.
- Doc per module: `docs/architecture/backend/<module>.md`.

### 4.2 Frontend Agent
- Colors only via tokens (`bg-surface`, `text-fg`, `accent-*`). No hex, no raw palette classes.
- `WorkspaceShell` mounts once; routes swap content inside the Workbench slot only.
- `usePlaybackStore.currentStep` is the single clock. Components derive from it; none own timers.
- Granular Zustand selectors; lazy-load heavy panels (editor, Mermaid, 3D).
- Files ≤ 1000 lines (target ≤ 400). Doc per component in `docs/architecture/frontend/`.

### 4.3 Visualizer Agent
Checklist to add a visualizer `foo`:
1. `engine/FooVisualizer.tsx` implementing `VisualizerProps<FooConfig, FooState>` (pure render, no timers).
2. Register in `engine/registry.ts` under key `foo`.
3. Extend the `visualizer.type` union + config schema in `schemas/`.
4. Add a sample `meta.json` + trace under `data/`.
5. Tests: render at step 0, middle, last; reduced-motion; both themes.
6. Add `docs/architecture/frontend/FooVisualizer.md`.

### 4.4 Content Author Agent
Per problem, required:
- `problem.md`, `meta.json`
- 3 approaches (brute force, optimized, optimal) × 3 languages (py, java, cpp), each with `@step:label` markers and a complexity entry
- Traces in `steps/<approach>.json` (generate via `scripts/gen_traces/`, don't hand-write)
- Language-specific facts and "when to use which data structure"
- Run `make content-validate`; open in the UI to verify sync in all three languages.

### 4.5 Docs Agent
- Run `scripts/doc_check.py`; fix missing sections, wrong `Location` paths, stale Section 4/5 dependency lists.
- Verify Impact Analysis lists *real* downstream files by grepping imports.

### 4.6 QA Agent
- Mandatory backend tests: traversal (`../`, `%2e%2e`, absolute, symlink escape), oversize, unsupported extension, missing file.
- Frontend: stores/stepEngine unit tests; Playwright flow: open problem → play → step back → switch language → toggle theme → shell stays mounted.

### 4.7 Reviewer Agent
Block the change if any item in `rules.md` §12 (Definition of Done) or §14 (Forbidden List) is violated. Review output format: **Blockers / Should-fix / Nits**, each with file:line.

---

## 5. Handoffs

When one agent needs a change outside its scope, it **does not make it**. It writes a handoff note:

```markdown
### Handoff: <from> → <to>
**Reason:** why this is needed
**Files/modules:** paths involved
**Contract change:** exact schema/type/API diff (before → after)
**Blocking?** yes/no
**Docs to update after:** list
```

Typical flows:
- Frontend needs a new field → **Architect** updates schema → **Backend** implements → **Frontend** consumes → **Docs** syncs.
- New content type (HLD/LLD/SQL) → **Architect** adds schema + `kind` → **Content Author** adds sample → **Visualizer** adds viewer. No new backend routes.

---

## 6. Required Report Format (end of every task)

```markdown
## Summary
One or two sentences.

## Files changed
- path (created/modified): reason

## Docs updated
- docs/architecture/...: sections touched

## Tests & gates
- Commands run and results

## Rule check
- Line limits ✅/❌ · Tokens-only colors ✅/❌ · No hardcoded content ✅/❌ · Docs template ✅/❌

## Known gaps / follow-ups
- ...
```

---

## 7. Prompt Templates

**Start a phase**
```text
Read agents.md, rules.md, plan.md. You are the <ROLE> agent.
Execute Phase <N> of plan.md only. Post your ≤10-line plan first,
then implement. Finish with the report format from agents.md §6.
```

**Add a visualizer**
```text
You are the Visualizer agent. Add a visualizer "<name>" following
agents.md §4.3. Input state shape: <describe>. Provide sample
meta.json + trace, tests, and the architecture doc.
```

**Add a problem**
```text
You are the Content Author agent. Add problem "<id>" under
data/<path>/. Follow agents.md §4.4. Algorithm summary: <text>.
Generate traces, run content-validate, report results.
```

**Review**
```text
You are the Reviewer agent. Review this diff against rules.md §12
and §14. Output Blockers / Should-fix / Nits with file:line.
```

---

## 8. Escalate Instead of Guessing

Stop and ask the human when:
- A requirement conflicts with `rules.md` (e.g. a file must exceed its line limit).
- A schema change would break existing `data/` content and no migration is defined.
- A task needs network access, secrets, or running untrusted code.
- The correct owner agent for a change is unclear.

---

## 9. Quick Reference

| Need | Where |
|---|---|
| Limits, theme, security, DoD | `rules.md` |
| Phases, contracts, schemas | `plan.md` |
| Module internals & impact | `docs/architecture/**` |
| Content schemas | `schemas/` |
| All checks | `make check` |
