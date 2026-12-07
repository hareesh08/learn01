import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useHotkeys } from "../../hooks/useHotkeys";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

/**
 * Persistent root shell: mounts once and swaps route content inside the Workbench slot.
 */
export function WorkspaceShell() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  useHotkeys();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-bg text-fg">
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarOpen && <Sidebar />}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
