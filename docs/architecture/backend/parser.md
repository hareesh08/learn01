# Module: Mermaid & Markdown Parsers
**Location:** `backend/app/services/mermaid_parser.py`
**Type:** Backend Parser

## 1. What is this module?
Pure string parsers for `.mmd` Mermaid diagram files (`mermaid_parser.py`) and `.md` Markdown documents (`markdown_parser.py`).

## 2. How is it coded? (Architecture & Logic)
- `parse_mermaid()` splits `.mmd` files on `---` lines, extracts `%% title:` headers, and returns `{ "diagrams": [{ id, title, code }] }`.
- `parse_markdown()` extracts optional `---` front-matter and heading outlines without performing any file I/O.

## 3. Where is it used?
Invoked by `MermaidHandler` and `TextHandler` in `backend/app/services/handlers/`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** Python standard library (`re`)
- **Downstream (Imported by):** `backend/app/services/handlers/media.py`, `backend/app/services/handlers/text.py`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `frontend/src/types/content.ts` (Reason: keep `ParsedMermaid` / `ParsedMarkdown` TS types aligned)

## 6. Example Usage
```python
parsed = parse_mermaid("%% title: Flow\nflowchart LR\n  A --> B")
```
