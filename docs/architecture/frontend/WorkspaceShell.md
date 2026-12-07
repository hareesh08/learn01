# Module: WorkspaceShell
**Location:** `frontend/src/components/layout/WorkspaceShell.tsx`
**Type:** Frontend Component (Layout Shell)

## 1. What is this module?
Persistent root workspace shell that mounts once at the router root (`Navbar` + collapsible `Sidebar` + `<Outlet />` Workbench slot).

## 2. How is it coded? (Architecture & Logic)
- Registers global keyboard shortcuts via `useHotkeys()`.
- Holds `sidebarOpen` toggle state locally and renders `<Outlet />` inside `<main>` so route navigation swaps content without remounting the shell.

## 3. Where is it used?
Mounted as the layout route element in `frontend/src/App.tsx`.

## 4. Connected Modules (Dependency Graph)
- **Upstream (Imports from):** `useHotkeys`, `Navbar`, `Sidebar`, `react-router-dom`
- **Downstream (Imported by):** `frontend/src/App.tsx`

## 5. Modification Impact Analysis
- **Related Files to Update:**
  - `frontend/src/App.tsx` (Reason: if top-level route structure changes)
  - `frontend/src/components/layout/Sidebar.tsx` (Reason: if sidebar collapse behavior changes)

## 6. Example Usage
```tsx
<Route element={<WorkspaceShell />}>
  <Route path="/learn/*" element={<ContentPage />} />
</Route>
```
