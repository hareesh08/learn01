# Module: ArrayPointersVisualizer
**Location:** `frontend/src/components/engine/ArrayPointersVisualizer.tsx`
**Type:** Frontend Visualizer Plugin

## 1. What is this module?
Pure-render array + pointer visualizer (`visualizer.type === "array_pointers"`) displaying indexed array cells, `L`/`R` pointer markers, target/sum readouts, and `aria-live` narration.

## 2. How is it coded? (Architecture & Logic)
- Implements `VisualizerProps<ArrayPointersConfig, ArrayPointersState>` purely from props.
- Uses semantic accent tokens (`border-accent-yellow`, `border-accent-orange`, `border-accent-green`) for pointer and match highlights.

## 3. Where is it used?
Lazy-loaded via `VISUALIZER_REGISTRY["array_pointers"]` in `frontend/src/components/engine/registry.ts`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `engine/types.ts`, `types/content.ts`
- **Downstream (Imported by):** `frontend/src/components/engine/registry.ts`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `frontend/src/components/engine/registry.ts` (Reason: visualizer key registration)
  - `schemas/meta.schema.json` (Reason: `visualizer.type` enum)

## 6. Example Usage
```tsx
<ArrayPointersVisualizer config={{ pointerLabels: ["L", "R"] }} state={{ l: 0, r: 1, sum: 9, target: 9 }} />
```
