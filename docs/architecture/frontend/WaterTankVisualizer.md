# Module: WaterTankVisualizer
**Location:** `frontend/src/components/engine/WaterTankVisualizer.tsx`
**Type:** Frontend Visualizer Plugin

## 1. What is this module?
Pure-render SVG visualizer for two-pointer container problems (`visualizer.type === "water_tank"`), rendering height bars, trapped water area, `L`/`R` pointers, and `aria-live` step narration.

## 2. How is it coded? (Architecture & Logic)
- Implements `VisualizerProps<WaterTankConfig, WaterTankState>` with zero internal timers.
- Uses `useReducedMotion()` from `framer-motion` to disable animations when reduced motion is requested.
- Uses only `currentColor` and `var(--accent-*)` CSS variables for full light/dark theme inversion.

## 3. Where is it used?
Lazy-loaded via `VISUALIZER_REGISTRY["water_tank"]` in `frontend/src/components/engine/registry.ts`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `framer-motion`, `engine/types.ts`, `types/content.ts`
- **Downstream (Imported by):** `frontend/src/components/engine/registry.ts`, `frontend/src/test/WaterTankVisualizer.test.tsx`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `frontend/src/components/engine/registry.ts` (Reason: visualizer key registration)
  - `schemas/meta.schema.json` (Reason: `visualizer.type` enum)

## 6. Example Usage
```tsx
<WaterTankVisualizer config={{ maxBars: 20, showArea: true }} state={{ l: 1, r: 8, area: 49, best: 49 }} />
```
