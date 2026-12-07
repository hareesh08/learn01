# Module: CodePanel
**Location:** `frontend/src/components/engine/CodePanel.tsx`
**Type:** Frontend Component

## 1. What is this module?
Displays multi-language solution code (Python, Java, C++), approach tabs, complexity badges, and highlights the active execution line synchronized to `usePlaybackStore.currentStep`.

## 2. How is it coded? (Architecture & Logic)
- Subscribes to `approach`, `language`, and `currentStep` via granular Zustand selectors.
- Builds a marker-to-line map with `buildMarkerMap(source)` and resolves `getActiveLine(markerMap, trace.steps[currentStep].marker)`.
- Highlights the active line using CSS-variable accent tokens (`border-accent-yellow`, `bg-accent-yellow-soft`).

## 3. Where is it used?
Rendered inside the left pane of `ContentPage.tsx`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `markerMap.ts`, `usePlaybackStore`, `useWorkspaceStore`, `Button`, `Badge`
- **Downstream (Imported by):** `frontend/src/pages/ContentPage.tsx`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `frontend/src/lib/markerMap.ts` (Reason: if `@step:` comment syntax changes)

## 6. Example Usage
```tsx
<CodePanel approaches={meta.approaches} codeFiles={files.code} traces={files.traces} />
```
